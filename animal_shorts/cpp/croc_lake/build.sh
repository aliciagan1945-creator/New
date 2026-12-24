#!/usr/bin/env bash
# Draws the crocodile lake picture from the object library. Linux x64, g++ 13+, curl. About 5 minutes on 4 cores.
set -euo pipefail
cd "$(dirname "$0")"; source ../../../library/get_tools.sh
CXX3D main.cpp "$B/scene"; CXX3D finish.cpp "$B/finish"; CXX3D side.cpp "$B/side"
"$B/scene" "${CELL:-.0024}" "${SAMPLES:-48}" "${SCALE:-1}" "$B/out.bin"
"$B/finish" "$B/out.bin" "${OUT:-../../croc_lake.png}" "$B/mont.ttf" .96 1.08 1 1 154 331
"$B/side" ../../frames/dino_275_reference.jpg "${OUT:-../../croc_lake.png}" "$B/mont.ttf" "${SIDE:-../../croc_lake_side_by_side.png}"
