#!/usr/bin/env bash
# Renders "What If A Bird Lived In Fire?" from the object library. Linux x64, g++ 13+, curl, FFmpeg, Python 3.
# build.sh            half-size draft (540x960)      HEIGHT=1920 SAMPLES=3 OUT=full.mp4 build.sh   full size
# Finished pieces are kept, so a stopped render carries on where it was. Delete library/build/phoenix after changing a scene.
set -euo pipefail
cd "$(dirname "$0")"; source ../../../library/get_tools.sh
H="${HEIGHT:-960}"; SPP="${SAMPLES:-3}"; N=2355; D="$B/phoenix/$H"; mkdir -p "$D"; OUT="${OUT:-../../fire_bird_draft.mp4}"
CXX3D film.cpp "$B/phoenix_film"; CXX3D ../dragon/titles.cpp "$B/titles"; python3 ../dragon/captions.py words.json "$D/captions.txt"
export B D H SPP N
piece() { a=$1; b=$((a+44)); [ $b -lt $N ] || b=$((N-1)); p="$D/$(printf %04d "$a")"; [ -f "$p.mkv" ] && return 0
  OMP_NUM_THREADS=1 "$B/phoenix_film" "$p.rgb" "$p.txt" "$H" "$SPP" "$a" "$b"; "$B/titles" "$p.rgb" "$p.txt" "$D/captions.txt" "$B/mont.ttf" "$H" "$a" $((b-a+1)) "$p.out"
  ffmpeg -nostdin -v error -y -f rawvideo -pix_fmt rgb24 -s $((H*9/16))x"$H" -r 30 -i "$p.out" -c:v libx264rgb -qp 0 -preset ultrafast "$p.tmp.mkv"; mv "$p.tmp.mkv" "$p.mkv"; rm "$p.rgb" "$p.out"; }
export -f piece; seq 0 45 $((N-1)) | xargs -P "$(nproc)" -I{} bash -c 'set -e; piece {}'
for f in "$D"/????.mkv; do echo "file '$f'"; done > "$D/list.txt"
ffmpeg -nostdin -v error -y -f concat -safe 0 -i "$D/list.txt" -i audio/script.mp3 -filter_complex "[1:a]volume=7.5dB,alimiter=limit=0.89:level=false,apad=whole_dur=78.5[a]" -map 0:v -map "[a]" -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 192k -ar 48000 -t 78.5 -movflags +faststart "$OUT"
echo "done: $OUT"
