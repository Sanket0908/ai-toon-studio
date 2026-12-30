#!/bin/zsh
set -eu
ROOT=/Users/sanket/personal/ai-toon-studio
EP="$ROOT/videos/2026-12-26-18-why-moon-doesnt-fall"; OUT="$EP/frames"
mkdir -p "$OUT"
trap '/bin/launchctl remove com.tooniverse.moon-space' EXIT
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --threads 4 --python-exit-code 17 --python "$ROOT/engines/blender/scenes/moon_orbit_explainer.py" -- --output-dir "$OUT" --width 720 --height 1280 --fps 24
/opt/homebrew/bin/ffmpeg -n -hide_banner -loglevel error -framerate 24 -i "$OUT/frame_%04d.png" -c:v libx264 -preset fast -crf 19 -pix_fmt yuv420p -movflags +faststart -an "$EP/moon-silent.mp4"
/opt/homebrew/bin/ffprobe -v error -show_entries format=duration,size -of json "$EP/moon-silent.mp4"
echo 'MOON_VIDEO_READY'
