"""Free local narration, caption timings, original music and sound effects."""
import argparse
import hashlib
import json
import math
import os
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "engines" / "voice"))
import postprocess
from providers import get_provider

SR = 48000
FPS = 30
VOICES = {
    "en": {"provider": "kokoro", "voice": "am_michael", "speed": 1.04},
    "hi": {"provider": "kokoro", "voice": "hm_omega", "speed": 1.04},
}


def available_voice(voice, lang):
    """Use an already downloaded voice when a local English voice is missing."""
    if voice.get("provider") != "kokoro":
        return voice
    cache = Path(os.environ.get("HF_HOME", Path.home() / ".cache" / "huggingface")) / "hub"
    cached = list(cache.glob(f"models--hexgrad--Kokoro-82M/snapshots/*/voices/{voice['voice']}.pt"))
    if cached:
        return voice
    fallback = "am_puck" if lang == "en" else "hf_alpha"
    if list(cache.glob(f"models--hexgrad--Kokoro-82M/snapshots/*/voices/{fallback}.pt")):
        print(f"[audio] {voice['voice']} is not downloaded; using local voice {fallback}", flush=True)
        return {**voice, "voice": fallback}
    return voice


def decode(path):
    raw = subprocess.check_output([
        "ffmpeg", "-v", "error", "-i", str(path), "-ac", "1",
        "-ar", str(SR), "-f", "f32le", "-"
    ])
    return np.frombuffer(raw, dtype=np.float32).copy()


def synthesize(text, voice, lang, raw):
    """Return word timestamps when the provider supplies them."""
    if voice["provider"] == "gemini":
        from gemini_voice import synthesize as gemini_synthesize
        return gemini_synthesize(text, voice, lang, raw)
    if voice["provider"] == "elevenlabs" and voice.get("expressive"):
        from expressive import synthesize as expressive_synthesize
        return expressive_synthesize(text, voice, lang, raw)
    if voice["provider"] != "kokoro":
        get_provider(voice["provider"]).synthesize(text, voice, lang, raw)
        return []
    from providers.kokoro_tts import _pipeline

    chunks, tokens = [], []
    offset = 0.0
    pipeline = _pipeline(voice["voice"][0])
    for result in pipeline(text, voice=voice["voice"], speed=voice.get("speed", 1.0)):
        audio = np.asarray(result.audio, dtype=np.float32)
        for tok in result.tokens or []:
            if tok.start_ts is not None:
                tokens.append((tok.text, offset + tok.start_ts))
        chunks.append(audio)
        offset += len(audio) / 24000
    sf.write(raw, np.concatenate(chunks), 24000)
    return tokens


def align(words, tokens, trim):
    """Use model timings only if the spoken tokens match the caption words."""
    def norm(s):
        return "".join(c for c in s.lower() if c.isalnum())

    clean = [(norm(t), ts) for t, ts in tokens if norm(t)]
    if len(clean) == len(words) and all(norm(w["text"]) == t for w, (t, _) in zip(words, clean)):
        for i, (w, (_, ts)) in enumerate(zip(words, clean)):
            w["start"] = max(0.0, ts - trim)
        for i, w in enumerate(words):
            if i + 1 < len(words):
                w["end"] = max(w["start"] + 0.01, words[i + 1]["start"])
            else:
                w["end"] = max(w["end"], w["start"] + 0.1)
    return words


def caption_groups(words):
    # Split at punctuation, then balance each phrase into readable captions.
    phrases, current = [], []
    for w in words:
        current.append(w)
        if w["text"].rstrip('"').endswith((".", "!", "?", "।", ",")):
            phrases.append(current)
            current = []
    if current:
        phrases.append(current)

    groups = []
    for phrase in phrases:
        n = len(phrase)
        best = [float("inf")] * (n + 1)
        choice = [n] * (n + 1)
        best[n] = 0
        for start in range(n - 1, -1, -1):
            for end in range(start + 1, min(n, start + 4) + 1):
                text = " ".join(w["text"] for w in phrase[start:end])
                if end > start + 1 and len(text) > 27:
                    break
                cost = 10 + (18 - len(text)) ** 2 / 30
                if end - start == 1 and n > 1:
                    cost += 12
                if best[end] + cost < best[start]:
                    best[start] = best[end] + cost
                    choice[start] = end
        start = 0
        while start < n:
            end = choice[start]
            groups.append(phrase[start:end])
            start = end
    return [
        {"text": " ".join(w["text"] for w in g), "start": g[0]["start"],
         "end": g[-1]["end"], "words": g}
        for g in groups
    ]


def stamp(t):
    ms = round(t * 1000)
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02}:{m:02}:{s:02},{ms:03}"


def soundtrack(timeline):
    duration = timeline["duration"]
    bed = np.zeros((round(duration * SR), 2), dtype=np.float32)
    rng = np.random.default_rng(26)

    def add(start, dur, freq, amp, end=None, kind="pluck", pan=0.0):
        a = max(0, round(start * SR))
        n = min(len(bed) - a, round(dur * SR))
        if n <= 0:
            return
        x = np.arange(n, dtype=np.float32) / SR
        u = x / dur
        f = freq if end is None else freq * (end / freq) ** u
        phase = 2 * np.pi * np.cumsum(np.broadcast_to(f, x.shape)) / SR
        if kind in ("noise", "wind"):
            y = rng.normal(0, 1, n).astype(np.float32)
            if kind == "wind":
                # Smooth noise using a low-rate signal to keep synthesis fast.
                low = rng.normal(0, 1, max(2, n // 24 + 2))
                y = np.interp(np.arange(n) / 24, np.arange(len(low)), low)
            env = np.sin(np.pi * u) ** 2
        else:
            y = np.sin(phase)
            if kind == "pluck":
                y += 0.30 * np.sin(2 * phase) + 0.12 * np.sin(3 * phase)
            elif kind == "bell":
                y += 0.3 * np.sin(2.76 * phase)
            elif kind == "pad":
                y += 0.2 * np.sin(2 * phase)
            env = np.minimum(1, x / (0.18 if kind == "pad" else 0.008))
            env *= np.minimum(1, (dur - x) / 0.04)
            if kind != "pad":
                env *= np.exp(-3.5 * u)
        signal = (amp * y * env).astype(np.float32)
        bed[a:a+n, 0] += signal * (1 - pan)
        bed[a:a+n, 1] += signal * (1 + pan)

    def hz(n):
        return 440 * 2 ** ((n - 69) / 12)

    scenes = timeline["scenes"]
    beat = 0.48
    for i in range(int(duration / beat)):
        t = i * beat
        scene = next((s for s in reversed(scenes) if t >= s["start"]), scenes[0])
        mood = scene.get("mood", "wonder")
        if mood == "tense":
            chords = [[45, 48, 52], [44, 47, 51], [41, 45, 48], [40, 44, 47]]
        elif mood == "happy":
            chords = [[48, 52, 55], [45, 48, 52], [41, 45, 48], [43, 47, 50]]
        else:
            chords = [[50, 53, 57], [46, 50, 53], [41, 45, 48], [48, 52, 55]]
        if mood == "none":
            continue
        chord = chords[(i // 4) % 4]
        if i % 4 == 0:
            for n in chord:
                add(t, beat * 4, hz(n), 0.009, kind="pad")
            add(t, beat * 2, hz(chord[0] - 12), 0.035)
        pattern = [0, 1, 2, 1, 2, 0, 2, 1]
        add(t, 0.65, hz(chord[pattern[i % 8]] + 12), 0.022,
            kind="bell" if mood == "wonder" else "pluck", pan=0.25 * (-1) ** i)
        add(t + beat / 2, 0.4, hz(chord[(i + 1) % 3] + 24), 0.009, pan=-0.2)
        if mood in ("happy", "tense"):
            add(t, 0.15, 120, 0.025, end=48, kind="sine")
            if i % 2:
                add(t, 0.07, 3000, 0.006, kind="noise")

    for i, s in enumerate(scenes):
        t = s["start"]
        if i:
            add(max(0, t - 0.12), 0.32, 500, 0.025, kind="wind")
        effect = s.get("effect")
        if effect == "alarm":
            for k in range(4):
                add(t + 0.15 + k * 0.38, 0.22, 740 if k % 2 == 0 else 560, 0.025, kind="sine")
        elif effect == "launch":
            add(t + 0.15, 1.5, 300, 0.065, kind="wind")
            add(t + 0.15, 1.0, 90, 0.035, end=180, kind="pad")
        elif effect in ("magic", "happy"):
            for k, n in enumerate([72, 76, 79, 84]):
                add(t + 0.1 + k * 0.12, 0.8, hz(n), 0.025, kind="bell")
        elif effect == "pop":
            add(t + 0.2, 0.18, 300, 0.045, end=850, kind="sine")
        elif effect == "boing":
            add(t + 0.15, 0.45, 180, 0.045, end=520, kind="sine")
        elif effect == "heat":
            add(t + 0.2, 1.2, 300, 0.025, end=1200, kind="sine")
    fade = min(len(bed), int(SR * 0.8))
    bed[-fade:] *= np.linspace(1, 0, fade)[:, None]
    bed[:480] *= np.linspace(0, 1, 480)[:, None]
    return bed


def nursery_music(timeline):
    """Original, gentle melody for rhythmic children's rhymes."""
    length = round(timeline["duration"] * SR)
    music = np.zeros(length, dtype=np.float32)
    beat = 0.4
    melody = [72, 74, 76, 79, 76, 74, 72, 67,
              69, 72, 74, 76, 74, 72, 71, 67,
              76, 76, 79, 81, 79, 76, 74, 72,
              74, 76, 74, 71, 72, 67, 72, 72]
    bass = [48, 45, 41, 43]
    for i in range(int(timeline["duration"] / beat)):
        start = round(i * beat * SR)
        for note, amp, dur in [
            (melody[i % len(melody)], 0.035, 0.65),
            * ([(bass[(i // 4) % 4], 0.035, 0.7)] if i % 2 == 0 else []),
        ]:
            n = min(round(dur * SR), length - start)
            if n <= 0:
                continue
            x = np.arange(n, dtype=np.float32) / SR
            f = 440 * 2 ** ((note - 69) / 12)
            env = np.minimum(1, x / 0.008) * np.exp(-x * 5)
            music[start:start+n] += amp * env * (np.sin(2*np.pi*f*x) + 0.25*np.sin(4*np.pi*f*x))
    fade = min(length, round(0.5 * SR))
    music[-fade:] *= np.linspace(1, 0, fade)
    return np.column_stack((music, music))


def episode_dir(video_id):
    parts = video_id.split("/")
    if not all(re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*", part) for part in parts):
        raise ValueError(f"Invalid episode path: {video_id}")
    return ROOT.joinpath("videos", *parts)


def build(video_id, lang, variant=None):
    folder = episode_dir(video_id)
    script = json.loads((folder / "script.json").read_text())
    out = folder / lang
    if variant:
        if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*", variant): raise ValueError("invalid revision name")
        out = out / "revisions" / variant
    lines_dir = out / "lines"
    lines_dir.mkdir(parents=True, exist_ok=True)
    config = json.loads((ROOT / "config" / "cartoon.json").read_text())
    cursor = 0.0
    scenes, clips = [], []

    natural_unavailable = False
    for i, shot in enumerate(script["shots"]):
        speaker = shot.get("speaker", "narrator")
        role = "narrator" if speaker == "narrator" else config["characters"][speaker]["voice"]
        local_voice = config["voices"][role][lang]
        if lang == "hi" and speaker == "beta":
            local_voice = config["voices"]["male"][lang]
        voice = script.get("voices", {}).get(lang, local_voice)
        profile = script.get("voiceProfile", config.get("voiceProfile", "local"))
        if profile == "natural" and lang not in script.get("voices", {}):
            voice = {**config["naturalVoices"][role][lang], "expressive": True}
        if speaker != "narrator":
            if profile == "natural":
                natural = config.get("naturalCharacterVoices", {}).get(speaker, config["naturalVoices"][role])
                voice = {**natural[lang], "expressive": True}
            else:
                voice = local_voice
            voice = script.get("characterVoices", {}).get(speaker, {}).get(lang, voice)
        if profile == "kitten":
            # Open-source, fully offline Hindi narration. No paid calls or voice cloning.
            mapping = {"narrator": "Priya", "male": "Arjun", "female": "Ananya", "young": "Ananya"} if lang == "hi" else {"narrator": "Grace", "male": "Danny", "female": "Serena", "young": "Max"}
            name = mapping[role]
            if lang == "hi" and speaker in ("papa", "nani", "robot"):
                name = "Vikram" if speaker != "nani" else "Priya"
            voice = {"provider": "kitten", "voice": name, "speed": 1.01 if role == "young" else 0.98, "weights": script.get("kittenWeights", "int4")}
            voice = script.get("characterVoices", {}).get(speaker, {}).get(lang, voice) if speaker != "narrator" else script.get("voices", {}).get(lang, voice)
        if profile == "gemini":
            gemini_voices = config["geminiVoices"]
            name = gemini_voices.get("characters", {}).get(speaker, gemini_voices["roles"][role])
            voice = {"provider": "gemini", "voice": name, "model": gemini_voices["model"]}
            if speaker == "narrator":
                voice = script.get("voices", {}).get(lang, voice)
            else:
                voice = script.get("characterVoices", {}).get(speaker, {}).get(lang, voice)
        if voice.get("provider") == "kitten" and script.get("audioMix") == "studio" and shot.get("delivery"):
            # Small performance pacing differences, without artificial pitch-shifting.
            tempos = {"excited": 1.06, "playful": 1.04, "sad": 0.92, "curious": 0.96, "surprised": 1.01, "laughing": 1.03, "happy": 1.01}
            voice = {**voice, "speed": round(float(voice.get("speed",1.0))*tempos.get(shot["delivery"],1.0),3)}
        if voice.get("provider") == "gemini" and shot.get("delivery"):
            voice = {**voice, "delivery": shot["delivery"]}
        if voice.get("expressive") and shot.get("delivery"):
            voice = {**voice, "delivery": shot["delivery"]}
        voice = available_voice(voice, lang)
        text = shot["narration"][lang]
        key = hashlib.sha256(json.dumps([text, voice, lang], ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:16]
        wav = lines_dir / f"{i+1:02}.wav"
        meta = lines_dir / f"{i+1:02}.json"
        cached = json.loads(meta.read_text()) if meta.exists() else {}
        retry_fallback = voice.get("expressive") and cached.get("fallback") and not natural_unavailable
        if not wav.exists() or cached.get("key") != key or retry_fallback:
            with tempfile.TemporaryDirectory() as tmp:
                raw = Path(tmp) / "raw.wav"
                actual_provider = voice["provider"]
                if voice.get("expressive"):
                    try:
                        if natural_unavailable:
                            raise RuntimeError("Expressive voices unavailable for this build")
                        tokens = synthesize(text, voice, lang, raw)
                    except (RuntimeError, OSError) as error:
                        if script.get("strictVoice"):
                            raise RuntimeError(f"Required expressive voice unavailable: {error}") from error
                        print(f"[audio] {error}; using free local voice", flush=True)
                        natural_unavailable = True
                        tokens = synthesize(text, available_voice(local_voice, lang), lang, raw)
                        actual_provider = "kokoro"
                else:
                    tokens = synthesize(text, voice, lang, raw)
                samples = decode(raw)
                active = np.flatnonzero(np.abs(samples) > 0.008)
                if not len(active):
                    raise RuntimeError(f"Empty narration for shot {i+1}")
                a = max(0, int(active[0]) - int(0.04 * SR))
                b = min(len(samples), int(active[-1]) + int(0.10 * SR))
                samples = samples[a:b]
                rms = float(np.sqrt(np.mean(samples ** 2)))
                samples *= min(0.13 / max(rms, 1e-6), 0.85 / max(float(np.max(np.abs(samples))), 1e-6))
                fade = min(len(samples) // 2, int(0.008 * SR))
                if fade:
                    samples[:fade] *= np.linspace(0, 1, fade)
                    samples[-fade:] *= np.linspace(1, 0, fade)
                sf.write(wav, samples, SR)
            levels = postprocess.frame_levels(wav)
            words = align(postprocess.estimate_words(text, levels), tokens, a / SR)
            cached = {"key": key, "words": words, "levels": levels, "provider": actual_provider}
            if voice.get("expressive") and actual_provider != "elevenlabs":
                cached["fallback"] = True
            meta.write_text(json.dumps(cached, ensure_ascii=False, indent=2))
        samples = decode(wav)
        lead = 0.12 if i == 0 else 0.16
        tail = 1.1 if i == len(script["shots"]) - 1 else float(shot.get("pauseAfter", 0.28))
        length = math.ceil((lead + len(samples) / SR + tail) * FPS) / FPS
        start_voice = cursor + lead
        words = [
            {**w, "start": round(start_voice + min(w["start"], len(samples) / SR), 3),
             "end": round(start_voice + min(w["end"], len(samples) / SR), 3)}
            for w in cached["words"]
        ]
        scene = {
            "index": i, "start": round(cursor, 4), "end": round(cursor + length, 4),
            "voiceStart": round(start_voice, 4),
            "voiceEnd": round(start_voice + len(samples) / SR, 4),
            "text": text, "words": words, "captions": caption_groups(words),
            "levels": cached["levels"], "mood": shot.get("mood", "wonder"),
            "speaker": speaker,
            "effect": shot.get("effect", ""),
        }
        scenes.append(scene)
        clips.append((start_voice, samples))
        cursor += length
        print(f"[audio] {video_id} {lang} shot {i+1}: {length:.2f}s", flush=True)

    timeline = {"lang": lang, "fps": FPS, "duration": round(cursor, 4), "scenes": scenes}
    studio_mix = script.get("audioMix") == "studio"
    if studio_mix:
        from studio_score import make_score
        clean_fx = {**timeline, "scenes": [{**s,"mood":"none"} for s in scenes]}
        mix = make_score(timeline, video_id) + soundtrack(clean_fx)*.85
    else:
        mix = nursery_music(timeline) if script.get("musicStyle") == "nursery" else soundtrack(timeline)
    if profile == "natural" or "musicVolume" in script or studio_mix:
        mix *= float(script.get("musicVolume", 0.65)) if not studio_mix else 0.9
        # Lower the background smoothly while characters are speaking.
        duck = np.ones(len(mix), dtype=np.float32)
        ramp = int(0.12 * SR)
        for start, samples in clips:
            a = round(start * SR)
            b = min(len(mix), a + len(samples))
            level = 0.69 if studio_mix else 0.55
            duck[a:b] = level
            left = max(0, a - ramp)
            if a > left:
                duck[left:a] = np.minimum(duck[left:a], np.linspace(1, level, a - left))
            right = min(len(mix), b + ramp)
            if right > b:
                duck[b:right] = np.minimum(duck[b:right], np.linspace(level, 1, right - b))
        mix *= duck[:, None]
    for start, samples in clips:
        a = round(start * SR)
        n = min(len(samples), len(mix) - a)
        mix[a:a+n] += samples[:n, None]
    peak = float(np.max(np.abs(mix)))
    if peak > 0.95:
        mix *= 0.95 / peak
    sf.write(out / "mix.wav", mix, SR)
    (out / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2))

    captions = []
    for s in scenes:
        for j, c in enumerate(s["captions"]):
            end = s["captions"][j+1]["start"] if j + 1 < len(s["captions"]) else s["voiceEnd"]
            captions.append(f"{len(captions)+1}\n{stamp(c['start'])} --> {stamp(end)}\n{c['text']}\n")
    (out / "captions.srt").write_text("\n".join(captions))
    print(f"[audio] {lang}: {cursor:.2f}s", flush=True)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("video_id")
    parser.add_argument("--lang", choices=["en", "hi"], action="append")
    parser.add_argument("--variant")
    args = parser.parse_args()
    script = json.loads((episode_dir(args.video_id) / "script.json").read_text())
    for language in args.lang or script.get("languages", ["en"]):
        build(args.video_id, language,args.variant)
