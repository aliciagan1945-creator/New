#!/bin/sh
# ./render.sh <film> [parts] ["only these"]   four workers, joins out/<film>/silent.mp4; renders from a frozen copy of the sources, so editing meanwhile is safe
set -e; cd "$(dirname "$0")"; R=$PWD; F=$1; K=${2:-16}; D=$R/out/$F; mkdir -p $D; rm -rf $D/snap; mkdir $D/snap; cp -r lib films index.html render.mjs package.json $D/snap/; for x in node_modules tex fonts out; do ln -s $R/$x $D/snap/$x; done; cd $D/snap
node render.mjs $F meta; N=$(python3 -c "import json;print(json.load(open('$D/meta.json'))['frames'])"); P=${3:-$(seq -w 0 $((K-1)))}; for i in $P; do rm -f $D/part_$i.mp4 $D/tmp_$i.mp4; done; : > $D/list.txt
for i in $(seq -w 0 $((K-1))); do echo "file 'part_$i.mp4'" >> $D/list.txt; done
echo $P | tr ' ' '\n' | xargs -P 4 -I{} sh -c 'i=$(echo {} | sed "s/^0*//"); i=${i:-0}; a=$(( i * '$N' / '$K' )); b=$(( (i + 1) * '$N' / '$K' )); node render.mjs '$F' part $a $b {}'
ffmpeg -v error -y -f concat -safe 0 -i $D/list.txt -c copy $D/silent.mp4; rm -rf $D/snap; echo "$F: $N frames joined"
