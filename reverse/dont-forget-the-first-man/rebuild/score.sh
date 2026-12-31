#!/bin/bash
# ./score.sh  -> ../sheets/score_1..4.jpg : start, middle and end of every shot from compare.mp4 (original left, rebuild right)
cd "$(dirname "$0")"; mkdir -p ../sheets; D=$(mktemp -d); C=(0 97 238 394 499 602 719 863 962 1043 1169 1466 1640 1736 1916 2027 2242)
for ((s=0;s<16;s++)); do a=${C[s]}; b=${C[s+1]}; i=0; for f in $((a+3)) $(((a+b)/2)) $((b-4)); do echo "$f $D/$(printf %02d_%d $((s+1)) $i).jpg $((s+1))"; i=$((i+1)); done; done |
  xargs -P4 -L1 bash -c 'ffmpeg -v error -threads 1 -y -ss $(python3 -c "print(max(0,($0-.2)/60))") -i ../compare.mp4 -frames:v 1 -vf "scale=-2:640" -update 1 $1 && mogrify -gravity NorthWest -fill yellow -undercolor black -pointsize 26 -annotate +4+4 "shot $2" $1'
for k in 0 1 2 3; do L=(); for n in 1 2 3 4; do for i in 0 1 2; do L+=("$D/$(printf %02d $((k*4+n)))_$i.jpg"); done; done; montage "${L[@]}" -tile 6x -geometry +4+4 -background white ../sheets/score_$((k+1)).jpg & done; wait; rm -r $D; ls ../sheets/score_*.jpg
