# MASTER PROMPT — "WHO CAN … FIRST?" 4-lane stickman race shorts (three.js)

Paste this whole file into your code agent (Claude Code / Gemini / Antigravity), together with the two reference videos and the frame sheets in `reference/`. It is a measured, one-to-one spec of the two reference shorts:

- **A:** "WHO CAN DIG OUT OF THE **BEAR CAVE**?" (35.0 s)
- **B:** "WHO CAN ESCAPE THE **T-REX** FIRST?" (35.6 s)

All pixel numbers were measured on the 360×640 source and multiplied by 3 for a **1080×1920** rebuild. Pixel values for small parts are good to about ±1.5 px at 1080. Hex colours were sampled from the frames.

---

## 0. The format in one paragraph
A 2-second full-screen **hook** shows one stickman being attacked by a huge cartoon animal. Then there is a hard cut to **four stacked horizontal lanes**. Each lane is the same challenge (dig out of the cave / outrun the T-rex) played by a stickman with a different **personality archetype**, named top-left (DISCIPLINE, MOTIVATION, OBSESSION, MADNESS). Each lane has its own distance counter in metres and a coloured progress bar. All four lanes run **at the same time** for about 31 s. Each lane is its own silent comedy, told only through action and short uppercase speech text. About 70 % of the way in, one struggling lane **transforms** (Motivation → **BEAST MODE**, Obsession → **EXTINCTION**). The deadpan Discipline lane escapes "right on schedule". The video ends on **"WHICH ONE ARE YOU?"**

---

## 1. Format and master timeline
- **Canvas:** 1080×1920, 30 fps, 35–36 s, H.264 yuv420p, AAC 44.1 kHz stereo.
- **Page background:** pure black `#000000` everywhere outside the art.

| Time | Section | What happens |
|---|---|---|
| 0.00–1.80 s | **HOOK** | Full-screen single illustration. Title on top. The animal lunges and bites, there is a **full-frame red flash** at about 1.0 s, and a skull icon pops in. 4 key poses about 0.5 s apart. |
| ~1.80 s | **Hard cut** | No transition. The title snaps from hook size to lane size and fades from 40 % to 100 % over 6 frames. |
| 1.8–33.5 s | **LANES** | 4 lanes run at once. The story advances in **beats of about 1.0–1.5 s**. In every beat, every lane gets a new pose, prop or line. |
| ~24–25 s | **Transformation** | Lane 2 is renamed and recoloured: a glowing panel border, new label, aura FX. |
| ~30–33 s | **Finish** | Discipline and the transformed lane reach the exit and the environment opens to sky (aurora / sunrise / sunset boat). The two losing lanes freeze in their final gag. |
| 33.5–34.4 s | **End card 1** | The title text is replaced by "WHICH ONE ARE" in small, widely spaced white type. The lanes keep animating. |
| 34.4–end | **End card 2** | A huge glowing gold **"YOU?"** pops under it with an overshoot scale. All lanes dim to about 70 %. A brief grey lift flash on the page in B. Hold to the end. |

---

## 2. Screen layout (exact, 1080×1920)
**Lane mode**
- **Title:** two centred lines, about y 186–270.
  - Line 1 is all white ("WHO CAN DIG OUT"). Line 2 holds the **key noun in accent colour** ("OF THE **BEAR CAVE**?", "THE **T-REX** FIRST?").
  - Accent colour: bear = orange `#FFB158`; T-rex = yellow-gold `#F5B31E`. Use one accent per video, chosen to match the animal or setting.
- **Four lane panels:** x **90–989** (900 px wide), each **264 px tall**, with **12 px black gaps**. Tops at y **300, 576, 852, 1128**; the last panel ends at y 1391.
- **Below y 1391:** empty black. The safe area for platform UI is part of the look; keep it empty.
- **Panel border:** 3 px, `#615046` at about 70 % opacity, corner radius 8 px. A thin dark inner shadow gives the panel a slightly inset "screen" feel.
- **Hero highlight border:** a transformed or finishing lane gets a 5 px bright border with outer glow.
  - Beast Mode: green `#7CF0B0` with a glow of `#3BD08A` at 40 %.
  - Extinction / boat: cream `#F3E6C8`.

**Lane HUD (inside each panel, top-left; positions relative to the panel)**
- **Label:** `● DISCIPLINE` at x+24, y+14.
  - 18 px font, uppercase, extra-bold condensed, letter-spacing 0.08 em, white.
  - The dot is a 9 px circle in the lane colour. The OBSESSION label text itself is red `#E8424E`.
- **Counter:** "43m" at x+24, y+38.
  - The number is 44 px heavy condensed white. The "m" is 20 px, set on the baseline right after the number.
  - It ticks up in whole numbers. It never goes backward; when a lane is stuck the number freezes.
- **Progress bar:** at y+80, from x+24 to x+250 (a 226 px track).
  - Track: 4 px tall, `#3a332e` at 70 %.
  - Fill: 6 px, rounded caps, in the lane colour with a 1 px lighter top highlight.
  - At the end of the track sits a small white **goal marker** (a 14 px triangle "peak" icon).
  - Fill length = progress / goal.

| Lane archetype | Fill colour | Highlight |
|---|---|---|
| DISCIPLINE | `#E9A56B` | `#F6CBAA` |
| MOTIVATION | `#87D2E5` | `#B5FFFF` |
| OBSESSION | `#DB566A` | `#F07A8A` |
| MADNESS | `#B98DF9` | `#D2B6FF` |
| BEAST MODE (transformed) | `#F2F2F2` | white glow; panel border green |
| EXTINCTION (transformed) | `#F2C14B` | `#FFE08A`; flame-orange glow |

**Hook mode**
- **Title:** two lines, centred, about y 240–405. Same font, about 66 px, with the same accent word.
- **Art window:** y **333–1470**, full width.
  - Top edge: a hard crop into black.
  - Bottom edge: a soft fade to black over about 160 px (B fades down to y ≈ 1635).
  - Black above the art. Nothing below.

---

## 3. Typography
- **Font:** a heavy condensed grotesque. Use **Oswald 700** (closest free match); Bebas Neue is an acceptable fallback. All text is UPPERCASE.
- **Speech text** is the only way characters "talk". There are no speech bubbles.
  - **Size and colour:** 36–40 px, white `#FFFFFF`, with a 3 px dark outline (`#120c0a`) and a 0 / 3 px drop shadow at 60 %.
  - **Placement:** right of the stickman's head, in the upper-middle of the lane, inside the right 40 % of the panel. Left-aligned, at most 2 lines and about 3 words per line.
  - **Red key words:** one key word or phrase per line is red `#E8424E`. Examples: "DAY ONE! **LET'S**", "**HEAD** WORKS TOO.", "...EXTINCT. **AGAIN.**", "RIGHT ON **SCHEDULE.**", "IT'S **INSURED**", "NOT MY **PROGRESS!!**".
  - **Reveal:** word by word ("DON'T MAKE" → "DON'T MAKE THE BEAR."), about 4–6 frames per word, with no fade. Each word pops at 100 %, with a 2-frame 1.1→1.0 scale.
  - **Line length:** a line stays about 0.8–1.5 s, then hard-cuts to the next line.
  - **Silence and trailing punctuation:** a leading "…" means a deadpan line ("...BREAK TIME.", "...OOPS.", "...GRAVITY."). "!!" means panic.
- **"Ghost text":** a repeated word layered faintly behind a character, used to show a mental loop ("DAY 1" × 8 behind Motivation).
  - Size and opacity: 22–28 px, white at 25–40 %, scattered and slightly rotated (±8°), each copy fading in and out.
  - In Beast Mode the copies turn green-white and get struck through.
- **End card:**
  - **"WHICH ONE ARE":** 30 px, letter-spacing 0.18 em, white at 90 %, centred at y ≈ 175. It types on in about 6 frames.
  - **"YOU?":** 110 px Oswald 700, gold `#FFD36A` with a vertical gradient down to `#F3A93A`, a 6 px outer glow `#FF9A2E` at 60 % plus bloom. Centred at y ≈ 245.
  - **Animation:** "YOU?" pops 0 → 1.15 → 1.0 over 8 frames.

---

## 4. The stickmen (measured on both videos)
These are classic stick figures: **pure white, flat, with a thin black outline**. No body, no clothes, no hands or feet shapes.

### Construction
- **Head:** a perfect circle.
- **Torso:** one capsule stroke from the bottom of the head to the hip, with no neck gap.
- **Limbs:** each arm and each leg has 2 segments (upper and lower) with a hard angular joint at the elbow or knee. Limb ends are round caps.
- **Thickness:** all strokes are the same thickness.

| Measure | Lane (1080 px) | Hook (1080 px) | Ratio to head diameter |
|---|---|---|---|
| Head diameter | **39 px** (A 42, B 36) | **~105 px** (A 110, B 95) | 1.00 |
| White stroke width (torso and limbs) | **11 px** | 28–30 px | 0.28 |
| Black outline around everything | 3 px `#111111` | 5–6 px | 0.06–0.08 |
| Torso (head bottom → hip) | 78 px | 205 px | 2.0 |
| Thigh / shin | 40 / 42 px | ~105 / 110 px | 1.0 / 1.1 |
| Upper arm / forearm | 33 / 36 px | ~88 / 95 px | 0.85 / 0.9 |
| Standing height | **200–210 px (≈78 % of lane)** | – | ~5 heads tall |
| Running or walking height | 175–190 px | ~450–465 px (24 % of frame) | – |
| Crouch or dig lunge | 140–160 px | ~445 px (lunge) | – |

### Placement and colour
- **Placement in a lane:** head centre at **58–62 % of panel width** (frame x ≈ 612–650). The animal is always on the left, the stickman right of centre, and the right 35 % holds the text.
- **Feet:** on a ground line at **89 %** of lane height in caves (y + 234) or **96 %** on open ground (y + 254). On a raised platform or bridge, about 80 %.
- **Hook placement:** the stickman is on the right, head centre x ≈ 870–1000, feet at y ≈ 1330–1375.
- **Fill:** flat white with **no shading**, but it **takes the scene grade**:
  - Warm lamp or honey light: RGB 225–245 warm.
  - Ice: `(208,218,222)`.
  - Night jungle: 240–255, slightly cool.
  - Apply this by multiplying the character layer by the lane's grade tint at 10–15 %. Never pure grey.
- **Light rim on the stickman:** on glowing scenes (honey, Beast Mode, fire) add a 3–6 px outer glow in the light colour behind the outline.

### Faces, damage and props
- **Faces:** normally **blank**. Faces appear only for gags: dot eyes (2 × 6 px black dots), a crazed grin for Madness, a squint, or an "O" mouth for shock.
- **Damage (hook and Obsession lanes):**
  - Wounds are dark red `#8B1E24` blobs on the head (one side) with a brighter red `#D3202E` core.
  - An "injured" arm or leg is drawn as a **dark-red filled limb with a thin white inner line**, i.e. a red version of the same capsule.
  - Red droplets fly as 4–10 px circles.
  - Keep it cartoon (paint-red shapes, no anatomy).
- **Props (simple flat icons, same ink line):**
  - Bear video: pickaxe, red shovel with yellow handle, a mining helmet with lamp, a phone showing "5:00 SNOOZE", honeycomb chunk, teddy bear, fish in a blue bubble, bone.
  - T-rex video: phone (selfie), pineapple/coconut, "EXIT" sign, DANGER/HIGH VOLTAGE sign, pterodactyl, motorbike, boat.
  - Props are about 0.6–1.2 head diameters, except signs and vehicles.

### Rig and motion
- **Rig:** an 11-joint 2D puppet (hip root, torso, head, 2×shoulder → elbow, 2×hip → knee) built from capsules in a single canvas or as three.js `Line2` / capsule meshes.
- **Motion:** pose-to-pose with **ease-in-out**. A held key pose lasts 4–8 frames on comic beats, with fast 3–5 frame snaps between poses.
- **Run cycle:** 8 frames per stride. The body leans forward 15° and the arms pump.
- **Digging:** a 10-frame loop (raise the tool over the head 3 frames, hit 2, recoil 5), with debris on the hit frame.
- **Speed lines and motion arcs:** white arcs at 50 % behind fast limbs, and curved "swoosh" crescents for a fast dig.
- **Anger lines:** spiky marks above the head, the same spiky marks used on the animals.

---

## 5. The animals (measured)
Every animal is a **hand-inked, painted 2D cut-out**: flat colour + **soft airbrush gradient** shading + sparse thin ink detail strokes. There are **no hard cel bands**, and no paper grain is visible.

### Ink
- **Outline:** near-black, **uniform width**, with only slight tapering at stroke ends.
  - Colours: bear `#0c0c00`–`#1a0000`, T-rex `#000500`.
  - Lane width: **3–4 px at 1080** (about 2 % of animal height). Hook width: **7–9 px**.
- **Signature double line on the lit silhouette:** along the top or back edge facing the key light, draw: black outline → a **light rim stroke** inside it → a thin inner black line → fill.
  - Lane sizes: 4 px black, 4 px rim, 2 px inner black. Hook sizes: 8 / 6 / 3.
  - Rim colour comes from the key light:
    - Moonlit bear (hook): `#E7EDFF`.
    - T-rex: hook `#A0AFAF`, lanes `#727D72`.
    - Cave lanes: warm `#C9A27A`.
    - Ice: `#CFE6F5`.
    - Fire: `#FFB347`.
- **Detail strokes:** 1.5–2.5 px ink hatching for fur clumps, scars, cheek lines, muscle lines, and scale bumps drawn as small circles.

### Brown bear
| Part | Hook | Lanes (darker grade) |
|---|---|---|
| Fur, mid | `#69442B` | `#372314` |
| Fur, light | `#876142` | `#4C2E1C` |
| Fur, shadow | `#3A1B06` | `#27180E` |
| Muzzle | tan `#9D755E`, cream highlight `#E0BAA4` | same, darker |
| Nose | `#1B1517`, lilac highlight `#473E4B` | |
| Iris | gold `#FFD982` → `#937F5F`, small black pupil, heavy brow | |
| Gums | `#8B2F37` | |
| Teeth and claws | cream `#FFF3E9` → pink `#C2898C` | |
| Cub | lighter fur `#8D6842` | |

- **Shape:** a huge blocky head with a heavy brow ridge and small round ears.
- **Teeth:** about 10 irregular upper fangs, 2 long canines and a lower row. Fur is shown as jagged ink clumps along the outline.

### T-rex
| Part | Colour |
|---|---|
| Back | `#252B11` → `#373511` |
| Mid flank | `#585123` |
| Lit flank and belly / jaw | `#6F6735` → `#897848` |
| Iris | amber `#D0A666`, orange ring `#70450B`, black slit pupil |
| Teeth | `#FFFFF6` → `#EACAB8` |
| Gums and mouth line | `#621306` |

- **Teeth:** 10–13 upper triangles in alternating sizes along a red gum line, plus a lower row.
- **Shape:** a long, flat-topped box head, with scale bumps drawn as small ink circles.

### Others
- **Mammoth:** frozen inside a translucent blue ice slab.
- **Triceratops / stegosaurus:** green-grey, same ink style.
- **Pterodactyl:** red-brown.
- **Teddy bear:** tan.
- **Bear cubs:** light brown.

### Sizes
**In a lane**
- The animal is **always anchored to the left edge**, with 10–40 % of its body cropped by the panel edge. The nose reaches x ≈ 33–55 % of panel width.
- **Bear on all fours:** 186 px tall × about 430 px visible (70 % of lane height). That is **about 1 : 1 with the stickman's height** and 2.2× its length.
- **Bear rearing or sitting:** 240 px or more, cropped by the panel top (about 1.3× the stickman).
- **Cub:** 90 × 123 px.
- **T-rex standing:** fills the lane and is cropped at the top. Head 200 × 100 px (about 0.6× stickman height, 3× head diameter).
- **T-rex lunging horizontally:** 145 px tall × 660 px long (74 % of width). Jaws gape about 135 px.

**In the hook**
- **Bear head:** about 600 × 585 px, left-cropped, nose at x ≈ 600. That is **about 1.3× the stickman's height**. Black nose 120 × 105 px; eye about 48 × 30 px.
- **T-rex head:** about 720 × 510 px (about 1.55× the stickman's height). Teeth about 30 × 75 px each. Eye about 60 × 48 px.

### Animal rig and motion (measured on 30 fps frames)
- The **body card never moves** (a measured 0 px shift).
- The **head is a separate card on a neck pivot.** It bobs and tilts 3–15 px and ±3° with ease, holding 5–6 frames between moves.
- **Jaw:** a separate lower-jaw card on a hinge, 0 → 25°.
- **Expression swaps:** full drawing swaps (calm ↔ snarl ↔ sleeping ↔ licking) about every 0.3 s during attacks.
- **No walk cycle**, no squash and stretch; the legs barely change. Animal chase speed is shown by **scrolling the background**, not by moving the animal.
- **Sleeping:** "Z" letters drift up (20–30 px, white at 70 %).
- **Anger:** 4–6 spiky black lines above the back.

---

## 6. Environments (sets) — one painted world per lane, evolving over time
Each lane is a **separate three.js scene** with the same painted set style: flat colour plus a soft gradient, the same uniform ink line, simple shapes, and lots of small props.

**Depth layers per lane (back to front):**
1. Far background (sky / distant rock / city), very hazy.
2. Mid set (walls, trees, buildings).
3. Play plane (ground strip, animal, stickman, props).
4. Dark **foreground silhouettes** (grass, rocks, roots) along the bottom 10–20 % of the lane, almost black.
5. Haze cards between layers.

**The background scrolls; the characters stay in place.** Each lane's world travels right-to-left at the lane's own speed, which tracks its progress counter. When a lane is stuck, its scroll stops.

| Environment | Panel mean | Key colours | Props and details |
|---|---|---|---|
| **Cave (dirt)** | `#483022`, centre `#684B37` | walls `#382216`, dug tunnel lighter `#52464F` | dark crack lines, round pebbles, roots hanging from the ceiling, cream bones, ribcages and skulls `#E8DCC0`, rough lighter tunnel cut-out |
| **Honey chamber** | `#4B311E`, centre `#6E4726` | gold hexagon honeycomb `#D9A030` → `#8A5A12`, honey drips | dripping comb walls; the honey covers characters in a glowing gold layer |
| **Ice cave / mammoth** | `#4B4750` | ice wall `#405864`–`#6A7B88`, cracks `#CFE6F5` | mammoth inside a translucent ice block, ice crystals, a frozen spiral "vortex" ice wheel |
| **Snowy exit** | `#414C60` | snow `#A3ABC2`–`#EEF9FF`, aurora teal `#26616A` | pine silhouettes, mountains, falling snow, aurora ribbon |
| **Sunrise exit (Beast Mode)** | `#AA9374` | orange bloom `#F1AD47`, sky `#F6D08A` → pink | pines, snow, a big warm glow behind the character |
| **Jungle night** | `#293630` | moon disc `#CCDCD9` with bloom, top right | dark teal palms and ferns, thin trunks, reeds and tall grass, drizzle |
| **Electric fence zone** | night blue-grey | glowing white fence wires, yellow/black hazard posts | "DANGER — HIGH VOLTAGE" signs `#F0CE86` |
| **Burning city** | `#503B2E` | sky `#5D1D13`–`#6F2713`, buildings `#1F1611`, yellow windows, fire `#FF8A2A` | volcano with lava lines, triceratops, red light rays, a FLARES box |
| **Bridge** | dark navy | wooden planks, rope | "BRIDGE" sign, rain |
| **Sunset dock** | `#826460`, centre `#9F7260` | navy sky `#2C2F52` → orange horizon | volcano silhouette, big sun, wooden posts, a white boat with a red stripe and "ESCAPE" on the hull |

**Rule:** every lane **changes environment as it progresses** (cave → honey → ice → exit), so the four lanes show different places at the same time. This is what keeps the eye moving between lanes.

---

## 7. LIGHTING — the most important part of the look
The reference is painted 2D, but the light reads as **cinematic and volumetric**. Rebuild it in three.js with **unlit painted cards plus light layers plus post**, not with physical lights on flat cards, which looks plastic.

### 7.1 Global light model (every lane, every frame)
1. **One motivated key light per lane**, always visible as a source or implied by shafts: the moon, a cave mouth, ceiling cracks, honey glow, fire, sun. The key light sets:
   - the direction and colour of the **rim stroke** on the animal (§5);
   - the warm or cool tint on the stickman (§4);
   - where the **god rays** fall.
2. **Pools of light, dark edges.** Each panel has its own **radial vignette** centred on the action (usually the stickman at about 60 % x). Edge-to-centre brightness:
   - caves: **42 / 82** (strong);
   - ice: 58 / 103;
   - dock / sunset: 81 / 126;
   - jungle: about 53 / 49 (flat; the moon does the work).
3. **Volumetric god rays.**
   - In caves: 2–5 vertical shafts falling from ceiling cracks onto the floor behind the stickman. Use additive cards with a soft gradient (bright top, fading at 70 % height), warm `#E8C08A` at 12–20 % opacity, with slow scrolling dust specks.
   - In the hook: one big cold shaft `#7B87B9` from the moonlit cave mouth.
4. **Haze and depth.** Fog cards between depth layers, so far layers lose contrast and take the key colour:
   - cave: brown `#5A3E2A`;
   - jungle: grey-green `#63736D`;
   - city: red-orange;
   - ice: blue.
   The foreground is near-black silhouette. The middle is where the colour is.
5. **Emissive accents with bloom.** Glowing cyan mushrooms `#627E86` → core `#9FE8F0`, the moon, fire, electric wires, honey, the Beast Mode aura, "YOU?". Use bloom with threshold 0.75, strength 0.6–0.9, radius 0.4. Only these items bloom.
6. **Colour grade per environment.** Lift, gamma and gain plus a tint, from the table in §6. Caves are warm and dark-crushed. Ice is desaturated blue. The jungle is teal-green with low contrast and milky blacks. The city is red-orange with deep blacks. The sunset is purple top / orange horizon.
7. **Contact darkness.** A soft dark blur ellipse (`#000` at 35 %, 1.6× foot width) under the feet and under the animal's belly and paws.

### 7.2 Hook lighting recipes
**Hook A (bear cave)**
- A split composition. The **left 45 %** is a cold, moonlit night opening: a full moon disc with strong bloom, pine silhouettes, a misty waterfall, ice-blue cave walls `#7B87B9`.
- The **right 55 %** is warm brown dug earth, darker toward the edges.
- The bear's head comes in from the left, **rim-lit by the moon** (the light double line along the skull and brow), with the face lit mid and the jaw in shadow.
- The stickman stands in the warm side, lit slightly cool on the left edge.
- Top and bottom fall off into black.

**Hook B (T-rex jungle)**
- A **backlit fog** scene: layered palm silhouettes, progressively lighter and greener with distance (4–5 layers), and a bright misty sky patch behind the trees.
- Drizzle streaks (1 px, 20 % white, slanted 10°).
- Dark foreground grass and bush silhouettes cover the bottom 150 px.
- The T-rex is lit flat-mid with a cool rim on the top of the head.

**Hook impact (both)**
- On the bite frame:
  - **full-frame red flash:** multiply `#7A1010` at 55 %, 2 frames in and 6 frames out;
  - a white starburst impact ring (12 spikes) at the contact point;
  - red droplets;
  - camera shake of 12 px / 4 frames.
- The last hook pose adds a small white **skull icon** (60 px) top right with a 4-frame pop.

### 7.3 Lane lighting recipes
| Lane state | Key | Rim | Grade / FX |
|---|---|---|---|
| Cave dig | ceiling god rays, warm `#E8C08A` | warm `#C9A27A` | strong vignette, brown haze, dust specks |
| Obsession frenzy | – | – | **lane-only red flash**: the whole panel turns `#B02A2A` at 60 % for 4–6 frames during manic digging, with white swoosh arcs |
| Honey | honey glows from within, `#FFC24A` | gold | characters covered in honey become **gold, semi-transparent, glowing** (additive `#FFB830` + bloom) |
| Ice | cold top light, `#CFE6F5` | `#CFE6F5` | desaturate 40 %, blue tint, frost particles, frozen characters behind a translucent ice plane (`#A9D4F0` at 55 %, white crack lines) |
| Beast Mode | the character *is* the light: teal-green aura `#3CF0C0`, 60 px soft glow | – | the panel takes a green tint, motion streaks, the border turns green; later the character becomes a **glowing translucent spirit bear** shape (teal, then violet `#9C8CFF` during the ice smash) |
| Jungle night | moon top right, `#CCDCD9` with a 120 px bloom halo | cool `#727D72` | low contrast, teal-green, drizzle, reeds silhouetted against the moon |
| Electric fence | wires glow white-blue `#E8F4FF` | – | wire flicker: random 2-frame brightness dips; a shocked character becomes a white skeleton X-ray flash |
| Burning city | fire from below and behind, `#FF8A2A`, red sky | orange `#FFB347` | red light rays from the volcano (8–12 thin lines fanning out), embers rising |
| Extinction | the character is on **fire**: orange flame crown, glowing outline `#FF9A2E` | – | a fireball trail of 5 overlapping glowing discs, smoke |
| Sunset dock | big low sun `#FFC27A`, navy-to-orange sky | warm | boat wake as white foam, water reflections |
| Exit to sky | burst of daylight | – | the panel goes bright, with a **white flash** of 3 frames to 80 % into the new sky (aurora / sunrise / sunset) |

### 7.4 three.js implementation of the lighting
- **One `WebGLRenderer` for the 1080×1920 canvas.** Draw each lane with `setViewport` and `setScissor` (scissor test on) into its panel rectangle. Each lane has its own `Scene` and camera.
- **Lane camera:** `PerspectiveCamera`, fov 18°, at z = 40, looking at the play plane. Layer z: far −60, mid −20, play 0, foreground +8. This gives real **parallax** when the world scrolls.
- **Painted cards:** `MeshBasicMaterial` with `CanvasTexture` painted in code (fill + gradient + ink), `transparent: true`, `toneMapped: false`.
- **Light layers:** separate meshes with `AdditiveBlending` for god rays, glows and auras, and `MultiplyBlending` for vignettes, shadows and grade tints.
- **Render targets:** render each lane to its own `WebGLRenderTarget` (900×264 at 2× supersampling = 1800×528). Then run a per-lane post shader:
  1. bloom pre-pass on emissive objects only (selective bloom via a layer mask);
  2. grade (lift / gamma / gain + tint);
  3. radial vignette centred on `uFocus`;
  4. lane flash colour `uFlash` (rgba);
  5. a slight 0.5 px chromatic softening, to match the soft, compressed painted look.
  Then composite to the panel rect, with the border drawn on top.
- **Rim strokes:** bake them into the animal's canvas texture. Offset the silhouette path inward by the outline width along the edges whose normal faces the light direction `uLightDir` (dot > 0.3), and stroke in the rim colour.
- **God rays:** a gradient quad with a scrolling noise texture (UV y scroll 0.02 per s), slight sway (±1° over 4 s), opacity 0.12–0.2. Add 30–60 dust points.
- **Fog:** 2–3 full-width planes between layers, with alpha from a gradient texture, coloured by the lane key.
- **Everything is deterministic.** Use a seeded RNG and time from the frame number, never `Date.now()`.

---

## 8. Camera, motion and editing grammar
- **Lane cameras are locked:** no zooms and no pans. The world scrolls and parallax gives the depth.
- **Impacts** shake that lane only: 6–12 px, 4–6 frames, decaying.
- **The page itself never moves.** No transitions between beats; everything changes in place, so four stories read at once.
- **Hook:** the camera holds. The animal lunges toward the stickman (a 2-frame snap), with a little push-in (1.00 → 1.04 scale) across the 1.8 s.
- **Cuts:** only two — hook → lanes, and the end-card title swap.
- **Flashes are the punctuation:** a red lane flash for frenzy or pain, a white lane flash for a transformation or exit, and a page-wide grey lift at the very end (B).
- **Beat sync:** lanes don't change in unison. Stagger lane events by 2–8 frames so the eye bounces between lanes, but each lane gets a new event every 1.0–1.5 s.

---

## 9. How they write these videos (script formula)
1. **Title = a challenge question with one deadly obstacle:** "WHO CAN DIG OUT OF THE BEAR CAVE?", "WHO CAN ESCAPE THE T-REX FIRST?". Name the animal or place in the accent colour.
2. **Four archetypes, the same four "mindsets" every time:**
   - **DISCIPLINE:** calm, deadpan, steady speed, never panics. Polite to the animal ("EXCUSE ME.", "THANK YOU.", "I BELIEVE THIS IS YOURS.", "...YOU'RE WELCOME"). Short procedural lines ("CALCULATED.", "...NOTED.", "ONE PLANK AT A TIME.", "...GRAVITY."). **Always finishes first, "RIGHT ON SCHEDULE / RIGHT ON TIME."**
   - **MOTIVATION:** hyped start, quick fade. "DAY ONE! LET'S GO!" → hits snooze ("MY 5AM ALARM"), gets distracted ("OOH, FREE HONEY!", "SELFIE!", "MY PHONE!!"), quits ("I GIVE UP.", "...ALWAYS DAY ONE."). Either **transforms** (BEAST MODE: "RAAAAWR!", "NO DAYS OFF!", "...DAY TWO.") or ends worst ("...WIFI'S GOOD IN HERE" inside the T-rex's belly).
   - **OBSESSION:** fastest, reckless, ignores injury. "THAT BONE IS MINE!", "...LEG'S FINE.", "...JUST A SCRATCH.", "NOTHING STOPS ME!" → "EXCEPT THAT.", "HEAD WORKS TOO.", "I'M USING THAT!". Red lane flashes and damage marks. Either gets stuck at the last moment ("C-C-CAN'T…", "ALMOST OUT." frozen at 83 m) or **transforms** (EXTINCTION: on fire, "...EXTINCT. AGAIN.", almost ties for first).
   - **MADNESS:** befriends the animal. "WAKEY WAKEY!", "HEHEHE… DINOSAUR!", "WHO'S A GOOD PUPPY?!", "YEEHAW! GIDDY UP!", "HAHA THAT TICKLES!", "NOM!". Rides the animal, gets licked, sticks a tongue to the ice. Ends happy but nowhere near the exit ("BEST DAY", "WHO'S A GOOD BOY?").
3. **Lane order** varies (A: D / M / O / Mad; B: D / O / Mad / M). The **transforming lane is lane 2** in both.
4. **Beat grid:** about 22–26 beats across 31 s, each 1.0–1.5 s, with **one gag per lane per beat**. Each gag is pose + prop + 1–4 words. A lane's line usually lands **after** the action (action first, then the deadpan words).
5. **Progress numbers tell the story:** Discipline rises linearly. Motivation spikes then freezes at a low number (0 → 2 → 21 → 25 → 0 on the reset). Obsession is fastest early, then stalls. Madness is erratic. The transformed lane rockets (bar fills fast). Final numbers are visible on the end card (A: 100 / 100 / 83 / 65 m; B: 982 / 981 / 741 / 462 m).
6. **Escalation of environments:** each lane passes through 3–4 places of rising spectacle (dirt → honey → ice → sky; jungle → fence → burning city → dock).
7. **Callback ending:** the transformed lane's last line calls back its first ("DAY ONE!" → "...DAY TWO."; "EXTINCT" → "...EXTINCT. AGAIN.").
8. **CTA:** "WHICH ONE ARE YOU?" invites comments. There is no voiceover and no narrator.

---

## 10. Audio
- **No narration.** Dialogue is text only. A driving, game-like music bed (steady beat, mid-tempo, about 120–130 BPM, bright synth or plucks) runs from frame 1 to the end with a fade-out over the last 0.3 s. The mix averages about −15 dB with peaks at −5 dB.
- **SFX on the frame**, quieter than the music's peaks:
  - dig thunks and gravel;
  - bear growl / T-rex roar on each lunge;
  - a squish-bite plus a low boom on the hook red flash;
  - a pop for each word reveal (very soft);
  - an electric zap with a buzz;
  - fire whoosh, ice crack and shatter;
  - a sparkle and rising whoosh for the transformation;
  - a deep "boom" plus a choir hit on "YOU?".
- **Mix:** music −18 LUFS-ish, SFX −20 to −14, nothing clipping.

---

## 11. Build pipeline
1. `film.json` describes everything:
   ```json
   { "title":["WHO CAN DIG OUT","OF THE |BEAR CAVE|?"], "accent":"#FFB158", "fps":30, "duration":35.0,
     "hook":{ "set":"bearCaveHook", "keys":[{"t":0.0,"pose":"lunge"},{"t":0.5,"pose":"kick"},{"t":1.0,"pose":"bitten","flash":"red"},{"t":1.5,"pose":"fall","skull":true}] },
     "lanes":[ { "label":"DISCIPLINE", "color":"#E9A56B", "goal":100,
                 "progress":[[1.8,0],[33,100]],
                 "beats":[ {"t":2.0,"set":"caveDirt","pose":"dig","say":"DON'T MAKE |THE BEAR.|"}, ... ],
                 "transform":null }, ... ],
     "end":{ "t":33.5, "you":34.4 } }
   ```
   `|...|` marks red key words in speech and accent words in the title.
2. The engine (three.js r160 ES modules, one `index.html`) exposes `window.renderFrame(n)`. **Playwright** opens it headless at 1080×1920, calls `renderFrame(n)` for every frame and writes PNGs, or streams them to ffmpeg: `-c:v libx264 -crf 16 -pix_fmt yuv420p -r 30`.
3. Audio: a Python or ffmpeg mixer places the music bed plus SFX from the event list in `film.json`.
4. **Stills first.** Before rendering any video, render and show for approval:
   - (a) a hook still at 1.0 s;
   - (b) a lane still at about 10 s;
   - (c) a lane still at the transformation;
   - (d) the end card.
   Compare each side by side with the matching reference frame in `reference/`.

---

## 12. QA checklist (compare against `reference/` before every render)
- [ ] The 4 panels sit at exactly x 90–989, tops at 300 / 576 / 852 / 1128, 264 px tall, 12 px gaps, black page.
- [ ] Title has 2 lines, the accent word in colour, Oswald 700, centred.
- [ ] Each lane's HUD has label + dot, a big "NNm" counter and a 226 px bar with a goal marker; the bar colours match the table.
- [ ] Stickman: head 39 px, stroke 11 px, 3 px black outline, about 5 heads tall, pure flat white tinted by the grade, head centre at about 60 % of the panel.
- [ ] Animal is left-anchored and cropped, the same height as the stickman (bear) or larger and cropped (T-rex), with a uniform black ink line and a light **rim double line** on the lit edge, airbrush shading and no cel bands.
- [ ] The body card is static; only the head and jaw move, and expressions swap.
- [ ] Every lane has a visible key light, a vignette, haze between layers, near-black foreground silhouettes, and bloom only on emissives.
- [ ] Speech is uppercase white with one red key word, word-by-word reveal, right side of the lane, no bubbles.
- [ ] Hook has a split light (cold moon vs warm earth, or foggy backlight), a red flash on the bite, and a skull pop.
- [ ] Transformation on lane 2 at about 70 %: new label, new colour, glowing border, aura.
- [ ] End card: "WHICH ONE ARE" then a glowing gold "YOU?" pop, the lanes dim, hold.
- [ ] No narration, music bed plus SFX on the frame.

---

# SCENE 2 — REPLICA FILM: "WHO CAN ESCAPE THE T-REX FIRST?" (35.6 s)

Rebuild reference video B beat for beat, using the master spec above. Speech lines were read off 360p frames. A `(?)` marks a word that was hard to read; keep the meaning, and the exact wording can be adjusted.

- **Title:** "WHO CAN ESCAPE" / "THE |T-REX| FIRST?"
- **Accent:** `#F5B31E`.
- **Goal:** ~1000 m. The counter shows a growing distance, not a percentage.
- **Lanes, top to bottom:** 1 DISCIPLINE (peach), 2 OBSESSION (red) → EXTINCTION at 24.5 s, 3 MADNESS (purple), 4 MOTIVATION (cyan).
- **The T-rex in every lane** is left-anchored and cropped. It is usually a head-and-shoulders lunge at the height of the stickman's head, jaws snapping. The world scrolls right-to-left fast. The run speed is shown by the scroll.

**Hook (0.0–1.8 s).** Use the foggy-jungle hook recipe from §7.2.
- **0.0 s:** the T-rex head chases from the left, jaws open. The stickman runs right, bloodied (red mark on the head, red injured arm).
- **0.5 s:** the jaws clamp onto his arm and torso. Red splash.
- **1.0 s:** the impact: white 12-spike starburst at the bite point, a grey-white flash lift, red droplets.
- **1.5 s:** the T-rex rears with a red-stained mouth; the stickman runs on holding his arm.

**Lanes**

| t (s) | 1 DISCIPLINE | 2 OBSESSION / EXTINCTION | 3 MADNESS | 4 MOTIVATION |
|---|---|---|---|---|
| 1.8–3.0 | Title fades in. Already running, calm form [0→11] | Running bloodied, red outline glow → "\|THAT BONE\| IS MINE!" [0→19] | Running, crazed face → "HEHEHE... \|DINOSAUR!\|" [0→23] | Lying face-down on the ground, asleep [0] |
| 3.0–4.0 | → "DON'T PANIC. \|JUST RUN.\|" [31→51] | "THAT BONE IS MINE" (holds) [43→67] | "HEHEHE..." [43→61] | Gets up late → "WAIT... \|WE STARTED?\|"(?) [20] |
| 4.0–6.0 | Steady run, the moon rises top right [78→108] | Limping on → "...\|FINE.\|" — passes an "EXIT" sign [91→126] | Turns and roars back at the T-rex → "\|RAAAWR!\|" [84→99] | Hit by a falling pineapple or coconut, stumbles [45→95] |
| 6.0–8.0 | "...C" (starts typing) [127→186] | Grabbed by a pterodactyl → "\|PUT ME\| DOWN!" [150→215] | Eats dirt → "MMM. \|DIRT!\|"(?) [99→169] | Ducks under a log → "...\|SHORTCUT.\|" [98→169] |
| 8.0–10.0 | → "\|CALCULATED.\|" [216→249] | Dropped, leg damaged → "...LEG'S \|FINE.\|" [229→252] | Pterodactyl swoops at him [187→224] | Stops for a photo, phone up → "\|SELFIE!\|" [154] |
| 10.0–12.0 | "WARNING: ELECTRIFIED FENCE" sign, slows [249→307] | Limps past the fence [268→293] | "OOOH! MY \|JEWELS!\|"(?) (finds shiny things) [224→259] | Drops the phone → "\|MY PHONE!!\|" [203] |
| 12.0–14.0 | Fence zone, "DANGER HIGH VOLTAGE" sign, steps between wires → "\|CAREFUL.\|" [346] | Faces the T-rex → "\|BAD DOG.\|" [314→348] | "BAD BREATH! \|HAHAHA!\|" (T-rex roars in his face) [264→273] | Runs into the electric fence → "\|OW OW OW!\|" [288→293] |
| 14.0–14.5 | – | **Lane white flash**, X-ray skeleton zap → "\|NOTHING\| STOPS ME!" [364] | – | – |
| 14.5–16.0 | → "...\|NOTED.\|" [400→407] | → "\|EXCEPT\| THAT." (fence stops him) [364→365] | T-rex licks him → "OOH! \|TICKLEY!\|" [279→298] | Still zapping [319→321] |
| 16.0–18.0 | Leaves the fence; red light rays ahead [407→459] | Breaks through, bloodied [426→459] | Climbs onto the T-rex's back [319→347] | Fried and flattened → "...\|I'M DEAD\|" [340] |
| 18.0–20.0 | **Burning city.** Hops over a triceratops [478→512] | Fire city; dodges a triceratops → "\|EXCUSE\| ME." [473→531] | Rides the T-rex → "YEEHAW! \|GIDDY UP!\|" [345→381] | Lying in a puddle → "...\|EW.\|" [340] |
| 20.0–22.0 | Takes a "FLARES" box from the wall → throws a flare → "\|FETCH.\|" (the T-rex chases the flare) [512→610] | Caught in the T-rex's jaws → "...JUST A \|SCRATCH.\|" → "\|SPIT ME\| OUT!" [553→574] | Riding on [381→504] | T-rex sniffs him → "DON'T \|EAT ME.\|" [340] |
| 22.0–24.0 | Running through the burning street [630→669] | Inside the mouth, red glow → "...\|NOT\| LIKE THIS." [574] | "\|YEEHAW!\|" (holds) [504→549] | Picked up → "\|FREE\| RIDE!" [340→359] |
| 24.0–25.0 | Reaches a "BRIDGE" sign [689→707] | Blinding orange-white explosion inside the mouth → "I \|DON'T\| STOP" → **label becomes EXTINCTION**, flame-orange lane [574→583] | Arms up on the T-rex's head → "\|WHEE!\|" [572→594] | Being carried [359] |
| 25.0–28.0 | Rope bridge, rain → "ONE PLANK \|AT A TIME.\|" [718→758] | Stickman **on fire**, flame crown; passes a "DOCK →" sign; a pterodactyl dives → "...EXTINCT. \|AGAIN.\|" [603→667] | Stands on the T-rex's snout, volcano behind [662→707] | Hangs from the jaw [380→411] |
| 28.0–30.0 | Bridge collapses behind him → "...\|GRAVITY.\|" [765→830] | **Fireball trail** of 5 glowing discs, flying [676→772] | T-rex leaps into a waterfall pool [741] | A triceratops charges in, red light rays [422→453] |
| 30.0–32.0 | Sprints along the pier at night, moon [850→911] | Flaming sprint, burst flash [820→947] | Squatting on the T-rex in the waterfall → "\|WHO'S A\| GOOD BOY?" [741] | Triceratops vs T-rex fight → "...ARE YOU \|TWO DONE?\|" [462] |
| 32.0–33.0 | Sunset dock, volcano → "RIGHT ON \|TIME.\|" [952→982] | Leaps onto the boat, still burning [981] | (holds) [741] | Swallowed — seen **inside the belly** in a red X-ray window [462] |
| 33.0–33.5 | Drives the white "ESCAPE" boat; the T-rex bites the dock [982] | On the boat deck, the boat speeds off with a white wake [981] | – | → "...WIFI'S GOOD \|IN HERE.\|" [462] |
| 33.5–35.6 | → "...IT'S \|INSURED.\|" (the boat leaves, the dock explodes in smoke) [982] | Boat gone, sunset sea [981] | waterfall [741] | inside the belly [462] |

**End:** at 33.5 s "WHICH ONE ARE" types on. At 34.4 s "YOU?" pops. All lanes dim, then a short page-wide grey lift flash, then hold. Final numbers: 982 / 981 / 741 / 462 m.

**Lighting progression per lane**
- **DISCIPLINE:** teal night jungle with the moon → blue electric fence → red-orange burning city → navy rainy bridge → purple-orange sunset dock.
- **OBSESSION / EXTINCTION:** jungle → fence (white zap flash) → city → orange-white explosion → flame-lit orange → sunset.
- **MADNESS:** jungle → fence → burning city riding the T-rex → dark blue waterfall cave (a cold shaft of water light).
- **MOTIVATION:** jungle → fence (zap) → night puddle → red city with fighting dinos → red belly glow.
