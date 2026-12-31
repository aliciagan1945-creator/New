#!/bin/bash
# ./render.sh  -> renders the whole film (1080x1920, 60 fps, 2242 frames) in parts, 4 at a time, and joins them.
# Finished parts are kept, so it can be stopped and started again. ./render.sh clean  starts over.
cd "$(dirname "$0")"; mkdir -p out; [ "$1" = clean ] && rm -f out/part_*.mp4
N=2242; S=${S:-60}; J=${J:-4}
for ((a=0,i=0;a<N;a+=S,i++)); do b=$((a+S)); [ $b -gt $N ] && b=$N; id=$(printf %02d $i); [ -s out/part_$id.mp4 ] || echo "$a $b $id"; done |
  xargs -P "$J" -L1 bash -c 'node render.mjs part $0 $1 $2 w='"${W:-1080}"' 2>&1 | grep -v "GPU stall" | tail -1'
ls out/part_[0-9][0-9].mp4 | sort | sed "s/^out\//file '/;s/$/'/" > out/list.txt
[ "$(wc -l < out/list.txt)" = "$(( (N+S-1)/S ))" ] && ffmpeg -v error -y -f concat -safe 0 -i out/list.txt -c copy out/silent.mp4 && echo "joined: $(ffprobe -v error -count_packets -select_streams v -show_entries stream=nb_read_packets -of csv=p=0 out/silent.mp4) frames"
