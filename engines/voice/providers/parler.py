from functools import lru_cache
from pathlib import Path

import soundfile as sf
import torch

MODEL_ID = "ai4bharat/indic-parler-tts"


@lru_cache(maxsize=1)
def _load():
    from parler_tts import ParlerTTSForConditionalGeneration
    from transformers import AutoTokenizer

    device = "mps" if torch.backends.mps.is_available() else "cpu"
    model = ParlerTTSForConditionalGeneration.from_pretrained(MODEL_ID).to(device)
    tokenizer = AutoTokenizer.from_pretrained(MODEL_ID)
    description_tokenizer = AutoTokenizer.from_pretrained(model.config.text_encoder._name_or_path)
    return model, tokenizer, description_tokenizer, device


def synthesize(text: str, voice: dict, lang: str, out_wav: Path) -> None:
    model, tokenizer, description_tokenizer, device = _load()
    description = description_tokenizer(voice["description"], return_tensors="pt").to(device)
    prompt = tokenizer(text, return_tensors="pt").to(device)
    torch.manual_seed(voice.get("seed", 7))
    generation = model.generate(
        input_ids=description.input_ids,
        attention_mask=description.attention_mask,
        prompt_input_ids=prompt.input_ids,
        prompt_attention_mask=prompt.attention_mask,
    )
    sf.write(out_wav, generation.cpu().numpy().squeeze(), model.config.sampling_rate)
