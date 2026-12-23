#!/bin/sh
# Builds the painter and draws man_and_tea.png at 1080x1920. Needs g++, cairo, freetype, ffmpeg.
set -e
cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
g++ -O3 -march=native -ffast-math -std=c++17 -Wall -Wno-misleading-indentation man_and_tea.cpp -o "$T/p" $(pkg-config --cflags --libs cairo freetype2)
"$T/p" "$T/o.ppm" 3
ffmpeg -v error -y -i "$T/o.ppm" man_and_tea.png
