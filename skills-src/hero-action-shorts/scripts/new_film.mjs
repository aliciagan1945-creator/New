#!/usr/bin/env node
// Makes a new film folder with the hero, the engine and the action layer.   node new_film.mjs my-film [--landscape] [--style neon]
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { sync } from "./sync.mjs";

const args = process.argv.slice(2), dir = args.find((a, i) => !a.startsWith("--") && args[i - 1] !== "--style"), skill = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
if (!dir) { console.error("usage: node new_film.mjs <folder> [--landscape] [--style classic|ink|neon|paper|clay|blueprint|chalk]"); process.exit(2); }
const out = path.resolve(dir); if (fs.existsSync(path.join(out, "episode.js"))) { console.error(`${out} already holds a film (episode.js). Choose another folder.`); process.exit(1); }
fs.cpSync(path.join(skill, "template"), out, { recursive: true });
const ep = path.join(out, "episode.js"); let s = fs.readFileSync(ep, "utf8"); if (args.includes("--landscape")) s = s.replace("size: [1080, 1920]", "size: [1920, 1080]"); const k = args.indexOf("--style"); if (k >= 0) s = s.replace(/style: "\w+"/, `style: "${args[k + 1]}"`); fs.writeFileSync(ep, s);
const r = sync(out), sc = (f) => path.join(skill, "scripts", f);
console.log(`film folder: ${out}\n  ${r.w}x${r.h}, ${r.dur} s of video, ${r.shots} shots: the fight demo with the hero\nnext:\n  1. voice (optional):  ${path.join(out, "assets", "voice.wav")}\n  2. word times:        python "${sc("words.py")}" assets/voice.wav --script script.txt\n  3. write the shots in episode.js (keep the hero line in cast as it is)\n  4. look:              node "${sc("stills.mjs")}" . --per 2\n  5. render:            node "${sc("render.mjs")}" . film.mp4`);
