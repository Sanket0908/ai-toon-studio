"""Create a cartoon episode from a starter template or an AI-written topic."""
import argparse
import copy
import json
import re
import subprocess
import sys
from datetime import date
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "engines"))
sys.path.insert(0, str(ROOT / "engines" / "canvas"))


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--topic", help="Generate a bilingual draft using the free Gemini API")
    group.add_argument("--template", action="store_true", help="Create an editable starter script offline")
    parser.add_argument("--slug", help="Short English folder name")
    parser.add_argument("--category", default="", help="Category under videos/, such as kids/cats")
    parser.add_argument("--aspect", choices=["9:16", "16:9"], default="9:16")
    parser.add_argument("--lang", choices=["en", "hi"], action="append")
    args = parser.parse_args()
    category = args.category.strip("/")
    if category and not all(re.fullmatch(r"[a-z0-9][a-z0-9_-]*", p) for p in category.split("/")):
        parser.error("--category must contain lowercase folder names separated by /")

    template = json.loads((ROOT / "engines" / "canvas" / "template.json").read_text())
    config = json.loads((ROOT / "config" / "cartoon.json").read_text())
    languages = args.lang or ["en", "hi"]
    script = copy.deepcopy(template)

    if args.topic:
        from common.gemini import generate_json

        choices = {key: config[key] for key in [
            "backgrounds", "props", "actions", "emotions", "effects", "music", "visualEffects"
        ]}
        choices["characters"] = list(config["characters"])
        rules = (ROOT / "config" / "story_rules.md").read_text()
        kids = category.startswith("kids")
        audience = "children aged 4 to 10" if kids else "teens and adults"
        length = "16 to 32 seconds" if kids else "30 to 45 seconds"
        format_name = "kids and characters" if kids else "character story"
        prompt = f"""Write an original animated story that a viewer would finish and replay.
Topic: {args.topic}
Audience: {audience}
Format: {format_name}
Write 6 to 8 short scenes totaling about {length}.

Follow these story rules exactly:
{rules}

The story needs a wrong first guess, a visible clue, a personal cost, and a reveal that uses the clue.
Open on a face or body already moving. State the odd action as a plain fact.
Hold the real reason until late. Do not end with a moral, a proverb, or a summary of the feeling.
{"Invite children to count, guess, clap, or make a sound once, then pay it off." if kids else "Keep the hidden reason alive until the last two shots."}
Use simple natural English and natural Hindi in Devanagari.
Write numbers as words for narration. Keep scientific claims accurate and label fictional events.
Use only the available visual assets below. Choose visuals that clearly match each narration line.
Use at most 3 actors and 3 props per scene. Vary backgrounds and character actions.
The first shot must show movement or a problem already happening.

Available assets and values:
{json.dumps(choices)}

Return a JSON object following this example structure:
{json.dumps(template, ensure_ascii=False)}

Each shot must contain narration for: {", ".join(languages)}.
speaker is narrator or one of the characters. mood is music. effect is a sound effect.
stage.fx is a visual effect. Include sources only if you know the authoritative URLs.
"""
        generated = generate_json(prompt, temperature=0.8)
        if not isinstance(generated, dict):
            raise SystemExit("Story generation did not return a JSON object.")
        from story_check import problems
        issues = problems(generated)
        if issues:
            repair = prompt + "\nRewrite the story and fix every problem:\n- " + "\n- ".join(issues)
            generated = generate_json(repair, temperature=0.6)
            issues = problems(generated) if isinstance(generated, dict) else ["Story repair failed."]
        if issues:
            raise SystemExit("Story still failed the quality check:\n- " + "\n- ".join(issues))
        script = generated

    script.update({
        "format": "canvas_cartoon",
        "film": "story",
        "aspect": args.aspect,
        "languages": languages,
        "status": "draft_awaiting_approval",
        "animation": "enhanced",
    })
    # Keep generation limited to the free local voice engine.
    script.pop("voices", None)
    script.pop("characterVoices", None)

    slug = args.slug or args.topic or script.get("title", "cartoon")
    slug = re.sub(r"[^a-z0-9]+", "-", slug.lower()).strip("-")[:50].strip("-") or "cartoon"
    base = f"{date.today()}-{slug}"
    if category:
        base = f"{category}/{base}"
    video_id = base
    suffix = 2
    while (ROOT / "videos" / video_id).exists():
        video_id = f"{base}-{suffix}"
        suffix += 1
    script["id"] = video_id
    cameras = ["punch", "wide", "left", "right", "punch", "wide", "left", "right"]
    if isinstance(script.get("shots"), list):
        for i, shot in enumerate(script["shots"], 1):
            if isinstance(shot, dict):
                shot["n"] = i
                shot.setdefault("camera", cameras[(i - 1) % len(cameras)])

    validation = subprocess.run(
        ["node", "-e",
         "const fs=require('fs');try{require(process.argv[1]).validate(JSON.parse(fs.readFileSync(0,'utf8')));}catch(e){console.error(e.message);process.exit(1)}",
         str(ROOT / "engines" / "canvas" / "stage.cjs")],
        input=json.dumps(script, ensure_ascii=False), text=True, capture_output=True, cwd=ROOT,
    )
    if validation.returncode:
        raise SystemExit(f"Invalid script; no episode was created.\n{validation.stderr}")

    folder = ROOT / "videos" / video_id
    folder.mkdir(parents=True, exist_ok=False)
    (folder / "script.json").write_text(json.dumps(script, ensure_ascii=False, indent=2) + "\n")
    print(f"Created videos/{video_id}/script.json")
    print(f"Preview: npm run cartoon -- {video_id} --preview")
    print(f"After reviewing the script: npm run cartoon -- {video_id} --approve")


if __name__ == "__main__":
    main()
