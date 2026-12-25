#!/bin/sh
# Needs g++ and Cairo (apt-get install libcairo2-dev)
cd "$(dirname "$0")" && g++ -O3 -march=native -std=c++17 -pthread parol_night.cpp -o parol_night $(pkg-config --cflags --libs cairo) && ./parol_night parol_night.png
