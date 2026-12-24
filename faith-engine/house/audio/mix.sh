#!/bin/bash
# music + effects; the track is muffled while the camera is underwater
cd "$(dirname "$0")"
ffmpeg -v error -y -i music.wav -i sfx.wav -filter_complex "[0]volume=-4.7dB,lowpass=f=520:enable='between(t,26.1,28.1)'[m];[1]volume=${SFX:--8.5}dB[s];[m][s]amix=inputs=2:normalize=0:duration=longest,alimiter=limit=0.82:level=disabled,volume=-4.5dB" -ar 44100 mix.wav
ffmpeg -v error -y -i music.wav -af "volume=-4.2dB,alimiter=limit=0.82:level=disabled,volume=-4dB" -ar 44100 music_only.wav
for f in mix music_only; do echo $f; ffmpeg -hide_banner -i $f.wav -af ebur128=peak=true -f null - 2>&1 | grep -E "^ +(I|Peak):"; done
