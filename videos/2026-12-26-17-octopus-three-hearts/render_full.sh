#!/bin/zsh
set -eu
ROOT=/Users/sanket/personal/ai-toon-studio
EP="$ROOT/videos/2026-12-26-17-octopus-three-hearts"
OUT="$EP/frames"
mkdir -p "$OUT"
trap '/bin/launchctl remove com.tooniverse.octopus-2d-full' EXIT
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --threads 4 --python-exit-code 17 --python "$ROOT/engines/blender/scenes/octopus_facts_2d.py" -- --output-dir "$OUT" --width 720 --height 1280 --fps 24
/opt/homebrew/bin/ffmpeg -n -hide_banner -loglevel error -framerate 24 -i "$OUT/frame_%04d.png" -c:v libx264 -preset fast -crf 18 -pix_fmt yuv420p -movflags +faststart -an "$EP/octopus-silent.mp4"
/opt/homebrew/bin/ffprobe -v error -show_entries format=duration,size -of json "$EP/octopus-silent.mp4"
echo 'OCTOPUS_VIDEO_READY'
