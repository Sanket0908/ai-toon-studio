"""Voice engine: videos/<id>/script.json -> <lang>/lines/*.mp3 + <lang>/timeline.json."""

import argparse
import json
import os
import sys
import tempfile
from pathlib import Path

sys.path.insert(0, str(Path(__file__).parent))

import postprocess  # noqa: E402
from providers import get_provider  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
CHARACTERS = json.loads((ROOT / "config" / "characters.json").read_text())
LEAD_IN = 0.6
TAIL = 1.0
DEFAULT_PAUSE = 0.3


def load_env() -> None:
    env = ROOT / ".env"
    if env.exists():
        for line in env.read_text().splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                key, value = line.split("=", 1)
                os.environ.setdefault(key.strip(), value.strip().strip("'\"").strip())


def pick_voice(character: dict, lang: str, punchline: bool) -> dict:
    voices = character["voices"]
    if punchline and "elevenlabs" in voices and get_provider("elevenlabs").available():
        return {"provider": "elevenlabs", **voices["elevenlabs"]}
    return voices[lang]


def make_language(video_dir: Path, script: dict, lang: str) -> None:
    lines_dir = video_dir / lang / "lines"
    lines_dir.mkdir(parents=True, exist_ok=True)

    cursor = LEAD_IN
    timeline_lines = []
    for i, line in enumerate(script["lines"]):
        character = CHARACTERS[script["cast"][line["speaker"]]]
        voice = pick_voice(character, lang, line.get("punchline", False))
        text = line["text"][lang]
        rel_audio = f"{lang}/lines/{i:02d}.mp3"

        with tempfile.TemporaryDirectory() as tmp:
            raw = Path(tmp) / "raw.wav"
            get_provider(voice["provider"]).synthesize(text, voice, lang, raw)
            postprocess.finish(raw, video_dir / rel_audio)

        levels = postprocess.frame_levels(video_dir / rel_audio)
        duration = postprocess.duration(video_dir / rel_audio)
        timeline_lines.append({
            "speaker": line["speaker"],
            "text": text,
            "audio": rel_audio,
            "provider": voice["provider"],
            "start": round(cursor, 3),
            "duration": round(duration, 3),
            "words": postprocess.estimate_words(text, levels),
            "levels": levels,
        })
        print(f"[voice] {lang} line {i} ({voice['provider']}) {duration:.1f}s")
        cursor += duration + line.get("pauseAfter", DEFAULT_PAUSE)

    timeline = {"lang": lang, "duration": round(cursor + TAIL, 3), "lines": timeline_lines}
    (video_dir / lang / "timeline.json").write_text(json.dumps(timeline, ensure_ascii=False, indent=2))
    print(f"[voice] {script['id']} [{lang}] {len(timeline_lines)} lines, {timeline['duration']}s")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("video_id")
    parser.add_argument("--lang", action="append", help="defaults to script.languages")
    args = parser.parse_args()

    load_env()
    video_dir = ROOT / "videos" / args.video_id
    script = json.loads((video_dir / "script.json").read_text())
    for lang in args.lang or script["languages"]:
        make_language(video_dir, script, lang)


if __name__ == "__main__":
    main()
