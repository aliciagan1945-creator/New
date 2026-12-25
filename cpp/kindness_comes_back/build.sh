#!/bin/sh
# Needs g++, Cairo (libcairo2-dev) and the Inter font. Draws every still into stills/
cd "$(dirname "$0")" && mkdir -p stills && g++ -O3 -march=native -std=c++17 -pthread scenes.cpp -o scenes $(pkg-config --cflags --libs cairo) && seq 1 11 | xargs -P 3 -I{} ./scenes {}
