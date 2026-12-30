"""Add original vehicle sounds to this episode's cached narration and music."""
import json
import sys
from pathlib import Path

import numpy as np
import soundfile as sf

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[3]
sys.path.insert(0, str(ROOT / "engines" / "canvas"))
import audio

ID = HERE.relative_to(ROOT / "videos").as_posix()
SR = audio.SR

for lang in ("hi", "en"):
    audio.build(ID, lang)
    out = HERE / lang
    timeline = json.loads((out / "timeline.json").read_text())
    mix, sr = sf.read(out / "mix.wav", dtype="float32")
    assert sr == SR
    rng = np.random.default_rng(42)

    def add(start, duration, kind, volume):
        n = int(duration * SR)
        a = int(start * SR)
        n = min(n, len(mix) - a)
        if n <= 0:
            return
        x = np.arange(n) / SR
        u = x / duration
        if kind == "engine":
            freq = 65 + 65 * np.sin(np.pi * u)
            phase = 2 * np.pi * np.cumsum(freq) / SR
            wave = (np.sin(phase) + .5 * np.sin(2 * phase) + .25 * np.sin(3 * phase))
            wave *= np.sin(np.pi * u) ** 1.5
        elif kind == "horn":
            wave = np.sin(2 * np.pi * 440 * x) + .6 * np.sin(2 * np.pi * 554 * x)
            wave *= np.minimum(1, x / .015) * np.minimum(1, (duration - x) / .04)
        elif kind == "bell":
            wave = (np.sin(2 * np.pi * 1568 * x) + .4 * np.sin(2 * np.pi * 2350 * x)) * np.exp(-x * 7)
            wave *= np.minimum(1, x / .005)
        elif kind == "skid":
            noise = rng.normal(0, 1, n)
            wave = np.convolve(noise, np.ones(12) / 12, mode="same")
            wave += .15 * np.sin(2 * np.pi * (300 * x + 20 * np.sin(x * 20)))
            wave *= np.sin(np.pi * u)
        mix[a:a+n] += (wave * volume)[:, None]

    s = timeline["scenes"]
    add(s[0]["start"], 1.5, "engine", .035)
    add(s[1]["start"] + .1, .6, "bell", .035)
    add(s[1]["start"] + .3, .6, "bell", .025)
    add(s[2]["start"] + .2, 1.4, "engine", .03)
    add(s[2]["start"] + (s[2]["end"] - s[2]["start"]) * .55, .9, "skid", .045)
    add(s[3]["start"], 1.3, "engine", .035)
    add(s[4]["start"], s[4]["end"] - s[4]["start"], "engine", .025)
    add(s[4]["start"] + .15, .6, "bell", .03)
    end = s[6]["voiceEnd"]
    add(end + .08, .18, "horn", .045)
    add(end + .34, .25, "horn", .045)

    peak = float(np.max(np.abs(mix)))
    if peak > .95:
        mix *= .95 / peak
    sf.write(out / "mix.wav", mix, SR)
