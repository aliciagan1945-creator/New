#!/bin/bash
# The film tool. Run from anywhere:  film.sh <episode folder> <command>
#   build                       compile film.cpp
#   stills NAME t1 t2 ...       draw these moments (seconds), one sheet: work/NAME.jpg (COLS=6 WID=360)
#   sheets [step]               the whole film as sheets (6 stills each, every 0.75 s) + strips of tiny pictures every 0.1 s, for judging motion
#   check                       camera never stops? any blank picture? which scenes hardly move? + work/joins.jpg: every cut, before and after
#   render                      all scenes, each to its own clip; finished scenes are kept, so it can be stopped and started again
#   join VOICE OUT.mp4          puts the clips together with the voice, then checks length and clip sizes
#                               CAPS=file.ass draws captions on it (make the file with captions.py)
#   clean                       forget the finished clips (after changing scenes)
# SIZE: H=960 (draft, half size) or H=1920 (full size). Work files go to $WORK (default /tmp/film_<episode>).
set -e
HERE="$(cd "$(dirname "$0")" && pwd)"; EP="$(cd "$1" && pwd)"; C=$2; shift 2; W="${WORK:-/tmp/film_$(basename "$EP")}"; H=${H:-960}; mkdir -p "$W/st" "$W/clips$H"; PY=${PY:-python3}
FR() { $PY - "$EP/timing.json" <<'P'
import json,sys,math
s=json.load(open(sys.argv[1])); f=[math.ceil((x['start']-.001)*30-1e-6) for x in s['scenes']]+[math.ceil(s['duration']*30-1e-6)]
for i in range(len(f)-1): print(i+1,f[i],f[i+1])
P
}
END() { FR | tail -1 | cut -d' ' -f3; }
case $C in
build) g++ -O3 -march=native -ffast-math -std=c++17 -pthread -Wall -Wno-misleading-indentation "$EP/film.cpp" -o "$W/film.new" && mv "$W/film.new" "$W/film" && echo built;;      # a failed build stops here, so old pictures are never mistaken for new ones
stills) N=$1; shift; A=(); for t in "$@"; do A+=("$t" "$W/st/$t.ppm"); done; "$W/film" still "${A[@]}"; $PY "$HERE/sheet.py" "$W/$N.jpg" "${COLS:-6}" "${WID:-360}" "${A[@]}"; echo "$W/$N.jpg";;
sheets) mkdir -p "$W/sheets"; T=($($PY -c "import json;d=json.load(open('$EP/timing.json'))['duration'];s=float('${1:-.75}');print(*[round(.3+i*s,2) for i in range(int((d-.3)/s)+1)])")); n=1; for((i=0;i<${#T[@]};i+=6)); do WID=400 "$0" "$EP" stills "sheets/$(printf %02d $n)" "${T[@]:i:6}"; n=$((n+1)); done
  "$W/film" scan 0 $(END) 3 > "$W/scan.raw"; $PY "$HERE/check.py" strips "$W/scan.raw" "$W/sheets/motion";;
check) "$W/film" camera 0 $(END) > "$W/camera.txt"; $PY "$HERE/check.py" camera "$W/camera.txt"; "$W/film" scan 0 $(END) 3 > "$W/scan.raw"; $PY "$HERE/check.py" blank "$W/scan.raw"; $PY "$HERE/check.py" motion "$W/scan.raw" "$EP/timing.json"; $PY "$HERE/check.py" joins "$W/scan.raw" "$EP/timing.json" "$W/joins.jpg";;
render) cp "$W/film" "$W/film_r"; FR > "$W/list"; while read n a b; do o="$W/clips$H/$n.mkv"; [ -f "$o" ] && continue; "$W/film_r" range $a $b $H </dev/null | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s $((H*9/16))x$H -r 30 -i - -c:v libx264 -preset veryfast -qp 8 -pix_fmt yuv444p "$W/clips$H/t.mkv" && mv "$W/clips$H/t.mkv" "$o"; echo "$(date +%T) scene $n ($a-$b)"; done < "$W/list";;
join) FR > "$W/list"; : > "$W/j.txt"; while read n a b; do f="$W/clips$H/$n.mkv"; c=$(ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$f" </dev/null || echo 0); [ "$c" = $((b-a)) ] || { echo "scene $n has $c of $((b-a)) pictures: delete $f and render again"; exit 1; }; echo "file '$f'" >> "$W/j.txt"; done < "$W/list"
  ffmpeg -v error -y -f concat -safe 0 -i "$W/j.txt" -i "$1" -map 0:v -map 1:a -vf "scale=out_color_matrix=bt709:out_range=tv${CAPS:+,ass=$CAPS:fontsdir=$HERE/../assets}" -c:v libx264 -preset slow -crf 17 -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$2"; ffprobe -v error -show_entries stream=codec_type,width,height,nb_frames,duration -of csv=p=0 "$2";;
clean) rm -f "$W/clips$H"/*.mkv; echo "clips forgotten";;
*) sed -n 2,12p "$0";;
esac
