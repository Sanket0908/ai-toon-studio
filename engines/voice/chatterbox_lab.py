"""Local expressive Hindi/English speech experiment (Chatterbox V3, no cloud calls).
Run via runtime/chatterbox-v3/venv/bin/python after the model is cached.
Model voices use the upstream bundled default conditioning, not ElevenLabs output.
"""
import argparse
import os
from pathlib import Path
import time

os.environ["HF_HUB_OFFLINE"] = "1"
os.environ["HF_HUB_DISABLE_IMPLICIT_TOKEN"] = "1"
os.environ["HF_HUB_DISABLE_TELEMETRY"] = "1"

import numpy as np
import wave
from huggingface_hub import snapshot_download, hf_hub_download
from mlx_audio.tts.utils import load_model

MODEL = "mlx-community/chatterbox-multilingual-v3"
DEFAULT = "mlx-community/chatterbox-4bit"
TOKENIZER = "mlx-community/S3TokenizerV2"
RUNTIME = Path(__file__).resolve().parent / "runtime" / "chatterbox-v3"
STYLE = {"narrator": (0.45, 0.5), "excited": (0.7, 0.35), "curious": (0.55, 0.45), "sad": (0.3, 0.5), "happy": (0.62, 0.4)}

def load():
    src = Path(snapshot_download(MODEL, local_files_only=True))
    default = Path(hf_hub_download(DEFAULT, "conds.safetensors", local_files_only=True))
    hf_hub_download(TOKENIZER, "model.safetensors", local_files_only=True)
    if (src / "model.safetensors").stat().st_size < 2_700_000_000:
        raise RuntimeError("Model weights incomplete")
    target = RUNTIME / "model"
    target.mkdir(exist_ok=True)
    for f in ["config.json", "tokenizer.json", "Cangjie5_TC.json", "model.safetensors"]:
        dest = target / f
        if not dest.exists():
            dest.symlink_to((src / f).resolve())
    cond = target / "conds.safetensors"
    if not cond.exists():
        cond.symlink_to(default.resolve())
    return load_model(str(target))

def write_wav(path, audio, sr):
    data = np.asarray(audio, dtype=np.float32)
    pcm = np.round(np.clip(data, -1, 1) * 32767).astype('<i2')
    with wave.open(str(path), 'wb') as f:
        f.setnchannels(1)
        f.setsampwidth(2)
        f.setframerate(sr)
        f.writeframes(pcm.tobytes())

def synthesize(model, text, lang, style):
    emotion, cfg = STYLE[style]
    chunks = []
    for result in model.generate(text, lang_code=lang, exaggeration=emotion, cfg_weight=cfg, temperature=0.75, max_new_tokens=450):
        chunks.append(np.asarray(result.audio, dtype=np.float32).reshape(-1))
    if not chunks:
        raise RuntimeError("Model produced no audio")
    y = np.concatenate(chunks)
    if not np.isfinite(y).all() or np.max(np.abs(y)) < 0.005:
        raise RuntimeError("Silent or invalid output")
    return y, int(model.sample_rate)

def main():
    p = argparse.ArgumentParser()
    p.add_argument("--lang", choices=["hi", "en"], default="hi")
    p.add_argument("--output", type=Path, default=RUNTIME / "pilot-hindi.wav")
    args = p.parse_args()
    lines = [("नन्हा बत्तख तालाब के किनारे चल रहा था।", "narrator"), ("अरे वाह! देखो, पानी में कितने सुंदर रंग हैं!", "excited"), ("तभी उसे लगा, कोई उसकी मदद का इंतज़ार कर रहा है।", "curious")] if args.lang == "hi" else [("The little duck was walking beside the pond.", "narrator"), ("Wow! Look at all those beautiful colors in the water!", "excited"), ("Then it wondered if someone was waiting for help.", "curious")]
    t0 = time.monotonic()
    model = load()
    print("MODEL_READY", round(time.monotonic()-t0, 2), flush=True)
    audio = []
    for i, (text, style) in enumerate(lines):
        start = time.monotonic()
        y, sr = synthesize(model, text, args.lang, style)
        suffix = f"-{i+1}-{style}.wav"
        write_wav(args.output.with_name(args.output.stem + suffix), y, sr)
        audio.extend([y, np.zeros(int(sr * 0.35), dtype=np.float32)])
        print("LINE_READY", i+1, style, round(len(y)/sr, 2), round(time.monotonic()-start, 2), flush=True)
    write_wav(args.output, np.concatenate(audio), sr)
    print("PILOT_READY", args.output, flush=True)
    # Keep story context in the model rather than synthesizing every sentence in isolation.
    # The same words make this a fair A/B with the segmented version.
    text = " ".join(line for line, _ in lines)
    start = time.monotonic()
    y, sr = synthesize(model, text, args.lang, "happy")
    continuous = args.output.with_name(args.output.stem + "-continuous.wav")
    write_wav(continuous, y, sr)
    print("CONTINUOUS_READY", continuous, round(len(y)/sr, 2), round(time.monotonic()-start, 2), flush=True)

if __name__ == "__main__":
    main()
