#!/bin/bash
# sheet.sh t1,t2,... [out] : render stills in parallel halves and tile them
IFS=, read -ra T <<< "$1"; n=${#T[@]}; h=$(((n+1)/2))
a=$(IFS=,; echo "${T[*]:0:h}"); b=$(IFS=,; echo "${T[*]:h}")
node render.cjs stills $a & [ -n "$b" ] && node render.cjs stills $b & wait
in=(); f=""; for i in "${!T[@]}"; do in+=(-i out/stills/still_$(node -p "String(+process.argv[1]).replace(\".\",\"_\")" ${T[$i]}).png); f+="[$i]scale=${3:-540}:-1[s$i];"; done
for i in "${!T[@]}"; do f+="[s$i]"; done; ffmpeg -v error -y "${in[@]}" -filter_complex "${f}hstack=inputs=$n" out/${2:-sheet}.jpg
