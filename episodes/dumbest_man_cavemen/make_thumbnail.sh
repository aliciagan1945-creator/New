#!/bin/sh
# Draws thumbnail.png (1080x1920). Needs g++, ffmpeg and node with playwright.
set -e
cd "$(dirname "$0")"; T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
g++ -O3 -march=native -ffast-math -std=c++17 -pthread thumbnail.cpp -o "$T/draw"; "$T/draw" "$T/scene.ppm"
ffmpeg -v error -y -i "$T/scene.ppm" "$T/scene.png"; cp thumbnail.html title_font.woff2 "$T/"
node -e "const {chromium}=require('playwright');(async()=>{const b=await chromium.launch(),p=await b.newPage({viewport:{width:1080,height:1920}});await p.goto('file://$T/thumbnail.html');await p.waitForFunction(()=>document.title=='ok');await p.waitForTimeout(300);await p.screenshot({path:'thumbnail.png'});await b.close()})()"
