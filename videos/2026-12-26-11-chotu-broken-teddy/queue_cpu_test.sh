#!/bin/zsh
cd /Users/sanket/personal/ai-toon-studio/videos/2026-12-26-11-chotu-broken-teddy || exit 1
PY=../../engines/ai_video/.venv/bin/python
LABEL=com.tooniverse.teddy-cpu-test
if [ -f cpu-encoder-test.log ]; then echo 'CPU_TEST_ALREADY_ATTEMPTED'; /bin/launchctl remove "$LABEL"; exit 0; fi
for ((i=0; i<40; i++)); do
  date
  if "$PY" cpu_encoder_test.py --check; then
    "$PY" cpu_encoder_test.py
    result=$?
    if [ "$result" -ne 2 ]; then
      echo "CPU_TEST_EXIT=$result"
      /bin/launchctl remove "$LABEL"
      exit "$result"
    fi
  fi
  sleep 30
done
echo 'WAITING_DEADLINE'
/bin/launchctl remove "$LABEL"
