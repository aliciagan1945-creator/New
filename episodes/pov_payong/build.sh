#!/bin/sh
# assembles a runnable folder: patula-shorts engine + stickman film gear + this episode.  sh build.sh OUT ; then in OUT: node render.js all frames 4
O=${1:-build};D=$(cd "$(dirname "$0")"&&pwd);mkdir -p "$O"
cp -r "$D/../../.claude/skills/patula-shorts/engine/." "$O/";cp "$D/../pov_patula/rbg.js" "$O/"
K="$(cd "$D/../stickman_pov"&&pwd)";[ -d "$K/node_modules" ]||(cd "$K"&&npm i --silent)
printf "export{eraser,crumbs,filmCam,softbox,chair,backdrop,clapper}from'$K/props.js';export{drawInk}from'$K/puppet.ts';">"$O/gear_in.mjs"
"$K/node_modules/.bin/esbuild" "$O/gear_in.mjs" --bundle --format=esm '--external:three' '--external:three/*' --log-level=error|sed 's#three/examples/jsm/geometries/RoundedBoxGeometry.js#./rbg.js#'>"$O/gear.js";rm "$O/gear_in.mjs"
cp "$D"/*.js "$D"/*.py "$D"/t.json "$O/" 2>/dev/null;true
