"""Assembler for AI-video formats: raw/clip*.mp4 -> final.mp4 (1080x1920, hook text) + upload.md."""

import argparse
import json
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
FONT = "/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf"
EMOJI_FREE = str.maketrans("", "", "".join(chr(c) for c in range(0x1F000, 0x1FAFF)) + "\u2600\u2764\ufe0f")


def escape(text: str) -> str:
    return text.replace("\\", "\\\\").replace("'", "\u2019").replace(":", "\\:").replace("%", "\\%")


def assemble(video_dir: Path) -> None:
    script = json.loads((video_dir / "script.json").read_text())
    clips = sorted((video_dir / "raw").glob("clip*.mp4"))
    if not clips:
        print(f"[assemble] {video_dir.name}: no clips in raw/, skipping")
        return

    with tempfile.TemporaryDirectory() as tmp:
        joined = Path(tmp) / "joined.mp4"
        if len(clips) == 1:
            joined = clips[0]
        else:
            listing = Path(tmp) / "list.txt"
            listing.write_text("".join(f"file '{c}'\n" for c in clips))
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(listing),
                            "-c:v", "libx264", "-crf", "16", "-c:a", "aac", str(joined)], check=True)

        hook = escape(script.get("hook_text", "").translate(EMOJI_FREE).strip())
        filters = [
            "scale=1080:1920:flags=lanczos",
            "unsharp=5:5:0.6",
            f"drawtext=fontfile='{FONT}':text='{hook}':fontsize=68:fontcolor=white:borderw=7:bordercolor=black"
            f":x=(w-text_w)/2:y=230:enable='lt(t,4.5)'",
        ]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(joined), "-vf", ",".join(filters),
                        "-c:v", "libx264", "-crf", "18", "-preset", "slow", "-pix_fmt", "yuv420p",
                        "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", str(video_dir / "final.mp4")], check=True)

    upload = [
        f"# {script['title']}", "",
        "## Title", script["title"], "",
        "## Description", script.get("description", ""), "",
        "## Tags", ", ".join(script.get("tags", [])), "",
        "## Settings",
        "- Audience: **No, it's not made for kids**",
        "- Altered or synthetic content: **Yes** (AI-generated animation)",
        "- Instagram: post as Reel with the same caption",
    ]
    (video_dir / "upload.md").write_text("\n".join(upload) + "\n")
    print(f"[assemble] {video_dir.name}: final.mp4 + upload.md")


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("video_ids", nargs="+", help="video folder names, or a date prefix like 2026-12-26-0")
    args = parser.parse_args()
    for pattern in args.video_ids:
        for video_dir in sorted((ROOT / "videos").glob(f"{pattern}*")):
            assemble(video_dir)


if __name__ == "__main__":
    main()
