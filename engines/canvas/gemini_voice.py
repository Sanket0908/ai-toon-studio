"""Expressive narration through the Gemini API."""
import base64
import sys
import time
from pathlib import Path

import requests

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "engines"))
from common import gemini

_last_request = 0.0


def synthesize(text, voice, lang, raw):
    language = {"hi": "natural conversational Hindi", "en": "natural conversational English"}[lang]
    style = (
        f"{language}, {voice.get('delivery', 'warm and natural')}. "
        "Realistic, subtle acting at a normal speaking volume and a fluid pace."
    )
    body = {
        "model": voice.get("model", "gemini-3.8-flash-tts"),
        "input": [{
            "type": "user_input",
            "content": [{
                "type": "text",
                "text": text,
                "annotations": [{"type": "speech_metadata", "style": style}],
            }],
        }],
        "response_format": {"type": "audio"},
        "generation_config": {"speech_config": [{"voice": voice["voice"]}]},
    }
    global _last_request
    for attempt in range(5):
        wait = 8 - (time.monotonic() - _last_request)
        if wait > 0:
            time.sleep(wait)
        _last_request = time.monotonic()
        response = requests.post(
            "https://generativelanguage.googleapis.com/v1beta/interactions",
            headers={"x-goog-api-key": gemini._api_key()},
            json=body, timeout=90,
        )
        if response.status_code == 429 and "per day" in response.text.lower():
            raise RuntimeError("Gemini daily speech quota is exhausted for this model")
        if response.status_code in (429, 500, 502, 503, 504) and attempt < 4:
            time.sleep(15 * (attempt + 1))
            continue
        if not response.ok:
            raise RuntimeError(f"Gemini speech generation failed ({response.status_code})")
        for step in response.json().get("steps", []):
            if step.get("type") == "model_output":
                for content in step.get("content", []):
                    if content.get("type") == "audio" and content.get("data"):
                        data = base64.b64decode(content["data"])
                        if data[:4] == b"RIFF":
                            Path(raw).write_bytes(data)
                        else:
                            import soundfile as sf
                            import numpy as np
                            sf.write(raw, np.frombuffer(data, dtype="<i2"), 24000)
                        return []
        raise RuntimeError("Gemini returned no speech audio")
    raise RuntimeError("Gemini speech generation failed")
