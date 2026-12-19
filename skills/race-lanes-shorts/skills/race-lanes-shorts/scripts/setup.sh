#!/usr/bin/env bash
# Copy the engine into a work folder and install deps.  Usage: setup.sh <workdir>
set -e
SKILL="$(cd "$(dirname "$0")" && pwd)"; WD="${1:?workdir}"
mkdir -p "$WD"; cp -r "$SKILL/engine/." "$WD/"; cd "$WD"
npm install --silent three@0.160.0 @fontsource/oswald
# Playwright: reuse a global install if there is one (cloud sessions have it preinstalled)
if [ ! -e node_modules/playwright ]; then
  G="$(npm root -g)/playwright"; if [ -d "$G" ]; then ln -sfn "$G" node_modules/playwright; else npm install --silent playwright && npx playwright install chromium; fi
fi
python3 -c "import numpy" || pip install numpy
echo "engine ready in $WD"
