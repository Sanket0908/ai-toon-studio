#!/bin/zsh
set -eu
ROOT=/Users/sanket/personal/ai-toon-studio
EP="$ROOT/videos/2026-12-26-17-octopus-three-hearts"
OUT="$EP/frames"
trap '/bin/launchctl remove com.tooniverse.octopus-2d' EXIT
for ((i=0;i<120;i++)); do
  if ! /bin/launchctl list | grep -q 'com.tooniverse.teddy-blender'; then break; fi
  sleep 5
done
if /bin/launchctl list | grep -q 'com.tooniverse.teddy-blender'; then echo 'Teddy render still active; not starting duplicate GPU work'; exit 2; fi
mkdir -p "$EP/preview" "$OUT"
/Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --threads 4 --python-exit-code 17 --python "$ROOT/engines/blender/scenes/octopus_facts_2d.py" -- --output-dir "$EP/preview" --preview --width 540 --height 960 --fps 24
# Await validation of preview before rendering full clip.
echo 'OCTOPUS_PREVIEW_READY'
