# sheet.sh K scale times... -> K.png contact sheet
k=$1; q=$2; shift 2; rm -f st/${k}_*.ppm; a=($*); n=${#a[@]}
for j in 0 1 2; do l=(); for((i=j;i<n;i+=3)); do l+=(${a[$i]}); done; [ ${#l[@]} -gt 0 ] && ./film $k still $q ${l[@]} & done; wait
c=${COLS:-6}; r=$(( (n+c-1)/c )); ffmpeg -v error -y -pattern_type glob -i "st/${k}_*.ppm" -vf "scale=${WD:-340}:-1,tile=${c}x${r}" -frames:v 1 st/$k.png
