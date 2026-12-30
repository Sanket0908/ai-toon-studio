#!/usr/bin/env python3
"""Read-only inventory of Tooniverse episode source folders and local exports."""

import argparse
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VIDEO_ROOT = ROOT / "videos"


def episode_info(folder: Path):
    script = folder / "script.json"
    if not script.is_file():
        return None
    try:
        data = json.loads(script.read_text(encoding="utf-8"))
        if not isinstance(data, dict):
            raise ValueError("script must be a JSON object")
    except (OSError, ValueError) as exc:
        return {"id": folder.name, "title": f"[script unreadable: {exc}]",
                "status": "invalid", "exports": []}

    direct = folder / "final.mp4"
    localized = sorted(folder.glob("*/final.mp4"))
    exports = [
        str(path.relative_to(folder))
        for path in [direct, *localized]
        if path.is_file() and path.stat().st_size > 0
    ]
    if exports:
        status = "rendered"
    elif any((folder / "raw").glob("clip*.mp4")) or any(folder.glob("*/timeline.json")):
        status = "in-progress"
    else:
        status = "draft"
    return {"id": folder.relative_to(VIDEO_ROOT).as_posix(), "title": data.get("title") or folder.name,
            "status": status, "exports": exports}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--status", choices=["rendered", "in-progress", "draft", "invalid"])
    parser.add_argument("--json", action="store_true", help="Print structured metadata")
    args = parser.parse_args()
    episodes = []
    folders = []

    def collect(parent):
        for child in parent.iterdir():
            if not child.is_dir() or child.name.startswith("."):
                continue
            if (child / "script.json").is_file():
                folders.append(child)
            else:
                collect(child)

    collect(VIDEO_ROOT)
    for folder in sorted(folders, key=lambda p: (p.name, str(p)), reverse=True):
        if folder.is_dir():
            info = episode_info(folder)
            if info and (not args.status or args.status == info["status"]):
                episodes.append(info)
    if args.json:
        print(json.dumps(episodes, ensure_ascii=False, indent=2))
        return
    for info in episodes:
        print(f"{info['status']:<12} {info['id']}  |  {info['title']}")
        for export in info["exports"]:
            print(f"             {Path('videos') / info['id'] / export}")
    counts = {status: sum(row["status"] == status for row in episodes)
              for status in ("rendered", "in-progress", "draft", "invalid")}
    print("\n" + ", ".join(f"{amount} {status}" for status, amount in counts.items()))
    print("Local export presence only; review and upload status are not inferred.")


if __name__ == "__main__":
    main()
