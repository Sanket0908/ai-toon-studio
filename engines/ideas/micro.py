"""Micro-story engine: N single-clip (≤15s) stories for AI video, critiqued, one video folder each."""

import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "engines"))

from common.gemini import generate_json  # noqa: E402

PROMPT = """You write viral 15-second silent animated YouTube Shorts in Pixar/Disney 3D style, like these real hits:
"Daddy Fights Shark to Save a Kitten" (136M views), "Poor kitten has the Transformer" (154M), "CUTE AI cat evolution" (160M),
"Poor Cat Was Laughed At, Earns Money to Buy a School Uniform" (95M), "Dadaji Ka Mango Tree" (701M).

Write {n} DIFFERENT micro-stories. Mix: {mix}

MICRO-STORY RULES (a single continuous 15-second AI video clip):
- ONE location, max 2-3 characters, ONE simple arc: situation → problem → surprising/emotional payoff.
- Readable with sound off in one viewing. No backstory that needs explaining, no time skips, no montage.
- Frame one is already moving: a face or body mid-action. Second 0-2 must already be visually striking.
- Open on one odd, unfinished action. Hide the reason. Pay it off in the last 4 seconds.
- Payoff in the last 4 seconds must be a clear emotional release: triumph, wholesome reveal, or funny twist.
- End on a picture that can lead back into the opening. No moral, proverb, or subscribe line.
- Big exaggerated facial emotions. Family-friendly for everyone, not child-directed. No real brands/people, no gore.
- Avoid generic kindness where a stranger simply hands over help and everyone smiles. Avoid twists with no clue.
- video_prompt: 90-140 words, present tense, describe in order what happens in the first ~5s, middle ~5s, last ~5s,
  plus camera movement, lighting, mood. Mention "Pixar style 3D animation". Vertical 9:16 framing.
- If the hero is Chotu the kitten, write "the orange tabby kitten from <IMAGE_0>" and set uses_reference=true.

Return JSON: {{"stories": [{{
 "slug": "short-kebab-case",
 "hero": "...",
 "uses_reference": true/false,
 "title": "YouTube title, curiosity + emotion, ≤70 chars, 1-2 emojis, ends with #shorts",
 "hook_text": "on-screen line ≤6 words + 1 emoji",
 "video_prompt": "...",
 "description": "2 short lines + 5 hashtags",
 "tags": ["8-12 tags"],
 "self_score": {{"clarity": n, "hook": n, "payoff": n}}
}}]}}"""

CRITIC = """You are a ruthless Shorts editor. For each micro-story, score 1-10 clarity (fully understood in one silent
15s viewing), hook (first 2s), payoff (satisfying last 4s). Rewrite any story scoring under 8 on any axis so it would
score 9+. Keep the same JSON fields. Return JSON: {{"stories": [...all stories, improved...], "scores": [{{"slug": "...", "clarity": n, "hook": n, "payoff": n}}]}}

Stories:
{stories}"""


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("-n", type=int, default=10)
    parser.add_argument("--mix", default="4 episodes of Chotu the poor orange tabby kitten (recurring hero), "
                                         "2 heroic animal parent rescues, 2 cute baby animal funny twists, 2 wholesome reveal stories")
    parser.add_argument("--reference", default="assets/characters/kitten/ref.jpg")
    args = parser.parse_args()

    stories = generate_json(PROMPT.format(n=args.n, mix=args.mix))["stories"]
    reviewed = generate_json(CRITIC.format(stories=json.dumps(stories, ensure_ascii=False, indent=1)), 0.4)
    scores = {s["slug"]: s for s in reviewed.get("scores", [])}

    for i, story in enumerate(reviewed["stories"], 1):
        slug = re.sub(r"[^a-z0-9-]+", "-", story["slug"].lower()).strip("-")[:40]
        video_id = f"{date.today()}-{i:02d}-{slug}"
        video_dir = ROOT / "videos" / video_id
        (video_dir / "raw").mkdir(parents=True, exist_ok=True)
        script = {
            "id": video_id,
            "audience": "all_ages_visual",
            "format": "ai_video_micro",
            "series": "kitten-chotu" if story.get("uses_reference") else None,
            "art": {"reference": args.reference if story.get("uses_reference") else None},
            **story,
            "review": scores.get(story["slug"]),
        }
        (video_dir / "script.json").write_text(json.dumps(script, ensure_ascii=False, indent=2))
        s = script["review"] or story.get("self_score", {})
        print(f"[micro] {video_id} | {s.get('clarity')}/{s.get('hook')}/{s.get('payoff')} | {story['title']}")


if __name__ == "__main__":
    main()
