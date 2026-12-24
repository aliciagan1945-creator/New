#!/usr/bin/env bash
# Redraws the library's pictures and 3D models. Linux x64, g++ 13+, curl. "build.sh windmill" redraws one 3D item.
set -euo pipefail
cd "$(dirname "$0")"; source ./get_tools.sh; mkdir -p pictures models
CXX3D show.cpp "$B/show"; CXX3D show_labels.cpp "$B/show_labels"
"$B/show" . "$@"; [ $# -gt 0 ] || "$B/show_labels" . "$B/mont.ttf"
