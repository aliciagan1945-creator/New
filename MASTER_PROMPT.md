# MASTER PROMPT — "Calmest / Luckiest Man Alive" 3D toon shorts (three.js, no Blender)

Paste this whole file into your code agent (Claude Code / Gemini / Antigravity), along with the two reference videos and the frame sheets in `reference/`. The working three.js engine is in `engine/`. Per-shot timing for both reference videos is in `reference/SHOT_BREAKDOWN.md`: shot tables, caption timings and the narration rebuilt from the captions. Read it before scripting.

---

## 0. Goal
Build vertical **1080×1920, 30 fps, 60–75 s** story shorts that match the reference style exactly. Everything is real-time **three.js r160** rendered headless (Playwright + Chromium, then ffmpeg). **No Blender, no 2D cut-out cards.** Every character and set is a real 3D toon mesh with ink outlines.

## 1. Look: what you see in every frame
- **Rendering:** 3D cel shading. Use `MeshToonMaterial` with a **3-band ramp** (shadow ≈ 41 %, mid ≈ 75 %, lit 100 %) and **nearest** filtering. The bands have soft edges, never smooth Phong. Shadows lean cool purple (hemisphere ground colour `#8a6fb0`). The key light is warm (`#ffe2b8`) from the upper front. A pink rim light (`#ffc9e8`) comes from behind.
- **Ink:** every mesh has an inverted-hull outline, extruded along normals in the shader at a **constant screen width: 4.9 px on the 1080×1920 frame**, the same in close-ups and wide shots (measured, see `style.md`). Small details (buttons, fingers) go down to 3 px. Eye, lid, brow and mouth lines are the exception: they scale with the head. Ink colour is near-black aubergine `#1a1420`. Explosions get a darker orange ink (`#c2501e`), clouds a lilac ink (`#a88fb8`). Facial lines (brows, lid line, mouth, nose) are separate ink tubes, not textures.
- **Post (always on):** 
  1. **Depth of field.** Draw the background layer with a 2–6 px blur, then the subject sharp on top.
  2. **Soft bloom.** Blur the frame by 28 px and screen it back at 0.2–0.3.
  3. **Warm soft-light grade.** Use `rgba(255,180,115,0.3–0.4)`. Tint it pinker for dusk.
  4. **Light black lift and vignette.** Lift blacks very slightly. Use a purple-black vignette (`rgba(20,10,30,0.45)` at the corners).
  5. **Film grain.** Use ±7 levels of grain.
  
  The overall feel is hazy, glowing and storybook-soft.
- **Palette:** saturated but creamy. Use sunset lavender `#8d7fc7` → peach `#f4b98a` → gold `#ffd89a`. Use teal sea `#2fa7b5` with white hand-drawn swirl lines. Use night ocean navy `#1c2f6b`. Use olive/mustard and purple camo for the military. Use a golden-crust sandwich as the hero prop.

## 2. The hero: match this exactly (measured from the reference close-ups and full-body frames)
**Proportions: about 4 heads tall** (measured on the full-body frames). Head (chin to skull top) = 1, torso (chin to shirt hem) ≈ 1.5, legs (hem to sole) ≈ 1.5. With hair the head is about 1/3.4 of total height. The head is an egg shape, slightly taller than wide (rx 0.48, ry 0.555, rz 0.47), with full cheeks and jaw. The ears are big.

**Neck: always visible.** It's a slim skin cylinder (about 0.2 of head width, about 0.25 head-heights long) between the chin and the black tee's round **crew neckline**. Never sit the head straight on the body.

**Eyes (the most important part).** Build each eye as a **bulging 3D dome** (sphere flattened to 0.5 depth, sitting forward of the face). Paint the eye graphic on it every frame (canvas texture, planar UV from the front), so the flat cartoon read is exact and it still has volume:
- **Size and shape:** big tall ovals, about 35 % of head width each, height 1.17× width. They nearly touch at the nose bridge and sit at mid-face.
- **Outline:** a thick, uniform, **closed ink circle** (about 8.5 % of eye radius).
- **Sclera:** mint-white `#eef7f1`, shading slightly to `#d9ebe4` at the bottom.
- **Lid at rest:** the heavy upper lid covers **about 50 %** (the references measure 45–52 %). The lid line sits **at the centre**, so the lower half shows white.
- **Lid colour:** skin `#f3d1a6` with a **warm pink-orange band `#eba585` directly above the lid line** (bottom ~25 % of the lid).
- **Lid line:** a **thick, almost straight ink line** (about 10 % of eye radius) running edge to edge, with the outer corner a touch lower.
- **Pupils:** black ovals about 25 % of eye width, with **a white catch-light dot**. The **top of the pupil is always clipped by the lid line** (pupil tucked under the lid). This is the signature bored, smug look.
- **Motion:**
  - **Side glance:** the lids stay fixed and both pupils slide together (ease-in-out over 8–14 frames, hold 1–2 s).
  - **Slow blink:** 3 frames down, 2 held, 4 up.
  - **Closed eye:** the outline circle stays, the lid skin fills it, and a **curved lash line sags low in the eye like a "u"**. This is also the content-bite face, with the lower lid slightly up and the brows relaxed.
  - The hero never opens his eyes wide. Wide eyes with centred pupils are only for the shocked side characters.
- **Brows:** **short, thick, nearly straight bars with rounded ends** (about 60 % of eye width), set high above the eyes, just under the fringe tips.
- **Nose and mouth:** the nose is a tiny warm-brown tick. The mouth is a small lopsided smirk with a corner tick. Variants: flat, chew (cheek puffs), open "o".
- **Blush:** pink ovals under the outer eye corners at 50 % opacity.
- **No hard cast shadows on the face**, only the soft toon bands.

**Hair (our original design, short and simple; not the reference's spikes):** a neat **short blue-black crop** (`#1d1c2b`, soft strand streaks `#33354f` / `#4d5078`):
- A soft cap hugging the skull, with the hairline at about y 0.42 so the forehead and brows stay visible.
- A **short fringe of 5 rounded clumps swept to one side**.
- A gentle top volume and **one small crown tuft**.
- Short sides over the ears. Everything is inked, with no tall spikes.

**Body type (as the reference builds it):** a **soft bean torso** with **narrow, sloped, rounded shoulders**, widening gently to a fuller belly and hips. It sits on straight, fairly thick legs. There are no hard corners and no visible muscle. The arms are **slim smooth tubes with no visible joints**. Relaxed hands reach the upper thigh.

**Hands (as the reference draws them):** simple, smooth and soft. A palm shape and **4 long, slightly tapered fingers that touch** read almost as one shape. The thumb is separate and the outline is thin. Relaxed hands curl slightly. Gripping hands wrap the fingers around the object. Never jointed sausage fingers or nail lines.

**Outfit (current, locked for the hero): delivery uniform** (`makeHero({ outfit: 'delivery' })`, the default):
- **Blue baseball cap** (`#1f5fd6`): a 6-panel crown with darker seams and a top button, hugging the head. The **curved brim angles down** and sits just above the brows, which show under it. Only the short hair at the back shows under the cap.
- **Blue polo shirt** (`#1f5fd6`, bands `#174bb0`): a fold-down collar (stand plus two wings), a short button placket with 2 white buttons, and short sleeves with **darker ribbed cuff bands**. It has the same soft bean fit, hanging just over the jeans.
- **Jeans:** medium blue (`#4f6ea8`), loose straight legs with a darker hem.
- **Sneakers:** **chunky white**, with a light-grey sole.
- **Prop: a cardboard delivery box** (kraft `#c89c62`, edges `#a97c45`, tape `#dcc08f`), 1.0 × 0.5 × 0.5 head units, carried in front of the belly. The **left hand is palm-up under the bottom-left** and the **right hand grips the right side**. `holdBox()` places both hands automatically after every `pose()`.

**Alternate outfit** (`outfit: 'tee'`): a black crewneck tee with a white-outlined green clover print, the same jeans and sneakers, and a triangle sandwich as the prop.

**Motion rules for every character:**
- Blink every 3 to 4 seconds. Vary the gap so it never looks mechanical.
- Reacting to a sound: the eyes move first, the head follows about 6 frames later, then the expression changes.
- Exaggerate expressions so they read on a small phone screen: push brows, lids and mouth about 35 % further from neutral. The calm hero stays calm: exaggerate his calm looks (slower blink, higher brow, bigger smirk), not panic.
- Change expressions with a bounce: a 3-frame gather, a pop past the pose, then settle in about half a second. Never jump from one face to another in one frame. (Scene cuts stay hard cuts.)

**Personality in poses:** totally relaxed. He leans back while falling, sits cross-legged on objects, and carries his delivery box at belly height. The weight is lazy and he never panics. **His reaction to every disaster is calm**: a slow blink, a side glance, a tiny shrug of the box, then a smirk. With the tee outfit, the reaction is a calm bite of the sandwich instead.

**Side characters, same build rules:**
- A **mustached general**: purple cap, mustard uniform, medals, big pink nose, eyes **wide open**.
- A **chef-hat cook** version of the hero.
- A **white-bearded ship captain**.
- A **top-hat rich man** with a walrus moustache.
- **Background soldiers** in mustard and purple, shown in crowds.

Their eyes are the same sphere construction, with lids up and pupils centred for shock.

## 3. Sets: always real 3D sets, never plain backdrops
- Sky (gradient dome).
- Toon puff clouds (clustered inked spheres).
- **Explosions** (orange-yellow puff clusters with grey-purple smoke on top).
- Patchwork farmland seen from high up, blurred.
- Low-poly planes.
- Olive aerial bombs.
- A galley kitchen with tiled walls, hanging copper pans, a checker floor and a stove pot.
- A grassy field with 50 camo tanks.
- A cratered field seen from above.
- Teal sea with white swirl lines.
- A sugar cargo ship (sacks, crates stencilled "SUGAR").
- Ship interiors: grand staircase with red carpet, flooded green corridor with hazard stripes and portholes, kitchen with pots floating.
- The deck at night under a full moon.
- An ocean-liner model at sea.
- A lifeboat.

Each new video gets **new sets**, built from these same primitives.

## 4. Camera and editing grammar
- **Average shot is 1.0–1.4 s.** The WW2 reference runs 67.8 s with about 70 shots (about 0.97 s each). The Titanic reference runs 75 s with about 53 shots (about 1.4 s each). Something always moves: a slow push-in (2–4 % per second) on nearly every hold.
- **Shot mix:** MCU hero with sandwich (about 35 %), extreme close-up of the eyes or face (crash-zoom on the punchline word), wide establishing shot of the absurd setup, top-down / bird's-eye (maps, crosshair over tanks, crater field, pot in water), low-angle hero shots, and a POV close-up of the object he is holding (the reference does this with planes reflected in the coffee; do the same with something reflected or framed in his prop).
- **Transitions:**
  - Hard cuts on words.
  - **Whip-pan blur.**
  - **Smoke or cloud wipe:** a puff cluster fills the frame, then reveals the next scene.
  - **Zoom-through:** push into an object, such as a parachute, a map or the cup, to cut.
  - **Match cut:** for example, a falling map lands in a pocket.
  - **Fade to cream** for time skips.
  - Small camera shake on impacts.
- **Motion:** squash-and-stretch on landings. Bombs and props tumble with spin. Cloth and parachutes billow with a slight sine wobble. The camera eases in and out (no linear moves).

## 5. Overlays
- **Captions:** **one word at a time**, sometimes two. Use **Anton** in uppercase, white, at about 112 px on 1080 width, with a **thick black stroke (~20 px)** and a **hard black drop shadow** offset (6, 9). Centre them horizontally at **71.5 % of frame height**. **Coloured words:** green `#7bea5a` marks luck words (LUCKIEST, DECOY, MISSES, SIZE, REFILL, TIMING). Yellow `#ffe14a` marks irony words (TITANIC?, NAPKIN, SHOWERS, TWELVE, POT, ANYWAY, ELEVATOR, SUGAR). Each chunk pops in from about 70 % to 100 % scale over 3–4 frames.
- **Status pill** (for example "DRY STREAK: 31 YEARS"): white rounded rectangle, black stroke, Anton, top centre. A ✓ appears at the payoff.
- **Counters and badges:** an elevator floor badge ("▼4 → ▼2 → ▼1 → G") in a dark pill with a yellow number.
- **CTA:** "SUBSCRIBE" painted as a decal on the boat or ship hull. The final shot has a **search-bar comment box** typing "drop him in …", which asks viewers to choose the next setting.

## 6. Script formula (both references follow it)
1. **Hook (0–3 s):** "What if the **luckiest** man alive was in/on **[famous disaster]**?" Show the hero calmly biting his sandwich while chaos explodes behind him.
2. **Ridiculous setup (3–12 s):** he is in the worst place (falling with no parachute, on the Titanic) and treats it like a café.
3. **His only "problem" (about 10 s):** something tiny, like *no sugar* or *never been wet*. It runs as a gag through the whole video.
4. **Chain of lucky coincidences (12–55 s):** each action of the world accidentally saves him and also accidentally wrecks the enemy or gets him further. Each beat is one sentence. He is passive and the world does the work. Escalate: a bomb becomes his table, someone else's parachute, a polite enemy sign, the cook job, a pepper-bomb sneeze, a secret map he uses as a napkin, a decoy tank army, planes bombing the decoys, riding a tank across the sea, a ship full of sugar.
5. **Payoff (55–65 s):** he finally gets the tiny thing (one spoon of sugar / still dry). The status pill gets a ✓. He receives a medal without noticing.
6. **Loop and CTA (last 3–5 s):** "Should we drop him … next?" Show the search bar typing "drop him in", then cloud-wipe back to **the exact first frame** so the video loops seamlessly.

**Narration voice:** a fast, dry, deadpan male narrator, about 3.2 words per second, with no pauses between beats. Short declarative sentences in the present tense ("He lands. On a bomb. Which is now his table."). Make the voiceover script ElevenLabs-ready: plain text with no labels. Write the beats around eating ("He takes a bite.") where the reference has sipping.

## 7. Engine contract (as implemented in `engine/`)
- `lib/toon.js`: toon ramp, shader outline (`INK_PX` sets the screen width; `hull(geo)` closes corners and is required on any mesh that uses `outlineMat()` directly), `inked()`, `stroke()`, `tube()`, `blob()` and `capsule()`.
- `lib/hero.js`:
  - `makeHero({scale})`. The default scale is 0.55, which makes him about 2.35 world units tall and matches the sets.
  - `setFace(h,{lid,low,gx,gy,brow,browTilt,mouth})`. `lid` runs 0 (wide) → 0.5 (signature) → 1 (shut). `gx` runs from −1 to 1 for pupils sideways. `mouth` is `smirk`, `flat`, `chew` or `open`. This call repaints the eye domes.
  - `pose(h,{head,body,armL/R:[shoulder,elbow,wrist],legL/R})`.
  - `makeSandwich()`.
- `lib/scenes.js`: each shot's `build()` returns `{scene,camera,update?(t),duration?,caption,capColor,pill,bgBlur,glow,grade}`. `update(t)` animates the shot and returns per-frame overrides (caption, `capScale` for the 70 → 100 % pop). Layer 1 is the background and gets the DOF blur. The `clip` shot is the reference animation: glance, slow blink, glance back, bite, smirk.
- `index.html`: builds the shot once. `window.renderFrame(t, frame)` does the two-pass render (blurred background, sharp subject), then glow, grade, vignette, per-frame grain, pill and caption.
- `render.mjs`:
  - Stills: `node render.mjs <outDir> shot "shot?t=4.4" "shot?t=5.8&cap=0"`.
  - Video: `node render.mjs --clip <shot> out.mp4 30` streams JPEG frames into ffmpeg (libx264, CRF 16).
  - Afterwards, mux the voiceover plus SFX (whoosh, boom, bite/crunch, splash) at about 50 % of the voice level.
- `probe.mjs`: solves an arm pose numerically, for example the hand-to-mouth pose for a bite. Use it whenever a hand has to reach a body point.

## 8. Quality bar (check every still against the reference sheets)
- [ ] He is about 4 heads tall, with a **visible neck** and a crew neckline.
- [ ] The eyes are big tall domes with a closed outline, the lid line at the centre (lid covers about 50 %), the pink-orange band above it, and pupils clipped by the lid.
- [ ] Closed eyes show a low "u" lash arc inside the circle. The blink runs 3 frames down, 2 held, 4 up.
- [ ] Brows are short thick bars set high. The smirk is small and lopsided.
- [ ] The hair is the original short crop: soft cap, short swept fringe and one crown tuft.
- [ ] The body is a soft bean torso with sloped shoulders. He wears the blue cap (brim above the brows) and blue polo (collar, placket, cuff bands), jeans and chunky white sneakers.
- [ ] Both hands sit correctly on the delivery box: left palm-up under it, right gripping the side.
- [ ] The hands are smooth: touching tapered fingers, a separate thumb, no nail lines.
- [ ] Outlines are the same width (about 5 px) in the close-ups and the wide shots, with no gaps at corners.
- [ ] The toon bands are visible, with purple shadows and an ink outline on everything. There are no hard shadows on the face.
- [ ] The background is blurred, there is a warm glow, and there is grain plus vignette.
- [ ] The caption is 1–2 words in Anton at 71.5 % height, popping in from 70 %.
- [ ] Shots average about 1–1.4 s and every shot has motion.
