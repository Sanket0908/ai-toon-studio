# Experimental local AI video engine

Uses **LTX-2.3 Q4** with the Apple MLX port (dgrauet/ltx-2-mlx). The runtime is isolated and the weights are local, not an API. This is an experimental alternative to the existing Blender and Remotion engines; Grok-level quality is not established. The runtime commit is recorded by `git -C runtime rev-parse HEAD`.

On M1 Pro 16 GB, run very short draft clips, use low-memory streaming, avoid concurrent heavy workloads, and allow generous disk headroom. Do not download the entire model repo: it contains multiple large alternative checkpoints. `download_models.py` selects only what the silent distilled model needs. Its preflight reserves 6 GiB. Use personal project only, no authentication or office account. Model license is `models/ltx/LICENSE`.

From project root:

```sh
engines/ai_video/.venv/bin/python engines/ai_video/download_models.py
python3 engines/ai_video/generate.py kitten-ai-benchmark --image assets/characters/kitten/ref.jpg --prompt 'The kitten blinks, its ears twitch, it looks curiously toward the camera. Soft cinematic lighting. Static camera.' --dry-run
```

Remove `--dry-run` to generate once the download is complete. Per-shot exports live in `videos/<episode>/ai_video_runs/<timestamp>/clip.mp4`. The result is silent; assemble approved original sound separately. Inspect the motion, identity, detail, and artifacts before publishing. No auto-upload.
