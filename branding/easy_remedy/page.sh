#!/bin/sh
# Draws profile.png (1080x1080) and cover.png (1640x720). Needs g++, cairo, freetype, ffmpeg.
set -e
cd "$(dirname "$0")"; E=$(pwd); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
g++ -O3 -march=native -ffast-math -std=c++17 -Wall -Wno-misleading-indentation page.cpp -o "$T/p" $(pkg-config --cflags --libs cairo freetype2)
cd ../../cpp/ice_cube_style; for n in profile cover; do "$T/p" $n "$T/$n.ppm"; ffmpeg -v error -y -i "$T/$n.ppm" "$E/$n.png"; done
