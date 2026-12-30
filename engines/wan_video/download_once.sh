#!/bin/zsh
cd /Users/sanket/personal/ai-toon-studio/engines/wan_video || exit 1
../ai_video/.venv/bin/python -u download_resumable.py
status=$?
echo "WAN_DOWNLOAD_EXIT=$status"
/bin/launchctl remove com.tooniverse.wan-download
exit $status
