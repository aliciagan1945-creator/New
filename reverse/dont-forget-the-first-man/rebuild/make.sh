#!/bin/bash
# ./make.sh  -> the one command: textures, picture, sound, final film (out/final.mp4)
set -e; cd "$(dirname "$0")"; [ -d node_modules/three ] || npm install; [ -f tex/concrete.png ] || python3 tex.py
./render.sh; python3 sound.py; ffmpeg -v error -y -i out/silent.mp4 -i out/mix.wav -map 0:v -map 1:a -c:v libx264 -preset medium -crf 17 -pix_fmt yuv420p -c:a aac -b:a 256k -shortest -movflags +faststart out/final.mp4; ls -la out/final.mp4
