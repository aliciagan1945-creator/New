#!/bin/bash
# ./sheet.sh name "t1 t2 ..." cols [extra]  -> reference on top, rebuild below, for each time
cd "$(dirname "$0")"; S=${SCR:-../sheets}; n=$1; T=($2); C=$3; shift 3
rm -f out/s_*.jpg; a=(); b=(); for i in "${!T[@]}"; do [ $((i%2)) = 0 ] && a+=(${T[$i]}) || b+=(${T[$i]}); done
(node render.mjs stills ${a[@]} w=360 "$@" 2>&1 | grep -v "GPU stall" & [ ${#b[@]} -gt 0 ] && node render.mjs stills ${b[@]} w=360 "$@" 2>&1 | grep -v "GPU stall" & wait)
rm -rf $S/sh; mkdir -p $S/sh; for t in ${T[@]}; do k=$(printf %05.2f $t); echo "$t $k"; done | xargs -P4 -L1 bash -c 'ffmpeg -v error -y -ss $0 -i ../ref.mp4 -frames:v 1 -update 1 -vf scale=360:640 '$S'/sh/r_$1.jpg; convert '$S'/sh/r_$1.jpg out/s_$1.jpg -append -gravity NorthWest -fill white -undercolor black -pointsize 22 -annotate +2+2 $1 '$S'/sh/c_$1.jpg'
montage $S/sh/c_*.jpg -tile ${C}x -geometry +2+2 -background black $S/$n.jpg
python3 - $S/sh <<'P'
import sys,glob
from PIL import Image
import numpy as np
o=[]
for a in sorted(glob.glob(sys.argv[1]+'/r_*.jpg')):
    k=a[-9:-4]; f=lambda p:np.asarray(Image.open(p).convert('RGB').resize((90,160)),float).mean((0,1))/255
    x=f(a); y=f('out/s_'+k+'.jpg'); o.append(f"{k} {x.mean():.2f}>{y.mean():.2f} rgb {x[0]:.2f},{x[1]:.2f},{x[2]:.2f}>{y[0]:.2f},{y[1]:.2f},{y[2]:.2f}")
print('lum ref>mine'); print('\n'.join(o))
P
