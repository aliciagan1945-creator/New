---
name: race-lanes-shorts
description: Make 35 s vertical (1080x1920, 30 fps) "WHO CAN … FIRST?" race shorts. A painted hook scene, then 4 stacked lanes where four stickman archetypes (Discipline, Motivation, Obsession, Madness) flee a big chaser through changing worlds, each with a speech line, a metre counter and a progress bar, ending on "WHICH ONE ARE YOU?". Built in three.js as painted ink cards with parallax, per-lane colour grading, selective bloom and rim lighting, with synthesised music and SFX. The bundled engine works and already rendered "Who Can Escape the Ogre First?". Also includes the measured style replica prompt of the two reference shorts (bear cave, T-rex) with their frames. Use whenever the user mentions "who can … first" videos, 4-lane or race-lane stickman shorts, the bear cave / T-rex / ogre / crocodile race video, Discipline vs Motivation vs Obsession vs Madness, or asks for another one with a new chaser or topic, even if they don't name the style.
---

# Race-lanes shorts ("WHO CAN … FIRST?")

A working pipeline built from two reference shorts: "Who can dig out of the bear cave?" and "Who can escape the T-rex first?". It has made crocodile sample stills and a full 35.5 s ogre video (`assets/ogre_t*.jpg`, `assets/ogre_thumbnail.jpg`).

## Ask first, then stills, then video
1. If the **chaser** (animal or monster) or the **topic and goal** is missing, ask in one short message and wait. Original creatures only: no copyrighted or trademarked characters such as the Hulk; offer an original giant instead.
2. Write the 4-lane beat sheet: the title, each lane's speech lines and its final metres. Use MASTER_PROMPT §9 for the formula. Get approval, or go straight on if the user says "right away".
3. Render **approval stills** with `scripts/stills.sh` (hook, one moment per lane, finish, end card). Then render the video, unless the user asked to skip the stills.
4. After every render, give a **post title** and a **thumbnail**: a frame from the hook just before the hit reads best.
5. Every new video gets **new worlds and new outfits or props**. Don't reuse the forest / camp / village / crystal / castle set or the ogre gags as they are.
6. These shorts use on-screen speech and HUD text by design, because that is the reference format. If the user has asked elsewhere for no captions, say once that this format needs them. There is no voiceover by default. If one is wanted, write it ElevenLabs-ready: plain paste-ready prose with no labels or line numbers.

## Sources of truth
- `references/MASTER_PROMPT.md`: the measured spec. §1 timeline, §2 exact layout (lane panels x 90–989, 264 px tall, tops 300/576/852/1128, hook window y 333–1470), §3 type (Oswald 700), §4 stickmen (lane head 39 px, stroke 11, outline 3, ~5 heads tall; hook head ~105 px), §5 animals, §6 worlds, **§7 lighting (the most important part)**, §8 camera and editing, §9 script formula, §10 audio, §12 QA checklist.
- `references/beats/ref_bear_cave.md`, `ref_trex.md`: beat-by-beat breakdowns of the two references.
- `references/frames/`: keyframes (`A_bear_*`, `B_trex_*`), 2 fps contact sheets, gridded measurement crops, 30 fps motion strips. Look at them before drawing a new chaser or world.
- `references/FILM_FORMAT.md`: the `film.js` schema, every beat key, and how to swap the chaser or add a world.

If you write a prompt for another code agent instead of rendering, paste MASTER_PROMPT plus a beat sheet as one copy block per scene. Put each scene in its own block, and include the full master prompt inside each block.

## Engine (`scripts/engine/`)
| file | role |
|---|---|
| `film.js` | **the script**: title, timings, 4 lanes × sticky beats |
| `video.js` | runtime: per-lane render targets → post shader (selective bloom, grade, vignette, flash), scissored composite, HUD canvas, `window.renderFrame(f)` |
| `paint.js` | ink painter (`inkShape`), stickman angle rig `drawRig` + poses `PZ` + `cycle()`, `drawOgre`, `drawCroc` |
| `envs.js` | painted worlds (sky / far / mid / fg strips, additive glow, ground, grade) |
| `props.js` | bonfire, pot, fence, gate, crystal block, bone, turnip, zzz, starburst, debris, flames, smoke, speed lines, skull |
| `events.mjs` → `audio.py` | beats → SFX event list → numpy music bed + SFX |
| `render_video.mjs` | headless Chromium (swiftshader) frame range → JPEGs |
| `index.html`/`main.js`/`sets.js`/`render.mjs` | the older still-only renderer (crocodile samples) |

## Run it
```bash
S=<this skill dir>/scripts; W=~/race_work
bash $S/setup.sh $W                          # copies engine, installs three@0.160 + Oswald, links Playwright, checks numpy
# edit $W/film.js (and envs/props/paint for new worlds or a new chaser)
bash $S/stills.sh $W out/sheet.jpg 1.0 5 12 21 33.2 34.8   # approval sheet
bash $S/render.sh $W out/video.mp4 4         # 4 parallel workers, ~4 s/frame each; audio + loudnorm; ffprobe check
```
Needs node, python3 with numpy, and ffmpeg. In cloud sessions Playwright and Chromium are preinstalled, so don't reinstall them. Check that the log shows no `[err]` lines and that the frame count is complete. Then pull 6–8 frames with ffmpeg, compare them against `references/frames/`, and run the §12 QA before you deliver.

## Lessons from the builds
- Characters live in **lane coordinates**: put the stickman at sx ≈ 520–540, away from the speech text on the left. The chaser goes at x ≈ 165, and 330 is grab reach.
- Bloom only on the emissive layer (additive cards). Otherwise the white stickmen glow.
- A chaser that fills the lane can't carry a rider, because the rider gets cropped. Use a leg-hug or dangle-from-hand gag instead.
- Keep `say` to ≤13 visible characters per line. Keep worlds bright enough: night sets need moon or fire key light plus rim light, not just a dark grade.
- The proven arc: Discipline wins at exactly the goal ("...AS PLANNED."). Motivation fails, then turns LOCKED IN and nearly ties. Obsession gets hurt and then frozen or trapped. Madness befriends the chaser and comes last, happy.
