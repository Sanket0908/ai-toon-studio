"""Raw TTS wav -> natural-sounding mp3 + per-frame loudness levels for lip sync."""

import subprocess
from pathlib import Path

import numpy as np

FPS = 30
ANALYSIS_RATE = 16000

# Trim silence, gentle warmth, tiny room reflection, broadcast loudness.
FILTER = ",".join([
    "silenceremove=start_periods=1:start_threshold=-45dB",
    "areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
    "highpass=f=70",
    "equalizer=f=180:t=q:w=1:g=2",
    "aecho=0.8:0.5:35|60:0.12|0.07",
    "loudnorm=I=-16:TP=-1.5:LRA=11",
])


def finish(raw_wav: Path, out_mp3: Path) -> None:
    subprocess.run(
        ["ffmpeg", "-v", "error", "-y", "-i", str(raw_wav), "-af", FILTER, "-ar", "44100", "-b:a", "160k", str(out_mp3)],
        check=True,
    )


def duration(path: Path) -> float:
    out = subprocess.run(
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
        capture_output=True, text=True, check=True,
    )
    return float(out.stdout)


def frame_levels(path: Path) -> list[float]:
    pcm = subprocess.run(
        ["ffmpeg", "-v", "error", "-i", str(path), "-ac", "1", "-ar", str(ANALYSIS_RATE), "-f", "s16le", "-"],
        capture_output=True, check=True,
    ).stdout
    samples = np.frombuffer(pcm, dtype=np.int16).astype(np.float32) / 32768
    hop = ANALYSIS_RATE // FPS
    frames = len(samples) // hop
    rms = np.sqrt(np.mean(samples[: frames * hop].reshape(frames, hop) ** 2, axis=1))
    peak = np.percentile(rms, 95) or 1.0
    return [round(float(v), 2) for v in np.clip(rms / peak, 0, 1)]


def estimate_words(text: str, levels: list[float]) -> list[dict]:
    """Spread words across the voiced part of the clip, weighted by length."""
    words = text.split()
    voiced = [i for i, v in enumerate(levels) if v > 0.08]
    if not words or not voiced:
        return []
    start, end = voiced[0] / FPS, (voiced[-1] + 1) / FPS
    weights = [len(w) + 2 for w in words]
    total = sum(weights)
    cursor, out = start, []
    for word, weight in zip(words, weights):
        length = (end - start) * weight / total
        out.append({"text": word, "start": round(cursor, 3), "end": round(cursor + length, 3)})
        cursor += length
    return out
