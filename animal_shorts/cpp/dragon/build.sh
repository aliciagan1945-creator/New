#!/usr/bin/env bash
# Renders "What If You Actually Built A Dragon?" from the object library. Linux x64, g++ 13+, curl, FFmpeg, Python 3.
# build.sh            half-size draft (540x960)      HEIGHT=1920 SAMPLES=8 build.sh   full size
# Finished pieces are kept, so a stopped render carries on where it was. Delete library/build/dragon after changing a shot.
set -euo pipefail
cd "$(dirname "$0")"; source ../../../library/get_tools.sh
H="${HEIGHT:-960}"; SPP="${SAMPLES:-5}"; N=2676; D="$B/dragon/$H"; mkdir -p "$D"; OUT="${OUT:-../../dragon_draft.mp4}"
CXX3D film.cpp "$B/film"; CXX3D titles.cpp "$B/titles"; python3 captions.py words.json "$D/captions.txt"
export B D H SPP N
piece() { a=$1; b=$((a+59)); [ $b -lt $N ] || b=$((N-1)); p="$D/$(printf %04d "$a")"; [ -f "$p.mkv" ] && return 0
  OMP_NUM_THREADS=1 "$B/film" "$p.rgb" "$p.txt" "$H" "$SPP" "$a" "$b"; "$B/titles" "$p.rgb" "$p.txt" "$D/captions.txt" "$B/mont.ttf" "$H" "$a" $((b-a+1)) "$p.out"
  ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s $((H*9/16))x"$H" -r 30 -i "$p.out" -c:v libx264rgb -qp 0 -preset ultrafast "$p.tmp.mkv"; mv "$p.tmp.mkv" "$p.mkv"; rm "$p.rgb" "$p.out"; }
export -f piece; seq 0 60 $((N-1)) | xargs -P "$(nproc)" -I{} bash -c 'set -e; piece {}'
for f in "$D"/????.mkv; do echo "file '$f'"; done > "$D/list.txt"
ffmpeg -v error -y -f concat -safe 0 -i "$D/list.txt" -i audio/01_title.mp3 -i audio/02_script.mp3 -filter_complex "[1:a][2:a]concat=n=2:v=0:a=1,apad=whole_dur=89.2,volume=6dB,alimiter=limit=0.89:level=false[a]" -map 0:v -map "[a]" -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -ar 48000 -t 89.2 -movflags +faststart "$OUT"
