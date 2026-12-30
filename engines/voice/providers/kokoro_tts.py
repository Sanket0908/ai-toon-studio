from functools import lru_cache
from pathlib import Path

import numpy as np
import soundfile as sf

SAMPLE_RATE = 24000


@lru_cache(maxsize=None)
def _pipeline(lang_code: str):
    from kokoro import KPipeline

    return KPipeline(lang_code=lang_code, repo_id="hexgrad/Kokoro-82M")


def synthesize(text: str, voice: dict, lang: str, out_wav: Path) -> None:
    # Voice ids are prefixed by accent: a=American, b=British, h=Hindi (e.g. am_michael, bf_emma, hm_omega).
    pipeline = _pipeline(voice["voice"][0])
    chunks = [audio for _, _, audio in pipeline(text, voice=voice["voice"], speed=voice.get("speed", 1.0))]
    sf.write(out_wav, np.concatenate(chunks), SAMPLE_RATE)
