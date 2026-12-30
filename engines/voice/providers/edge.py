import asyncio
import subprocess
import tempfile
from pathlib import Path

import edge_tts


async def _stream(text: str, voice: dict, out_mp3: Path) -> None:
    communicate = edge_tts.Communicate(
        text, voice["voice"], rate=voice.get("rate", "+0%"), pitch=voice.get("pitch", "+0Hz")
    )
    await communicate.save(str(out_mp3))


def synthesize(text: str, voice: dict, lang: str, out_wav: Path) -> None:
    with tempfile.TemporaryDirectory() as tmp:
        mp3 = Path(tmp) / "edge.mp3"
        asyncio.run(_stream(text, voice, mp3))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mp3), str(out_wav)], check=True)
