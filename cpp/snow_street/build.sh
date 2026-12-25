#!/bin/sh
# Needs g++ and Cairo (apt-get install libcairo2-dev)
cd "$(dirname "$0")" && g++ -O3 -march=native -std=c++17 -pthread snow_street.cpp -o snow_street $(pkg-config --cflags --libs cairo) && ./snow_street snow_street.png
