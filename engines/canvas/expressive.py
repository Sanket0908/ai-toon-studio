"""Expressive narration using only the ElevenLabs free allowance."""
import base64
import os
import re
import subprocess
import tempfile
from functools import lru_cache
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[2]


def api_key():
    if os.environ.get("ELEVENLABS_API_KEY"):
        return os.environ["ELEVENLABS_API_KEY"]
    path = ROOT / ".env"
    if path.exists():
        for line in path.read_text().splitlines():
            if "=" in line and not line.lstrip().startswith("#"):
                key, value = line.split("=", 1)
                if key.strip() == "ELEVENLABS_API_KEY":
                    return value.strip().strip("'\"").strip()
    return ""


@lru_cache(maxsize=1)
def free_allowance():
    key = api_key()
    if not key:
        raise RuntimeError("ElevenLabs API key is missing")
    response = requests.get(
        "https://api.elevenlabs.io/v1/user/subscription",
        headers={"xi-api-key": key}, timeout=20,
    )
    if not response.ok:
        raise RuntimeError(f"Could not verify ElevenLabs free allowance ({response.status_code})")
    data = response.json()
    if data.get("tier") != "free":
        raise RuntimeError("ElevenLabs account is not on the free tier; automatic generation stopped")
    return {"remaining": int(data.get("character_limit", 0)) - int(data.get("character_count", 0))}


def synthesize(text, voice, lang, raw):
    spoken = f"[{voice['delivery']}] {text}" if voice.get("delivery") else text
    allowance = free_allowance()
    if allowance["remaining"] < len(spoken):
        raise RuntimeError("ElevenLabs free allowance is exhausted")
    response = requests.post(
        f"https://api.elevenlabs.io/v1/text-to-speech/{voice['voice_id']}/with-timestamps",
        headers={"xi-api-key": api_key()},
        json={
            "text": spoken,
            "model_id": voice.get("model", "eleven_v3"),
            "language_code": lang,
            "voice_settings": {
                "stability": voice.get("stability", 0.5),
                "similarity_boost": 0.75,
            },
        },
        timeout=120,
    )
    if not response.ok:
        raise RuntimeError(f"ElevenLabs speech generation failed ({response.status_code})")
    allowance["remaining"] -= len(spoken)
    data = response.json()
    with tempfile.TemporaryDirectory() as tmp:
        mp3 = Path(tmp) / "speech.mp3"
        mp3.write_bytes(base64.b64decode(data["audio_base64"]))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), str(raw)], check=True)

    alignment = data.get("alignment") or {}
    chars = alignment.get("characters") or []
    starts = alignment.get("character_start_times_seconds") or []
    joined = "".join(chars)
    if len(chars) != len(starts):
        return []
    # Ignore delivery directions when aligning captions to the original words.
    masked = re.sub(r"\[[^\]]*\]", lambda m: " " * len(m.group()), joined)
    return [(m.group(), starts[m.start()]) for m in re.finditer(r"\S+", masked)]
