import json
import os
import re
import time
import urllib.error
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
MODELS = ["gemini-3.8-flash", "gemini-2.5-flash"]
URL = "https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent"


def _api_key() -> str:
    if key := os.environ.get("GEMINI_API_KEY"):
        return key
    for line in (ROOT / ".env").read_text().splitlines():
        if m := re.match(r"\s*GEMINI_API_KEY\s*=(.*)$", line):
            return m[1].strip().strip("'\"").strip()
    raise RuntimeError("GEMINI_API_KEY missing from .env")


def generate_json(prompt: str, temperature: float = 0.9) -> dict:
    body = json.dumps({
        "contents": [{"role": "user", "parts": [{"text": prompt}]}],
        "generationConfig": {"temperature": temperature, "responseMimeType": "application/json"},
    }).encode()
    last_error = None
    for model in MODELS:
        for attempt in range(3):
            request = urllib.request.Request(
                URL.format(model=model), data=body,
                headers={"x-goog-api-key": _api_key(), "Content-Type": "application/json"},
            )
            try:
                with urllib.request.urlopen(request, timeout=180) as response:
                    data = json.load(response)
                return json.loads(data["candidates"][0]["content"]["parts"][0]["text"])
            except urllib.error.HTTPError as e:
                last_error = f"{model}: {e.code} {e.read()[:300]!r}"
                if e.code in (429, 500, 503):
                    time.sleep(4 * (attempt + 1))
                    continue
                break
            except (KeyError, json.JSONDecodeError) as e:
                last_error = f"{model}: bad response {e}"
    raise RuntimeError(f"Gemini failed: {last_error}")
