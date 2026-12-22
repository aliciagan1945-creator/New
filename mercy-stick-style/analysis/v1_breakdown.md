# V1 breakdown: "Too afraid or too tired to reach God"

Source: `refs/v1/too_afraid_or_too_tired.mp4`. It is 720×1280, 60 fps, 28.00 s, H.264 video with AAC 44.1 kHz stereo audio.
Method: I viewed every one of the 112 frames at 4 fps. I also pulled 15–60 fps strips for every fast moment: the text changes at 2.8 s, 6.9 s, 13.6 s, 16.2 s, 24.97 s and 26.47 s; the wipe at 7.1 s; the fall at 6.4 s; the ladder break at 10.4 s; the transformations at 21.3 s and 22.4 s; and the card flips. I measured positions and colours with PIL/numpy on full-res PNGs decoded from the mp4, and analysed the audio with numpy.
All coordinates are in px on the 720×1280 frame, with origin at the top-left. A % value is a share of the frame width (W = 720) or height (H = 1280).
Tags: **[M]** means measured, **[E]** means estimated by eye, **[?]** means uncertain.

---

## 1. Concept and story formula

**Premise.** The video is a parable shown as a race. Two kinds of people try to climb to heaven on their own ladders. The video looks like a split-screen competition with a game HUD: lane labels **AFRAID** and **TIRED**, plus step counters. Both climbers fail, the counter resets to 0, and then **JESUS** comes *down* a golden ladder, lifts each person's burden, and carries them up. The closing verse is **Genesis 28:12** (Jacob's ladder).

**The two archetypes (comparison lanes):**

| Lane | Label colour | Flaw (what the text says) | Visual metaphor |
|---|---|---|---|
| Left: AFRAID | light steel blue `#98BBDF` | "ONE HIDES ALL HIS BROKENNESS." (shame and fear) | A cracked **grey stone-slab ladder**. He drapes a **white sheet** over the cracks, tries to climb the sheet, and falls. Later he hides *under* the sheet like a ghost. |
| Right: TIRED | warm tan `#E7BF80` | "ONE CARRIES MORE TO PROVE HIMSELF." (performance and striving) | A **wooden ladder** and a **burlap sack of rocks**. He grabs an *extra boulder* to carry, climbs harder (counter 54 → 99), reaches the golden cloud, the rung snaps, and he falls. |

**Twist.** Both reach "0" ("WE CANNOT CLIMB TO GOD ALONE"). The step counter, which looked like a score, is wiped. The answer is not a better climber: God comes down. "SO JESUS CAME DOWN TO US."
**Resolution.** Jesus removes the sack from TIRED (sparkle trail, sack dissolves) and lifts the sheet off AFRAID (the sheet turns to light). Both now wear clean white robes and hug Jesus.
**Moral and closer.** "YOU DO NOT CLIMB. / HE HOLDS YOU." Jesus reaches his hand toward the viewer. Reference line: "GENESIS 28:12".

### Beat structure (script formula)
1. **Hook question (race framing)**, 0–2.9 s: "WHO WILL REACH / HEAVEN FIRST?" The video opens mid-action with no intro, and the HUD labels are already visible.
2. **Flaw A**, 3.1–6.9 s: "ONE HIDES ALL / HIS BROKENNESS." Ends in a comic failure: a head-first fall, then the "0 STEPS" counter pops in.
3. **Flaw B**, 7.2–10.9 s: "ONE CARRIES MORE / TO PROVE HIMSELF." The screen splits. The counter climbs fast (54 → 99) and turns red near the top.
4. **Shared failure**, 11.5–13.8 s: "BOTH FALL SHORT / IN THE DARK." One ladder snaps at 99 steps and the other collapses on him.
5. **Thesis ("we cannot…")**, 14.2–17.0 s: "WE CANNOT CLIMB / TO GOD ALONE." The counter counts down 99 → 0. The big word **JESUS** pops up where the score was.
6. **Jesus comes**, 17.4–20.9 s: "SO **JESUS** CAME / DOWN TO US." A golden ladder drops from heaven, the night turns to gold, and Jesus descends.
7. **He carries**, 21.1–24.8 s: "HE CARRIES WHAT / YOU CANNOT LIFT." Two transformations, then a group hug.
8. **Closer and verse**, 25.2–28.0 s: "YOU DO NOT CLIMB." then "HE HOLDS YOU." then "GENESIS 28:12". A new perspective shot: they ascend the ladder together, and Jesus reaches out to the camera.

### Exact on-screen script (in order)
Format of every card:
- **Line 1** is small white text, wide-tracked, medium weight.
- **Line 2** is big, heavy, cream-white text with a strong orange-yellow glow.
- Both lines sit between two thin white rules.

All text is UPPER CASE. Line 1 has no ending punctuation, except in card 8.

| # | On (s) | Off (s) | Line 1 (small white) | Line 2 (big glowing) | Accents |
|---|---|---|---|---|---|
| 1 | 0.00 (already on at frame 0) | 2.88–2.95 | `WHO WILL REACH` | `HEAVEN FIRST?` | none |
| 2 | 3.07–3.18 | 6.87–6.95 | `ONE HIDES ALL` | `HIS BROKENNESS.` | none |
| 3 | 7.17–7.27 | 10.87–10.93 | `ONE CARRIES MORE` | `TO PROVE HIMSELF.` | none |
| 4 | 11.52–11.60 | 13.78–13.82 | `BOTH FALL SHORT` | `IN THE DARK.` | none |
| 5 | 14.13–14.23 | 17.03–17.08 | `WE CANNOT CLIMB` | `TO GOD ALONE.` | none |
| 6 | 17.38–17.52 | 20.87–20.93 | `SO JESUS CAME` | `DOWN TO US.` | **JESUS** in line 1 is gold `#FFD367` (flat colour, no glow). This is the only coloured word in any title card. |
| 7 | 21.07–21.18 | 24.83–24.88 | `HE CARRIES WHAT` | `YOU CANNOT LIFT.` | none |
| 8a | 25.15–25.25 | (end) | `YOU DO NOT CLIMB.` | *(empty at first)* | Line 1 ends with a period here |
| 8b | 26.75–26.85 | (end) | – | `HE HOLDS YOU.` | – |
| 8c | 26.95–27.15 | (end) | small reference line under the block: `GENESIS 28:12` (white, black outline) | | |

HUD text, which is separate from the cards:
- `AFRAID` / `TIRED` lane labels.
- Step counters: `0 STEPS`, `54 STEPS` … `99 STEPS`.
- A big centred counter `99 STEPS` → `0`.
- The big word `JESUS` (yellow fill, black outline, glow).

Writing pattern:
- Each card is two lines of about 3 + 2–4 words, about 6–7 words total. The whole script is about 45 words.
- The cards alternate: **question → A → B → both → thesis → God's action → what He does → final promise + verse**.
- Each card is on screen for about **3.5–3.9 s**. Card 4 is shorter at 2.3 s. The gap between cards is 0.1–0.3 s, except a 0.6 s dramatic gap before card 4.
- There is **no voiceover and no captions** other than these cards. It is a music-only Short.

---

## 2. Beat and shot log (0–28 s)

The camera is a **locked-off wide shot from 0 to 25.04 s**. The ground line stays at y = 896 [M]. Exceptions are short impact shakes and the panel moves noted below. There is **one hard cut, at 25.045 s**. The split screen is a panel inside the same stage, not a cut.

| t (s) | Characters and action | Props and FX | Camera / panels | HUD and text |
|---|---|---|---|---|
| **0.00–1.00** | **AFRAID** (x≈150–215) stands at the foot of the stone ladder, trembling. His pose changes about every 0.2–0.35 s: teeth-clenched grimace with hands reaching to the ladder, both hands over his face, hand over his mouth. **TIRED** (x≈450–590) hangs on the wooden ladder with the rock sack on his back. He grips a rung high up, legs swing, and two light-blue sweat drops sit above his head. | At 0.55 he touches the ladder and a spray of white glass-like shards / spark ticks comes off the slab. Black zig-zag **cracks** grow on the bottom 4–5 slabs. The wooden ladder sways continuously by about ±3°, pivoting at its base. Warm glow at the top centre. Sparse twinkling stars. | Static. | Card 1 on. `AFRAID` (blue) at x≈120–238 and `TIRED` (tan) at x≈488–579, y 369–394. |
| 1.00–2.00 | AFRAID keeps flinching and covering his face. TIRED slips: at about 1.4–1.6 his body swings out almost horizontal, holding on with one hand, and a rock falls out of the sack. Then he clings and climbs again. | 1.13–1.9: a **slab chunk breaks off** the stone ladder and tumbles down. Small grey pebbles bounce at the base. | Static. | — |
| 2.00–2.88 | AFRAID hand-to-face, raising his arms. TIRED hauls himself up, wiping his face. | Pebbles and debris on the ground. | Static. | Card 1 out from 2.88 to 2.95 (blur and fade). |
| 2.95–3.07 | — | — | — | No card (gap). |
| 3.07–3.75 | AFRAID grabs a **big white sheet** that flaps. He throws it up and it unfurls over the stone ladder. | The sheet hangs from y≈380 to 896 as a tall cream curtain that hides the ladder. | Static. | Card 2 in from 3.07 to 3.18. |
| 3.75–5.25 | AFRAID stands back with a smug smile, hand on hip / amulet, looking up at his "fixed" ladder. TIRED climbs on: hand over hand, wiping his brow, sweat drops. | Small white 4-point **twinkles** on the sheet. A grey **dust puff** at the sheet's base at 4.25. | Static. | — |
| 5.25–6.00 | AFRAID crouches at 5.5 (a dust puff kicks out behind him), then leaps onto the sheet at 5.75–6.0. | Dust puffs. | Static. | — |
| 6.00–6.55 | AFRAID climbs the sheet spread-eagle. White **speed ticks** show under his feet. | Right side, 6.0: a **rung breaks below TIRED**. A radial burst of short white lines plus small dark debris, then wooden splinters fall to the ground from 6.5 to 6.8. | Static. | — |
| 6.55–6.95 | The sheet buckles and wraps around AFRAID. He slides **head-first** down inside the sheet. | Shard spray around the sheet. | Static. | Card 2 out from 6.87 to 6.95. |
| **6.95** (impact) | AFRAID crashes into a heap: the sheet crumples into a cream lump and his legs stick up, kicking, with sandals in the air. | **Impact kit**: an expanding **ground ellipse ring**, about 12 white **radial burst lines** below the ring, and a white shard spray. | **Camera shake**: y +5, +1, −4, −5, −2, 0 px over 6 frames. | **`0 STEPS` pops in** at 6.947: it appears at 1.5× and eases down to 1.0× by about 7.35, centred x≈176, y≈936. |
| 7.10 | TIRED still climbing. | — | — | **`54 STEPS` pops in** at 7.097 at 1.35×, centred x≈533. |
| **7.12–7.30** | — | — | **Split-screen wipe.** A new right panel (x 360–720) **slides in from the right edge** with ease-out: its left edge is at x≈659 at 7.117, 600 at 7.133, 547 at 7.150, 507 at 7.167, 440 at 7.200, 387 at 7.250, and 360 by about 7.30. It shows a **higher-altitude view** of TIRED: no ground, deep navy sky, a grey cloud, a grey **rock ledge with a boulder** jutting in from the right edge, and the ladder continuing down off-frame. A **vertical white divider** draws downward at x = 359–360, from y = 358 to 975, in about 0.1 s. | Card 3 in from 7.17 to 7.27. `54 STEPS` settles from 1.35× to 1.0× at 7.23–7.45. |
| 7.30–8.10 | Right: TIRED reaches out to the boulder on the ledge. Left: AFRAID lies upside down in the crumpled sheet, legs kicking (a held pose with a small wiggle). | — | Both panels static. | — |
| 8.10–8.20 | TIRED pulls the boulder off the ledge. | — | — | **`TIRED` label fades out** (about 0.1 s) and does not come back until 14.2. |
| 8.25–9.00 | TIRED lifts the boulder **overhead** with both arms. At 9.0 he sets it on top of his sack. | Impact ticks around his head at 9.0. White vertical **rain / speed streaks** start in the right panel. | Right panel: ladder and clouds start scrolling. | Counter **slips back**: 54 (to 8.9) → 53 (9.0) → 52 (9.1–9.2) → 53 (9.3–9.4) → 54 (9.5). |
| 9.25–9.50 | Left: AFRAID springs up flailing, then throws the sheet over himself like a **ghost costume**. | The stone ladder now shows two bare grey side posts. The middle rungs are gone, with cracked slabs only at the bottom and stacked slabs higher up. | — | — |
| 9.50–10.90 | Left: the ghost-sheet AFRAID pushes against the ladder base. A sparkle twinkle at 10.5. Impact ticks at his hands at 10.25. Right: TIRED **climbs fast**, bent under the boulder and sack. | Right: rain / speed streaks (white, 1–2 px wide, 40–120 px long, about 35% opacity). 10.0: a rung impact burst, with wood splinters at 10.25. Ladder rungs, clouds and streaks scroll downward, so he is rising. | Right panel scrolls continuously. | Counter **accelerates**: 56 (9.6), 58, 60, 62, 65 (10.0), 68, 72, 76, 80 (10.4), 85 (10.5), **90 in coral red** (10.6), 95, 97 (10.8–10.9), 98 (11.0), **99** (11.1). It turns red at about 10.55 (a value of about 86–89). |
| 10.60–10.95 | — | A **glowing golden cloud** descends from the top of the right panel and settles at y≈380. It has a thin cream ellipse ring around it. The rain stops at about 10.9. | — | Card 3 out from 10.87 to 10.93. **No card from 10.93 to 11.52** (dramatic pause). |
| 11.00–11.20 | Left: AFRAID pulls the sheet down to his shoulders (it becomes a **cape**) and raises both hands to the sky. Right: TIRED at the top reaches one hand up toward the cloud. | — | — | `99 STEPS` in red. |
| **11.20** | The **rung snaps** under TIRED's hand. | A small dashed ring of dots marks the break point at frame 1. It grows into a **circle ring with about 14 radial ticks** (r ≈ 30 → 120 px, 11.20–11.45). Brown wood-splinter triangles burst out. | — | — |
| 11.45–12.00 | TIRED falls backward off the ladder, arms flailing. The sack flies free and the ladder top breaks apart. | Splinter debris. | — | Card 4 in from 11.52 to 11.60. |
| 11.75–13.75 | Left: the **stone ladder disintegrates**. The posts vanish and the slabs fall from the top in a tumbling, rotating cascade. AFRAID shields his head with one arm, cape fluttering. Right: TIRED falls down the broken ladder, flailing. The sack tumbles alongside and gaps open in the ladder. | Grey dust puffs where slabs land. Rain / speed streaks are back in the right panel. | The right panel follows TIRED's fall. | — |
| **13.75–13.90** | — | — | The right panel **pans down fast** and its ground rises into view. | Card 4 out from 13.78 to 13.82. |
| **13.90** | Panel cut to a **single full-width ground stage** (same night stage, no divider). AFRAID lies face-down among scattered slabs. TIRED lands at 13.97 next to a short broken **stub of the wooden ladder**. | **Impact kit** at TIRED: a ground ellipse ring growing from about 140×40 to 300×70 px over 0.3 s, radial burst lines below it, and grey dust puffs. | Static. | **`99 STEPS`** (coral `#FF8260`) appears centred at y 445–486 at 14.067. |
| 14.13–14.50 | The sack falls in from the top right and lands beside TIRED at 14.5, with its own ring, burst lines and spilled rocks. Splinters drift down. | — | — | Card 5 in from 14.13 to 14.23. Labels fade in at their new y 592–616 (14.2–14.3). |
| 14.75–16.25 | AFRAID sits up and reaches out, then curls up with his face in his hands, the sheet across his lap. TIRED is hit by a falling splinter (impact puff at 15.0), then hugs his knees in despair next to the stub ladder and sack. | — | Static. | Counter **counts down**: 99 (holds 14.07–14.8), 94 (14.9), 84 (15.0), 71, 56, 40 (15.3), 26, 13, 4 (15.6), 0 STEPS (15.7). At **15.75–15.8** it becomes a big **`0`** alone, about 1.5× size (cap 64 px), coral. It holds to 16.25. |
| **16.30–16.65** | Both look up in surprise (16.5 on) and raise their hands. | **`JESUS` pops in** at 16.30 at about 0.3× inside a small dashed ring. It is about 0.8× at 16.35 and overshoots to about 1.18× at 16.42–16.45, then settles to 1.0 by about 16.65. With it: an expanding thin ring (r ≈ 40 → 200 px), about 14 radial "sun-ray" ticks, and a **confetti triangle burst** (coral, yellow, white, pink) that flies up and drifts down. The ring fades by 16.85. | Static. | `JESUS` replaces the counter at the same centre (x 360, y≈462). |
| 16.80–16.90 | — | — | — | Labels fade out. |
| 17.03–17.08 | — | — | — | Card 5 out. |
| **17.15–17.30** | — | A warm **light cone** (a trapezoid widening downward from the top centre) fades in. | — | — |
| **17.30–17.55** | Characters look up. | The **golden glowing ladder slides down** from above the frame. Its bottom end travels from y≈0 to the ground (y 896) with ease-in. It lands at 17.55 with a ring and burst lines. The `JESUS` word fades out as the ladder passes over it (17.45–17.6). | **Camera shake** at 17.55: y +8, +1, −3, −6, −1, +2 px over about 8 frames. | Card 6 in from 17.38 to 17.52, with **JESUS** in gold. |
| **17.30–18.20** | — | The **background crossfades** from night navy to warm brown, linear over 0.9 s. A sample at x 10–30, y 590–610 goes `#171E31` → `#4E392A`. Light shafts fan in from the top. Floating dust motes. | — | — |
| 17.60–19.25 | **JESUS descends the ladder** from the top of the frame. He stands upright with hands on hips and slides down in eased steps. A thin cream ellipse "**landing ring**" (about 190×45 px, 2 px stroke, about 60% opacity) pulses under his feet at each step. AFRAID and TIRED kneel and sit, arms raised in awe. | — | Static. | — |
| 19.25–21.00 | Jesus lands at 19.25 (a ring on the ground) and **opens his arms wide** at 19.5. AFRAID lies back, then curls up hiding his face. TIRED curls up against his sack. They are ashamed. | Golden floating particles. | Static. | Card 6 out from 20.87 to 20.93. Card 7 in from 21.07 to 21.18. |
| **21.25–22.05** | Jesus turns toward TIRED and **raises his hand** at 21.45. A **trail of about 6 small 4-point sparkles** arcs from his hand to the sack (21.5–21.6). At 21.65 the **sack vanishes** in a golden flash (a dashed ring of dots and a glowing gold orb). From 21.7 to 21.9 TIRED is **lifted and spun upward** inside a swirl of gold sparkles and expanding concentric rings with ticks. At 21.95 a **card flip** (he is edge-on). At 22.0 he stands upright, clean, **arms raised in joy**, bobbing slightly. | Gold sparkles linger and drift until about 23. | — | — |
| **22.40–23.93** | Jesus flips to face AFRAID (22.6), walks over (22.6–22.8), kneels and **hugs** him (22.8–23.07). He **lifts the sheet off** over AFRAID's head (23.13–23.6), and the raised sheet glows golden. At **23.667** the sheet bursts into light (a white flash with radial ticks). At 23.73 AFRAID is revealed in a **white robe with gold belt**, arms open, with an expanding ring and sparkles. Jesus flips back to front at 23.93. | — | A micro shake of about 3 px at 23.65. | — |
| 24.00–24.40 | Both transformed characters stand beside Jesus in celebration poses. | — | — | — |
| 24.45–24.80 | They run in and **group-hug Jesus** at the base of the ladder. | — | — | Card 7 out from 24.83 to 24.88. |
| 24.85–25.04 | A **golden heart glow** pulses at the centre of the hug. | A circle ring and about 16 radial ticks expand (r ≈ 50 → 110 px). | — | — |
| **25.045** | **HARD CUT** to a 3D-perspective shot: the golden ladder becomes a **receding stairway** into a blazing light at the top centre. The vanishing point is about 200 px above the frame at x = 360. The three characters stand at the base facing the camera. | The light shafts fan out from the top, and the top glow is bright cream `#FDE8BB`. | **Crane-up** (ease-in): the ground horizon slides down from y 896 (25.0) to 904 (25.125), 924 (25.25), 963 (25.375), 1016 (25.5), 1089 (25.625), 1153 (25.75) and 1227 (25.875), and leaves the frame by about 26.0. | — |
| 25.15–25.25 | All three **card-flip to back view** (edge-on at 25.2) and walk / stand side by side on the ladder, holding arms. | **Rungs stream toward the camera** at about 370 px/s at the bottom edge, about one rung every 0.375 s, so the climb never stops. Puffy beige **clouds** slide down past both sides from 25.5. | Continuous ascent; the rails stay fixed on screen. | Card 8a in: `YOU DO NOT CLIMB.` (line 1 only). |
| 26.50–26.69 | **Jesus flips to front** (26.47 → edge-on at 26.57–26.60 → front by 26.69). | — | — | — |
| 26.75–26.95 | The other two flip to front (26.85–26.95). **Jesus reaches his open hand toward the camera**: a big foreshortened palm with a warm glow. TIRED waves at the camera and AFRAID smiles. | — | — | Card 8b: `HE HOLDS YOU.` glows in from 26.75 to 26.85. |
| 26.95–28.00 | Hold. A **ring expands from Jesus's palm** (27.1–27.5). Clouds and rungs keep flowing. | Sparkle at the palm. | — | `GENESIS 28:12` fades in from 26.95 to 27.15. The video ends at 28.00 with no fade and no end card, so it loops into the frame-0 hook. |

---

## 3. Layout and measurements (720×1280)

### Title block (fixed position on every card; text centred at x = 360)
| Element | y (px) | % H | Size | Notes |
|---|---|---|---|---|
| Top rule | 184 | 14.4% | 1.5–2 px white `#FFFFFF`, with a 1 px near-black edge (`#000000` at y 182 and 185) | Length = widest line + about 30 px (≈15 px each side). Measured: L1 458 px (131–588), L2 490, L3 526 (97–622), L4 476, L5 486, L6 420, L7 484, L8 about 512. |
| Line 1 (small) | cap top 213/214 to baseline 239 | 16.7–18.7% | **cap height 26–27 px (2.0% H)** | Width: L1 427, L2 378, L3 485, L4 447, L5 456, L6 390, L7 452, L8 484 px |
| Line 2 (big) | cap top 278 to baseline 313 | 21.7–24.5% | **cap height 36 px (2.8% H)** | Width: L1 386, L2 459, L3 501, L4 334, L5 385, L6 325, L7 457, L8 381 px |
| Bottom rule | 344 | 26.9% | same as the top rule | — |
| `GENESIS 28:12` | 372–392 | 29.1–30.6% | cap 21 px | x 267–453 (w 187), centred |

Spacing: top rule → line 1 = 29 px; line 1 baseline → line 2 cap top = 39 px; line 2 baseline → bottom rule = 31 px; bottom rule → labels = 25 px. The block is 160 px tall (184–344), i.e. 12.5% H.
**Dark scrim behind the block** [M]: a soft horizontal band centred at y≈250, with a core from about 200 to 300 and feathered edges reaching y≈150 and 380. In the gold phase, an edge sample at y 240 is `#1C1719` against `#3A2A25` at y 400, so the scrim is about 45–55% black. In the night phase it is subtle (`#0B0E19` against `#111929`).

### Lane labels and counters
| Element | Position | Size / colour |
|---|---|---|
| `AFRAID` (phases 1–2) | x 120–238 (centre 179 = 24.9% W), y 369–394 (28.8–30.8%) | cap 25–26 px, `#98BBDF` (max `#D9F7FF`), dark outline about 2 px |
| `TIRED` (phases 1–2) | x 488–579 (centre 534 = 74.1% W), y 369–394 | cap 24–25 px, `#E7BF80` (max `#FFE495`), dark outline about 2 px |
| Labels (ground phase, 14.2–16.9) | same x, **y 592–616** (46.3–48.1%) | same; fade in and out |
| Split counters `0 STEPS` / `54 STEPS` | centres x≈176 and 533, y 924–948 (72.2–74.1%) | cap 25 px, white, **black outline about 3 px** (rounded joins). `0 STEPS` is 126 px wide; `54 STEPS` is 145 px |
| Centre counter `99 STEPS` | x 239–480 (centre 360), y 445–486 (34.8–38.0%) | cap 42 px (3.3% H), coral `#FF8260` (light edge `#FF9F8B`), black outline about 3 px |
| Big `0` | x 342–377, y 432–495 | cap 64 px (5.0% H), coral |
| `JESUS` word | fill x 224–492 (w 268), y 430–495, centre (358, 462) | cap about 66 px plus a 4–5 px black outline. Fill `#FFD368`, with highlight `#FFEA83` and darker gold at the bottom. Outer orange glow. |
| Split divider | x 359–360, y 358–975 (28.0–76.2%) | 2 px white with 1 px black edges |

### World and stage
- **Ground line y = 896 (70.0% H)**. A 1–2 px light rim `#595763` sits on top, with a 1 px dark line `#0D0D1B` just above it. The ground fills the bottom 30%: an empty dark band that is the safe zone for the YouTube UI.
- **Horizon hills**: dark silhouette `#131825`, from about y 850 to 896, with soft rolling humps. Small dark **grass tufts** (3-blade "ᴧ" shapes, about 8–12 px) along the ground edge.
- **Action zone**: characters and ladders live in y 380–896. The title block sits at y 184–344.
- **Margins**: the widest text spans x 97–622, about 13.5% side margins. Labels sit 120 px from the edges.

### Characters (night and gold phases; the scale stays constant up to 25 s)
- Total height standing **≈ 255–260 px (20% H)**. Head (hair top to chin) ≈ 58–62 px tall and ≈ 60 px wide. That makes them **about 4.2–4.4 heads tall**, a semi-chibi proportion.
- AFRAID's start position: x 150–215, feet on y 896. TIRED's: x 450–590 (on the ladder). Jesus on the golden ladder: centre x 360.
- Ground phase: AFRAID about x 60–240 (lying down), TIRED about x 380–540, sack about x 610–690.
- Final shot: the trio spans about x 230–490, feet about y 830, heads about y 555.

### Ladders [M]
- **Stone-slab ladder (AFRAID)**: centre x≈272. Slabs are **92 px wide (x 227–318)**, with a face about 15–17 px tall plus a darker bevel. **Slab pitch 36 px.** Each slab sits on a narrow dark connector block about 40×10 px. Two thin grey side posts are about 8 px wide. It runs from the ground to the top of the frame and beyond.
- **Wooden ladder (TIRED)**:
  - Rails 10 px fill + 2 px outline each side. Rungs 9 px fill + 2 px outline.
  - **Rung pitch 40 px.** Outer width ≈ 73 px (x 502–575 in the right panel).
  - In phase 1 it leans: the top leans right to about x 595–622, and it sways about ±3°.
- **Golden ladder (Jesus)**:
  - Rails at x 316–323 and 397–404 (about 8 px wide, rail centres 81 px apart). Outer width 88 px (x 316–404).
  - **Rung pitch ≈ 33 px**, rung thickness 6–8 px.
  - It runs from the ground to above the frame.
- **Perspective ladder (final shot)**:
  - Outer rail width: 239 px at y 500, 375 at y 900, 445 at y 1100, 495 at y 1250. The width grows about 0.34 px per px of y, so the vanishing point is at about (360, −200).
  - Rung pitch on screen: about 60 px near y 400–550, about 120–130 px near y 900–1170.

---

## 4. Character design spec

**Shared style (all characters):**
- Flat 2D vector cartoon with semi-chibi proportions: a big round head, small body, and short stubby limbs.
- **Hands are simple mitts** with 3–4 short fingers. **Feet wear sandals**: leather soles with straps that wrap up the shin as 2–3 bands.
- **Outline:** a near-black warm brown, `#150F0C` to `#1E0100`. It is **2–3 px at 720p** (about 0.35% of W), fairly uniform, with rounded joins.
- **Inner detail lines** (cloth folds, hair strands) are thinner, about 1–1.5 px, drawn in a darker shade of the fill. They are not black.
- **Shading:** flat fill plus a single **hard-edged cel-shade tone** (about 15–25% darker) on folds and the side away from the light. There are no gradients on the characters.
- **Highlights:** small, used only on hair (a few lighter strand strokes) and on the halo and ladder.
- **Faces:**
  - Small solid vertical oval eyes, about 5×9 px, dark brown-black `#381903`, with no white highlight.
  - Thin arched brows; brows angle down for fear or anger.
  - A tiny "L/J" nose line in brown.
  - A **soft pink blush oval** on each cheek, about `#F0A8A0` at 35–45% opacity.
  - A small curved smile line, or an open mouth showing teeth (grimace with gritted teeth, white with dark lines) for fear and strain.
  - Sweat drops are light blue `#C1DAFA`, teardrop-shaped, with an outline.

### AFRAID (left lane)
- **Hair:** brown `#74563B` with lighter strand highlights `#9A7A5A`. A side-swept bowl / mop cut covering the forehead, with the ear visible.
- **Skin:** `#F5C9A4`.
- **Robe:** ankle-length steel-blue tunic. Main fill `#6B849A`, shade `#54687F`. Wide sleeves end mid-forearm; vertical fold lines on the skirt.
- **Sash:** dark navy `#323A50`, wrapped at the waist, with a long end hanging down at the front-right. A short brown strap holds a **round gold-rimmed amulet / mirror** (ring `#D39D47`, glass light blue `#B4D3E1` with a white glint) at the left hip.
- **Sandals:** brown `#7C604B`, with straps wrapped up the shin as cream/brown stripes.
- **Emotions shown:**
  - Fear: gritted teeth, angled brows, hands to face, cowering.
  - Smug: closed-mouth smile, looking up, hand on hip.
  - Hiding: the white sheet worn as a ghost costume (a bell shape, his sandals showing at the bottom, arms making bumps).
  - Cape: the sheet over his shoulders, flapping.
  - Despair: face in hands.
  - Awe: looking up, arms raised.
- **After transformation:** a white robe `#FDF3E5` with a gold / ochre belt and sash (`#E0B050` fill, darker `#8A5A20` lines). Same hair and face, smiling. The cape is gone.

### TIRED (right lane)
- **Hair:** dark brown `#4E3A2D`. Messy, wavy, curly, shoulder-length, with clumpy spikes. Light stubble or short beard shading `#C39979`.
- **Skin:** slightly duskier, `#E2BFA6`.
- **Tunic:** cream / beige, fill `#E2CFB4`, shade `#C5AF92`. **Dirt stains** are blotchy darker patches (`#C5AF92` / `#A38362` at about 50%). The hem is **ragged and torn** with a zig-zag edge. Long sleeves.
- **Rope belt:** tan `#AF8B5C`, tied, with two hanging knotted ends. A rope **cross-strap** runs over the chest for the sack.
- **Burden:** a big **burlap sack** on his back, fill `#B38551`, shade `#8E6A3F`, with stitch lines. It is tied at the top with a rope (a coil plus a bow) and overflows with **grey rocks**: rounded polygon rocks, light `#9A9A9A` / `#B0ABA4`, shade `#6E6E70`. In phase 2 an **extra big boulder** sits on top of the rocks (`#8D8F94`, faceted, about 40 px).
- **Emotions shown:**
  - Strain: gritted teeth, squinting eyes, sweat drops.
  - Panic: eyes wide, mouth open (the fall).
  - Despair: hugging his knees.
  - Shame: curled up against the sack.
  - Joy after transformation: arms high, a big smile.
- **After transformation:** the same tunic, but **cleaner and lighter**. Some stains and the ragged hem remain. The sack is gone.

### JESUS
- **Hair and beard:** long brown hair, centre-parted, falling past the shoulders, `#6D492D` / `#765034` with darker strand lines. A **full rounded beard** in the same brown, covering the jaw and chin.
- **Skin and face:** skin `#FCC8A0`. Gentle oval eyes, a small smile under the beard, blush on the cheeks.
- **Halo:** a thin **flat golden ellipse ring**, about 50×12 px for a 60 px head. Bright gold `#FFD267` with a darker orange outline and a soft glow. It floats about 8–10 px above the hair and squashes with the head during card flips.
- **Robe:** white `#FFF6E4` / `#FDF3E5`, full length, with vertical fold lines `#E0D2C0`, long sleeves and wide cuffs.
- **Red sash:** `#A93529`, with highlight `#D54B38` and shade `#7D3523`. It runs over the right shoulder diagonally to the left hip, then **hangs down the left side to about knee height**.
- **Belt and sandals:** a tan rope belt `#C39E70`; brown sandals.
- **Poses:**
  - Hands on hips (confident; used while descending and standing).
  - Arms wide open (welcome).
  - One hand raised (blessing, sends the sparkle trail).
  - Kneeling hug.
  - Lifting the sheet overhead.
  - In the final shot, one arm **reaching toward the camera** with an oversized foreshortened palm.

### Props
- **Stone-slab ladder:**
  - Grey slabs `#62646E` / `#6C707A`, lighter top face `#868994`, dark sides `#434651`, outline `#191D2D`.
  - Each slab has slightly irregular corners and a small random tilt (±2°). Each carries **engraved rune / tally marks**: rows of small "ᒣ ꜒ |" shapes in a darker grey, like a carved ancient pattern.
  - Black zig-zag **cracks** appear on the bottom slabs.
  - In phase 2 the middle section is missing (bare posts). In phase 3 the slabs float apart and rain down, tumbling.
- **White sheet:**
  - Cream `#F8F2E6` with fold stripes `#DED5C5`. The top and bottom edges are wavy and torn, with soft vertical fold bands.
  - Used as: a hanging curtain (about 92 px wide, y 380–896), a **ghost costume**, a crumpled lump with legs sticking out, and a flapping cape.
  - During the transformation it turns golden `#F6D98C` and bursts into light.
  - Tiny white 4-point twinkles sit on it.
- **Wooden ladder:** brown rails and rungs, fill `#A87E5A` / `#A77042`, lighter `#C69163`, shade `#77573F`, outline about 2 px `#1B0100`. Splinter debris uses brown triangles `#9A6A3A`.
- **Rock ledge and boulder:** a slate-grey ledge jutting from the right edge. Top `#5D6170`, underside `#3F4350`, with a crack line. A faceted grey boulder, light `#8D8F94` / `#A0A2A8`, dark `#6A6C72`.
- **Clouds:**
  - Night: puffy, dark slate `#3A3F4D` with a soft lighter top and no hard outline. They drift.
  - **Golden cloud:** an elongated puffy ellipse about 300×50 px (it spans most of the right panel). Core `#F1D4A0` / `#FCE8C1`, rim `#CEB78D`. Wide soft glow `#A89370` at about 50%, plus a thin cream ellipse ring around it.
  - Final shot: beige-grey puffy clouds `#C9B79A`, lighter on top, with soft shading.
- **Golden ladder:**
  - Rails and rungs bright gold `#FFD979` / `#FFCD63`, with near-white highlights `#FFF1A8`.
  - **Dark orange-brown outline** `#7E4C00` / `#723500` (1–2 px).
  - A strong outer glow: orange, 10–20 px soft, which adds light to the background around it.
- **Debris:** grey slab pieces, pebbles, and brown wood splinters. **Dust puffs** are soft grey-white blobs (`#9A9AA0` at about 50%) that expand and fade in about 0.3 s.

---

## 5. Colour palette (sampled [M])

| Role | Hex |
|---|---|
| Night sky, top edge (y 0) | `#10141C` |
| Night sky, darkest (y 200–300, behind title) | `#0B0E19` |
| Night sky, mid (y 400) | `#0F1727` |
| Night sky, y 600 | `#111929` → y 700 `#171F32` |
| Night sky near horizon (y 800–850) | `#1B2339` / `#182030` |
| Night horizon hills | `#131825` |
| Night ground: rim / top / mid / bottom | `#595763` / `#2B2A33` / `#1B1A21` (y 1000) / `#0F0E13` (y ≥ 1100) |
| Right-panel high-altitude sky (no ground) | top `#090E1B` → y 520 `#111929` → bottom `#1E2942` |
| Heaven glow at top centre (night) | peak `#87714D` at (340–400, 0), falling to bg by y≈200, radius ≈ 250 px horizontally |
| **Gold phase** sky, edges: top / title band / y 400 / y 600 / y 800 | `#261E23` / `#1C1719` / `#3A2A25` / `#4D3728` / `#5F452E` |
| Gold phase light cone, centre | y 400 `#937042`, y 600 `#896C43`. Top glow peak `#D9AA61` at (360, 60) |
| Gold phase ground: rim / top / bottom | `#A8917F` / `#614A34` → `#1D1615` |
| Final shot heavenly top glow | `#FDE8BB` – `#FFE8BD` centre, falling to `#614E39` at the edges by y 60 |
| Text white | `#FFFFFF` (cores `#FFFEF4`) |
| Line 2 glow (inner → outer) | `#F1A124` / `#ED9F2B` at the letter edge → `#BA7B21` → `#7A5221` → `#5E441C` (about 15 px out) → bg (about 25 px out) |
| Accent gold (JESUS in line 1) | `#FFD367` |
| JESUS word fill / highlight | `#FFD368` / `#FFEA83`; outline `#140414`–`#000000` |
| Red counter | `#FF8260` (edge `#FF9F8B`) |
| AFRAID label | `#98BBDF` |
| TIRED label | `#E7BF80` |
| Rules / divider | `#FFFFFF` with black `#000000` 1 px edges |
| Character outline | `#150F0C` – `#1E0100` |
| AFRAID robe / shade / sash | `#6B849A` / `#54687F` / `#323A50` |
| AFRAID hair / skin | `#74563B` / `#F5C9A4` |
| Amulet ring / glass | `#D39D47` / `#B4D3E1` |
| TIRED tunic / shade / rope / sack / rock | `#E2CFB4` / `#C5AF92` / `#AF8B5C` / `#B38551` / `#9A9A9A` (shade `#6E6E70`) |
| TIRED hair / skin | `#4E3A2D` / `#E2BFA6` |
| Jesus robe / sash / sash light / hair / skin / halo | `#FFF6E4` / `#A93529` / `#D54B38` / `#6D492D` / `#FCC8A0` / `#FFD267` |
| Stone slabs (light / mid / dark) | `#868994` / `#62646E` / `#434651` |
| Wood (light / mid / shade) | `#C69163` / `#A87E5A` / `#77573F` |
| Golden ladder fill / highlight / outline | `#FFD979` / `#FFF1A8` / `#7E4C00` |
| Golden cloud core / highlight / glow | `#F1D4A0` / `#FCE8C1` / `#A89370` |
| Sheet | `#F8F2E6` / folds `#DED5C5` |
| Sweat drop | `#C1DAFA` |
| Impact rings and burst ticks | cream-white `#EDE3CF` at about 55–75% opacity |
| Confetti | coral `#F08A6A`, yellow `#FFD36A`, white `#FFF4E0`, pink `#F4A7A0` |
| Sparkles | white core with gold `#FFE9A0` |
| Night → gold transition sample (x 10–30, y 600) | `#171E31` (≤17.30) → `#4E392A` (≥18.20), linear |

There is **no radial vignette**: ground rows are uniform left to right. The darkening comes from vertical gradients plus the title scrim.

---

## 6. Typography

- **Family [E]:** a DIN-style grotesk (DIN 1451 / DIN Next / D-DIN look): square-ish rounded O, straight-leg R, flat terminals. **Free near-matches:** **Barlow** (Medium 500 for line 1; Black 900 or ExtraBold 800 for line 2) or **D-DIN** (Datto, free) at Bold. A paid exact match would be DIN Next LT Pro (Medium / Heavy).
- **Line 1:**
  - Weight Medium–Bold: stem 4 px at cap 26 px, a ratio of 0.15.
  - Font size ≈ 37 px (cap 26–27, assuming cap = 0.71 em).
  - **Wide tracking ≈ 0.22–0.28 em (≈ 8–10 px)**. Calibrate by width: "ONE CARRIES MORE" = 485 px.
  - Pure white, with a **1 px dark stroke / shadow** (`#000` at about 80%, 1 px offset or outline) and no glow.
- **Line 2:**
  - **Heavy / Black** weight: stem 9 px at cap 36 px, a ratio of 0.25.
  - Font size ≈ 50 px; tracking ≈ 0.03–0.06 em. Calibrate: "TO PROVE HIMSELF." = 501 px, "HEAVEN FIRST?" = 386 px.
  - Fill is **near-white cream `#FFFEF4`, not yellow**. The "yellow-orange" look comes from the glow.
  - **Glow:** two stacked layers.
    - Tight: `#FFB020`, blur radius about 4–6 px, about 100% opacity.
    - Wide: `#E08A10`, blur radius about 14–18 px, 70–85% opacity.
  - The glow makes a warm halo about 20–25 px past the letters. There is no dark stroke.
- **Line spacing:** baseline to baseline is 74 px (239 → 313).
- **Labels (`AFRAID` / `TIRED`):** DIN Bold, cap 25 px (font size about 35 px), normal tracking. Coloured fill, with a dark outline / shadow about 2 px `#0A0D18`.
- **Counters:** DIN Bold, cap 25 px (split) or 42 px (centre), white or coral fill with a **3 px black outline** (rounded joins). There is a normal space before "STEPS". The big `0` has cap 64 px.
- **`JESUS` word:** DIN Black / Heavy, cap about 66 px (font size about 93 px).
  - Fill gold `#FFD368` with a slight lighter top.
  - **4–5 px black outline**.
  - Orange outer glow (blur about 12 px, `#F0A020` at 70%).
- **`GENESIS 28:12`:** DIN Bold, cap 21 px (font size about 30 px), white with a 2 px black outline.
- **Text transition (every card) [M at 60 fps]:**
  - **In (≈ 0.11–0.12 s, 7 frames):**
    - Opacity 0 → 1.
    - **Gaussian blur about 8 px → 0**.
    - **Y offset +10 px → 0**, with ease-out.
    - Line 1 arrives first. Line 2 first shows as grey-white without glow, and the **orange glow ramps in over the last about 3–4 frames**.
    - The rules fade in with the text.
  - **Out (≈ 0.07 s, 4 frames):** opacity 1 → 0 with blur 0 → about 5 px. The glow drops first. There is no movement.
  - **Gap:** about 0.10 s before the next card, or 0.6 s before card 4.
- **Line 2 added later (card 8b):** the same blur / fade-in, applied to line 2 only. `GENESIS 28:12` fades in more slowly (0.2 s).

---

## 7. Lighting and post

- **Night phase (0–17.3 s):**
  - The sky is a vertical gradient: darkest behind the title, slightly lighter toward the horizon.
  - A **warm elliptical glow at the top centre** ("heaven") sits above the ladders.
  - Tiny **stars**: white dots of 1–2 px, sparse, randomly placed, with a light twinkle.
  - Flat lighting on the characters. There are no cast shadows, or at most a faint dark ellipse under the feet [?].
- **Split-screen right panel:** a darker, deeper-navy, higher-altitude sky with drifting slate clouds and **rain / speed streaks**. There is no top glow, until the golden cloud arrives.
- **Gold phase (17.3–25 s):**
  - A **0.9 s linear crossfade** of the whole background to warm browns.
  - **Volumetric-looking light shafts:** a central **trapezoid cone** widening downward, about x 170–550 at y 400 and about 120–600 at y 600, plus 2–3 softer **diagonal beams** fanning from the top centre at about ±20–35°.
  - The beams are soft-edged (blur about 30–40 px), warm beige, and additive (about +25–35% luminance).
  - The **ground in the cone is lit** (`#967549` – `#B29467`) and stays darker at the edges.
  - Floating **dust motes**: cream-white dots of 2–4 px with a slow upward drift and twinkle, about 40–60 on screen.
  - The **golden ladder glows**, with bloom about 15 px.
- **Final shot:**
  - A **blinding cream glow at the top centre** (`#FDE8BB`) where the ladder vanishes.
  - Wide light rays fanning down. Soft beige clouds drifting past.
  - The ground horizon below fades into warm darkness.
- **Bloom:** used on the line-2 text, the golden ladder, the halo, the golden cloud, sparkles, and the JESUS word. It is not used on the characters.
- **No film grain or noise [M]:** consecutive static ground pixels are identical between frames. There is **no chromatic aberration, no letterbox, and no lens blur**.
- **Title scrim:** a horizontal dark band behind the title block (see §3).
- **Impact flashes:** brief white flash plus ring on transformations (23.667) and on the sack dissolving (21.65).

---

## 8. Animation style

- **Characters: fluid 2D drawings, not a rigid cut-out rig [M].**
  - At 60 fps the limbs, sleeves and cloth **deform smoothly** between poses. Pose changes happen about every 0.15–0.35 s, with motion morphing between them.
  - Fast moves show **semi-transparent "ghost" limbs** for 1–3 frames. Example: AFRAID at 0.700–0.733 s shows two overlapping forearms.
  - A pixel test shows the in-between frames are *not* a simple crossfade of the two poses (the residual is large).
  - This pattern fits **AI image-to-video or optical-flow interpolation of drawn pose keys** [?].
  - For a code replica, use a **pose-library sprite system**: 6–12 drawn poses per character per action. Switch with a **short 3–5 frame (50–80 ms) morph / crossfade**, plus continuous procedural secondary motion:
    - body bob ±2–4 px at 2–3 Hz;
    - limb wiggle;
    - sprite rotation ±3–6°;
    - squash / stretch about 5% on landings.
- **Card flips (2D sprite turn) [M]:**
  - The character turns by scaling X: 1 → about 0.08 with ease-in over 0.10 s. At edge-on the **sprite swaps** (back view ↔ front view). Then X scales 0.08 → 1 with ease-out over 0.10 s.
  - The whole flip takes about 0.22 s (13 frames). The halo squashes with the sprite.
  - Used at 21.95, 22.55, 23.93, 25.2, 26.47–26.69 and 26.85–26.95.
- **Props and HUD: clean motion graphics (code / After Effects style)**, with eased tweens.
- **Impacts [M]:**
  - **Camera shake**, mostly vertical: amplitude 4–8 px, 1.5–2 damped oscillations, 0.10–0.15 s. Examples at 6.95, 17.55 and 23.65.
  - **Ground ellipse ring**: stroke 2 px, cream, about 70% → 0% opacity. Grows from about 120×30 to about 300×70 px in 0.3 s with ease-out.
  - **Radial burst lines**: 8–12 straight strokes of 2–3 px, 20–45 px long, mostly fanning *downward* below the ring. They move outward about 20 px and fade in 0.25 s.
  - **Shards / splinters**: 6–15 small triangles flung out ballistically with spin, fading in 0.5 s.
  - **Dust puffs**: 3–6 soft grey blobs expanding sideways.
- **Circle bursts** (JESUS pop, rung snap, sack dissolve, transformation, hug heart, palm):
  - Frame 1: a small **dashed ring of dots** (r about 20–30).
  - Then a thin **solid ring** (2–3 px, cream, 60–75% opacity) expanding to r 110–200 px over 0.35–0.5 s with ease-out, fading.
  - **12–16 radial tick marks** (3 px × 20–40 px), placed just outside the ring, travelling outward with it.
- **Pop-ins (counters and JESUS):** scale from about 0 (JESUS) or 1.35–1.5× (counters) → overshoot → settle at 1.0.
  - Counters: 1.5× → 1.0 over 0.35–0.4 s, ease-out.
  - JESUS: 0.3 → 1.18 → 1.0 over 0.35 s (a back-ease).
- **Counter roll:** integer tween with ease-in (accelerating) when counting up 54 → 99 over 1.6 s, with a stepwise "slip" of 54 → 52 → 54. Counting down 99 → 0 takes 0.9 s with ease-in-out. The colour switches to coral at about 88.
- **Split-screen wipe:** the panel slides x 720 → 360 in 0.18 s (cubic ease-out). The divider draws downward in 0.1 s.
- **Golden ladder drop:** translateY from off-top to the ground in 0.25 s with ease-in (accelerating), then a landing ring and shake.
- **Jesus descent:** about 1.65 s in 3–4 eased steps (a step rhythm), with a landing ring pulse at each step.
- **Background swap night → gold:** linear crossfade over 0.9 s.
- **Sparkle trail:** about 6 four-point stars (6–12 px) along a quadratic arc, staggered 1 frame each, each twinkling (scale 0 → 1 → 0.6).
- **Lift-spin (TIRED):** about 0.3 s rising 30–40 px with rotation and a sparkle vortex, then a card flip, then upright with a ±4 px bounce.
- **Idle:** characters never fully freeze. There is a continuous small wobble and bob, the wooden ladder sways, stars and particles drift, and in the final shot the clouds and rungs stream.
- **Final shot ascent:**
  - The camera cranes up over 25.05–26.0 (ease-in).
  - The ladder rails stay fixed while the **rungs scroll down continuously** (about 370 px/s at the bottom, perspective-correct spacing).
  - Clouds drift down at about 200 px/s.
  - The characters stay fixed on screen.

---

## 9. Audio (numpy analysis of the 16 kHz mono wav, plus spectrograms)

- **Music only. There is no speech or voiceover**: no formant / vibrato patterns of a voice. The harmonics are steady synthetic tones. **Integrated −7.2 LUFS** (given): very loud and limited.
- **Tempo: ≈ 140 BPM [M].**
  - Onsets in the low, mid and high bands all repeat every **0.2143 s (an 8th note)**: 63 intervals from 0.01 to 13.51 s.
  - Quarter = 0.4286 s and **1 bar = 1.714 s**. The autocorrelation peak is at 139.5 BPM, with a secondary at 70 (half-time).
- **Structure, aligned to bars:**

| Section | Time | Bars | Character | RMS |
|---|---|---|---|---|
| A | 0.00–13.71 | 1–8 | Dense, driving. An 8th-note **plucked / pitched-percussion ostinato with a pitch-drop attack** (harmonics curve down at each onset; marimba / pluck / tom-like) over **sub-bass notes** (60–150 Hz) changing every 2–4 eighths. A steady tone at about 415 Hz. A bright hat / shaker band at 4–6 kHz. A **clap / snare every 0.857 s** (beats 2 and 4): high-band peaks at 0.48, 1.33, 2.19, 3.05… | ≈ −12.7 dBFS |
| B (breakdown) | 13.71–20.57 | 9–12 | **Drums drop out.** Sustained, harmonic-rich **synth / organ chords alternating every 8th note** (a two-chord tremolo or pulse), with a soft sub pulse on quarters. Darker and calmer. | ≈ −19.5 dBFS (about 7 dB quieter) |
| C (return) | 20.57–28.00 | 13–16.3 | The pluck ostinato and groove return over the sustained chords. Brighter. **Shimmer / chime bursts** at 21.46 and 22.29 s, plus a re-entry hit at 20.69. No fade-out: it ends hard at 28.0, which suits looping. | ≈ −13.7 dBFS |

- **Sync to visuals:**
  - The drop to section B (13.71) lands on the fall and collapse into the single ground stage (13.75–13.9) and the start of "WE CANNOT CLIMB".
  - Section B covers the counter reset, the JESUS pop, the golden ladder and the descent (the quiet "hope" section).
  - Section C re-enters at 20.57, 0.3 s before "HE CARRIES WHAT YOU CANNOT LIFT" (21.07). The shimmer SFX hit the **sparkle trail / sack dissolve (21.46)** and **TIRED standing up transformed (22.0–22.3)**.
  - Card changes fall roughly every 2 bars (about 3.5 s) but are not locked to downbeats.
  - Impacts at 6.95, 11.2 and 13.97 show **no clearly separate SFX transient** off the music grid. Any impact SFX are either absent or masked by the dense mix [?].
- **Cannot determine:** the exact track or source; whether the shimmers are SFX or part of the music; the key (the drone at about 415 Hz suggests G#/A♭ but is unverified); any low-level SFX buried under the music.
- **Replica suggestion:** an original 140 BPM track with three parts.
  - A (8 bars): a tense 8th-note pluck / marimba ostinato, 808 sub, claps on 2 and 4.
  - B (4 bars): pad / organ chord pulse, no drums.
  - C (about 4.3 bars): ostinato back plus warm chords, with magic-shimmer SFX on the transformations.
  - Master loud, about −8 LUFS.

---

## 10. Replica checklist (must-match)

1. 720×1280 (or 1080×1920 scaled 1.5×), **60 fps**, **28.0 s**, music only, no voiceover, no captions besides the title cards.
2. **Cold open** mid-action with card 1 already on screen at frame 0. Hard end at 28.0 that loops back to the hook.
3. **Locked-off wide camera** for 0–25 s with the ground line at **y = 896 (70% H)**. The bottom 30% is an empty dark ground band.
4. **Fixed title block**: rules at y 184 and 344; line 1 cap 26 px (y 213–239); line 2 cap 36 px (y 278–313); centred.
5. **Rule length = widest line + about 30 px**. Rules are 1.5–2 px white with 1 px black edges.
6. Line 1: white, Medium weight, **wide tracking (about 0.25 em)**, 1 px dark stroke, no glow.
7. Line 2: **heavy weight, cream-white fill, double orange glow** (`#FFB020` tight plus `#E08A10` wide, halo about 20–25 px).
8. Soft **dark scrim band** behind the title block (about 50% black, feathered).
9. Exactly the 8 cards and the exact wording, upper case, with line-2 punctuation; **"JESUS" in line 1 of card 6 in flat gold `#FFD367`**.
10. Card transition: **in 0.12 s** (blur 8 → 0, y +10 → 0, fade, glow ramps last); **out 0.07 s** (blur and fade); about 0.1 s gap. Card 8 builds in 3 steps (line 1 → line 2 → GENESIS 28:12).
11. **Lane labels** `AFRAID` (`#98BBDF`) and `TIRED` (`#E7BF80`) at y 369–394, centred at x≈179 and 534, DIN Bold, cap 25 px, dark outline. They move to y 592–616 in the ground phase.
12. **Step counters** in white DIN Bold with a 3 px black outline: `0 STEPS` / `N STEPS` at y 924–948. They **pop at 1.35–1.5× and settle**, and turn **coral `#FF8260`** at about 88.
13. Counter choreography: 54 → slip to 52 → 54 → accelerating to 99 (9.0–11.1). Then centred `99 STEPS` → countdown → big `0` → **`JESUS` pop (gold fill, black outline, glow, ring, rays, confetti)**.
14. **Split screen at 7.1 s**: the right panel slides in from the right (0.18 s ease-out) with a higher-altitude sky. The 2 px divider at x = 360 spans y 358–975. The split is removed by a fast pan-down to the ground at 13.75–13.9.
15. Night palette: sky `#0B0E19` → `#1B2339` toward the horizon, ground `#2B2A33` → `#0F0E13`, dark hill silhouettes, grass tufts, sparse stars, **warm glow at the top centre**.
16. **Night → gold**: a 0.9 s linear crossfade (17.3–18.2) to the brown palette (`#261E23` top, `#4E392A` mid, `#614A34` ground) with a **central light cone plus diagonal god-rays** and floating gold dust.
17. Characters are about **255–260 px tall (20% H), about 4.3 heads tall**, flat fills with one hard cel-shade, a **2–3 px near-black warm outline**, oval dot eyes, pink blush, mitt hands, strapped sandals.
18. AFRAID: brown bowl cut, **steel-blue robe, navy sash, gold-rimmed round amulet**. TIRED: messy dark curls, stubble, **ragged stained cream tunic, rope belt, burlap sack of grey rocks**. JESUS: long brown hair and beard, **white robe, red diagonal sash hanging down the left, gold ellipse halo**.
19. Ladders:
   - Stone-slab ladder: 92 px slabs with **36 px pitch**, carved rune marks, cracks.
   - Wooden ladder: **40 px pitch**, leaning and swaying.
   - **Golden ladder**: 88 px wide with 33 px pitch, gold `#FFD979` with a dark-orange outline and bloom.
20. Story props and their uses: the **white sheet** as curtain, then ghost costume, then cape, then the golden light burst. The **extra boulder** taken from a cliff ledge. The **golden cloud with an ellipse ring** at 99 steps.
21. The impact kit at every landing: **ground ellipse ring plus downward radial burst lines plus shards or dust, plus a 4–8 px vertical camera shake for 0.1–0.15 s**.
22. The circle-burst kit for magic and snap moments: **dashed dot ring → thin expanding ring plus 12–16 radial ticks**.
23. Character acting is **fluid pose-to-pose with continuous wobble** (pose swaps about every 0.15–0.35 s with short morphs), never static.
24. **2D card flips** (scaleX → 0.08, swap front/back sprite, back to 1, 0.22 s total) for every turn-around.
25. Jesus descends with a **landing-ring pulse** at each step, lands, and opens his arms. The sparkle trail goes from his hand to the sack. The sheet is lifted, glows and bursts. Both are reclothed in white (AFRAID with a gold belt).
26. The **group hug** with a golden heart glow and ring burst, then the **hard cut at 25.045 s** to the **perspective Jacob's-ladder shot** (vanishing point about 200 px above the frame), a crane-up, back-view climbing, streaming rungs, and drifting beige clouds.
27. The final beat: Jesus flips to face the camera and **reaches a big foreshortened hand toward the viewer** with a ring from the palm. TIRED waves. "HE HOLDS YOU." then "GENESIS 28:12".
28. Fonts: DIN-style (Barlow / D-DIN fallback). Calibrate line widths to the measured px widths in §3.
29. No grain, no vignette, no chromatic aberration. Glow and bloom only on text, gold objects, sparkles and halo.
30. Music: ≈ **140 BPM**, 8-bar driving section A → **drum drop at 13.7 s** (4-bar pad breakdown under the "we cannot / Jesus came" beats) → **return at 20.6 s** with shimmer SFX on the transformations. Very loud master (about −7 LUFS).

---

### Saved reference crops (full-res, decoded from the mp4)
`refs/crops/`:
- `v1_title_block_labels.png` (8.0 s)
- `v1_afraid_closeup.png` (0.0)
- `v1_tired_closeup_sack_ladder.png` (0.0)
- `v1_jesus_golden_ladder.png` (18.5)
- `v1_split_screen_full_frame.png` (10.75)
- `v1_jesus_word_burst.png` (16.5)
- `v1_sheet_prop_afraid.png` (4.5)
- `v1_ladder_break_golden_cloud.png` (11.5)
- `v1_final_group_genesis.png` (27.75)
- `v1_ground_phase_counter.png` (15.25)
- `v1_golden_phase_full_frame.png` (20.0)
- `v1_tired_transformed_sparkles.png` (22.25)
- `v1_top_glow_stone_vs_wood_ladders.png` (0.0)
