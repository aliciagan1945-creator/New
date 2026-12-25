#!/bin/bash
# ./make.sh <film> <outDir>  — renders every frame with 4 parallel workers, synthesizes audio, muxes the MP4.
set -e; F=$1; O=${2:-/tmp/claude-0/s/704090320391/scratchpad/out_$F}; cd "$(dirname "$0")"
N=$(node -e "import('./$F/film.js').then(m=>console.log(Math.round(m.FILM.duration*m.FILM.fps)))")
mkdir -p $O/fr; Q=$(( (N + 3) / 4 ))
for k in 0 1 2 3; do a=$((k*Q)); b=$(( (k+1)*Q < N ? (k+1)*Q : N )); node render_video.mjs $F $O/fr $a $b > $O/w$k.log 2>&1 & done; wait
grep -h "\[err\]" $O/w*.log | head -3 || true
node events.mjs $F > $O/events.json && python3 audio.py $O/events.json $O/audio.wav
ffmpeg -loglevel error -y -framerate 30 -i $O/fr/f_%05d.jpg -i $O/audio.wav -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart $O/$F.mp4
echo done $O/$F.mp4
