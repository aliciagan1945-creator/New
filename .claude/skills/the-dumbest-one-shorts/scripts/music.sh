#!/bin/bash
# music.sh VIDEO VOICE MUSIC OUT.mp4 [UNDER]   puts quiet background music under the voice; the pictures are copied unchanged.
# UNDER = how many dB the music sits below the voice (default 17; 14 = clearly heard, 20 = barely there).
# The voice is brought to -15 LUFS, the music starts at its first sound, dips a little under words and fades out at the end.
set -euo pipefail
V=$1 A=$2 M=$3 O=$4 U=${5:-17}; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
loud(){ ffmpeg -hide_banner -nostats -i "$1" -af ebur128 -f null - 2>&1 | awk '/^ *I:/{x=$2} END{print x}'; }
D=$(ffprobe -v error -select_streams v -show_entries stream=duration -of csv=p=0 "$V"); F=$(awk "BEGIN{print $D-.8}")
G=$(awk "BEGIN{print -15-($(loud "$A"))}")
ffmpeg -v error -y -i "$A" -af "aresample=48000,volume=${G}dB,alimiter=limit=0.8:attack=2:release=60:level=0,aformat=channel_layouts=stereo,apad,atrim=0:$D" "$T/voice.wav"
ffmpeg -v error -y -stream_loop -1 -i "$M" -i "$T/voice.wav" -filter_complex "[0:a]silenceremove=start_periods=1:start_threshold=-45dB,aresample=48000,aformat=channel_layouts=stereo,atrim=0:$D,volume=-12dB[m];[m][1:a]sidechaincompress=threshold=0.03:ratio=1.35:attack=60:release=500,afade=t=in:d=0.05,afade=t=out:st=$F:d=0.8" "$T/music.wav"
G=$(awk "BEGIN{print -15-$U-($(loud "$T/music.wav"))}")
ffmpeg -v error -y -i "$V" -i "$T/voice.wav" -i "$T/music.wav" -filter_complex "[2:a]volume=${G}dB[m];[1:a][m]amix=inputs=2:normalize=0:duration=first,alimiter=limit=0.84:level=0[a]" -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$O"
echo "voice $(loud "$T/voice.wav") LUFS, music $U dB below it, together $(loud "$O") LUFS, $D s"
[ -z "${KEEP:-}" ] || cp "$T"/*.wav "$KEEP/"
