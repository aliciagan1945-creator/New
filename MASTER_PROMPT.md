# MASTER PROMPT — "Calmest / Luckiest Man Alive" 3D toon shorts (three.js, no Blender)

Paste this whole file into your code agent (Claude Code / Gemini / Antigravity), along with the two reference videos and the frame sheets in `reference/`. The working three.js engine is in `engine/`. Per-shot timing for both reference videos is in `reference/SHOT_BREAKDOWN.md`: shot tables, caption timings and the narration rebuilt from the captions. Read it before scripting.

---

## 0. Goal
Build vertical **1080×1920, 30 fps, 60–75 s** story shorts that match the reference style exactly. Everything is real-time **three.js r160** rendered headless (Playwright + Chromium, then ffmpeg). **No Blender, no 2D cut-out cards.** Every character and set is a real 3D toon mesh with ink outlines.

## 1. Look: what you see in every frame
- **Rendering:** 3D cel shading. Use `MeshToonMaterial` with a **3-band ramp** (shadow ≈ 41 %, mid ≈ 75 %, lit 100 %) and **nearest** filtering. The bands have soft edges, never smooth Phong. Shadows lean cool purple (hemisphere ground colour `#8a6fb0`). The key light is warm (`#ffe2b8`) from the upper front. A pink rim light (`#ffc9e8`) comes from behind.
- **Ink:** every mesh has an inverted-hull outline, extruded along normals in the shader at a constant world width. Ink colour is near-black aubergine `#1a1420`. Characters get about 1.5 % of head width. Explosions get a darker orange ink (`#c2501e`), clouds a lilac ink (`#a88fb8`). Facial lines (brows, lid line, mouth, nose) are separate ink tubes, not textures.
- **Post (always on):** 
  1. **Depth of field.** Draw the background layer with a 2–6 px blur, then the subject sharp on top.
  2. **Soft bloom.** Blur the frame by 28 px and screen it back at 0.2–0.3.
  3. **Warm soft-light grade.** Use `rgba(255,180,115,0.3–0.4)`. Tint it pinker for dusk.
  4. **Light black lift and vignette.** Lift blacks very slightly. Use a purple-black vignette (`rgba(20,10,30,0.45)` at the corners).
  5. **Film grain.** Use ±7 levels of grain.
  
  The overall feel is hazy, glowing and storybook-soft.
- **Palette:** saturated but creamy. Use sunset lavender `#8d7fc7` → peach `#f4b98a` → gold `#ffd89a`. Use teal sea `#2fa7b5` with white hand-drawn swirl lines. Use night ocean navy `#1c2f6b`. Use olive/mustard and purple camo for the military. Use cream mugs.

## 2. The hero: match this exactly (study the close-ups)
**Proportions:** about 3 heads tall. The head is huge, an egg/rounded ellipsoid (rx 0.50, ry 0.53, rz 0.47) with a fuller jaw. The ears are big. The neck is short. The body is a soft bean torso with capsule limbs.

**Eyes (the most important part):**
- There are **two big separate eyeball spheres**, almost touching at the nose bridge. They **bulge out of the face**: in 3/4 view the eye outline breaks the head silhouette. Each eye is about 37 % of head width, slightly taller than wide, and flattened about 0.78 in depth.
- Each eye has a **thick closed ink circle**. The outline stays continuous over the lid.
- **The heavy upper lid** is a skin cap only slightly darker than the face (`#f1bf98`). At rest it covers the **top ~40–45 %** of the eye. The lid edge is a **thick, almost straight horizontal ink line**, with a **faint pink line** just under it.
- **Pupils are small** black ovals, about 22 % of eye width, with one tiny white catch-light at the upper right. **They always sit tucked right under the lid line**, never centred, which gives the bored, smug, unbothered look.
- **How the eyes move:**
  - **Side glances.** The lids stay put while the pupils slide slowly left or right under the lid line. The two pupils move together, about 0.25–0.4 rad, with ease-in-out over 8–14 frames, and hold for 1–2 s.
  - **Slow blink.** The lid drops to fully closed over 3 frames, holds 2, and rises over 4.
  - **"Content sip".** While drinking, the eyes close into **downward curved lid lines**, the lid fully down with the lower lid slightly up, and the brows relax.
  - **Unimpressed look-up.** The pupils roll up so they almost touch the lid line, and the lids lift a little (0.4).
  - The hero **never opens his eyes wide.** Wide eyes with tiny pupils belong to the shocked side characters (general, captain, rich man).
- **Brows:** thin tapered ink arcs (thick in the middle, thin at the ends), set **high** above the eyes with a big gap. They are slightly arched and move up or down by tiny amounts.
- **Nose:** a tiny curved tick, warm brown, not black.
- **Mouth:** a **small lopsided smirk** curve with a short corner tick on one side. For "no sugar" / "problem" beats use a flat line or a tiny "o".
- **Blush:** pink ovals under the outer eye corners, at 55 % opacity.

**Hair:** voluminous **black-navy** (`#23212f`) spiky hair, swept up and back. A crown fan of 9+ cones leans back, back spikes point down and back, and **4–5 fringe strands point down** over a visible forehead. It has short sideburns and two navy sheen streaks (`#3a3f63`). The hairline is high, so the forehead shows between the fringe and the brows.

**Outfit (locked for the hero):**
- Open **grey hoodie** (`#8d8a96`) with darker zip edges and cuffs, and the hood bunched behind the neck.
- **White tee** with a **green four-leaf clover** at mid-chest.
- **Blue jeans** (`#4f6ea8`) and white rounded sneakers.
- He always holds a **cream mug** of coffee (`#efe3c8`, coffee `#4a2a1a`) with 3 thin white steam curls.

**Personality in poses:** totally relaxed. He leans back while falling, sits cross-legged on objects, and holds the mug at his chest with his other hand loose. The weight is lazy and he never panics. The sip is his reaction to every disaster.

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
- **Shot mix:** MCU hero with mug (about 35 %), extreme close-up of the eyes or face (crash-zoom on the punchline word), wide establishing shot of the absurd setup, top-down / bird's-eye (maps, crosshair over tanks, crater field, pot in water), low-angle hero shots, and POV through the coffee cup (planes seen reflected in the coffee).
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
1. **Hook (0–3 s):** "What if the **luckiest** man alive was in/on **[famous disaster]**?" Show the hero sipping coffee while chaos explodes behind him.
2. **Ridiculous setup (3–12 s):** he is in the worst place (falling with no parachute, on the Titanic) and treats it like a café.
3. **His only "problem" (about 10 s):** something tiny, like *no sugar* or *never been wet*. It runs as a gag through the whole video.
4. **Chain of lucky coincidences (12–55 s):** each action of the world accidentally saves him and also accidentally wrecks the enemy or gets him further. Each beat is one sentence. He is passive and the world does the work. Escalate: a bomb becomes his table, someone else's parachute, a polite enemy sign, the cook job, a pepper-bomb sneeze, a secret map he uses as a napkin, a decoy tank army, planes bombing the decoys, riding a tank across the sea, a ship full of sugar.
5. **Payoff (55–65 s):** he finally gets the tiny thing (one spoon of sugar / still dry). The status pill gets a ✓. He receives a medal without noticing.
6. **Loop and CTA (last 3–5 s):** "Should we drop him … next?" Show the search bar typing "drop him in", then cloud-wipe back to **the exact first frame** so the video loops seamlessly.

**Narration voice:** a fast, dry, deadpan male narrator, about 3.2 words per second, with no pauses between beats. Short declarative sentences in the present tense ("He lands. On a bomb. Which is now his table."). Make the voiceover script ElevenLabs-ready: plain text with no labels.

## 7. Engine contract (as implemented in `engine/`)
- `lib/toon.js`: toon ramp, shader outline, `inked()`, tapered `stroke()` for brows, `tube()` for facial lines, `blob()` and `capsule()`.
- `lib/hero.js`: `makeHero()`, `setFace(h,{lid,low,gx,gy,brow,browTilt})` and `pose(h,{head,body,armL/R,legL/R})`. With `lid` above 0.15, pupils automatically ride under the lid.
- `lib/scenes.js`: one `build(t)` per shot. It returns `{scene,camera,caption,capColor,pill,bgBlur,glow,grade}`. Anything on layer 1 is background and gets DOF blur.
- `index.html`: two-pass render (blurred background, sharp subject), then glow, grade, vignette, grain, pill and caption, on a 2D canvas.
- `render.mjs`: `node render.mjs <outDir> shot1 shot2?t=1.5 ...` writes PNGs. For video, step `t` per frame (0 → duration at 1/30), write frames, then `ffmpeg -framerate 30 -i f%05d.png -c:v libx264 -pix_fmt yuv420p -crf 16`. Mux the voiceover, plus SFX (whoosh, boom, sip, splash) at about 50 % of the voice level.

## 8. Quality bar (check every still against the reference sheets)
- [ ] Eyes bulge, have a closed outline and a heavy flat lid line, with pupils tucked under it.
- [ ] Brows are high and thin, and the smirk is small and lopsided.
- [ ] Hair is a voluminous black-navy spike mass with the forehead visible.
- [ ] The toon bands are visible, with purple shadows and an ink outline on everything.
- [ ] The background is blurred, there is a warm glow, and there is grain plus vignette.
- [ ] The caption is a single word in Anton at 71.5 % height.
- [ ] Shots are no longer than 2 s, every shot has motion, and every disaster gets a sip.
