#!/bin/sh
# Draws thumbnail.png (1080x1920). Needs g++, ffmpeg and node with playwright.
set -e
cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
g++ -O3 -march=native -ffast-math -std=c++17 -pthread thumbnail.cpp -o "$T/draw"; "$T/draw" "$T"
for f in "$T"/*.pam; do ffmpeg -v error -y -i "$f" "${f%.pam}.png"; done; cp thumbnail.html "$T/"
node -e "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://$T/thumbnail.html');await p.waitForLoadState('networkidle');await p.screenshot({path:'thumbnail.png'});await b.close()})()"
