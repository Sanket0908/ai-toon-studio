import os
import subprocess
import tempfile
from pathlib import Path

import requests

API = "https://api.elevenlabs.io/v1/text-to-speech/{voice_id}?output_format=mp3_44100_128"


def available() -> bool:
    return bool(os.environ.get("ELEVENLABS_API_KEY"))


def synthesize(text: str, voice: dict, lang: str, out_wav: Path) -> None:
    response = requests.post(
        API.format(voice_id=voice["voice_id"]),
        headers={"xi-api-key": os.environ["ELEVENLABS_API_KEY"]},
        json={
            "text": text,
            "model_id": voice.get("model", "eleven_multilingual_v2"),
            "voice_settings": {"stability": 0.35, "similarity_boost": 0.8, "style": 0.55},
        },
        timeout=120,
    )
    response.raise_for_status()
    with tempfile.TemporaryDirectory() as tmp:
        mp3 = Path(tmp) / "eleven.mp3"
        mp3.write_bytes(response.content)
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), str(out_wav)], check=True)
