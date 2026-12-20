#!/usr/bin/env bash
OUT=$1; shift; D=/tmp/claude-0/s/704090320391/scratchpad/swv; rm -rf $D; mkdir -p $D
for s in "$@"; do f=$(python3 -c "print(round($s*30))"); node render_video.mjs $D $f $((f+1)) 2>&1 | grep "err\|console" & done; wait
ls $D/*.jpg | sed 's/^/file /' > $D/l.txt; n=$(ls $D/*.jpg | wc -l)
ffmpeg -loglevel error -y -f concat -safe 0 -i $D/l.txt -vf "scale=420:-2,tile=${n}x1:padding=6" -frames:v 1 -q:v 3 $OUT
