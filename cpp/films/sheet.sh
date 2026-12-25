#!/bin/sh
# ./sheet.sh film outdir cols t1 t2 ...   contact sheet of chosen moments
F=$1;D=$2;C=$3;shift 3;mkdir -p $D;rm -f $D/f*.png;echo "$@"|tr ' ' '\n'|xargs -P4 -n 6 sh -c 'out/'$F' -png '$D'/f "$@"' _;montage -font Inter-Bold -label '%f' $D/f*.png -resize 300x -tile ${C}x -geometry +4+4 -background '#222' -fill white $D/sheet.jpg
