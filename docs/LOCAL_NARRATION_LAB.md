# Local expressive narration lab

The target is expressive, native Hindi and English children's storytelling without a cloud API or recurring fee. ElevenLabs' own weights and training pipeline are proprietary; this is an independent implementation using publicly available models, not a reproduction of that proprietary system.

## Design

1. The existing canvas script supplies the text, speaker, mood and action.
2. A speech director chooses emotional intensity and guidance per story beat, normalizes Hindi punctuation and leaves intentional pauses.
3. Chatterbox Multilingual V3 predicts speech tokens conditioned on text, voice identity and emotional intensity; the acoustic decoder creates speech audio.
4. Existing canvas audio processing will align speech to the animation, mix original background music and sound effects, and normalize loudness. Existing videos remain untouched during evaluation.

The [upstream Chatterbox implementation](https://github.com/resemble-ai/chatterbox) and [MLX V3 weights](https://huggingface.co/mlx-community/chatterbox-multilingual-v3) are MIT licensed. The model's bundled default voice is used for the initial test. No ElevenLabs narration is used for voice cloning, and no office credentials are accessed. If additional reference voices are needed, use only expressly licensed or consented recordings. The [MLX audio runtime](https://github.com/Neywa-Labs/mlx-audio) targets Apple Silicon.

The experiment does not change production voice settings. It is not yet validated for quality or speed. After the downloads complete, run:

```sh
engines/voice/runtime/chatterbox-v3/venv/bin/python engines/voice/chatterbox_lab.py
```

Listen to the three short Hindi performance samples and compare them to the existing published narration. Only after approval should we integrate the new provider into canvas and regenerate the 12 videos, preserving the previous revisions.
