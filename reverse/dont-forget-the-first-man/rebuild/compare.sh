#!/bin/bash
# ./compare.sh  -> ../compare.mp4 : the original left, the rebuild right, with the sound of the rebuild
cd "$(dirname "$0")"; ffmpeg -hide_banner -v error -y -i ../ref.mp4 -i out/final.mp4 -filter_complex "[0:v]setpts=PTS-STARTPTS,scale=-2:1280,setsar=1[a];[1:v]scale=-2:1280,setsar=1[b];[a][b]hstack=inputs=2:shortest=1[v]" -map "[v]" -map 1:a -c:v libx264 -preset veryfast -crf 21 -pix_fmt yuv420p -c:a aac -b:a 160k -movflags +faststart ../compare.mp4
