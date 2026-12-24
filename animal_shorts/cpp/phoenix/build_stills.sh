#!/usr/bin/env bash
# Pictures of the scenes, no video. build_stills.sh OUTDIR [scene numbers...]
set -euo pipefail
OUT="$(realpath -m "$1")"; shift; cd "$(dirname "$0")"; source ../../../library/get_tools.sh
CXX3D film.cpp "$B/phoenix_film"; CXX3D ../dragon/titles.cpp "$B/titles"; python3 stills.py "$B/phoenix_film" "$B/titles" "$B/mont.ttf" "$OUT" "$@"
