#!/bin/bash
# original score + effects. SFX / MUS set the balance, OUT the final level
cd "$(dirname "$0")"
ffmpeg -v error -y -i music.wav -i sfx.wav -filter_complex "[0]volume=${MUS:--3.9}dB[m];[1]aresample=48000,volume=${SFX:--5.5}dB[s];[m][s]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.56:level=disabled,volume=${OUT:--0.9}dB" -ar 48000 mix.wav
ffmpeg -v error -y -i music.wav -af "volume=${MO:--5.0}dB,alimiter=limit=0.82:level=disabled" -ar 48000 music_only.wav
for f in mix music_only; do echo $f; ffmpeg -hide_banner -i $f.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"; done
