#!/usr/bin/env bash
# Makes the thumbnail (1080x1920) from the same models: thumbnail.sh [out.png]. Run build.sh first, it fetches the tools and builds the film program.
set -euo pipefail
O="$(realpath -m "${1:-$(dirname "$0")/../../fire_bird_thumbnail.png}")"; cd "$(dirname "$0")"; B="$(cd ../../../library && pwd)/build"; T="$(mktemp -d)"; trap 'rm -rf "$T"' EXIT
"$B/phoenix_film" "$T/t.rgb" "$T/t.txt" 1920 "${SAMPLES:-16}" 43:.45
F="fontfile=$B/mont.ttf:x=(w-tw)/2:bordercolor=0x140804"
ffmpeg -nostdin -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -i "$T/t.rgb" -vf "eq=saturation=1.12:contrast=1.06,drawtext=$F:text='WHAT IF A BIRD':fontsize=98:fontcolor=white:borderw=11:y=150,drawtext=$F:text='LIVED IN':fontsize=98:fontcolor=white:borderw=11:y=262,drawtext=$F:text='FIRE?':fontsize=236:fontcolor=0xffd21f:borderw=20:shadowx=0:shadowy=12:shadowcolor=black@0.6:y=374" -frames:v 1 "$O"
