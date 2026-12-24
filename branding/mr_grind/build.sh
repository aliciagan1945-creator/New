#!/usr/bin/env bash
# Draws the Mr. Grind profile picture (800x800) and YouTube banner (2560x1440). Needs g++ and curl.
set -euo pipefail
cd "$(dirname "$0")"; B=$(mktemp -d); trap 'rm -rf "$B"' EXIT
curl -fsSL https://raw.githubusercontent.com/JulietaUla/Montserrat/master/fonts/ttf/Montserrat-Black.ttf -o "$B/font.ttf"
g++ -O3 -march=native -ffast-math -std=c++20 -fopenmp art.cpp -o "$B/art"
"$B/art" profile "$B/font.ttf" profile_picture.png
"$B/art" banner "$B/font.ttf" youtube_banner.png
