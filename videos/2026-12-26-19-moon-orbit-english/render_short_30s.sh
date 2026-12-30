#!/bin/zsh
set -eu
EP=/Users/sanket/personal/ai-toon-studio/videos/2026-12-26-19-moon-orbit-english
cd "$EP"
trap '/bin/launchctl remove com.tooniverse.moon-30s' EXIT
for ((i=0;i<240;i++)); do
  if [[ -s frames/frame_0721.png ]]; then break; fi
  if ! /bin/launchctl list | grep -q 'com.tooniverse.moon-english'; then echo 'Full Blender render no longer active and short not complete'; exit 2; fi
  sleep 5
done
[[ -s frames/frame_0721.png ]] || { echo 'Short frame deadline reached'; exit 2; }
/opt/homebrew/bin/ffmpeg -n -hide_banner -loglevel error -threads 2 -framerate 24 -i frames/frame_%04d.png -i english-foley.wav -frames:v 720 -t 30 -c:v libx264 -threads 2 -preset fast -crf 18 -c:a aac -b:a 160k -pix_fmt yuv420p -movflags +faststart short-30s-visual-preview.mp4
/opt/homebrew/bin/ffprobe -v error -show_entries stream=width,height,nb_frames:format=duration,size -of json short-30s-visual-preview.mp4
/opt/homebrew/bin/ffmpeg -v error -i short-30s-visual-preview.mp4 -f null -
echo 'SHORT_30S_VISUAL_READY'
