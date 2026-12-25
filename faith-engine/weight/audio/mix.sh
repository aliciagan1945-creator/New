#!/bin/bash
# the supplied track + effects. SFX / MUS set the balance, OUT the final level
cd "$(dirname "$0")"
ffmpeg -v error -y -i music.wav -i sfx.wav -filter_complex "[0]volume=${MUS:--6.5}dB[m];[1]aresample=48000,volume=${SFX:--7.5}dB[s];[m][s]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.56:level=disabled,volume=${OUT:-0.8}dB" -ar 48000 mix.wav
for f in mix; do echo $f; ffmpeg -hide_banner -i $f.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"; done
