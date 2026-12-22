# MASTER PROMPT: "Mercy Stick" parable-race Shorts, rebuilt 1:1 in three.js code

> Paste this whole file into your coding agent (Claude Code, Gemini/Antigravity, Cursor…) together with the `refs/` folder.
> It describes the **style, format, script formula and scene direction** of the two reference Shorts in measured detail, so new episodes can be built **entirely in code** (three.js + Canvas2D textures + a headless renderer + ffmpeg). It uses no AI image or video generation and no stock art.
> All numbers were **measured** frame by frame from the reference videos at 60 fps.
> Full measurements live in `analysis/v1_breakdown.md` (ladder video) and `analysis/v2_breakdown.md` (pull-up video). When this prompt and a breakdown disagree, the breakdown wins.

---

## 0. YOUR ROLE AND THE TARGET

You are a senior motion-graphics engineer and 2D character animator. Build a deterministic **three.js engine** that renders vertical 9:16 Shorts that are indistinguishable in style from the references:

| Reference | File | Length | Format |
|---|---|---|---|
| V1 "Too afraid or too tired to reach God" | `refs/v1/too_afraid_or_too_tired.mp4` | 28.0 s | Two-lane **ladder race** (AFRAID vs TIRED), step counters, then Jesus comes down a golden ladder |
| V2 "He loves you by grace, not by speed" | `refs/v2/loves_you_by_grace.mp4` | 27.8 s | Three-lane **pull-up endurance challenge** (LAZY / JESUS / AUTO RUN), DAY time-lapse counter, rep counters |

**What you must reproduce exactly:**
- the **look**: flat cel-shaded Bible-cartoon chibi characters with warm-black outlines, a dark navy stage, a glowing DIN title block, a game HUD;
- the **format**: one locked stage, a "who wins?" race told as a parable, music only, no voiceover;
- the **direction**: cold open mid-action, comic failure, a counter reset, Jesus comes down, a golden transformation, a closing promise, and a seamless loop.

**Output:** 1080×1920, **60 fps**, H.264 yuv420p (CRF 14–16), AAC 192 kbps, about 28 s, loudness about −8 LUFS integrated.

**Coordinate convention:** every measurement in this prompt is in the **720×1280 design space** (the references' native size). The engine renders at **S = 1.5** (1080×1920), so multiply every px value by 1.5. Origin is top-left and y grows downward.

---

## 1. STYLE DNA: the 20 rules that make it look like the references

1. **One locked wide shot** of a theatre-like stage. The camera never pans or zooms during the story. The only motion is **global screen shake** on impacts, plus at most one dramatic camera move or cut in the last 3 s (V1's perspective crane-up).
2. **Ground / floor line at y ≈ 896–934 (70–73 % H).** Everything below it is an **empty dark floor band (27–30 % of the frame)**, a safe zone for the YouTube UI. Nothing important is drawn there.
3. **Title block is fixed** between two thin white rules at **y 184 and y 344**. It has a small wide-tracked white line 1 and a big heavy white line 2 with an **amber glow**. A **soft dark scrim** sits behind it.
4. **Game HUD** right under the title (y 360–480): lane labels in signature colours, counters (steps / reps / DAY with a progress bar), plus pop-ins, colour changes, badges and stamps.
5. **Background:** a dark navy vertical gradient (`#0B0E19` → `#1B2339`). There is **no vignette, no grain, no chromatic aberration and no lens blur**. The pixels are perfectly clean and static.
6. **Characters:** semi-chibi, **3.6–4.4 heads tall**, **255–283 px tall (20–22 % H)**. They have a big round head and a small body in an ankle-length robe, with mitten hands and strapped sandals.
7. **Outline:** warm near-black (`#0A0406` – `#1E0100`), **2.5 px at 720p (≈3.75 px at 1080p)**, uniform width, round joins. Inner fold and hair lines are thinner (1–1.5 px) and drawn in a darker shade of the fill, not black.
8. **Shading:** flat fill plus **one hard-edged cel-shade tone** (15–25 % darker) on the side away from an upper-left light. Hair gets a few lighter strand strokes. **There are no gradients on characters** (the only exceptions are magic glows).
9. **Faces:** dark vertical oval eyes (about 5×9 px), thin brows, a tiny nose tick, a **pink blush oval** on each cheek, and a small smile or teeth grimace. Expression swaps carry the acting; there are no blink cycles.
10. **Bloom only on "holy / UI" things:** title line 2, accents, the JESUS word, badges, the GRACE stamp, the halo, golden ladder and cloud, sparkles, healing light, and floor glow spots. **Never on characters.**
11. **Archetype lanes:** every story compares **2–3 characters side by side**, each with a lane label in its own colour. **Jesus is always one of the lanes, or he arrives as the answer.**
12. **Acting is constant:** nobody freezes. There is idle bob, sway, breathing and pose swaps every 0.15–0.35 s.
13. **Turn-arounds are 2D card flips:** scaleX 1 → 0.08 → swap sprite (front ↔ back ↔ profile) → 1, taking 0.22 s.
14. **Impact kit** for every landing or fall: ground ellipse ring, downward radial burst lines, shards or dust, and a 4–8 px vertical camera shake lasting 0.10–0.15 s.
15. **Circle-burst kit** for magic or snap moments: a dashed dot ring, then a thin expanding ring with 12–16 radial ticks.
16. **Pop-in kit** for numbers and words: scale from big (1.35–1.5×) or from tiny (0.3×) with overshoot, settling to 1.0.
17. **Gold transformation:** night navy cross-fades to warm gold/brown, light shafts and dust motes appear, and a golden sparkle swirl or healing glow plays. The bad trait (burden, shame, injury) is removed in a flash.
18. **The text names the meaning and the acting shows the event.** The cards never describe the picture literally.
19. **Music only:** a loud, original **≈140 BPM** trending-style beat. There is no voiceover, no subtitles and no SFX layer (impacts ride on the music).
20. **Seamless loop:** cold open with card 1 already on screen (or appearing in the first 10 frames) and a hard end that flows back into frame 0. V2 even plants the end state as the hook's mystery.

---

## 2. FORMAT AND SCRIPT FORMULA

### 2.1 The parable-race formula (8–11 two-line cards, about 28 s, about 45 words)

| Beat | Purpose | Card pattern (line 1 / line 2) | What we see |
|---|---|---|---|
| 1. **Hook** (0–2.9 s) | A race question or a visual mystery | `WHO WILL REACH / HEAVEN FIRST?` or `WHOSE ARM / WAS THAT?` | Already mid-action at frame 0, HUD visible |
| 2. **Rule / set-up** (optional) | Same task, different hearts | `SAME BAR. / THREE HEARTS.` | Counters start, time-lapse begins |
| 3. **Flaw A** | Archetype 1's sin or weakness | `ONE HIDES ALL / HIS BROKENNESS.` / `ONE GAVE UP / TOO SOON.` | A comic failure: a fall, quitting, lounging with food |
| 4. **Flaw B** | Archetype 2's opposite sin | `ONE CARRIES MORE / TO PROVE HIMSELF.` / `ONE COULD NOT / STOP.` | Over-striving: the counter races and turns red, overheating |
| 5. **Consequence** | Both fail, or the striver breaks | `BOTH FALL SHORT / IN THE DARK.` / `TOO FAST / BREAKS YOU.` | A big break, impacts, the counter shatters or resets |
| 6. **Futility / thesis** | We can't do it ourselves | `WE CANNOT CLIMB / TO GOD ALONE.` / `HE TRIED AGAIN. / STILL FELL.` | Counter to 0, despair poses |
| 7. **The turn** | God acts | `SO JESUS CAME / DOWN TO US.` / `THEN JESUS / CAME DOWN.` | Jesus descends, lands with a shake |
| 8. **Grace act(s)** | What He does for each archetype | `HE CARRIES WHAT / YOU CANNOT LIFT.` · `HE HEALS / THE BROKEN.` · `HE LIFTS / THE ONE WHO QUIT.` | Golden glow transforms each character; a HEALED / LIFTED badge |
| 9. **Thesis line** | The moral in one sentence | `HE LOVES YOU BY GRACE, / NOT BY SPEED.` | All together; a GRACE stamp replaces the score |
| 10. **Closer / CTA (+ verse)** | Promise or invitation | `YOU DO NOT CLIMB. / HE HOLDS YOU.` + `GENESIS 28:12` · `JUMP / WITH JESUS.` | A hopeful final image, then the loop |

**Writing rules:**
- Use ALL CAPS. Line 1 has 2–4 words (a set-up); line 2 has 1–4 words (the punch), usually ending with a period. The total is about 45 words.
- Each card holds **1.7–3.9 s** (V1 about 3.5 s, V2 about 2.2 s). Swaps take about 0.37 s. **Cards are not beat-locked.**
- Exactly **one accent word per video at most, maybe two**: the name **JESUS** or a key word (`GRACE,` yellow `#F3D36B` in line 1; `BREAKS` red `#E83E38` in line 2). Accents change the fill only.
- Labels are one-word **archetype nouns or adjectives**: AFRAID, TIRED, LAZY, AUTO RUN, PROUD, ANXIOUS, PERFECT, NUMB… Jesus's lane is labelled `JESUS`.
- The counter is the "world's scoring system" (steps, reps, days, likes, money…). The twist is that **the score stops mattering**: it resets to 0, gets replaced by the word JESUS or a GRACE stamp, or the labels become badges like HEALED or LIFTED.
- The ending verse (optional) is a small white line under the block, for example `GENESIS 28:12`.

### 2.2 Reference script V1 (timings in s, for calibration)

| # | In → out | Line 1 | Line 2 |
|---|---|---|---|
| 1 | 0.00 → 2.95 | WHO WILL REACH | HEAVEN FIRST? |
| 2 | 3.07 → 6.95 | ONE HIDES ALL | HIS BROKENNESS. |
| 3 | 7.17 → 10.93 | ONE CARRIES MORE | TO PROVE HIMSELF. |
| 4 | 11.52 → 13.82 | BOTH FALL SHORT | IN THE DARK. |
| 5 | 14.13 → 17.08 | WE CANNOT CLIMB | TO GOD ALONE. |
| 6 | 17.38 → 20.93 | SO **JESUS** CAME (JESUS in flat gold `#FFD367`) | DOWN TO US. |
| 7 | 21.07 → 24.88 | HE CARRIES WHAT | YOU CANNOT LIFT. |
| 8 | 25.15 → end | YOU DO NOT CLIMB. | (26.75) HE HOLDS YOU. + (26.95) `GENESIS 28:12` |

### 2.3 Reference script V2

| # | In → out | Line 1 | Line 2 |
|---|---|---|---|
| 1 | 0.167 → 2.35 | WHOSE ARM | WAS THAT? |
| 2 | 2.417 → 4.70 | SAME BAR. | THREE HEARTS. |
| 3 | 4.767 → 7.15 | ONE GAVE UP | TOO SOON. |
| 4 | 7.217 → 9.45 | ONE COULD NOT | STOP. |
| 5 | 9.517 → 12.05 | TOO FAST | **BREAKS** YOU. (red `#E83E38`) |
| 6 | 12.117 → 15.00 | HE TRIED AGAIN. | STILL FELL. |
| 7 | 15.067 → 17.85 | THEN JESUS | CAME DOWN. |
| 8 | 17.917 → 19.90 | HE HEALS | THE BROKEN. |
| 9 | 19.967 → 22.25 | HE LIFTS | THE ONE WHO QUIT. |
| 10 | 22.317 → 25.30 | HE LOVES YOU BY **GRACE,** (yellow `#F3D36B`) | NOT BY SPEED. |
| 11 | 25.367 → loop | JUMP | WITH JESUS. |

The full second-by-second action logs are in the breakdowns, §2. **Read them before directing any new episode**: they show how much acting happens per second.

### 2.4 Scene-direction grammar (how the 28 s are paced)

| Time | Act | Direction |
|---|---|---|
| 0–3 s | Cold open | All lanes already in action. The hook card is on screen at frame 0–10. The first gag lands before 1 s (cracks, a falling arm). |
| 3–10 s | Flaws | Lane A gets a comic failure with impact kit and counter pop. Lane B gets escalation: the counter accelerates and turns red at about 88 % of max, plus tremor, aura and red glow. |
| 10–14 s | Break | A big break at about 10–11 s (rung snaps, arm rips). A red or white burst, counter shatter, a fall, an impact shake. In V1 the music drops at 13.7 s. |
| 14–17 s | Despair | Counter to 0 or empty. Characters curl up, face in hands, one-armed retry fails. The quietest moment. |
| 17–21 s | Descent | Jesus comes **down** (golden ladder drop or letting go of the bar). He lands with a shake. Night turns to gold (V1), or a local golden glow (V2). |
| 21–25 s | Grace | One transformation per archetype, about 1.2 s each: sparkle trail, flash, new clean outfit or healed arm. Labels become badges. Then a group hug or everyone hangs together. |
| 25–28 s | Promise | A thesis or CTA card, the GRACE stamp or a final perspective climb, and Jesus reaching toward the camera. Counters rewind or reset for the loop. |

---

## 3. FRAME LAYOUT (720×1280 design space, ×1.5 at render)

```
y   0 ┌──────────────────────────────┐  sky gradient (heaven glow top-centre in V1)
      │                              │
y 160 │▓▓▓▓▓ dark scrim band ▓▓▓▓▓▓▓▓│  feathered ±40 px, ≈30–50 % black, fades with card
y 184 │    ───────────────────────   │  top rule: 1.5–2 px white, 1 px black edges, width = widest line + 28–30 px (max 524)
y 212 │      W H O   W I L L  ...    │  line 1: cap 26–29 px, white, +0.25–0.28 em tracking, 1–2 px dark stroke
y 240 │                              │
y 272 │      HEAVEN FIRST?           │  line 2: cap 36 (V1) – 49 (V2) px, heavy, cream-white, amber double glow, auto-fit ≤ 497 px
y 320 │                              │
y 344 │    ───────────────────────   │  bottom rule
y 361 │          DAY 300             │  HUD: DAY cap 22 / labels cap 18–26 / counters cap 20–25 / icons 22×30
y 394 │      ═════════════           │  progress bar 5 px, x 200–520
y 416 │   LAZY    JESUS   AUTO RUN   │  labels at lane centres
y 446 │   📖 8    📖 300   📖 9,783   │  counters
      │                              │
y 380–│      ACTION ZONE             │  characters, props, ladders, bars
 896  │                              │
y 896–│══════════════════════════════│  ground line: 1–2 px light rim (#595763 / #4F5358) + 1 px black under it
 934  │                              │
      │      EMPTY FLOOR (27–30 %)   │  flat dark floor (#121315 / #1B1A21 → #0F0E13)
y1280 └──────────────────────────────┘
```

- **Text centre x = 360.** Side margins are about 13.5 % (widest text spans x 97–622).
- **Lanes:** 2-lane stories centre at **x ≈ 179 / 534** (V1); 3-lane stories at **x = 165 / 360 / 530** (V2; the rig is offset 28 px left of centre). Labels sit exactly above their lanes.
- **Characters:** standing height 255–283 px. Head (hair to chin) is about 58–70 px tall and 60–85 px wide (with hair).
- **Split-screen variant (V1 at 7.1 s):** a right panel x 360–720 **slides in from the right** in 0.18 s (cubic ease-out). A 2 px white divider (1 px black edges) at x = 359–360 draws down from y 358 to 975 in 0.10 s. The panel shows a higher-altitude view with no ground. It is removed by a fast pan-down to the ground (0.15 s), then a snap back to the single stage.

---

## 4. TYPOGRAPHY AND TEXT ANIMATION

**Font:** a DIN grotesque. Its tells are a straight-tailed Q, a G with a spur, a flag "1" with no foot, and a round geometric O. Use **D-DIN** (free, OFL) if you can get the files. Otherwise use **Barlow** from npm `@fontsource/barlow`: weight 500/600 for line 1, labels and counters; weight 800/900 for line 2, badges, the JESUS word and the GRACE stamp. **Calibrate tracking and size against the measured widths** in the breakdowns (§3 of each). For example, "ONE CARRIES MORE" must be 485 px wide and "TO PROVE HIMSELF." 501 px (V1).

| Element | Size (cap height → font-size ≈ cap/0.71) | Weight | Fill | Stroke / glow |
|---|---|---|---|---|
| Title line 1 | cap 26–29 px (≈37–41 px) | Medium–Bold | `#FFFFFF` (accent `#FFD367` / `#F3D36B`) | **letter-spacing 0.25–0.28 em**; 1–2 px black outline plus a soft dark shadow; **no glow** |
| Title line 2 | cap 36–49 px (≈50–69 px); **auto-fit to ≤ 497 px wide** | Black / Heavy | cream-white `#FFFEF4` (accent `#E83E38`) | letter-spacing 0.03–0.06 em; **amber glow:** `0 0 4px #FFB52A, 0 0 12px #E8961C, 0 0 24px rgba(200,130,25,.75), 0 0 40px rgba(160,100,20,.45)`; no outline |
| Rules | 1.5–2 px | — | `#FFFFFF` / `#F3F8F4` | 1 px black edges |
| Lane labels | cap 18–26 px | Bold | per archetype (see §6) | 2–3 px black outline plus a 4 px soft shadow |
| Counters | cap 20–25 px (centre counter 42, big "0" 64) | Bold, tabular digits, comma thousands | white / label colour / coral `#FF8260` near the top | **3 px black outline, round joins** |
| Big word (`JESUS`) | cap 66 px | Black | gold `#FFD368`, lighter top `#FFEA83` | 4–5 px black outline plus orange glow (blur 12 px, `#F0A020` at 70 %) |
| Badges (`HEALED`, `LIFTED`) | cap ≈19 px | Bold | pale yellow `#F8F0A0` | 3–4 px black stroke plus amber glow 12–16 px (outlined glowing text, **not a pill**) |
| Stamp (`GRACE`) | cap ≈45 px, box 258×59 px at y 408–467 | Black | `#F7D96B`, inner rim `#FFF4A0` | **6–7 px black stroke** plus amber glow 20 px (`#C8822F`) |
| Verse (`GENESIS 28:12`) | cap 21 px at y 372–392 | Bold | white | 2 px black outline |

**Card transitions (measured at 60 fps):**
- **In:** 7–9 frames. Opacity 0 → 1, **Gaussian blur 6–8 px → 0**, and y +10 → 0 px with ease-out (V1; V2 has no y move). The scrim and rules fade with the text. **Line 2 first appears as grey-white with no glow; its amber glow ramps in over the last 3–4 frames.**
- **Out:** 4–9 frames, the reverse (blur 0 → 5–6 px, fade). The glow drops first. No movement.
- **Gap:** 3–6 fully empty frames (0.05–0.10 s), or up to 0.6 s before a dramatic card.
- **Staged build (closers):** line 1 alone, then line 2 blur-fades in about 1.5 s later, then the verse fades in over 0.2 s.

Implement the title as a **separate HUD canvas** (Canvas2D) composited over the WebGL frame. Draw the glow as stacked blurred copies (`ctx.filter = 'blur(Npx)'`) of line 2 in amber under a crisp fill. Draw the text blur-in by rendering the card to an offscreen canvas and drawing it with `filter: blur()` plus `globalAlpha`.

---

## 5. HUD SYSTEMS (pick one per episode, or invent a new scoring device)

1. **Step counters (V1):** `0 STEPS` / `54 STEPS`, centred under each lane at y 924–948 (just below the ground line, in the split view). White DIN Bold with a 3 px black outline.
   - **Pop-in** at 1.35–1.5×, ease-out to 1.0 over 0.35–0.4 s.
   - **Roll** as an integer tween with ease-in (54 → 99 over 1.6 s), including a "slip back" (54 → 52 → 54) when he takes on more burden.
   - **Turns coral `#FF8260` at about 88.**
   - Later a centred `99 STEPS` (cap 42, coral, y 445–486) counts down to `0 STEPS` in 0.9 s, ease-in-out. It becomes a **big `0`** (cap 64) and then **pops into `JESUS`**: 0.3 → 1.18 → 1.0 back-ease over 0.35 s, with a ring, 14 sun-ray ticks and a confetti burst (coral `#F08A6A`, yellow `#FFD36A`, white `#FFF4E0`, pink `#F4A7A0`).
2. **DAY counter plus rep counters (V2):**
   - `DAY n` (cap 22, y 361–383) over a **5 px rounded progress bar** (x 200–520, track `#3D414D`, fill `#E3E4DF`, fill = min(day, max)/max).
   - Labels row y 416–434. Counter row y 446–475: an **open-book icon** (22×30 px, white pages, maroon edge `#6A3733`, dark outline), a 13 px gap, then the number.
   - The time-lapse starts at 3.00 s: `DAY = 1 + 299·smoothstep((t−3)/6.75)`, reaching 300 at 9.75 s.
   - Each counter follows its character: Jesus = one per rep (= DAY during the time-lapse); the striver races into the thousands (9,998); the quitter **greys out instantly** (`#B4B6C4`) when he lets go.
   - **Shatter:** on the break frame the digits turn red-hatched and burst into 15–20 red triangles (`#E83E38`) that fall with gravity and spin over 40 frames.
   - **Badges:** a label snaps to `HEALED` / `LIFTED` with a scale pulse 1.0 → 1.2 → 1.0 over 14 frames (stepped at 30 fps).
   - **GRACE stamp:** cross-fades in over 17 frames (blur → sharp, glow ramps) in place of the labels and counters, together with a golden floor strip.
   - **Loop reset:** counters return as 0/0/0, the labels fade back, and DAY rewinds fast (365 → 1 in 1.25 s) while the bar empties.
3. **New devices you may invent in the same visual language:** LIKES, COINS, HOURS AWAKE, PRAYERS, WEIGHT CARRIED (kg). Use the same fonts, outline, pop, roll and colour-flip rules.

---

## 6. CHARACTER SYSTEM

### 6.1 Shared construction (applies to every character)

- **Proportions:**
  - Head (hair top to chin) about 60–70 px. Total height about 255–283 px, roughly **3.6–4.4 heads**.
  - Shoulders sit right under the head. The belt is at about 55 % of height and the hem at about 90 %.
  - Short shins and sandals show under the robe.
- **Head:** big, rounded, slightly wider than tall. Peach skin. A C-shaped ear when seen from the side or 3/4.
- **Hands:** rounded **mittens**. Fingers are suggested only when the hand is open. When gripping a bar or rung, the hand is a closed mitt wrapped over it.
- **Feet:** sandals with brown soles (`#705136` – `#7C604B`) and 2–3 strap bands up the shin. From behind, two rounded dark soles with light strap lines.
- **Robes:** ankle-length, with wide sleeves, vertical pleat lines in a darker tone, and a cel-shade band on the right side.
- **Views (separate drawings or sprites):** **back** (hanging or climbing), **3/4 front** (standing, walking, sitting, acting), **thin side profile** (held 1–3 frames mid-turn). Add a **front** view for Jesus's final reach.
- **Expressions (face swaps):**
  - neutral smile;
  - smug closed smile;
  - fear grimace with gritted teeth (white with dark lines) and angled brows;
  - strain with squint and sweat drops (`#C1DAFA`, outlined teardrops);
  - panic with wide eyes and an "o" mouth;
  - despair, face in hands;
  - bored half-lidded eyes with a flat mouth;
  - sleepy with closed eyes, "o" mouth and `Z z`;
  - joy with a big smile and arms up.
- **Palette discipline:** each character has 1 main fill, 1 shade, 1 fold-line colour, 1 accent (sash or belt), skin, and hair (base, dark and light strands). Nothing else.

### 6.2 Jesus (constant across all episodes)

| Part | Spec |
|---|---|
| Hair | Long, centre-parted, past the shoulders, with a wavy scalloped bottom edge. `#6D492D` – `#784F2F`, dark strands `#512D13`, a few light strand strokes. From behind it covers the upper back. |
| Beard | A full rounded beard and moustache, `#603C27` / `#754F36`. |
| Face | Skin `#F2CDAC` – `#FCC8A0`. Gentle eyes (white sclera with dark pupils in V2, or oval dot eyes in V1), a small smile, blush. **Nail-wound dots** on the wrists (small red). |
| Halo | A **flat ellipse ring**, about 50–70 × 12–20 px, floating 8–20 px above the hair. Gold `#FFD267` / `#FBEE68` with a darker orange outer edge, a thin dark outline and an optional grey-olive inner disc (`#828373`). Soft yellow glow of about 4 px. It **squashes with card flips** and bobs with the head. |
| Robe | Cream-white `#FFF6E4` / `#FDFAEB`, shade `#E1CEB0`, fold lines `#B59B72` / `#E0D2C0`, long wide sleeves. |
| Sash | Red `#A93529` – `#B1332A` (highlight `#D54B38`, shade `#7D3523`). It runs diagonally over the right shoulder to the left hip, then **hangs down the left side to the knee**. In front view it looks like a red mantle over one shoulder plus a waist wrap. |
| Belt / sandals | Tan rope belt `#C19E64` – `#C39E70`; brown sandals `#735239`. |
| Signature poses | Hands on hips (confident, descending, landing); arms wide open (welcome); one hand raised (blessing, sends a sparkle trail); kneeling with an arm extended (healing); pulling someone up by the hand; reaching toward the camera with a big foreshortened palm (finale). |
| Motion | Calm, steady and metronomic. In V2 he does one rep every **0.75 s (45 frames), 71 px, sinusoidal**, never varying. He never panics. |

### 6.3 Archetype library (measured examples; new archetypes must follow the same recipe)

| Archetype | Look | Signature gags |
|---|---|---|
| **AFRAID** (label `#98BBDF`) | Brown bowl or mop cut `#74563B`, skin `#F5C9A4`, **steel-blue robe** `#6B849A` / shade `#54687F`, navy sash `#323A50`, gold-rimmed round **amulet** at the hip | Trembles, hides cracks under a **white sheet** (`#F8F2E6`), climbs the sheet and slides head-first, legs kicking. Wears the sheet as a **ghost costume**, then a cape. When transformed: white robe `#FDF3E5` with a gold belt `#E0B050`. |
| **TIRED** (label `#E7BF80`) | Messy dark curls `#4E3A2D`, stubble, skin `#E2BFA6`, **ragged stained cream tunic** `#E2CFB4` / shade `#C5AF92`, rope belt `#AF8B5C` with a chest cross-strap | A **burlap sack of grey rocks** (`#B38551`, rocks `#9A9A9A` / shade `#6E6E70`). Grabs an extra **boulder** from a cliff ledge, climbs faster (counter goes red), the rung snaps at the golden cloud, he falls. When transformed: a cleaner tunic, no sack, arms up. |
| **LAZY** (label `#A8D0F8`, greyed `#B4B6C4`) | Spiky flame-like brown hair `#735238`, skin `#F1D3AF`, **pale blue-white robe** `#D0DAE3` / folds `#A1ACB7`, slate-blue tied sash `#768EA4` | Weak decaying reps (33 → 8 px), quits, wipes his brow with sweat drops, walks off bored, reclines on the post with a **roast drumstick** (`#C57C3E`, white bone), dozes with `Z z`, scrolls a **glowing phone**. Ends LIFTED. |
| **AUTO RUN / striver** (label `#F0605A`, number `#E8787E`) | Short tight dark curls `#2E2118`, tan skin `#D1A07A`, **sleeveless green tunic** `#336B54` / shade `#2A4939`, braided rope belt `#7F5538` | Insane reps (about 6 frames each) with a **white squiggle-steam aura** plus dark ghost trails, a **red glow over his head** growing, his arm whitening with red cracks, screen tremor, bar sag. Then the **arm rips off at the shoulder** (red starburst, white 8-point star wound) and **stays gripping the bar**. He falls face-down, retries one-armed and falls again. Ends HEALED (golden glow, the arm regrows). |

**Recipe for a new archetype:** one sin or weakness, expressed as one prop and one physical behaviour, with a label colour from a distinct hue family. Examples: PROUD with a mirror and a crown, ANXIOUS with a phone and a clock, PERFECT with a checklist and a polishing cloth. Give each a comic failure and a specific grace transformation.

### 6.4 How to build characters in three.js (required approach)

- **Cut-out puppet plus a pose library.** Each character is a `THREE.Group` of textured planes, one per part: torso/robe, head, hair-back, hair-front, face, upper and lower arm ×2, hands ×2, shins and sandals ×2, plus props.
- **Drawing the parts:**
  - Draw every part **procedurally in Canvas2D** using Path2D bezier shapes, with the fill → cel-shade band → fold lines → outline pass (stroke last, round joins, 2.5 px × S).
  - Upload each part as a `CanvasTexture` on a `MeshBasicMaterial({transparent: true})`, with z-offsets for layering.
  - Draw the face on its own canvas and swap textures per expression.
- **Views:** keep **separate part sets for back, 3/4 front and profile**. A card flip animates `group.scale.x` 1 → 0.08 (ease-in, 6 frames), swaps the set, then back to 1 (ease-out, 6 frames).
- **Animation:**
  - Joints are pivot `Object3D`s.
  - Animate pose keys (named poses such as `hang`, `hangUp`, `climbA`, `climbB`, `wipeBrow`, `handsOnHips`, `armsWide`, `kneelReach`, `curlUp`, `faceInHands`, `lieFaceDown`, `sitRecline`, `eat`, `cheer`, `reachCamera`…).
  - Blend between keys over 3–8 frames with ease-in-out, and **add procedural secondary motion on top**: body bob ±2–4 px at 2–3 Hz, sprite rotation ±3–6°, about 5 % squash and stretch on landings, and a robe-hem sway that lags the body by 2–3 frames.
- **Ghosting on fast moves (V1 look):** for 1–3 frames, draw the previous limb pose at 35 % opacity. For very fast actions (V2's striver, falls), draw 2–3 dark semi-transparent body copies offset along the motion.
- **Shared kits:** the outline, palette and face system come from one module so every character matches.

---

## 7. SETS AND PROPS

### 7.1 Night stage (default)
- **Sky gradient (V1):** `#10141C` (y 0) → `#0B0E19` (behind the title) → `#0F1727` (y 400) → `#111929` (600) → `#171F32` (700) → `#1B2339` (horizon).
- **Wall gradient (V2):** `#08101B` (top) → `#0E1621` (240) → `#131C25` (510) → `#171F2C` (810) → `#151E27` near the floor.
- **Heaven glow (V1):** a warm ellipse at the top centre, peak `#87714D` at (360, 0), radius about 250 px horizontally, fading out by y 200.
- **Stars:** sparse white dots of 1–2 px with a slow twinkle.
- **Horizon:** dark rolling hills `#131825` (y 850–896) and small 3-blade grass tufts along the edge.
- **Ground:** a 1–2 px light rim (`#595763` / `#4F5358`), a 1 px black line under it, then the floor `#2B2A33` → `#1B1A21` → `#0F0E13` (V1) or flat `#121315` (V2).
- **Floor glow spots (V2):** additive soft ellipses about 115×30 px under each lane, tinted to the lane (blue `#283444`, warm `#3C3D3F`, red `#38242D`). They are constant.

### 7.2 Gold phase (Jesus arrives)
- **0.9 s linear cross-fade** of the whole background to warm browns: top `#261E23`, title band `#1C1719`, y 400 `#3A2A25`, y 600 `#4D3728`, y 800 `#5F452E`, ground `#614A34` → `#1D1615` (rim `#A8917F`).
- A **central light cone** (a trapezoid, about x 170–550 at y 400) plus 2–3 diagonal god-rays at ±20–35°. The beams are soft (blur 30–40 px), additive, and add about 25–35 % luminance. The ground inside the cone is lit (`#967549` – `#B29467`).
- **Dust motes:** 40–60 cream dots of 2–4 px drifting up and twinkling.

### 7.3 Prop specs (measured)
- **Stone-slab ladder:**
  - Slabs 92 px wide with a **36 px pitch**. The face is about 16 px plus a dark bevel. Colours: light `#868994`, mid `#62646E`, dark `#434651`, outline `#191D2D`.
  - Slabs have a random tilt of ±2°, carved rune or tally marks, and zig-zag black cracks.
  - Two thin grey side posts.
- **Wooden ladder:** rails 10 px and rungs 9 px (plus a 2 px outline), **40 px pitch**, about 73 px wide. Colours: light `#C69163`, mid `#A87E5A`, shade `#77573F`. It leans and sways ±3° around its base.
- **Golden ladder:** 88 px wide, 8 px rails, **33 px pitch**, rungs 6–8 px. Fill `#FFD979`, highlight `#FFF1A8`, dark orange outline `#7E4C00`. **Bloom about 15 px.**
- **Golden cloud:** about 300×50 px, core `#F1D4A0`, highlight `#FCE8C1`, glow `#A89370`, with a thin cream ellipse ring around it.
- **Night clouds:** puffy dark slate `#3A3F4D`, no outline. **Final-shot clouds:** beige `#C9B79A`.
- **Pull-up rig:**
  - Tube bar at **y 601 from x 60 to 604**. Highlight `#FBFEFF`, mid `#727377`, lower `#C8C9CB` / `#9B9C9E`, outline black. It **sags 3–6 px** under strain.
  - Two-tone posts at x 47–60 and 604–617: light half `#757472`–`#898883`, dark half `#4B423D`–`#5E5955`, with square caps.
- **Debris:** grey slab chunks, pebbles, brown wood splinter triangles `#9A6A3A`, rocks.
- **Dust puffs:** soft grey blobs `#9A9AA0` at 50 %, expanding and fading in 0.3 s.

---

## 8. FX LIBRARY (build each as a reusable, time-driven function)

| FX | Spec |
|---|---|
| **Impact kit** | A ground ellipse ring (2 px cream `#EDE3CF`, 70 % → 0 %) grows 120×30 → 300×70 px in 0.3 s (ease-out). 8–12 radial burst lines (2–3 px × 20–45 px) fan **downward** below it, move out 20 px and fade in 0.25 s. 6–15 shards fly ballistically with spin and fade in 0.5 s. 3–6 dust puffs. **Camera shake** in y: +5, +1, −4, −5, −2, 0 px over 6 frames (4–8 px amplitude, 0.10–0.15 s). |
| **Circle burst** | Frame 1: a dashed ring of dots (r 20–30). Then a thin solid ring (2–3 px, cream, 60–75 %) expanding to r 110–200 px over 0.35–0.5 s with ease-out, fading. 12–16 radial ticks (3 × 20–40 px) ride just outside it. |
| **Pop-in** | Scale 1.5 → 1.0 (counters, 0.35–0.4 s ease-out) or 0.3 → 1.18 → 1.0 (big words, 0.35 s back-ease). |
| **Red break burst** | A red glowing core (r about 20, `#FF3030` → transparent) plus 12–14 thin white/red spikes 25–45 px long, growing and fading over 16 frames. It follows the body part. A white 8-point star wound with red cracks (about 28 px) stays afterwards. |
| **Overheat aura** | White-grey squiggle wisps (a small round head with a 30–50 px wavy tail, `#C8CCD4` at 70 %) rising and respawning, plus dark ghost copies at 30–40 %, plus a red radial glow over the head (about 120×80 px, `#C0202A`, growing). Add a screen **tremor** of ±1–2 px x and 0–3 px y at about 12 Hz, ramping up. |
| **Sparkle trail** | About 6 four-point stars (6–12 px, white core with gold `#FFE9A0`) along a quadratic arc, staggered by 1 frame, each scaling 0 → 1 → 0.6. |
| **Golden transformation** | Dashed ring → gold orb flash → a sparkle vortex lifting the character 30–40 px with rotation (0.3 s) → card flip → new outfit → upright with a ±4 px bounce. Gold sparkles linger for 1 s. |
| **Healing glow** | A warm yellow tint on the body plus a radial glow (r about 45, `#F7E27A` → 0) over 10 frames, held 30 frames and faded over 10. The new limb is drawn pale yellow while glowing. A local golden floor glow appears underneath. |
| **Sheet-to-light** | The cloth tints gold `#F6D98C`, then a white flash with radial ticks, a ring and sparkles. |
| **Heart hug** | A golden heart glow at the centre of the group, plus a ring with 16 ticks (r 50 → 110). |
| **Steam bubbles / sweat / Z z** | Small white circles rising off a fallen body. Light-blue sweat drops. Light-blue `Z z` letters above a sleeper. |
| **Speed / rain streaks** | White lines 1–2 px wide and 40–120 px long at 35 % opacity, scrolling to suggest rising or falling. |
| **Motion ghost** | 2–3 copies of the previous frames at 20–35 % opacity on fast falls. |

All FX are **deterministic functions of frame time**: use a seeded RNG per effect instance and no `Math.random()` at render time.

---

## 9. CAMERA AND TRANSITIONS

- **Locked orthographic-feel camera.** Use a `THREE.OrthographicCamera` sized 720×1280 world units (scaled by S), or a long-lens perspective camera with fov ≤ 15°. Characters, props and backgrounds are planes at different z.
- **Screen shake** moves the camera (or the final composite) and includes the HUD, as measured in V2.
- **Allowed set-piece moves:**
  1. the split-screen panel slide-in;
  2. a fast pan-down (0.15 s) to land a falling character;
  3. a **final perspective shot after one hard cut** (V1 at 25.045 s): the golden ladder becomes a receding stairway to a blinding cream light `#FDE8BB` (vanishing point about (360, −200)), the camera cranes up (ease-in, the horizon leaves the frame in 1 s), the rungs stream toward the camera at about 370 px/s, beige clouds drift past, and the characters climb in back view, then flip to front and wave. **Here you may use real three.js perspective** (a ladder mesh receding in z).
- No other cuts, no zoom punches, no whip pans.

---

## 10. AUDIO (music only, original)

Measured in both references:
- **≈140 BPM** (beat 0.4286 s, bar 1.714 s), very loud master (−6 to −7 LUFS, LRA under 6), hard end, no fade.
- **V1 structure:**
  - A (bars 1–8, 0–13.7 s): an 8th-note pluck/marimba ostinato with pitch-drop attacks, 808 sub notes, claps on 2 and 4, a bright shaker.
  - **B breakdown** (bars 9–12, 13.7–20.6 s): drums out, an 8th-note pad/organ chord pulse; this is the "hope" section under counter reset → JESUS → descent.
  - **C return** (20.6 s →): the groove comes back brighter, with **shimmer / chime bursts on each transformation**.
- **V2 structure:** a phonk-style beat in E (Phrygian, strong F), 8th-note pumping sub (about 52 Hz), plucky bell lines. A 0–13.7 s, B 13.7–25.7 s, **breakdown 25.7 s** (kick and bass out), low end cut at 27.45 s for the loop.

**Build an original track** in code: a numpy synth or WebAudio offline render. Use 140 BPM, an E or G# minor/Phrygian ostinato, 808 sub with sidechain pump, claps on 2 and 4, a breakdown under the Jesus descent, a return with shimmer on the grace beats, and a breakdown or cut in the last 2 s so the loop is seamless. Master to about −8 LUFS with a soft clipper. **Do not use the reference tracks.**

---

## 11. ENGINE ARCHITECTURE (deterministic, frame-accurate)

```
project/
  index.html          // canvas#gl (WebGL), canvas#hud (2D), canvas#out (composite); importmap → three, fonts
  engine/
    stage.js          // renderer, ortho camera, layers (sky −80, far −40, set −10, actors 0, fx +5, fg +8), bloom pass
    paint.js          // Canvas2D helpers: inkShape(fill → shade band → fold lines → outline), glow, rings, ticks
    characters/
      base.js         // puppet rig, joint pivots, pose library, blend, secondary motion, card flip, ghosting
      jesus.js afraid.js tired.js lazy.js autorun.js …   // part painters per view (back / 3-4 / profile / front)
    props.js          // ladders (stone / wood / gold / perspective), pull-up rig, sheet, sack, rocks, clouds, drumstick, phone
    fx.js             // impactKit, circleBurst, popIn, redBurst, overheatAura, sparkleTrail, transform, healGlow, streaks, ghost
    hud.js            // title cards (scrim, rules, line 1/2, glow, blur transitions), labels, counters, DAY bar, badges, stamp, verse
    timeline.js       // keyframe tracks: per-actor pose/position, prop states, fx triggers, HUD values, shake, bg phase
  episodes/
    v1_ladder.js      // calibration episode: rebuild of the V1 timing table
    v2_pullup.js      // calibration episode: rebuild of the V2 timing table
    my_episode.js     // new stories use the same formula
  render.mjs          // Playwright (chromium, --use-angle=swiftshader), window.renderFrame(f) → JPEG/PNG, parallel workers
  audio.py            // original 140 BPM track and stingers
  encode.sh           // ffmpeg -framerate 60 … -c:v libx264 -crf 15 -pix_fmt yuv420p -c:a aac -b:a 192k -af loudnorm=I=-8:TP=-1
```

- **Rendering:** `window.renderFrame(f)` sets `t = f/60`, evaluates the timeline, updates the puppets, FX and HUD, renders WebGL, draws the HUD canvas, composites both into `#out` and returns a dataURL. There is no realtime clock and no requestAnimationFrame.
- **Bloom:** a selective bloom pass. Glowing objects render to layer 1, which is blurred and added additively. Alternatively, put the glows in the HUD canvas with `filter: blur()`.
- **Fonts:** load via `@font-face` from local files and wait for `document.fonts.ready` before frame 0.
- **Parallel render:** 4 workers over frame ranges, then ffmpeg concat. 1680 frames at 1080×1920.
- **Timeline DSL:** episodes are data. Each beat is `{t, actor, pose, x, y, flip, face, prop, fx, hud}`, so new stories are written as tables like the ones in the breakdowns §2.

---

## 12. QA: compare against the references before shipping

1. **Overlay test:** render the calibration episodes (V1, V2) and compare them side by side with the reference frames in `refs/v1/frames` and `refs/v2/frames` at the same timestamps. The title rules, ground line, lane centres and character heights must match within ±3 px (720 space).
2. **Crop test:** compare your character close-ups with `refs/crops/*.png` (outline weight, cel band, blush, eye size, halo).
3. Text widths match the measured widths within ±2 %. The glow reaches about 20–40 px beyond the letters. Line 1 has no glow.
4. No grain, no vignette, and no bloom on characters. The background is perfectly static between frames.
5. Every fall has the impact kit plus shake. Every turn is a card flip. Nobody is ever frozen.
6. Card swaps last 0.3–0.4 s with blur, and the glow comes in last.
7. The loop: frame 0 continues the last frame (state, counters, music).
8. The audio is music only at ≈140 BPM, with a breakdown under the descent, and loud.

**Replica checklists:** see `analysis/v1_breakdown.md` §10 (30 items) and `analysis/v2_breakdown.md` §10 (30 items). Treat both as acceptance tests.

---

## 13. REFERENCE INDEX (included in `refs/`)

- `refs/v1/too_afraid_or_too_tired.mp4`, `refs/v2/loves_you_by_grace.mp4`: the source videos (720×1280, 60 fps).
- `refs/v1/frames/f_001…112.jpg`, `refs/v2/frames/f_001…111.jpg`: every 0.25 s (`f_n` is at t = (n−1)·0.25 s).
- `refs/v1/sheet_1s.jpg`, `refs/v2/sheet_1s.jpg`: one frame per second contact sheets.
- `refs/v1|v2/spectrogram.png`, `waveform.png`: audio structure.
- `refs/crops/v1_*.png` (13 crops) and `refs/crops/v2_*.png` (13 crops): full-res close-ups of every character, the title block, the HUD, the golden ladder, the JESUS word, the GRACE stamp, badges, bursts and the final shot.
- `refs/style_board.jpg`: one-page overview.
- `analysis/v1_breakdown.md`, `analysis/v2_breakdown.md`: the full measured breakdowns, including second-by-second action logs, pixel layout, palettes, typography, animation timings, audio and checklists.

---

## 14. NEW-EPISODE TEMPLATE (fill this in, then build)

```
TITLE (post):        <question or moral, e.g. "Too proud or too anxious to pray?">
SCORING DEVICE:      <steps / reps / DAY / likes / coins …>  max value: <n>
LANES (2–3):         <LABEL1 colour hex> | JESUS or <LABEL2 colour hex> | <LABEL3 colour hex>
STAGE:               <ladder to heaven / pull-up bar / race track / bridge / mountain path …> (night navy, one locked shot)
ARCHETYPE A:         sin=<…> prop=<…> behaviour=<…> comic failure=<…> grace act=<…> badge=<…>
ARCHETYPE B:         sin=<…> prop=<…> behaviour=<…> break moment (≈10–11 s)=<…> grace act=<…> badge=<…>
JESUS ENTRY (≈17 s): <comes down the golden ladder / lets go of the bar / walks in from light …>
CARDS (8–11):        1 <HOOK L1 / L2>  2 …  … final <CLOSER L1 / L2>  [+ verse]
ACCENT WORD(S):      <JESUS gold / GRACE yellow / BREAKS red>
FINAL IMAGE / LOOP:  <what frame 0 and the last frame share>
MUSIC:               140 BPM, breakdown at <t>, return at <t>, shimmers at <grace beats>
```

Write the beat table second by second (as in the breakdowns §2) before writing code, and keep the acting density as high as in the references.
