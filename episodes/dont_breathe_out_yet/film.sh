#!/bin/sh
# Renders video/dont_breathe_out_yet.mp4 (1080x1920, 30 fps) from the C++ film, the voice and sound.py. About 3 minutes on 4 cores.
set -e
cd "$(dirname "$0")"; E=$(pwd); T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir -p video
python3 retime.py
g++ -O3 -march=native -ffast-math -std=c++17 -Wall -Wno-misleading-indentation film.cpp -o "$T/film" $(pkg-config --cflags --libs cairo freetype2)
(ffmpeg -v error -y -i voice.mp3 -af "highpass=f=70,acompressor=threshold=-20dB:ratio=2.2:attack=8:release=120" -ar 48000 -ac 1 "$T/v.wav"; python3 sound.py "$T/v.wav" "$T/mix.wav") &
cd ../../cpp/ice_cube_style
python3 -c "import re;c=[round(float(x)*30) for x in re.search(r'CUT.14.=.(.*?)}',open('$E/timing.hpp').read()).group(1).replace('f','').split(',')];n=c[13]+13;n=min(n,int((c[13]/30+.45)*30));b=[0,55]+c[1:2]+[c[1]+65]+c[2:5]+[c[4]+55]+c[5:6]+c[7:8]+[c[7]+50]+c[8:9]+[c[8]+55]+c[9:10]+[c[9]+55]+c[10:11]+c[12:13]+[n];print(*['%d %d'%p for p in zip(b,b[1:])],sep=chr(10))" | xargs -P4 -I{} sh -c 'set -- "$1" $2; "$1/film" $2 $3 | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1080x1920 -r 30 -i - -c:v libx264 -preset veryfast -crf 6 -pix_fmt yuv444p "$1/$(printf %04d $2).mkv"' _ "$T" {}
wait; for f in "$T"/[01]*.mkv; do echo "file '$f'"; done > "$T/l.txt"
L=$(ffmpeg -hide_banner -i "$T/mix.wav" -af loudnorm=I=-16:TP=-1.5:LRA=9:print_format=json -f null - 2>&1 | python3 -c "import sys,json;s=sys.stdin.read();j=json.loads(s[s.rindex('{'):s.rindex('}')+1]);print('measured_I=%s:measured_TP=%s:measured_LRA=%s:measured_thresh=%s:offset=%s'%(j['input_i'],j['input_tp'],j['input_lra'],j['input_thresh'],j['target_offset']))")
ffmpeg -v error -y -f concat -safe 0 -i "$T/l.txt" -i "$T/mix.wav" -af "loudnorm=I=-16:TP=-1.5:LRA=9:$L,aresample=48000" -vf "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:v libx264 -preset medium -crf 18 -c:a aac -b:a 192k -movflags +faststart -shortest "$E/video/dont_breathe_out_yet.mp4"
