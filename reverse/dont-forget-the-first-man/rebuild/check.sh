#!/bin/bash
# ./check.sh [film]  -> size, length, black / frozen / silent stretches, loudness, cuts against the measured list
cd "$(dirname "$0")"; F=${1:-out/final.mp4}; T=$(mktemp -d)
ffprobe -v error -count_packets -show_entries stream=codec_type,codec_name,width,height,r_frame_rate,nb_read_packets,duration,start_time -of compact "$F" > $T/1 &
ffmpeg -hide_banner -nostats -i "$F" -an -vf "scale=180:-2,blackdetect=d=0.03:pix_th=0.06,freezedetect=n=0.0004:d=0.1" -f null - 2>&1 | grep -E "black_start|freeze_(start|duration)" > $T/2 &
ffmpeg -hide_banner -nostats -i "$F" -vn -af "silencedetect=n=-45dB:d=0.3,ebur128=peak=true" -f null - 2>&1 | grep -E "silence_|^ +(I|LRA|Peak):" > $T/3 &
python3 - "$F" > $T/4 <<'P' &
import subprocess, sys, numpy as np
CUT = [96,237,393,498,601,718,862,961,1042,1168,1465,1639,1735,1915,2026]
def g(f): r = subprocess.run(['ffmpeg','-v','error','-i',f,'-an','-fps_mode','passthrough','-vf','scale=54:96,format=gray','-f','rawvideo','-'], capture_output=True).stdout; return np.frombuffer(r, np.uint8).reshape(-1, 54*96).astype(float)

import os
if not os.path.exists('out/ref54.npy'): np.save('out/ref54.npy', g('../ref.mp4').astype(np.uint8)) # the original never changes: read once
a, b = g(sys.argv[1]), np.load('out/ref54.npy').astype(float); n = min(len(a), len(b)); print('frames film', len(a), 'original', len(b))
def at(x, c): d = np.abs(np.diff(x, axis=0)).mean(1); w = range(max(1, c-6), min(len(x)-1, c+7)); return max(w, key=lambda f: d[f-1]) - c
print('cut offset in frames (film, original):', [(c, int(at(a, c)), int(at(b, c))) for c in CUT])
e = [0]+CUT+[n]; print('brightness per shot original>film:', ' '.join('%d:%.2f>%.2f' % (i+1, b[e[i]:e[i+1]].mean()/255, a[e[i]:e[i+1]].mean()/255) for i in range(16)))
P
wait; for i in 1 2 3 4; do cat $T/$i; done; rm -r $T
