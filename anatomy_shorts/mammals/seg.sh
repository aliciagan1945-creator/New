# seg.sh K a b W H dir
f=$6/$1_$(printf %05d $2).mp4; [ -s $f ] && exit 0
./film $1 raw $2 $3 | ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s $4x$5 -r 30 -i - -c:v libx264 -preset ${PS:-medium} -crf ${CRF:-15} -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 $f.tmp.mp4 && mv $f.tmp.mp4 $f
