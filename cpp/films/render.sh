#!/bin/sh
# ./render.sh <film>   builds <film>.cpp and renders it silently to out/<film>_silent.mp4 with four workers
set -e; cd "$(dirname "$0")"; F=$1; mkdir -p out; g++ -O3 -march=native -std=c++17 -pthread $F.cpp -o out/$F $(pkg-config --cflags --libs cairo)
N=$(out/$F -info | head -1 | awk '{printf "%d", $1*30+0.5}'); K=8; rm -f out/$F.part*.mp4 out/$F.txt
for i in $(seq 0 $((K-1))); do echo "file '$F.part$i.mp4'" >> out/$F.txt; done
seq 0 $((K-1)) | xargs -P 4 -I{} sh -c 'a=$(( {} * '$N' / '$K' )); b=$(( ({} + 1) * '$N' / '$K' )); out/'$F' $a $b | ffmpeg -v error -y -f rawvideo -pix_fmt bgr0 -s 1080x1920 -r 30 -i - -threads 1 -c:v libx264 -preset veryfast -crf 20 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -vf scale=out_color_matrix=bt709 out/'$F'.part{}.mp4'
ffmpeg -v error -y -f concat -safe 0 -i out/$F.txt -c copy out/${F}_silent.mp4; rm -f out/$F.part*.mp4 out/$F.txt; echo "$F: $N frames"
