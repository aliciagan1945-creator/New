#!/usr/bin/env bash
# Approval stills: render chosen seconds and tile them into one sheet.
# Usage: stills.sh <workdir> <sheet.jpg> 0.9 5 12 21 33.2 ...
set -e
WD="${1:?workdir}"; OUT="$(realpath -m "${2:?sheet.jpg}")"; shift 2; cd "$WD"
D="$WD/out/stills"; rm -rf "$D"; mkdir -p "$D"
for s in "$@"; do f=$(python3 -c "print(round($s*30))"); node render_video.mjs "$D" $f $((f+1)) 2>&1 | grep -v "^frame" & done; wait
ls "$D"/*.jpg | sed 's/^/file /' > "$D/list.txt"
n=$(ls "$D"/*.jpg 2>/dev/null | wc -l); [ "$n" -gt 0 ] || { echo "no stills rendered"; exit 1; }; cols=$(( n < 4 ? n : 4 )); rows=$(( (n + cols - 1) / cols ))
ffmpeg -loglevel error -y -f concat -safe 0 -i "$D/list.txt" -vf "scale=360:-2,tile=${cols}x${rows}:padding=6" -frames:v 1 -q:v 3 "$OUT"
echo "sheet: $OUT ($n stills)"
