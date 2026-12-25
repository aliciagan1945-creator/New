#!/bin/bash
# sheet.sh "t1,t2,..." name [tile width]: render stills and tile them
cd "$(dirname "$0")"; node render.cjs stills "$1" || exit 1
i=(); f=""; n=0; for t in ${1//,/ }; do k=$(node -p "String(+'$t').replace('.','_')"); i+=(-i "out/stills/still_$k.png"); f+="[$n]scale=${3:-420}:-1,pad=iw+6:ih+6:3:3[v$n];"; n=$((n+1)); done
l=""; for ((k=0;k<n;k++)); do l+="[v$k]"; done; ffmpeg -v error -y "${i[@]}" -filter_complex "${f}${l}hstack=inputs=$n" -frames:v 1 "out/$2.png"
