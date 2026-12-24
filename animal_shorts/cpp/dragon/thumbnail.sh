#!/usr/bin/env bash
# Makes the thumbnail (1080x1920) from the same models: thumbnail.sh [out.png]. Run build.sh first, it fetches the tools and builds the film program.
set -euo pipefail
cd "$(dirname "$0")"; B="$(cd ../../../library && pwd)/build"; H=1920; W=1080; O="${1:-../../dragon_thumbnail.png}"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
THUMB=1 "$B/film" "$T/t.rgb" "$T/t.txt" $H 16 30 30
F="fontfile=$B/mont.ttf:x=(w-tw)/2:bordercolor=0x140804"
ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s ${W}x$H -i "$T/t.rgb" -vf "eq=saturation=1.12:contrast=1.06,drawtext=$F:text='WHAT IF YOU BUILT A':fontsize=74:fontcolor=white:borderw=9:y=170,drawtext=$F:text='DRAGON?':fontsize=176:fontcolor=0xffd21f:borderw=17:shadowx=0:shadowy=12:shadowcolor=black@0.6:y=272" -frames:v 1 "$O"
