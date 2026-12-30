"""Story engine: write candidate stories for an audience, critique them, save the best as a new video folder."""

import argparse
import json
import re
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "engines"))

from audience import segments  # noqa: E402
from common.gemini import generate_json  # noqa: E402

sys.path.insert(0, str(ROOT / "engines" / "canvas"))
from story_check import candidate_problems  # noqa: E402

RULES = (ROOT / "config" / "story_rules.md").read_text()
MIN_SCORE = 8.0

WRITE_PROMPT = """You are the head writer of an animated Shorts channel.
Write stories people finish because they need to know what the hidden clue means.

Audience: {audience_label}
Tone: {tone}
Themes to draw from: {themes}
Dialogue style: {dialogue}
Series / recurring hero: {hero}
Extra direction: {direction}

Follow these rules exactly:
{rules}

Each candidate must contain a wrong first guess, one visible clue, a personal cost, and a reveal that uses that clue.
Open on a face already doing one odd, unfinished action, stated as a plain fact.
Hold the real reason until after about two thirds of the shots.
Do not end with a moral, proverb, slogan, or subscribe line. Do not copy a famous plot.
The last action should make the opening image feel different, so a replay is rewarding.

Write {n} DIFFERENT story candidates. Return JSON:
{{"candidates": [{{
  "title": "...",
  "logline": "one sentence: hero wants X because Y, but Z",
  "hook_text": "on-screen hook line",
  "shots": [{{
    "beat": "HOOK|WHY|OBSTACLE|LOW|TURN|PAYOFF",
    "seconds": 6-10,
    "action": "one clear visual action, what the viewer sees",
    "emotion": "hero's emotion",
    "caption": "optional ≤4 words or empty",
    "sound": "music mood + key sound effect"
  }}]
}}]}}"""

CRITIC_PROMPT = """You are a ruthless YouTube Shorts story editor. Score each candidate 1-10 on:
clarity (understandable with sound off, cause→effect, no jumps), emotion (do we care, is the low point strong),
payoff (the clue pays off, the ending is an action, the opening looks different on replay), hook (first 3 seconds stop the scroll), originality.
Reject stories that are flat, preachy, or weird: a lecture ending, a twist with no clue, or a problem that solves itself.
Rules the stories must follow:
{rules}

Candidates:
{candidates}

Return JSON: {{"reviews": [{{"index": 0, "clarity": n, "emotion": n, "payoff": n, "hook": n, "originality": n,
"overall": n, "problems": ["..."], "fix": "concrete rewrite suggestion"}}]}}"""

REVISE_PROMPT = """Rewrite this story to fix every problem listed, keeping what works. Follow the rules exactly.
Rules:
{rules}

Story:
{story}

Editor notes:
{notes}

Return the improved story as JSON with the same fields (title, logline, hook_text, shots)."""


def slugify(text: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", text.lower()).strip("-")[:40]


def critique(stories: list[dict]) -> list[dict]:
    reviews = generate_json(CRITIC_PROMPT.format(rules=RULES, candidates=json.dumps(stories, ensure_ascii=False, indent=1)), 0.3)["reviews"]
    return sorted(reviews, key=lambda r: r["overall"], reverse=True)


def write_story(audience_key: str, hero: str, direction: str, n: int) -> tuple[dict, dict]:
    seg = segments.AUDIENCES[audience_key]
    candidates = generate_json(WRITE_PROMPT.format(
        audience_label=seg["label"], tone=seg["tone"], themes=", ".join(seg["themes"]),
        dialogue=seg["dialogue"], hero=hero, direction=direction or "none", rules=RULES, n=n,
    ))["candidates"]
    reviews = critique(candidates)
    best_review = reviews[0]
    story = candidates[best_review["index"]]
    print(f"[story] best of {len(candidates)}: {best_review['overall']}/10 — {story['title']}")

    for round_ in range(2):
        issues = candidate_problems(story)
        if best_review["overall"] >= MIN_SCORE and not issues:
            break
        notes = dict(best_review)
        if issues:
            notes["local_problems"] = issues
        story = generate_json(REVISE_PROMPT.format(rules=RULES, story=json.dumps(story, ensure_ascii=False, indent=1),
                                                   notes=json.dumps(notes, ensure_ascii=False)), 0.6)
        best_review = critique([story])[0]
        print(f"[story] revision {round_ + 1}: {best_review['overall']}/10")
    leftover = candidate_problems(story)
    if leftover:
        raise SystemExit("Story still failed the quality check:\n- " + "\n- ".join(leftover))
    return story, best_review


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--audience", default="all_ages_visual")
    parser.add_argument("--hero", default="new hero")
    parser.add_argument("--series", default=None)
    parser.add_argument("--reference", default=None, help="character reference image to reuse")
    parser.add_argument("--direction", default="")
    parser.add_argument("-n", type=int, default=4)
    args = parser.parse_args()

    story, review = write_story(args.audience, args.hero, args.direction, args.n)
    video_id = f"{date.today()}-{slugify(story['title'])}"
    video_dir = ROOT / "videos" / video_id
    (video_dir / "raw").mkdir(parents=True, exist_ok=True)
    (video_dir / "art").mkdir(exist_ok=True)
    script = {
        "id": video_id,
        "audience": args.audience,
        "format": "ai_video",
        "series": args.series,
        "hero": args.hero,
        "art": {"reference": args.reference},
        **story,
        "review": review,
    }
    (video_dir / "script.json").write_text(json.dumps(script, ensure_ascii=False, indent=2))
    print(f"[story] saved videos/{video_id}/script.json")


if __name__ == "__main__":
    main()
