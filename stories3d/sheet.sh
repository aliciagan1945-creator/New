#!/bin/sh
# ./sheet.sh <film> <out.jpg> [columns]   all shot stills on one sheet
cd "$(dirname "$0")/out/$1"; N=$(ls c_*.jpg | wc -l); K=${3:-6}; ffmpeg -v error -y -pattern_type glob -i 'c_*.jpg' -vf "scale=300:-2,tile=${K}x$(( (N + K - 1) / K )):padding=4" -frames:v 1 "$2"
