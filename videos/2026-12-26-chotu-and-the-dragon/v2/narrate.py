import json
import re
import subprocess
from pathlib import Path

import requests

V2 = Path(__file__).resolve().parent
VIDEO = V2.parent
ROOT = VIDEO.parents[1]


def env():
    result = {}
    for line in (ROOT / ".env").read_text().splitlines():
        if m := re.match(r"\s*([A-Z_]+)\s*=(.*)$", line):
            result[m[1]] = m[2].strip().strip("'\"").strip()
    return result


def main():
    script = json.loads((VIDEO / "script_v2.json").read_text())
    key = env()["ELEVENLABS_API_KEY"]
    shots = script["shots"]
    for lang in ("en", "hi"):
        out = V2 / "audio" / lang
        out.mkdir(parents=True, exist_ok=True)
        for i, shot in enumerate(shots):
            path = out / f"{shot['n']:02d}.mp3"
            if path.exists():
                continue
            body = {
                "text": shot["narration"][lang],
                "model_id": "eleven_multilingual_v2",
                "voice_settings": {
                    "stability": 0.42,
                    "similarity_boost": 0.8,
                    "style": 0.3,
                    "use_speaker_boost": True,
                },
            }
            if i:
                body["previous_text"] = shots[i - 1]["narration"][lang]
            if i + 1 < len(shots):
                body["next_text"] = shots[i + 1]["narration"][lang]
            r = requests.post(
                "https://api.elevenlabs.io/v1/text-to-speech/JBFqnCBsd6RMkjVDRZzb",
                headers={"xi-api-key": key},
                json=body,
                timeout=120,
            )
            if not r.ok:
                raise SystemExit(f"{lang} {shot['n']}: {r.status_code} {r.text[:400]}")
            path.write_bytes(r.content)
            d = subprocess.check_output(
                ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                text=True,
            ).strip()
            print(f"[narrate] {lang} {shot['n']:02d} {float(d):.2f}s", flush=True)


if __name__ == "__main__":
    main()
