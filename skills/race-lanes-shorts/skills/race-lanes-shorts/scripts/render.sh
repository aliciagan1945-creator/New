#!/usr/bin/env bash
# Render film.js to an MP4 with audio.  Usage: render.sh <workdir> <out.mp4> [workers=4]
set -e
WD="${1:?workdir}"; OUT="$(realpath -m "${2:?out.mp4}")"; NW="${3:-4}"; cd "$WD"
N=$(node --input-type=module -e "import {FILM} from './film.js'; console.log(Math.ceil(FILM.duration*FILM.fps))" 2>/dev/null)
FR="$WD/out/frames"; rm -rf "$FR"; mkdir -p "$FR"
STEP=$(( (N + NW - 1) / NW ))
for ((i=0; i<NW; i++)); do A=$((i*STEP)); B=$(( (i+1)*STEP < N ? (i+1)*STEP : N )); node render_video.mjs "$FR" $A $B > "$WD/out/w$i.log" 2>&1 & done
wait
grep -h "\[err\]\|\[console\]" "$WD"/out/w*.log || true
GOT=$(ls "$FR" | wc -l); echo "frames $GOT/$N"; [ "$GOT" -eq "$N" ] || { echo "missing frames"; exit 1; }
node events.mjs 2>/dev/null > out/events.json && python3 audio.py out/events.json out/audio.wav
ffmpeg -loglevel error -y -framerate 30 -i "$FR/f_%05d.jpg" -i out/audio.wav -c:v libx264 -crf 16 -preset medium -pix_fmt yuv420p \
  -af loudnorm=I=-15:TP=-1.5:LRA=11 -c:a aac -b:a 192k -shortest -movflags +faststart "$OUT"
ffprobe -v error -show_entries stream=width,height,r_frame_rate:format=duration -of compact "$OUT"
