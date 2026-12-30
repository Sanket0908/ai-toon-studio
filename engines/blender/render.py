#!/usr/bin/env python3
"""Launch the local Blender scene engine, optionally prepare a vertical MP4."""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SCENE_ROOT = Path(__file__).resolve().parent / "scenes"
VIDEO_ROOT = ROOT / "videos"
PROFILES = {
    "kitten_garden": {"fps": 18, "width": 540, "height": 960, "samples": 8,
                      "description": "Kitten helps a ladybug in the garden"},
    "kitten_bubble": {"fps": 24, "width": 720, "height": 1280, "samples": 16,
                      "description": "Original polished bubble chase slapstick"},
}

def blender_binary(explicit):
    candidates = [explicit, shutil.which("blender"), "/Applications/Blender.app/Contents/MacOS/Blender"]
    for candidate in candidates:
        if candidate and Path(candidate).is_file():
            return str(Path(candidate).resolve())
    raise SystemExit("Blender not found. Supply --blender /absolute/path/to/Blender")

def command(args):
    print("+", " ".join(str(x) for x in args), flush=True)
    subprocess.run([str(x) for x in args], check=True)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("scene", nargs="?", choices=PROFILES)
    p.add_argument("episode_id", nargs="?", help="Unique folder ID under videos/")
    p.add_argument("--list-scenes", action="store_true")
    p.add_argument("--preview", action="store_true", help="Render scene-defined key frames only")
    p.add_argument("--blender", help="Optional absolute Blender executable")
    p.add_argument("--audio", type=Path, help="Optional existing original or cleared audio; default is episode/foley.wav if present")
    p.add_argument("--width", type=int)
    p.add_argument("--height", type=int)
    p.add_argument("--fps", type=int)
    p.add_argument("--samples", type=int)
    args = p.parse_args()
    if args.list_scenes:
        for name, prof in PROFILES.items():
            print(f"{name:<16} {prof['description']}")
        return
    if not args.scene or not args.episode_id:
        p.error("scene and episode_id are required unless --list-scenes is used")
    if not re.fullmatch(r"[A-Za-z0-9][A-Za-z0-9_-]*", args.episode_id):
        p.error("episode_id must be a single folder name, not a path")
    prof = PROFILES[args.scene]
    width = args.width or prof["width"]
    height = args.height or prof["height"]
    fps = args.fps or prof["fps"]
    samples = args.samples or prof["samples"]
    if any(n <= 0 for n in [width, height, fps, samples]) or width % 2 or height % 2:
        p.error("dimensions must be positive even numbers; fps and samples must be positive")
    if abs(width / height - 9 / 16) > .003:
        p.error("this local Shorts engine expects a vertical 9:16 frame")
    if fps > 48 or width > 1080 or height > 1920 or samples > 64:
        p.error("keep local 3D renders within 1080×1920, 48 fps and 64 samples")
    blender = blender_binary(args.blender)
    ffmpeg = shutil.which("ffmpeg")
    if not args.preview and not ffmpeg:
        p.error("ffmpeg must be installed to encode MP4")
    episode = VIDEO_ROOT / args.episode_id
    episode.mkdir(exist_ok=True)
    stamp = datetime.now().strftime("%Y%m%d-%H%M%S-%f")
    run = episode / "blender-renders" / stamp
    run.mkdir(parents=True, exist_ok=False)
    scene = SCENE_ROOT / f"{args.scene}.py"
    argv = [blender, "--background", "--factory-startup", "--python-exit-code", "17", "--python", scene, "--",
            "--output-dir", run, "--fps", fps, "--width", width, "--height", height, "--samples", samples]
    if args.preview:
        argv.append("--preview")
    command(argv)
    if args.preview:
        previews = sorted(run.glob("preview*/*.png"))
        if not previews or any(not path.stat().st_size for path in previews):
            raise RuntimeError("Blender did not produce complete preview images")
        print(f"Rendered {len(previews)} preview frames: {run}")
        return
    frames = run / "frames"
    total = round(12 * fps)
    for n in range(1, total + 1):
        frame = frames / f"frame_{n:04}.png"
        if not frame.is_file() or not frame.stat().st_size:
            raise RuntimeError(f"Missing frame {frame}")
    audio = args.audio.resolve() if args.audio is not None else episode / "foley.wav"
    if args.audio is not None and not audio.is_file():
        p.error("specified audio file is missing")
    # Preserve any earlier final. A rerender goes beside its unique source frames.
    preferred = episode / "final.mp4"
    output = preferred if not preferred.exists() else run / "final.mp4"
    cmd = [ffmpeg, "-n", "-hide_banner", "-loglevel", "error", "-framerate", fps,
           "-i", frames / "frame_%04d.png"]
    if audio.is_file():
        cmd += ["-i", audio, "-map", "0:v:0", "-map", "1:a:0",
                "-c:a", "aac", "-b:a", "160k", "-af", "apad", "-t", "12"]
    else:
        cmd += ["-an"]
    cmd += ["-c:v", "libx264", "-preset", "fast", "-crf", "19", "-pix_fmt", "yuv420p",
            "-movflags", "+faststart", output]
    command(cmd)
    if not output.is_file() or not output.stat().st_size:
        raise RuntimeError("MP4 encoding did not produce a nonempty file")
    record = {"scene": args.scene, "frames": total, "fps": fps, "width": width, "height": height,
              "audio": str(audio) if audio.is_file() else None,
              "final": str(output.relative_to(episode))}
    (run / "render.json").write_text(json.dumps(record, indent=2) + "\n", encoding="utf-8")
    print(f"Export complete: {output}")

if __name__ == "__main__":
    main()
