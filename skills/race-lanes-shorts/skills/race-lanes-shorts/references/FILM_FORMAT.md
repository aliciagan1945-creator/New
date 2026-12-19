# film.js format and engine extension guide

`scripts/engine/film.js` exports `FILM`. `video.js` reads it and draws every frame without keeping state between frames, so any frame can be rendered by itself and workers can run in parallel.

## Top level
| key | meaning (ogre film value) |
|---|---|
| `title` | two lines; wrap the red/accent word in `|…|` → `['WHO CAN ESCAPE', 'THE |OGRE| FIRST?']` |
| `accent` | colour of the `|…|` title word (`#FF8A3D`) |
| `fps`, `duration` | 30, 35.5 s (frames = ceil(duration × fps)) |
| `lanesAt` | end of the hook, when the 4 lanes appear (1.8 s) |
| `endA`, `endB` | end card: "WHICH ONE ARE" at endA, "YOU?" at endB |
| `goal` | finish distance in metres (500) |
| `hook.smash`, `hook.skull` | hook beats: the hit (red flash, shake, debris) and the skull pop |

## Lane
`{ label, color, hi, labelRed?, progress, beats }`
- `label`: archetype name in the badge (DISCIPLINE / MOTIVATION / OBSESSION / MADNESS is the proven quartet).
- `color` / `hi`: badge and bar colour plus its highlight.
- `labelRed`: draws the label in red.
- `progress`: `[[t, metres], …]`, eased between keys. It drives the counter and the bar, and it scrolls the world at `PXM = 9` px per metre. A flat stretch means the character has stopped and the world stops too.

## Beats (sticky: a value stays until a later beat changes it)
| key | values |
|---|---|
| `t` | seconds |
| `env` | `forest` `camp` `village` `crystal` `castle` (or any key you add to `ENVS`). Changing it fires a 0.2 s white flash |
| `act` | cycles `run` `walk` `flail` `dance` `flex`; poses `stand` `cheer` `sit` `sitPhone` `lie` `duck` `point` `give` `shrug` `dangle` `inPot` `frozen` |
| `sx`, `tw` | stickman x inside the 900 px panel (≈520–540 normal), tween time in s (default 0.4) |
| `hipY`, `rot`, `flip` | pin the hips (dangle 139, pot 168, `null` = on the ground), body rotation (π = upside down), mirror |
| `arc`, `spin` | `{h, d}` jump/knockback arc in px and s; spins per arc |
| `face` | `null`, `sleep`, `crazy` |
| `headMark`, `bandage`, `glow`, `fx` | damage marks; glow colour; `fx: 'fire' | 'gold' | null` |
| `ghost` | shows faded "ghost" text behind the speech |
| `say` | speech, ≤13 visible characters per line (auto-split); red words in `|…|`; `null` clears |
| `label`, `color`, `hi`, `border` | mid-race transformation (e.g. LOCKED IN) |
| `flash` | `{color:[r,g,b], a, dur}`, a full-lane flash |
| `props` | list, replaced as a whole: `bonfire` `pot` `potBroken` `fence` (`breakAt`) `turnip` `bone` `crystalBlock` `gate` (`at:[t,x]` slides it in for the finish) `zzz`. Add `hand:true` to hold it, `move:true` to scroll it with the world |
| `ogre` | chaser: `x` (165 default; 330 = grabbing reach; negative = off screen), `expr` (`angry` `roar` `happy` `sleep` `blink`), `swing`, `roar`, `trip` (events), `dance`, `stir`, `hold` (hides the club while dangling someone) |

## Sound
`events.mjs` turns the beats into timed SFX: speech ticks, whoosh/thud on swings, roar, bonk on red flashes, power-up on label changes, ice, crash, boing, ding, finale. `audio.py events.json out.wav` synthesises a 124 BPM Am–F–C–G bed plus those SFX with numpy. `render.sh` then runs loudnorm to I=-15 during the encode. Add new event names in both files.

## Swapping the chaser (new animal or monster)
The ogre is drawn by `drawOgre` in `paint.js` (a hand-built Path2D card: `inkShape` fill → rim band on the light side → inner line → outer ink). For a new chaser:
1. Write `drawX(ctx, {x, y, s, expr, rim, light, inkW, …})` next to it, in the same ink recipe and on a 0–1 unit scale. `drawCroc` in `paint.js` is a second worked example.
2. In `video.js`, replace the two `drawOgre` calls (the lane at `OGRE_S = 0.62`, the hook at s 2.6) and the club-swing block, which handles impact, starburst and shake. Keep the event names, or rename them in `events.mjs` too.
3. Size it so it fills about 90% of the 264 px lane height with its head partly cropped at the top, as in the reference. Its front edge sits at about 25–35% of the panel width.
4. Rename the `ogre` key in your beats only if you also rename it in `laneState`.

## Adding a world
Add an object to `envs.js` with `groundY, rim, light:[x,y], tint, post:{expo,tint,tintAmt,vig,focus,bloom,sat,lift}` and the painters `sky(c,w,h)` (static), `far/mid/fg(c,W,h)` (strips 2400 px wide; wrap the drawing in `rep()` so it tiles), optional `midAdd`, `add` (additive glow, picked up by the bloom) and `ground(c,w,h,scroll)`. Register it in `ENVS`. Lighting rules: MASTER_PROMPT §7. Keep at least one warm source and one cool source per world, light the rim from the key side, and use `add` only for things that emit light.

## Old still engine
`index.html` + `main.js` + `sets.js` + `render.mjs` is the first crocodile still renderer (single frames, hook plus 4 lanes). Use it to prototype a new animal or world as stills without touching the video runtime.
