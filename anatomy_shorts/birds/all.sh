# all.sh W H dir step
mkdir -p $3; for k in 7 10 2; do n=$([ $k = 7 ] && echo 1634 || ([ $k = 10 ] && echo 1619 || echo 1502)); for((a=0;a<n;a+=$4)); do b=$((a+$4)); [ $b -gt $n ] && b=$n; echo "$k $a $b $1 $2 $3"; done; done | xargs -P4 -L1 bash seg.sh
for k in 7 10 2; do ls $3/${k}_*.mp4 | sed "s/.*\//file '/;s/$/'/" > $3/$k.txt; ffmpeg -v error -y -f concat -safe 0 -i $3/$k.txt -c copy $3/v$k.mp4; done; echo done > $3/DONE
