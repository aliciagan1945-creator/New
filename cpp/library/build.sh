#!/bin/sh
# Builds the library and redraws the scene and every picture. Needs g++ and ffmpeg.
set -e
cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
F="-O3 -march=native -ffast-math -std=c++17 -pthread -Wall -Wno-misleading-indentation"
g++ $F scenes/farm_tornado.cpp -o "$T/scene" & A=$!
g++ $F make_pictures.cpp -o "$T/pics" & B=$!
wait $A; wait $B
mkdir -p "$T/characters" "$T/objects" "$T/backgrounds"
"$T/scene" "$T/scene.ppm"; "$T/pics" "$T"
ffmpeg -v error -y -i "$T/scene.ppm" scenes/farm_tornado.png
for f in "$T"/*/*.pam; do n=${f#"$T"/}; ffmpeg -v error -y -i "$f" "${n%.pam}.png"; done
