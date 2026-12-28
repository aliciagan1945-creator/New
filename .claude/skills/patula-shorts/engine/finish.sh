#!/usr/bin/env bash
# frames/ + mix.wav -> NAME.mp4 (1080x1920) and NAME_small.mp4 (720x1280, ~20 MB for 100 s)
set -euo pipefail; N=${1:-video}; F=$(python3 -c "import json;print(json.load(open('shots.json'))['total'])");
n=$(ls frames/*.jpg | wc -l); [ "$n" -ge "$F" ] || { echo "only $n of $F frames: run node render.js missing frames"; exit 1; }
 D=$(python3 -c "print($F/30)")
ffmpeg -v error -y -framerate 30 -i frames/%04d.jpg -i mix.wav -filter_complex "[0]format=yuv420p,split[a][b0];[b0]scale=720:1280:flags=lanczos[b]" \
 -map "[a]" -map 1:a -c:v libx264 -preset fast -crf 20 -maxrate 7M -bufsize 14M -c:a aac -b:a 192k -movflags +faststart -t "$D" "$N.mp4" \
 -map "[b]" -map 1:a -c:v libx264 -preset fast -crf 25 -maxrate 1900k -bufsize 3800k -c:a aac -b:a 128k -movflags +faststart -t "$D" "${N}_small.mp4"
for q in "$N" "${N}_small"; do ls -la "$q.mp4" | awk '{printf "%.1f MB ",$5/1e6}'; ffprobe -v error -select_streams v -show_entries stream=width,height,nb_frames,duration -of csv=p=0 "$q.mp4"; done
