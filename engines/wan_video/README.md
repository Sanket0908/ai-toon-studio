# Wan VACE local animation engine

A lightweight alternative to the LTX-2.3 engine for precise portrait reference-driven animation. Uses the Apple Silicon build of stable-diffusion.cpp, public Wan2.1 VACE 1.3B Q4_K_M, quantized UMT5 and matching Wan VAE. Selected weights total 5.01 GiB, with SHA-256 verification and resumable downloads. The old LTX model weights were removed with the owner's approval; its code/configuration and the episode assets are preserved.

- `download_resumable.py`: verified only the three selected public weight files, with a 6 GiB reserve.
- `runtime/`: official stable-diffusion.cpp release, SHA-256 checked before execution.
- First target: `videos/2026-12-26-11-chotu-broken-teddy/render_plan.json`. Render a tiny actual-motion preview against its first image, then visually check quality before producing 12 sequential shots. No static pans, no paid APIs, no office account, no automatic YouTube upload until review.
- Upstream documentation: https://github.com/leejet/stable-diffusion.cpp/blob/master/docs/models/wan.md
- Wan VACE model: https://huggingface.co/moonbox-dev/Wan2.1-VACE-1.3B-GGUF (Apache 2.0)
- Text encoder: https://huggingface.co/city96/umt5-xxl-encoder-gguf (Apache 2.0)
