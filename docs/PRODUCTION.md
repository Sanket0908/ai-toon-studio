# Production workflow

## 1. Create one episode

Use a unique, descriptive folder name: `YYYY-MM-DD[-NN]-short-slug`. Keep the existing folder ID when an episode has started; the engines use it as their lookup key.

For new Canvas cartoons, distribute episodes into categories: `videos/kids/<category>/`, `videos/teens-adults/<category>/`, or `videos/science/`. Each episode still has its own folder. The Canvas commands accept the full path relative to `videos/`, such as `kids/cats/2026-12-26-cat-king-of-the-jungle`. Existing top-level episodes remain available at their original paths.

**Dialogue animation (Remotion):**

```text
videos/<episode-id>/
├── script.json
├── en/
│   ├── lines/*.mp3
│   ├── timeline.json
│   └── final.mp4
└── hi/                 Optional second language, same layout
```

**Generated visual story:**

```text
videos/<episode-id>/
├── script.json
├── art/               Episode-specific reference artwork
├── raw/               Source video clips, e.g. clip01.mp4
├── final.mp4
└── upload.md          Title, description and tags (when assembled)
```

Do not duplicate existing characters, backgrounds or global settings in each episode unnecessarily. Reusable source material belongs in `assets/`; shared preview assets belong in `public/assets/`; episode-only artwork belongs in that episode.

**Local 2D cartoons (Canvas):**

Create an episode with `npm run cartoon:new -- --topic "your topic"` or `npm run cartoon:new -- --template --slug my-story`. Generated stories follow `config/story_rules.md`: a moving opening, a planted clue, a late reveal, and an action ending. Edit the episode's `script.json`, review it with `npm run cartoon -- <episode-id> --preview`, then render with `npm run cartoon -- <episode-id> --approve`. Each language folder receives the video, cover, subtitles, and upload details. See [the cartoon engine guide](../engines/canvas/README.md).

**Local original 3D animation (Blender):**

```text
videos/<episode-id>/
├── script.json          Story, title, scene and audience notes
├── foley.py / foley.wav Optional original nonmusical sound effects
├── blender-renders/     Unique preview/animation-frame runs
│   └── <timestamp>/
└── final.mp4            Reviewed local export
```

Use `npm run blender -- --list-scenes` to find scene names, then run a key-frame preview before a complete render. The Blender engine lives in `engines/blender/`; scene creation reuses the shared character and geometry kit. No video model or office account is involved. See [engine guide](../engines/blender/README.md).

## 2. Render and review

- Run the voice + render engine for scripts with dialogue, or assemble raw AI-video clips for visual stories.
- Open the final export; check story clarity, timing, audio, correct language, captions, framing and duration.
- Shorts use portrait 9:16; verify that title cards and captions remain readable on a phone.
- Confirm the artwork, sound and other media are cleared for the intended publication. If the video is synthetic, answer YouTube’s disclosure questions accurately.
- Decide audience classification from the actual video and intended audience; do not infer it from animation alone.

## 3. Publish

Prepare a descriptive title, short description and relevant tags, and upload the reviewed export to Tooniverse. Keep the upload draft private until reviewed if appropriate. Record the final YouTube URL and publication date in the episode folder after publishing (for example, in a new `publication.json`).

## 4. Maintain the workspace

- `videos/` is the canonical episode library: keep one folder per episode and distinguish drafts from completed local renders using `python3 scripts/video_catalog.py`.
- `trends/reports/YYYY-MM-DD/` stores scan outputs separately from scripts.
- Keep source media and final renders together until verified publication and backup; do not delete source files to make the tree look cleaner.
- A future archive or date-folder migration must update all engine path lookups consistently and preserve compatibility. Do not relocate active episode folders underneath a running renderer.
