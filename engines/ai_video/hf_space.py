"""Call public Hugging Face Gradio spaces and download generated media."""

import json
import mimetypes
import re
import urllib.error
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def token() -> str:
    for line in (ROOT / ".env").read_text().splitlines():
        if m := re.match(r"\s*HF_TOKEN\s*=(.*)$", line):
            return m[1].strip().strip("'\"").strip()
    return ""


def request(url: str, data=None, headers=None, timeout=180):
    h = {"Authorization": f"Bearer {token()}", **(headers or {})}
    return urllib.request.urlopen(urllib.request.Request(url, data=data, headers=h), timeout=timeout)


def upload(host: str, path: Path) -> dict:
    boundary = uuid.uuid4().hex
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    body = (
        f"--{boundary}\r\nContent-Disposition: form-data; name=\"files\"; filename=\"{path.name}\"\r\n"
        f"Content-Type: {mime}\r\n\r\n"
    ).encode() + path.read_bytes() + f"\r\n--{boundary}--\r\n".encode()
    with request(f"{host}/gradio_api/upload", body, {"Content-Type": f"multipart/form-data; boundary={boundary}"}) as r:
        remote = json.load(r)[0]
    return {"path": remote, "orig_name": path.name, "meta": {"_type": "gradio.FileData"}}


def call(host: str, endpoint: str, data: list, timeout=300):
    try:
        with request(
            f"{host}/gradio_api/call/{endpoint}",
            json.dumps({"data": data}).encode(),
            {"Content-Type": "application/json"},
        ) as r:
            event = json.load(r)["event_id"]
        kind = None
        with request(f"{host}/gradio_api/call/{endpoint}/{event}", timeout=timeout) as r:
            for raw in r:
                line = raw.decode().strip()
                if line.startswith("event:"):
                    kind = line[6:].strip()
                elif line.startswith("data:"):
                    payload = line[5:].strip()
                    if kind == "complete":
                        return json.loads(payload)
                    if kind == "error":
                        raise RuntimeError(f"{host}: {payload}")
    except urllib.error.HTTPError as e:
        raise RuntimeError(f"{host}: HTTP {e.code} {e.read()[:500]!r}") from None
    raise RuntimeError(f"{host}: stream ended without a result")


def find_url(obj):
    if isinstance(obj, dict):
        if obj.get("url"):
            return obj["url"]
        for key in ("video", "image"):
            if key in obj and (url := find_url(obj[key])):
                return url
    if isinstance(obj, list):
        for item in obj:
            if url := find_url(item):
                return url
    return None


def download(result, out: Path) -> Path:
    url = find_url(result)
    if not url:
        raise RuntimeError(f"No media returned: {str(result)[:500]}")
    out.parent.mkdir(parents=True, exist_ok=True)
    with request(url) as r:
        out.write_bytes(r.read())
    return out
