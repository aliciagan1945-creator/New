#!/bin/sh
# assembles a runnable folder: patula-shorts engine + this episode's files.  sh build.sh OUT ; cd OUT ; node render.js all frames 4
O=${1:-build};D=$(cd "$(dirname "$0")"&&pwd);mkdir -p "$O"
cp -r "$D/../../.claude/skills/patula-shorts/engine/." "$O/";cp "$D/../pov_patula/eraser.js" "$D/../pov_patula/rbg.js" "$O/";cp "$D"/*.js "$D"/*.py "$O/" 2>/dev/null;true
