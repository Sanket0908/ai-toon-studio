# Tooniverse · AI Toon Studio

A local-first production workspace for animated Shorts and longer stories. Every episode has its own folder and carries its own script, artwork, audio, raw clips and final exports. Reuse the existing engines rather than recreating a video pipeline for each episode.

## Project map

```text
ai-toon-studio/
├── README.md          Start here
├── docs/              Roadmap and production workflow
├── scripts/           Lightweight project utilities
├── config/            Audiences, characters, prompts and story rules
├── engines/           Research, ideas, voice and video generation engines
│   ├── audience/
│   ├── common/
│   ├── ideas/
│   ├── trends/
│   ├── canvas/        Free local 2D cartoon engine driven by scene scripts
│   ├── blender/       Dedicated local 3D character/scene/renderer engine
│   ├── ai_video/      Experimental local image-to-video (Apple MLX)
│   ├── video/
│   └── voice/
├── src/               Remotion compositions, scenes and reusable UI
├── assets/            Reusable character reference material (source art)
├── public/assets/     Assets served by the Remotion preview
├── trends/            Dated research reports and source data
└── videos/            One self-contained folder per episode
```

Environment files, installed dependencies and Python virtual environments belong at the root but are not production assets. Keep credentials private; never copy them into a video folder.

## Find work and exports

From the project root:

```bash
python3 scripts/video_catalog.py
python3 scripts/video_catalog.py --status rendered
python3 scripts/video_catalog.py --status draft
```

The catalog reads the current contents of `videos/`; it never moves or modifies a file. A rendered item has a local export, not necessarily a reviewed or published video.

## Common commands

| Task | Command |
| --- | --- |
| Preview the animation studio | `npm run studio` |
| Research trends | `npm run trends` |
| Create original story ideas | `.venv/bin/python engines/ideas/story.py --help` |
| Create short visual story ideas | `.venv/bin/python engines/ideas/micro.py --help` |
| Generate voice and timing | `npm run voice -- <episode-id> --lang en` |
| Create a new cartoon script | `npm run cartoon:new -- --topic "Why is Mars red?"` |
| Build a free local 2D cartoon | `npm run cartoon -- <episode-id>` |
| Render animated English dialogue | `npm run render -- <episode-id> en` |
| Assemble generated visual clips | `npm run assemble -- <episode-id>` |
| List local Blender scenes | `npm run blender -- --list-scenes` |
| Preview a local Blender scene | `npm run blender -- kitten_bubble <episode-id> --preview` |
| Render original Blender animation | `npm run blender -- kitten_bubble <episode-id>` |

Idea-generation and trend commands may require API credentials and have provider quotas. Existing renders can be reviewed without regenerating them. Use the intended format and language for each episode.

- [Local 2D cartoon engine guide](engines/canvas/README.md)
- [Animation formats](docs/FORMATS.md)
- [Local Blender engine guide](engines/blender/README.md)
- [Experimental local AI video engine](engines/ai_video/README.md) (model download and benchmark required)
- [Daily production workflow](docs/PRODUCTION.md)
- [Original project roadmap](docs/PLAN.md)
