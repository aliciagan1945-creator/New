#!/bin/sh
# Draws the scene stills at 1080x1920 into stills/. usage: sh stills.sh [scene numbers]   Needs g++, cairo, freetype, ffmpeg.
set -e
cd "$(dirname "$0")"; E=$(pwd); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
g++ -O3 -march=native -ffast-math -std=c++17 -Wall -Wno-misleading-indentation scenes.cpp -o "$T/s" $(pkg-config --cflags --libs cairo freetype2)
mkdir -p stills; cd ../../cpp/ice_cube_style
printf '%s\n' ${*:-1 2 3 4 5 6 7 8 9 10 11 12 13} | xargs -P 4 -I{} sh -c '"$1/s" $2 "$1/$2.ppm" 3 && ffmpeg -v error -y -i "$1/$2.ppm" "$3/stills/scene_$(printf %02d $2).png"' _ "$T" {} "$E"
