#!/bin/zsh
set -eu
ROOT=/Users/sanket/personal/ai-toon-studio
EP="$ROOT/videos/2026-12-26-11-chotu-broken-teddy"
OUT="$EP/blender-final-render"
mkdir -p "$OUT"
trap '/bin/launchctl remove com.tooniverse.teddy-blender' EXIT
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --threads 4 --python-exit-code 17 --python "$ROOT/engines/blender/scenes/teddy_story.py" -- --output-dir "$OUT" --width 720 --height 1280 --fps 18 --samples 24
/opt/homebrew/bin/ffmpeg -n -hide_banner -loglevel error -framerate 18 -i "$OUT/frame_%04d.png" -c:v libx264 -preset fast -crf 19 -pix_fmt yuv420p -movflags +faststart -an "$EP/blender-teddy-silent.mp4"
/opt/homebrew/bin/ffprobe -v error -show_entries format=duration,size -of json "$EP/blender-teddy-silent.mp4"
echo 'BLENDER_VIDEO_READY'
