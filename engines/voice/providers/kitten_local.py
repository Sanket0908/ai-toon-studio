"""Offline Hindi/English KittenTTS 2 Mini, Apache-2.0 model and voices."""
from functools import lru_cache
from pathlib import Path
import os
import sys
import soundfile as sf

ROOT = Path(__file__).resolve().parents[3]
RUNTIME = ROOT / "engines" / "voice" / "runtime" / "kitten-local"

@lru_cache(maxsize=2)
def model(weights="int4"):
    os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
    os.environ.setdefault("HF_HUB_DISABLE_IMPLICIT_TOKEN", "1")
    sys.path.insert(0, str(RUNTIME))
    from kittenml import KittenTTS
    return KittenTTS("KittenML/kitten-tts-2-mini", weights=weights)

def synthesize(text, voice, lang, out_wav):
    samples = model(voice.get("weights", "int4")).generate(text, voice=voice["voice"], language=lang, speed=float(voice.get("speed", 1.0)))
    sf.write(out_wav, samples, 24000)
