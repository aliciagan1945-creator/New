#!/bin/sh
# assembles a runnable folder: patula-shorts engine + this episode.  sh build.sh OUT ; then in OUT: node render.js all frames 1
O=${1:-build};D=$(cd "$(dirname "$0")"&&pwd);G="$D/../../.claude/skills/patula-shorts";mkdir -p "$O"
cp -r "$G/engine/." "$O/";cat "$G/engine/cast.js" "$D/cast_add.js">"$O/cast.js";cat "$G/engine/sets.js" "$D/sets_add.js">"$O/sets.js"
cp "$D/episode.js" "$D/script.txt" "$D"/*.py "$O/";[ -f "$D/t.json" ]&&cp "$D/t.json" "$O/"
# captions are laid over the finished frames, so none are drawn here; softer nine-frame bounce on expression changes
sed -i 's#<canvas id=o#<script>window.NOCAP=1</script><canvas id=o#' "$O/index.html"
sed -i 's#^export const pop=(f,...t)=>{.*return 1},blink=#export const pop=(f,...t)=>{for(const a of t){const d=f-a;if(d>=0\&\&d<9)return[.97,.94,.935,.965,1.005,1.035,1.03,1.015,1.005][d]}return 1},blink=#' "$O/kit.js";grep -q '1.035,1.03' "$O/kit.js"
