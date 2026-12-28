#!/usr/bin/env bash
# new.sh PROJECT_DIR [payong]   fresh project; with "payong" it starts from the finished example instead of an empty one
set -euo pipefail; S="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$1"
[ -e "$1/main.js" ] && { echo "$1 already holds a project"; exit 1; }
cp -r "$S"/engine/* "$1/"; cp -r "$S/sfx_library" "$1/"; if [ "${2:-}" = payong ]; then cp "$S"/example-payong/* "$1/"; fi
for t in node ffmpeg python3; do command -v $t >/dev/null || echo "MISSING: $t"; done
node -e "require('playwright')" 2>/dev/null || echo "MISSING: playwright (npm i playwright && npx playwright install chromium)"
python3 -c "import numpy,scipy,soundfile,cv2" 2>/dev/null || echo "MISSING: pip install numpy scipy soundfile opencv-python-headless"
echo "ready: $1"
