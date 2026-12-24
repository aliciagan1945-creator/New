#!/usr/bin/env bash
# Builds and draws the crocodile picture on Linux x64. Needs g++ 13+, curl, tar. About 5 minutes on 4 cores.
set -euo pipefail
cd "$(dirname "$0")"; B=${BUILD_DIR:-build}; mkdir -p "$B/embree" "$B/oidn"
[ -d "$B/embree/include" ] || curl -fsSL https://github.com/RenderKit/embree/releases/download/v4.3.3/embree-4.3.3.x86_64.linux.tar.gz | tar xz -C "$B/embree"
[ -d "$B/oidn/include" ] || curl -fsSL https://github.com/RenderKit/oidn/releases/download/v2.3.0/oidn-2.3.0.x86_64.linux.tar.gz | tar xz --strip-components=1 -C "$B/oidn"
[ -f "$B/mont.ttf" ] || curl -fsSL https://raw.githubusercontent.com/JulietaUla/Montserrat/master/fonts/ttf/Montserrat-ExtraBold.ttf -o "$B/mont.ttf"
E=$PWD/$B/embree; O=$PWD/$B/oidn; FL="-O3 -march=native -ffast-math -fno-finite-math-only -std=c++20 -fopenmp"
g++ $FL -I. -I"$E/include" -I"$O/include" main.cpp -o "$B/scene" -L"$E/lib" -L"$O/lib" -lembree4 -lOpenImageDenoise -ltbb -Wl,-rpath,"$E/lib:$O/lib" -pthread
g++ $FL finish.cpp -o "$B/finish"; g++ $FL side.cpp -o "$B/side"
"$B/scene" "${CELL:-.0024}" "${SAMPLES:-48}" "${SCALE:-1}" "$B/out.bin"
"$B/finish" "$B/out.bin" ../../croc_lake.png "$B/mont.ttf" .96 1.08 1 1 154 331
"$B/side" ../../frames/dino_275_reference.jpg ../../croc_lake.png "$B/mont.ttf" ../../croc_lake_side_by_side.png
