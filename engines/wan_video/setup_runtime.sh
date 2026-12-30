#!/bin/zsh
set -eu
cd /Users/sanket/personal/ai-toon-studio/engines/wan_video/runtime
LABEL=com.tooniverse.wan-runtime
URL='https://github.com/leejet/stable-diffusion.cpp/releases/download/master-1307-0a45f1e/sd-master-0a45f1e-bin-Darwin-macOS-26.7.3-arm64.zip'
SHA='01c76ce533a1b1071a6e9c790de6a48f0cbdf254b19f039948e4b94caa6b3b11'
trap '/bin/launchctl remove "$LABEL"' EXIT
for ((i=0;i<90;i++)); do
  if ! /usr/bin/pgrep -f '^curl -fL --retry 2 --max-time 180 -o sd-arm64.zip' >/dev/null; then break; fi
  sleep 3
done
if /usr/bin/pgrep -f '^curl -fL --retry 2 --max-time 180 -o sd-arm64.zip' >/dev/null; then echo 'Existing download still running; refusing duplicate'; exit 2; fi
for ((i=0;i<5;i++)); do
  size=$(/usr/bin/stat -f %z sd-arm64.zip 2>/dev/null || echo 0)
  if [[ "$size" == 48843882 ]]; then break; fi
  /usr/bin/curl -fL --retry 1 --max-time 240 -C - -o sd-arm64.zip "$URL" || true
  echo "Runtime bytes $(/usr/bin/stat -f %z sd-arm64.zip 2>/dev/null || echo 0) / 48843882"
done
printf '%s  %s\n' "$SHA" sd-arm64.zip | /usr/bin/shasum -a 256 -c -
/usr/bin/unzip -l sd-arm64.zip
mkdir -p release
/usr/bin/unzip -n sd-arm64.zip -d release
CLI=$(/usr/bin/find "$PWD/release" -type f -name sd-cli -print | /usr/bin/head -n 1)
[[ -n "$CLI" && -x "$CLI" ]] || { echo 'CLI not found'; exit 3; }
"$CLI" --help > cli-help.txt 2>&1 || true
if ! grep -q -- '--video-frames' cli-help.txt || ! grep -q -- '--t5xxl' cli-help.txt; then echo 'Runtime help verification failed'; exit 4; fi
printf '%s\n' "$CLI" > cli-path.txt
echo 'WAN_RUNTIME_READY'
