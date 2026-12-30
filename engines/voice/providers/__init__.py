"""Each provider exposes: synthesize(text: str, voice: dict, lang: str, out_wav: Path) -> None."""

from importlib import import_module

_MODULES = {
    "edge": "edge",
    "kokoro": "kokoro_tts",
    "kitten": "kitten_local",
    "parler": "parler",
    "elevenlabs": "elevenlabs",
}


def get_provider(name: str):
    if name not in _MODULES:
        raise ValueError(f"unknown voice provider: {name}")
    return import_module(f"{__name__}.{_MODULES[name]}")
