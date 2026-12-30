# Local Blender 3D engine

Procedural Tooniverse animation, generated entirely on the local Mac. No API accounts, remote AI generation, external models, or music are needed. Blender 5.2.3 on Apple Silicon was verified.

## Entry point

```bash
npm run blender -- --list-scenes
npm run blender -- kitten_bubble 2026-12-26-giant-bubble-gag --preview
npm run blender -- kitten_bubble <new-episode-id>
```

- `--preview` produces the scene's key frames (no full video).
- Full rendering builds a 12-second portrait frame sequence and encodes a local MP4 with FFmpeg.
- `--audio <path>` can supply original/cleared audio; otherwise an existing episode `foley.wav` is used, or the video is silent.
- `--width`, `--height`, `--fps`, and `--samples` override scene defaults. Keep dimensions 9:16. Use 360 × 640 for a quick preview, 720 × 1280 for the regular bubble scene.
- Every invocation creates a fresh `videos/<id>/blender-renders/<timestamp>/` for previews, frames and render metadata. The first final is `videos/<id>/final.mp4`; subsequent renders are kept in their unique run folder, never overwritten.

## Engine layout

```text
engines/blender/
├── README.md
├── render.py                  Command-line coordinator (Blender → FFmpeg)
├── kit.py                     Reusable materials, geometry, characters, lights
├── scenes/
│   ├── kitten_garden.py       Original kitten/ladybug storyboard and rendering
│   └── kitten_bubble.py       Refined soap-bubble slapstick scene
└── legacy-source/             Original standalone engine sources, preserved
```

Old direct Blender entry points in `engines/video/blender_kitten_garden.py` and `engines/video/blender_kitten_bubble.py` remain compatibility wrappers. Existing episode folders and rendered exports remain unchanged.

## Adding a new scene

Create a scene module under `scenes/`: initialize `kit`, reuse the modeled characters and geometry, then define original scene props, camera, expressions, and time-based animation. Add a profile to `render.py`. Keep episode-specific script notes, audio, and exports under its episode folder. Preview and inspect a few storyboard frames; then render and review the actual motion before uploading.

This engine makes intentional stylized 3D animation, not photorealistic fur or video-model output. No publishing is automated by this renderer.
