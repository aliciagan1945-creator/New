#!/bin/sh
# Redraws every piece of the bandana boy and the two sheets. Needs g++, ffmpeg and python3 with opencv.
set -e
cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; D=characters/bandana_boy
g++ -O3 -march=native -ffast-math -std=c++17 -pthread -Wall -Wno-misleading-indentation make_character_sheet.cpp -o "$T/sheet"
for v in front three_quarter; do for e in neutral happy angry scared sad suspicious; do mkdir -p $D/$v/$e; done; done
"$T/sheet" $D/front 0 & A=$!
"$T/sheet" $D/three_quarter -0.5 & B=$!
wait $A; wait $B
"${PYTHON:-python3}" make_character_sheet.py
