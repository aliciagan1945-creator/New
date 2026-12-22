# V2 breakdown: "He loves you by grace, not by speed" (themercystick)

Source: `refs/v2/loves_you_by_grace.mp4`, 720x1280, 60 fps, 27.80 s (1668 frames), AAC audio.
Method: every 4 fps frame viewed, all 1668 frames extracted at 60 fps and measured with numpy/PIL: block-matching for camera shake, per-frame luminance curves for text fades, silhouette tracking for character motion, k-means for colours, spectral flux for tempo. All coordinates are on the native 720x1280 frame. Frame numbers are 0-based at 60 fps (`frame = t*60`).

**Summary in one line.** One locked camera on a dark stage with one pull-up bar and three cartoon Bible characters (LAZY, JESUS, AUTO RUN). A game-style HUD sits at the top (DAY counter, progress bar, three rep counters) under a two-line glowing title card that changes 11 times. The story is told with no voice, only the cards and the acting. There are no cuts. The video loops seamlessly: the last frame turns back into the first, and the arm left on the bar at the end is the one that falls in the hook.

---

## 1. Concept & story formula

**Premise.** "Who lasts on the bar?" is a parable told as a pull-up endurance challenge, with a time-lapse day counter running from DAY 1 to DAY 365. Each character has a lane on the same bar with its own rep counter.

**Archetypes (left to right; lanes centred at x = 165 / 360 / 530):**
| Lane | HUD label | Who | Behaviour | Meaning |
|---|---|---|---|---|
| Left | **LAZY** (light blue) | Spiky-haired youth in a pale blue-white robe | Does 5 weak half-reps, drops, tries once more (3 reps), quits for good at 8. Then he walks off, lounges against the post eating a drumstick, dozes ("Z z") and scrolls a glowing phone | The one who gave up too soon |
| Centre | **JESUS** (cream) | Jesus with halo, cream robe, red sash | Metronomic, calm full reps, exactly one every 0.75 s, the whole time. His counter equals the DAY number | Steady, faithful pace (grace) |
| Right | **AUTO RUN** (red) | Curly-haired man with tan skin in a sleeveless green tunic | Insanely fast reps (~9.5 per second) with a smoky "overheating" aura. His counter races into the thousands, his arm turns white and cracks, and at DAY 300 the arm rips off and stays on the bar | Striving, "too fast breaks you", works without rest |

**The twist and the moral.** The fast one is not the winner. He breaks. Jesus *comes down* from the bar, heals the broken one (the arm regrows) and lifts the one who quit (pulls him up by the hand). Then all three hang together. A big "GRACE" stamp replaces the rep counters, because the score no longer matters. Final line: **JUMP / WITH JESUS.**

**Ending and loop.** The DAY counter keeps going to 365, then rewinds quickly to DAY 1 while all counters show 0 and the labels return. The greyed detached arm is still hanging beside AUTO RUN's hand. Frame 0 is the same state, and in the first half-second that leftover arm falls off. That is why the hook card asks **"WHOSE ARM / WAS THAT?"**: the hook only pays off on the rewatch.

**Script formula, beat by beat (11 cards, about 2.0–2.7 s each):**
1. **Hook / mystery** (a strange visual + a question): the arm falls → *WHOSE ARM / WAS THAT?*
2. **Set-up / rule**: *SAME BAR. / THREE HEARTS.* (same task, different hearts). The time-lapse starts.
3. **Character 1 verdict**: *ONE GAVE UP / TOO SOON.* (lazy quits for good)
4. **Character 3 verdict**: *ONE COULD NOT / STOP.* (the fast one overheats)
5. **Consequence / climax**: *TOO FAST / **BREAKS** YOU.* ("BREAKS" in red). The arm rips off.
6. **Futility**: *HE TRIED AGAIN. / STILL FELL.* (one-armed retry)
7. **Turn / saviour**: *THEN JESUS / CAME DOWN.*
8. **Grace act 1**: *HE HEALS / THE BROKEN.*
9. **Grace act 2**: *HE LIFTS / THE ONE WHO QUIT.*
10. **Thesis**: *HE LOVES YOU BY **GRACE**, / NOT BY SPEED.* ("GRACE," in yellow) plus the GRACE stamp
11. **Call to action**: *JUMP / WITH JESUS.* Rewind to the loop.

**Exact on-screen script.** The format is a small white, widely tracked top line over a big white bottom line with an amber glow. All caps, with periods.

| # | In (fade start → full) | Out (fade start → gone) | Top line (small, white) | Bottom line (big, glowing) | Accent |
|---|---|---|---|---|---|
| 1 | 0.167 → 0.300 | 2.217 → 2.350 | WHOSE ARM | WAS THAT? | — |
| 2 | 2.417 → 2.550 | 4.567 → 4.700 | SAME BAR. | THREE HEARTS. | — |
| 3 | 4.767 → 4.900 | 7.017 → 7.150 | ONE GAVE UP | TOO SOON. | — |
| 4 | 7.217 → 7.350 | 9.317 → 9.450 | ONE COULD NOT | STOP. | — |
| 5 | 9.517 → 9.650 | 11.917 → 12.050 | TOO FAST | BREAKS YOU. | "BREAKS" red fill #E83E38 |
| 6 | 12.117 → 12.250 | 14.867 → 15.000 | HE TRIED AGAIN. | STILL FELL. | — |
| 7 | 15.067 → 15.200 | 17.717 → 17.850 | THEN JESUS | CAME DOWN. | — |
| 8 | 17.917 → 18.050 | 19.767 → 19.900 | HE HEALS | THE BROKEN. | — |
| 9 | 19.967 → 20.100 | 22.117 → 22.250 | HE LIFTS | THE ONE WHO QUIT. | — |
| 10 | 22.317 → 22.450 | 25.167 → 25.300 | HE LOVES YOU BY GRACE, | NOT BY SPEED. | "GRACE," yellow #F3D36B (top line) |
| 11 | 25.367 → 25.500 | 27.717 → (loop) | JUMP | WITH JESUS. | — |

Hold times (full opacity): 1.92, 2.02, 2.12, 1.97, 2.27, 2.62, 2.52, 1.72, 2.02, 2.72, ~2.22 s. Card starts are not locked to the music beat.

The script is written as a sermon in 22 short phrases: each card is a 2–4-word set-up plus a 1–4-word punch. Many punches end on a period. The text never describes the visual 1:1; it names the meaning, and the acting shows the event.

---

## 2. Second-by-second beat log (0–27.8 s)

Camera: **completely locked** the whole time (posts at x 47–60 / 604–617 and floor at y 934 never move; no zoom, no pan). The only camera motion is a **global screen shake** of the entire frame, HUD included, at the moments listed. The floor glow spots stay fixed at their lanes (blue / warm white / red) the whole video, except during the GRACE section.

| t (s) | LAZY (left) | JESUS (centre) | AUTO RUN (right) | Props / FX | HUD / text |
|---|---|---|---|---|---|
| 0.00–0.17 | Hanging still, back view | Hanging still | Hanging still, both hands on bar. The **grey detached arm** hangs on the bar just left of his left hand | — | DAY 1, bar empty, counters 0/0/0. **No title card** for the first 10 frames |
| 0.17–0.30 | — | — | — | — | Card 1 fades in (blur+opacity, 9 frames) |
| 0.20 | Starts quick, shallow reps (period 0.30 s, rise 33 px, getting weaker) | Starts smooth reps (period 0.75 s, rise 71 px, sinusoidal) | Starts hyper-fast reps (period ≈6 frames, rise ≈60 px). Smoky aura (white squiggles + dark ghost copies) builds in | — | — |
| 0.23–0.55 | | | | The grey detached arm slides off the bar and falls (ease-in), lands at ~0.55 near x 470–600, bursting into a **grey dust puff** that lingers and fades by ~2.4 s | Screen jolt +2 px vertical for 2 frames at 0.60 |
| 0.25–1.75 | Counter 1→5 (one per rep top) | Counter 1 at 0.50, 2 at 1.25 (one per 0.75 s) | Counter climbs ~17/s (1→27) | — | — |
| 1.87–2.20 | Lets go: arms swing out (1.93) and down to the hips (2.07), falls 64 px with gravity ease-in (≈20 frames), lands standing at 2.20 | reps | reps | Small white dust puffs at his feet 2.33–2.47 | **LAZY counter greys instantly at 2.00** (icon + number grey) |
| 2.20–2.80 | Wipes forehead with right arm (2.27–2.53), light-blue sweat droplets fly off, then idles and breathes | reps | reps | — | Card 1 out 2.217–2.35, gap, card 2 in 2.417–2.55 |
| 2.80–3.95 | Hands on hips (3.0), arm stretches / shoulder rolls (3.1–3.5), hands on hips again, then jumps (3.8) and grabs the bar (3.95) | reps | reps; faint red glow appears above his head from ~3.0 | — | **DAY starts ticking at 3.00** (time-lapse). The progress bar starts filling. AUTO RUN counter accelerates to ~1,400/s. JESUS counter now equals DAY. **LAZY counter re-lights at 3.95** |
| 3.95–4.85 | 3 weaker and weaker reps (rise 25 → 18 → 11 px), counter 6, 7, 8 | reps | reps | — | DAY 14 (3.75), 21 (4.0), 41 (4.5) |
| 4.85 | Hangs limp | | | | LAZY counter greys again, **final value 8** |
| 4.57–4.90 | | | | | Card 2 out, card 3 *ONE GAVE UP / TOO SOON.* in |
| 5.1–5.35 | Drops off (release 5.2, lands ~5.35) | reps | Red scratch marks appear on his right arm (viewer-left) | — | DAY 66 (5.0), 80 (5.25) |
| 5.4–5.9 | Wipes brow / rubs shoulder, then turns (5.9: thin side-profile sprite) | reps | reps | — | — |
| 6.0–6.6 | 3/4 front view with bored half-lidded eyes and flat mouth, walks LEFT to the left post | reps | His arm starts whitening; aura denser | — | DAY 126 (6.0) |
| 6.7–6.9 | Squats and sits, then reclines against the left post. **A drumstick pops into his hand** (6.9) | reps | reps | — | — |
| 6.9–8.4 | Lounging and eating: head bobs, smiling, pink blush | reps | Arm white with red crack streaks; red head glow grows (6.75→9.5) | — | Card 3 out 7.017, card 4 *ONE COULD NOT / STOP.* in 7.217 |
| 7.5–10.0 | — | reps | Straining; bar sags up to ~5 px under him | **Tremor screen shake** ±1–2 px x, 0–3 px y, ~12 Hz, growing toward 10 s | DAY 220 (7.5), 247 (8.0), 287 (9.0) |
| 8.5–9.0 | Gets up (8.5 crouch), walks right toward the centre, 3/4 view facing right | reps | reps | — | — |
| 9.0–10.0 | Stands at x≈190–260 next to Jesus, eating and watching | reps | Peak overheating: dense aura, strong red radial glow over his head, arm white/red | — | Card 4 out 9.317, **card 5 *TOO FAST / BREAKS YOU.*** in 9.517. **DAY reaches 300 at 9.75**; the bar is full and DAY freezes at 300 |
| **10.000** | — | reps | **SNAP**: his right arm (viewer-left) rips at the shoulder. A red starburst plus a white star wound appear; the aura and head glow vanish instantly; he hangs one-handed | Red burst (core + radial spikes) fades by 10.25 | **AUTO RUN number shatters into red triangular shards** that fall 10.0–10.7 (gone 10.73). Vertical jolt +4 px at 10.017 |
| 10.0–10.27 | Reacts: wide eyes, small "o" mouth (10.1) | reps | Swings one-handed, body tilting clockwise ~25° | — | — |
| 10.27–10.37 | — | reps | Lets go and falls with a semi-transparent motion ghost, lands **face-down** at 10.37 | The **detached arm stays gripping the bar** (white, red streaks, torn jagged end) with a grey smoke puff below its stump (10.3–11.0) | **Impact shake** 10.30–10.43: ±2 px x, ±5 px y |
| 10.4–11.6 | Turns away (10.6–11.1), side view (11.6), walks back to the post | reps | Lies face down, white steam bubbles rising from his body | — | — |
| 11.6–13.0 | Sits (12.1), reclines (12.6), finishes the drumstick (~13.0; the bone ends up on the floor) | reps | Two attempts to push up with his one arm; collapses each time | — | Card 5 out 11.917, **card 6 *HE TRIED AGAIN. / STILL FELL.*** in 12.117 |
| 13.2–14.8 | Dozes with "Z z" (13.4–14.3) | reps | Gets up (13.2 kneel, 13.6 standing 3/4 front, worried, white star wound at shoulder), turns to back view (13.8), hand on hip (14.2), swings arm (14.4), jumps (14.6) and **grabs the bar one-handed** (14.8) next to his old arm | — | — |
| 14.5–19.9 | Wakes and holds a **glowing phone** (blue-white screen glow on his hands), staring with an "o" mouth | reps | Hangs one-armed, swinging and kicking like a pendulum (±10°) | — | Card 6 out 14.867, **card 7 *THEN JESUS / CAME DOWN.*** in 15.067 |
| **16.70–16.93** | — | **Lets go**: arms spread like wings (16.75–16.85), drops and lands standing at **16.93**, hands on hips (16.95) | — | — | **Landing shake** 16.92–17.03: ±2 px x, ±4 px y |
| 17.03–17.07 | — | — | His grip fails; falls with a ghost blur and lands face-down at 17.07 | — | — |
| 17.0–17.87 | — | — | — | — | **JESUS counter fades out** (icon + 300) |
| 17.10–18.0 | — | Turns: side profile (17.10), then 3/4 front (17.15) facing right. Bearded, smiling, nail mark on his wrist. Looks at the fallen man | lying | — | Card 7 out 17.717, **card 8 *HE HEALS / THE BROKEN.*** in 17.917 |
| 18.07–19.13 | — | Kneels (robe pools on the floor), reaches out (18.2–18.6), touches the man's head (18.6) | Rises (18.73–19.0), then sits on the ground facing Jesus (19.13) | Warm glow on the floor under the healing spot | — |
| 19.27–19.95 | — | Hand still extended | **Golden healing glow** envelopes his torso; the **new arm grows back** glowing pale yellow; glow fades by ~19.95 | — | **19.45: "AUTO RUN" label becomes a "HEALED" badge** (instant cut + 1.0→1.2→1.0 scale pulse over 14 frames). The counter row stays empty |
| 19.8 | — | — | — | **Detached arm on the bar turns grey** (desaturates) | Card 8 out 19.767, **card 9 *HE LIFTS / THE ONE WHO QUIT.*** in 19.967 |
| 20.08–21.68 | Sits up and reaches toward Jesus (20.6–21.1) | Stands (20.08), walks LEFT to Lazy (20.6), extends his hand (21.28) | Stands (20.35), looks up and points/waves at his old arm (20.6–20.9), turns to back view (21.15), hands on hips (21.4), **jumps and hangs two-handed** (21.68) | — | — |
| 21.55–21.82 | Hands clasp with a **golden spark** (21.55–21.70); pulled up to standing (21.82) | Pulls him up | hangs and reps | Golden floor glow under the pair | **21.733: LAZY label + grey "8" become a "LIFTED" badge** (same pulse) |
| 21.9–23.15 | Turns to back view in his lane (22.55) and jumps onto the bar (23.15) | Walks to the centre (side view 22.95, back view 23.05) and jumps onto the bar (23.15) | hangs and reps | — | Card 9 out 22.117, **card 10 *HE LOVES YOU BY GRACE, / NOT BY SPEED.*** in 22.317 |
| 23.15–26.2 | All three hang and do healthy reps | | | | **DAY resumes at 23.25**: 300→365, ~20/s, slowing at the end |
| 23.32–23.70 | | | | **Golden floor strip** (x 53–619) fades in 23.45–23.70 | 23.317: badges lose their glow. 23.32–23.47: labels/badges fade out. **23.42–23.70: "GRACE" stamp fades in** (blur→sharp; the glow ramps up over ~17 frames) |
| 25.17–25.50 | | | | | Card 10 out, **card 11 *JUMP / WITH JESUS.*** in 25.367 |
| 25.70 | | | | Music: bass/kick drops out (breakdown) | — |
| 25.88–26.18 | | | | Golden floor strip fades out | GRACE stamp fades out (~18 frames) |
| 26.22–26.55 | All three rep steadily, period ≈0.43 s (≈ the music beat) | | | | Counters reappear at 26.22 showing **0 / 0 / 0** (icons white); labels LAZY / JESUS / AUTO RUN fade in 26.32–26.55 |
| **26.55–27.8** | reps | reps | reps (grey old arm hanging beside his left hand) | — | **DAY rewinds**: 365 (26.55) → 342 (26.75) → 283 (26.95) → 204 (27.15) → 121 (27.35) → 50 (27.55) → 7 (27.75) → 1 at loop. Progress bar empties from ~26.9 |
| 27.717–27.8 | | | | Music low end cut at 27.45; hard end at 27.8 | Card 11 starts fading out; the loop restarts on a frame with no card (frames 0–9) |

**Counter values (sampled at 4 fps):**
- DAY: 1 (0–3.0), 3 (3.25), 8 (3.5), 14, 21, 31, 41, 53, 66, 80, 95, 110, 126, 142, 158, 174, 190, 205, 220, 234, 247, 259, 270, 279, 287, 293, 297, 300 (9.75). Hold 300 until 23.25. Then 304, 308, 313, 318, 323, 328, 333, 337, 342, 347, 352, 357, 361, 362/365 (26.55). Then rewind. **Fit: DAY = 1 + 299·smoothstep((t−3.0)/6.75)** for 3.0–9.75 s (error ≤3 days).
- AUTO RUN: 1, 4, 8, 13, 18, 22, 27, 31, 36, 40, 45 (2.75), 83 (3.0), 205, 356, 528, 716, 917, 1,129, 1,351, 1,583, 1,823, 2,070, 2,325, 2,586, 2,854, 3,460, 4,151, 4,744, 5,290, 5,805, 6,297, 6,772, 7,232, 7,679, 8,117, 8,545, 8,965, 9,377, 9,783 (9.75), 9,837 (9.90), 9,891, 9,944, then shatters at "9,998" (10.0). Comma thousands separator.
- JESUS: 0, 1 (0.5), 2 (1.25), 3 (2.0), 4 (2.75), then = DAY. Holds 300, fades 17.0–17.87.
- LAZY: 0→1 (0.25), 2, 3, 4, 5 (1.5), greyed 2.00; 6 (4.0), 7 (4.5), 8 (4.75), greyed 4.85; replaced by LIFTED at 21.73.

---

## 3. Layout & measurements (720x1280)

**Vertical map.** % of 1280 for y, % of 720 for x.
| Element | y (px) | y % | x (px) | Notes |
|---|---|---|---|---|
| Empty sky above title | 0–160 | 0–12.5 | full | plain gradient |
| Title scrim band | 160–345 | 12.5–27 | full width | darkening ×0.70–0.78, ~20 px feathered edges; fades with the card |
| Top rule | 184 (1 px) | 14.4 | centred; width = widest line + 28 px, **max 524 px (98–621)** | near-white #F3F8F4 |
| Top line (small) | cap 212–240 (**cap 29 px**) | 16.6–18.8 | centred on x=360 | shrinks to fit width ≤~490 px (card 10 cap 23 px) |
| Gap between lines | 240–272 | | | 32 px |
| Bottom line (big) | cap 272–320 (**cap 49 px**) | 21.3–25.0 | centred; **max width ≈497 px (x 110–606)** | auto-shrinks to fit (THREE HEARTS. cap 44, NOT BY SPEED. cap 45, THE ONE WHO QUIT. cap 35), vertically centred on y≈296 |
| Bottom rule | 344 (1 px) | 26.9 | same width as top rule | |
| "DAY n" | cap 361–383 (**cap 22**) | 28.2–29.9 | centred x=360 | |
| Progress bar | 394–398 (**5 px**) | 30.8–31.1 | **x 200–520 (320 px, 27.8–72.2 %)** | rounded caps; fill = min(day,300)/300 |
| Labels row | cap 416–434 (**cap 18–19**) | 32.5–33.9 | centres **x 165 / 360 / 530** (22.9 / 50 / 73.6 %) | LAZY x 137–194, JESUS 320–398, AUTO RUN 469–590 |
| Counter row | 446–475 | 34.8–37.1 | group (icon + number) centred under its label | icon **22x30 px**, number cap **20 px** (448–468), gap icon→digits **13 px** |
| GRACE stamp (replaces labels + counters) | outline box 408–467 (59 px; fill cap ≈45) | 31.9–36.5 | x 231–489 (258 px) centred on 360 | glow reaches 400–479 / 218–500 |
| Halo top (hanging Jesus at rest) | 563 | 44.0 | 325–395 | |
| Post caps | ~584 | 45.6 | | |
| **Bar** (centre line) | **601** (tube 599–607) | 47.0 | **x 60–604** (8.3–83.9 %) | |
| **Posts** | 584 → 934 | | **x 47–60 and 604–617** | rig centre x≈332, i.e. **rig shifted 28 px left of frame centre**; right margin 103 px, left 47 px |
| Hanging figure | hands 582 → shoe bottoms 868 | 45.5–67.8 | | hem at 828 (64.7 %) |
| Standing figure | hair top ~650 → shoe bottoms 931 | 50.8–72.7 | | ≈278–281 px tall (21.7 % of H) |
| **Floor line** | **934** (1 px #4F5358, 1 px #000207 below at 936) | 73.0 | full width | |
| Floor | 937–1280 | 73–100 | flat #121315 | **≈27 % empty bottom** (nothing ever drawn below y≈988; lying bodies/belt ends reach 950–988) |

**Characters at rest (hanging, frame 0):**
- Lane centres: Lazy x≈165, Jesus x≈360, Auto Run x≈530. Spacing 195 px (L–J) and 170 px (J–A), so not symmetric.
- Hands grip at y≈582–600, arms straight up, hands about 90 px apart (Lazy hands at x≈120 and ≈210).
- Back-of-head / hair mass: ~85 px wide x ~65–70 px tall (11.8 % of W). Hair top at y≈585 (Jesus hair ≈595, halo 563–585).
- Torso and robe: shoulders y≈630–655, belt y 722–736, hem y≈828, legs 828–845, shoes 843–870 (each shoe ~20x26 px).
- Character height (hair top to sole) ≈283 px. Head-to-body ≈ 1 : 2.6 (≈3.6 heads tall), a "Bible-cartoon chibi", not super-deformed.
- Jesus rises 71 px at the top of each rep; Auto Run ≈60 px; Lazy 33 px down to 8 px.

**Text block geometry.** Rules sit 28 px above the top-line cap and 24 px below the bottom-line baseline. The block centre is y≈264 (20.6 %). The text never overlaps the HUD (bottom rule 344 vs DAY 361).

---

## 4. Character design spec

**Common style.** Flat vector cartoon in a "Bible clip-art / Saturday-cartoon" look. Uniform **dark warm outline ≈2.5 px at 720p** (#0A0406, near-black with a hint of brown). Flat fills with **one soft cel-shade tone** on the side away from the light (light comes from the upper left), thin darker **fold lines** on robes (vertical pleats), and a thin **light inner rim** on some left edges (#F9FAFF on the light robe). No gradients on characters except the healing glow. Hands are simple rounded mittens (no fingers when gripping; fingers suggested when open). Long ankle-length robes hide the legs; only short shins plus sandals show. Feet from behind: two dark-brown rounded soles (#735238) with two lighter strap lines. Feet from the front: skin feet with brown sandal straps. The rig swaps sprites per view: **back view** (hanging), **thin side profile** (1–3 frame in-between during turns), **3/4 front view** (walking, standing, sitting).

### LAZY (left lane)
- **Hair:** spiky, flame-like brown mop, ~10 points around the silhouette. Base #735238, darker #503520, a few lighter streak strokes. From behind it covers the whole head (only a skin neck patch shows below it, x 155–178, y 650–668).
- **Skin:** light peach **#F1D3AF** (shade ~#E0C299). Pink blush circle on the cheek (~#F2A8A0).
- **Face (front):** big vertical black oval eyes (no visible white; a thin lid line above), tiny nose line, small curved smile. White C-shaped ear. Emotions: content smile + blush (eating); **half-lidded bored eyes + flat open mouth** (walking away); **closed sleepy eyes + small "o" + "Z z"** (dozing); **wide eyes + small "o"** (surprised, phone); neutral when lifted.
- **Robe:** long pale blue-white robe **#D0DAE3**, highlight #DEE7F0, shade/fold lines **#A1ACB7**, long wide sleeves to the wrists. **Sash belt slate blue #768EA4**, tied at the side with two hanging tails (front view).
- **Sandals:** brown #705136.
- **Props:** roast **drumstick** (glossy orange-brown meat #C57C3E with a lighter specular blob, white bone #F7F5F2 with two round knobs, dark outline). **Phone**: a tiny rectangle with a blue-white screen glow lighting his hands.
- **FX:** light-blue sweat droplets (small circles) when wiping his brow; "Z z" in small light-blue/white letters above his head.

### JESUS (centre lane)
- **Halo:** flat ellipse ring floating ~15–20 px above the head, **70x20 px**, ring ~5 px **#FBEE68 / #FFF062**, darker gold-orange outer edge, thin dark outline, inner disc flat grey-olive (#828373). Soft yellow outer glow (~4 px). It bobs with the head.
- **Hair:** long brown, centre-parted, past the shoulders with a wavy scalloped bottom edge. **#784F2F**, dark strands **#512D13**, a few lighter strand strokes. From behind it covers the upper back down to y≈680.
- **Face (front):** full brown beard + moustache (#603C27 / #754F36), eyes with white sclera and dark pupils, gentle closed-mouth smile. Light peach skin **#F2CDAC**. **Nail-wound marks** (small red dots) on the wrists.
- **Robe:** cream-white **#FDFAEB**, shade **#E1CEB0**, fold lines **#B59B72**, long wide sleeves.
- **Sash:** red **#B1332A** (back), **#BF3E38** (front). Back view: diagonal from the viewer-right shoulder to the left hip, then hanging down the left side to knee level (y≈800). Front view: red mantle over one shoulder plus a wide red wrap at the waist.
- **Belt:** tan rope **#C19E64** (shade #877357).
- **Sandals:** brown #735239 with straps.
- **Kneeling pose:** the robe pools into a big rounded cream mass; one arm extended.

### AUTO RUN (right lane)
- **Hair:** short, tight curly cap, dark brown **#2E2118** with small curl marks (#4B3929). From behind the head is a circle: top ~55 % curly hair, lower part brown skin in shadow (**#75553D / #7D5D44**).
- **Skin:** tan / medium brown **#D1A07A** (shade **#AB8165**, light #E6C1A3). Not very dark: a warm tan.
- **Face (front / side):** black dot eyes, round ear with an inner curl line. Emotions: **pained closed eyes + open mouth** (lying), **gritted teeth** (getting up, 13.4), **worried "o"** (standing, 13.6), **smile** (healed).
- **Tunic:** **sleeveless** green tunic **#336B54**, shade **#2A4939**, highlight #477762, pleat lines. Braided **rope belt #7F5538** with diagonal hatching (back view); front view shows a brown sash tied with two hanging tails (#A0703F).
- **Sandals:** brown #755138.
- **Overheating aura (0.2–10.0 s):** (a) **white-grey wavy wisps** rising on both sides of the body, like "sperm-shaped" steam squiggles: a small round head with a wavy tail 30–50 px long, #C8CCD4 at ~70 % opacity, drifting up and respawning; (b) **dark semi-transparent ghost duplicates** of the body/legs offset ±20–30 px vertically (motion trails, ~30–40 % opacity, slight blur); (c) a **red radial glow above his head** (soft ellipse ~120x80 px, #C0202A, opacity growing from faint at 3 s to strong at 9–10 s; it overlaps the AUTO RUN counter).
- **Arm damage progression (his right arm = viewer-left):** red scratch marks (5 s) → arm fills pale/white #F2EFE6 with **red crack streaks** #C8201A (6.5–9.5 s) → rip at 10.0.
- **Wound star:** after the rip, a **white 8-point star (~28 px) with red crack lines and a red outline** sits at the empty shoulder. It stays until he is healed.
- **Detached-arm gag:** the arm stays gripping the bar. White forearm/upper arm with red streaks, **jagged torn white end with a tiny grey fringe**, fist (white, finger lines) wrapped over the bar. A grey smoke puff drips from the stump for ~0.7 s. At 19.8 it **desaturates to light grey #C5C2BA** (torn end dark grey) and stays to the end. At the loop start this grey arm hangs beside his left hand and falls (0.23–0.55 s) into a grey dust puff.
- **Healing:** body tinted warm yellow + soft yellow radial glow (r≈45 px, #F7E27A → transparent) around the torso; the new arm is drawn pale yellow while glowing; it returns to normal skin by ~20 s.

---

## 5. Colour palette (sampled)

**Background**
| Item | Hex |
|---|---|
| Wall y=0–30 | #0B0F1B → #08101B |
| Wall y=120 / 240 / 390 | #0A121D / #0E1621 / #101922 |
| Wall y=510 / 600 / 720 / 810 | #131C25 / #141C27 / #161E29 / #171F2C |
| Wall y=840–930 (slight darkening near floor) | #151E27 |
| Floor line (y 934, 1 px) | #4F5358 (centre stage brighter #6C6C6C because of the glow) |
| Dark line under it (y 936) | #000207 |
| Floor (flat, y ≥ 937) | **#121315** |
| Title scrim (net result behind text) | #0A0E17 (vs #0E1621 without) ≈ black at 30 % |

**Floor glow spots** (soft ellipses ~115x30 px, centred on y≈929 at x 165 / 360 / 530; values at peak):
Lazy blue **#283444**, Jesus warm grey **#3C3D3F**, Auto Run red-magenta **#38242D**. GRACE golden strip (x 53–619, y 915–950): peak **#7A6A4C**.

**Text**
| Item | Hex |
|---|---|
| Title fill (both lines) | **#FFFFFF** |
| Title glow near the letter edge | **#F2AB2D / #CA8915** |
| Title glow mid → outer | #A16D21 → #6A4A1B → #3B2C17 → bg by ~40 px |
| Red accent fill (BREAKS) | **#E83E38** (inner halo #E84A30, amber glow outside) |
| Yellow accent (GRACE, in top line) | **#F3D36B** (highlights up to #FFF6A5) |
| Rules | #F3F8F4 |
| Top-line outline / shadow | #000106 |

**HUD**
| Item | Hex |
|---|---|
| DAY text | #FEFFFF + black outline |
| Progress track / fill | **#3D414D** / **#E3E4DF** (left end #EEF3F9) |
| LAZY label / active number | **#A8D0F8** (light core #B6E0FF) |
| LAZY greyed icon / number | #C1B8BC / **#B4B6C4** |
| JESUS label / number | **#FDF8E0** / #FFFFF0 |
| AUTO RUN label | **#F0605A** (core #F47474) |
| AUTO RUN number | **#E8787E** |
| Book icon pages / edge | #FCFCF8 / maroon-red edge #6A3733 + dark outline |
| HEALED / LIFTED badge fill | **#F8F0A0** (edges #FFFFB5), black stroke, glow #A8802E |
| GRACE stamp fill / inner rim / stroke / glow | **#F7D96B** / #FFF4A0 / #070000 / **#C8822F** |
| Counter shards | #E83E38 |

**Set**
| Item | Hex |
|---|---|
| Bar highlight / mid / lower / outline | **#FBFEFF** / #727377 / #C8C9CB, #9B9C9E / #000009 |
| Post light half / dark half / outline | **#757472–#898883** / **#4B423D–#5E5955** / #030102 |
| Post cap | ~#78776F (light top edge #8F8E89) |

**Characters:** see §4. Key values: robes **#D0DAE3** (Lazy), **#FDFAEB** (Jesus), **#336B54** (Auto Run); sash **#B1332A**; skin **#F1D3AF** (Lazy/Jesus) and **#D1A07A** (Auto Run); hair **#735238 / #784F2F / #2E2118**; outline **#0A0406**; halo **#FBEE68**.

---

## 6. Typography

- **Family:** a **DIN** grotesque (FF DIN / DIN Next / DIN Pro). Tells: Q with a straight tail, G with a horizontal spur, square-ish S, "1" with a flag and no foot, round geometric O. Free stand-ins: **D-DIN Bold** (OFL) or **Bahnschrift**. For the heavy line, use DIN Black / Heavy, or D-DIN Bold with an extra ~1.5 px stroke of the same white.
- **Top line:** DIN Medium/Bold, cap 29 px → **font-size ≈41 px**, **letter-spacing ≈ +0.28 em**, pure white, **~2 px black outline + soft dark shadow, no glow**. Auto-fits to ≈490 px width.
- **Bottom line:** DIN Black/Heavy, cap 49 px → **font-size ≈69 px**, letter-spacing ≈ +0.05 em, stem ≈12 px. **White fill** with a **strong amber outer glow**: e.g. text-shadow `0 0 4px #FFB52A, 0 0 12px #E8961C, 0 0 24px rgba(200,130,25,.75), 0 0 40px rgba(160,100,20,.45)` (falloff measured ~40 px horizontally, ~30 px vertically). No outline. Auto-fits to ≈497 px.
- **Accent words:** same glow; only the fill changes (BREAKS #E83E38). In the top line, "GRACE," is coloured #F3D36B with no glow.
- **Card transition:** the whole card (scrim + rules + both lines) fades **linearly over 9 frames (0.15 s) with blur ≈6 px → 0**. The glow and white fill come in only in the last ~4 frames, so mid-fade the text looks grey and blurry. Fade-out is the exact reverse (9 frames), then **3 fully empty frames**, then the next card fades in. Total swap ≈22 frames (0.37 s).
- **HUD:** DIN Bold. DAY cap 22 → ≈31 px. Labels cap 18.5 → ≈26 px. Numbers cap 20 → ≈28 px (tabular digits, comma separator). All with a **2–3 px black outline + soft ~4 px dark shadow**.
- **Badges (HEALED / LIFTED):** DIN Bold ≈26–28 px, **pale-yellow fill #F8F0A0, thick 3–4 px black stroke, amber outer glow ~12–16 px**. Not a pill: outlined glowing text only. Entrance is an instant cut + scale pulse 1.0→1.2→1.0 over 14 frames (updates on twos).
- **GRACE stamp:** DIN Black ≈63 px, fill #F7D96B with a lighter inner rim, **6–7 px black stroke**, amber glow ~20 px. Fades in over ~17 frames (blur→sharp, glow intensity ramping); no scale change.

---

## 7. Lighting & post

- **No vignette** (identical values at x=5 and x=360 on every row) and **no grain/noise**: the background is a perfectly static, clean gradient (temporal diff 0).
- **Glow/bloom** only on: the title bottom line (amber), badges and the GRACE stamp (amber), the halo (yellow), healing / lift light (warm yellow), the red head glow and the red burst, the phone screen (blue-white), and the floor spots.
- **Floor glow spots:** additive soft ellipses at each lane (blue / warm white / red), constant all video. Golden full-width strip during GRACE (fade in 23.45–23.70, out 25.88–26.18). Small local golden floor glows under the heal (19.0) and the lift (21.5–21.8).
- **Title scrim:** a full-width dark band y 160–345 (≈30 % black, feathered), part of the card, so it fades with it.
- **Particles:** grey dust puffs (clusters of 6–12 soft grey circles, #6E6E78 → transparent) on the arm landing (0.55) and from the arm stump (10.3–11.0). White steam bubbles rising off the fallen man (10.4–11.6, 17.1–17.9). Sweat droplets. Red triangular counter shards falling with gravity. Aura wisps. Golden sparkle at clasped hands.
- **Screen shake** (global, whole frame): 0.60 (2 px, 2 frames); **7.5–10.0 tremor** (±1–2 px x, 0–3 px y, ~12 Hz, ramping); **10.017** (+4 px jolt); **10.30–10.43** (±2 x / ±5 y); **16.92–17.03** (±2 x / ±4 y).
- **Bar flex:** the bar sags 3–6 px in the middle and vibrates during 7.5–10.0; it snaps back straight after the rip.

---

## 8. Animation style

- **Technique:** tweened **cut-out puppet** animation rendered at a true **60 fps**. Every frame differs (frame diffs > 0 on every frame), so there is no holding on twos for characters. Separate limb layers rotate around joints; views are **sprite swaps** (back ↔ thin side profile ↔ 3/4 front), each turn taking ~6 frames with the profile held 1–3 frames. HUD micro-animations (badge pulse, some counters) step at 30 fps.
- **Jesus reps:** perfectly periodic sine, **45 frames (0.75 s) per rep**, 71 px rise, from 0.20 to 16.70 s without ever changing (top of rep at frames 33, 78, 123 … 933). The counter ticks at the top of each rep (before the time-lapse starts).
- **Lazy reps:** 18-frame period (0.30 s) with decaying amplitude 33 → 27 → 21 → 14 → 8 px, then a limp hang. Second try: 25 → 18 → 11 px, then a limp hang.
- **Auto Run reps:** ≈6-frame period (~0.1 s, ~9.5 reps/s), ≈60 px rise, plus ghost trails; feet oscillate 819–852 px in y.
- **Drops/falls:** gravity ease-in, e.g. Lazy 1.87 release → 2.20 land (≈20 frames for 64 px: 869, 870, 873, 877, 882, 888, 896, 904, 914, 931), then a 2–3 frame squash (head dips 10 px) and settle. Arms flail out to the sides while falling. The fast one's falls (10.27→10.37, 17.03→17.07) are very fast (6 and 3 frames) with a translucent motion ghost.
- **Jesus descent:** release → arms spread like wings (6 frames) → 5-frame drop → lands on his feet with hands on hips + screen shake → turns to face right.
- **Red burst (10.000):** frame 600 shows a red glowing core (r≈20 px, #FF3030 → transparent) at the arm root plus 12–14 thin radial spike lines (white/red, 25–45 px long). The burst follows the shoulder while he swings, its lines grow and fade over ~16 frames (gone ~10.27). The aura and red head glow are removed on the same frame (hard cut).
- **Counter shatter:** on 10.000 the AUTO RUN digits turn red-hatched and break into ~15–20 small red triangles. The triangles fall and scatter with gravity and slight rotation over ~40 frames (gone by 10.73).
- **Healing motion:** kneel (8 frames), reach (24 frames), touch, the man rises (~16 frames), sits, glow builds (~10 frames), hold ~30 frames, fades (~10 frames).
- **Lift:** two hands meet with a golden spark (~10 frames); Jesus pulls back as Lazy rises from a crouch to standing (~16 frames, ease-out).
- **Idle loops:** standing characters breathe (gentle 1–2 px torso bob). Lounging Lazy bobs his head while eating. One-armed hanging is a pendulum swing (~±10°, ~1 s period) with leg kicks.
- **Blinks:** not prominent; faces change by expression swaps rather than blink cycles.
- **Props pop in** (the drumstick appears in his hand on one frame at ~6.9 s; the phone appears ~14.5 s).

---

## 9. Audio

- **Content:** music only. **No speech, and no detectable sound effects**: every strong onset falls on the eighth-note grid (offset consistently +11…+26 ms), and nothing extra appears at the visual events (0.55 arm landing, 10.0 rip, 10.37 impact, 16.93 landing, 17.07 fall, 19.45 heal, 21.73 lift, 23.5 GRACE).
- **Tempo:** **≈140 BPM** (beat 0.4288 s, best grid fit 139.9). Low-band onsets every **0.2144 s** (eighth notes); autocorrelation peaks at 215 / 430 / 645 / 860 ms. First downbeat ≈0.01–0.03 s.
- **Character:** heavily limited (−5.9 LUFS, LRA 0.8, peaks at 0 dBFS) with **eighth-note pumping sub-bass/808** (~4.5–5 dB pump depth), a sub energy peak around **~52 Hz**, and mid-range repeating motifs (bands at ~500–700 Hz and pluck/bell-like lines at 1–3 kHz, dense in the first half). Pitch-class profile is dominated by **E with a strong F** (Phrygian colour). Overall it sounds like a trending **phonk / "funk"-style beat**.
- **Structure (aligned to bars of 1.715 s):** phrase A 0–13.7 s (8 bars, plucky top line, tighter bass) → phrase B 13.7–25.7 s (7 bars, more sustained bass, sparser highs) → **breakdown 25.7–27.4** (kick/bass gone, low band −10 dB; overall −3 dB) → low end fully cut at **27.45** → hard end at 27.8 (no real fade, just the breakdown plus the cut).
- **Sync:** card changes are **not** beat-locked (fractional beat phases 0.05–0.97). The final reps (26.2–27.8, period ≈0.43 s) roughly match the beat. The bass dropout at 25.7 lines up with the last card / GRACE exit region, possibly by chance.
- **What I can't determine:** the track title/artist, whether it is licensed or original, exact instruments, and whether very quiet SFX are buried under the limiter. For a replica, use any ~140 BPM phonk/funk loop in E (Phrygian) with eighth-note sub pumping and a breakdown in the last ~2 s.

---

## 10. Replica checklist (must match)

1. 720x1280 (or 1080x1920 scaled ×1.5), **60 fps**, 27.8 s, **one locked shot, no cuts**, seamless loop (final state = frame 0).
2. Dark navy vertical gradient wall **#08101B → #171F2C** (y 0→810), flat floor **#121315** below a 1 px **#4F5358** floor line at **y=934**; no vignette, no grain.
3. **Bottom 27 % of the frame stays empty floor.**
4. Pull-up rig: thin white-highlighted tube bar at **y=601 from x 60 to 604**, two dark two-tone metal posts (**x 47–60, 604–617**) with small square caps; the rig is **offset left** of frame centre.
5. Three lanes at **x = 165 / 360 / 530** with fixed soft floor glow spots **blue / warm white / red**.
6. Characters about **283 px tall** (22 % of H), head : body ≈ 1 : 2.6, ~2.5 px warm-black outline, flat fills + one soft shade tone + vertical robe fold lines.
7. LAZY: spiky brown hair, pale blue-white robe #D0DAE3, slate-blue tied sash; peach skin, blush.
8. JESUS: long brown hair + beard, **flat gold ring halo with grey inner disc** floating above, cream robe #FDFAEB, **red diagonal sash #B1332A**, rope belt, nail marks.
9. AUTO RUN: short dark curly hair, tan skin #D1A07A, **sleeveless green tunic #336B54**, braided rope belt.
10. Hanging = back view, arms straight up, mitten hands over the bar, two brown sandal soles showing.
11. Title card: full-width dark scrim, **two 1 px white rules** (y 184 / 344) sized to the text (+28 px, max 524 px), **small tracked white top line (cap 29, +0.28 em)** and **big white bottom line (cap 49) with an amber glow**, DIN font, auto-fit widths.
12. Card swap = **9-frame linear fade + blur, 3 empty frames, 9-frame fade-in**; first card appears at **frame 10**.
13. The exact 11-line script and timings from §1 (BREAKS red, GRACE, yellow).
14. HUD: **"DAY n"** (cap 22) + **5 px rounded progress bar x 200–520** (#3D414D / #E3E4DF) filling as min(day,300)/300.
15. Three labels **LAZY (light blue) / JESUS (cream) / AUTO RUN (coral red)** with black outlines, and below each an **open-book icon (22x30) + number**, number colour matching the label.
16. LAZY counter goes **grey** the instant he lets go; re-lights when he rehangs; final value **8**.
17. DAY time-lapse **starts at 3.00 s**, `1 + 299·smoothstep((t−3)/6.75)`, reaching **300 at 9.75 s**; the JESUS counter equals DAY; AUTO RUN races to **9,998**.
18. Jesus does one steady rep **every 0.75 s (71 px)** from 0.2 s to 16.7 s, never varying.
19. AUTO RUN: ~6-frame reps, **white squiggle steam + dark ghost trails**, red glow over his head growing, his right arm whitening with red cracks, screen tremor from 7.5 s, bar sag.
20. **10.000 s snap:** red starburst at the shoulder, white 8-point star wound, aura cut, **counter digits shatter into falling red shards**, one-arm swing, fall at 10.27, face-down impact at 10.37 with shake; **the arm stays on the bar**.
21. Lazy subplot: wipe brow with sweat drops → retry → quit → side-profile turn → bored walk left → recline on the left post → **drumstick** → "Z z" → **glowing phone**.
22. One-armed retry (14.8–16.9), then fall again at 17.03 right after **Jesus lets go (16.70), wings out, lands 16.93 with shake**.
23. Jesus turns to a 3/4 front view, kneels, touches, **golden healing glow, arm regrows**; **HEALED badge** replaces AUTO RUN at 19.45; the old arm on the bar **turns grey** at 19.8.
24. Jesus walks to Lazy, **hands clasp with a golden spark**, pulls him up; **LIFTED badge** replaces LAZY + 8 at 21.73.
25. Healed man jumps back on two-handed (21.68); Lazy and Jesus rehang at 23.15. DAY resumes at 23.25 (300→365).
26. **GRACE stamp** (yellow fill, thick black stroke, amber glow, 258x59 px at y 408–467) cross-fades in for the label + counter rows at 23.42–23.70, with a **golden floor strip**; out at 25.88–26.18.
27. Counters return as **0 / 0 / 0** at 26.22, labels fade back in by 26.55, **DAY rewinds 365 → 1** (26.55–27.8) while the bar empties.
28. The **grey leftover arm hangs beside AUTO RUN's left hand at the end and at frame 0**, and falls 0.23–0.55 s into a dust puff (the "WHOSE ARM" hook).
29. Screen shakes exactly at 0.60, 7.5–10.0 (tremor), 10.017, 10.30–10.43 and 16.92–17.03. Otherwise the camera is dead still.
30. Music: ~140 BPM, heavily compressed phonk/funk beat with eighth-note sub pumping, breakdown at 25.7 s, low end cut at 27.45. No voice-over and no SFX.

---

### Reference crops saved (lossless, from the mp4)
`refs/crops/`:
- `v2_full_frame_layout_t06.00.png`: full frame, layout reference
- `v2_title_hud_block_t06.00.png`: title card + HUD (DAY, bar, labels, counters)
- `v2_title_breaks_red_accent_t10.80.png`: red BREAKS accent, empty AUTO RUN counter
- `v2_grace_stamp_hud_t24.00.png`: "GRACE," yellow top line + GRACE stamp
- `v2_hud_lifted_healed_badges_t22.80.png`: LIFTED / HEALED badges
- `v2_three_hanging_back_view_bar_posts_t00.00.png`: all three hanging, bar, posts, grey leftover arm, floor spots
- `v2_autorun_aura_redglow_drained_arm_t09.00.png`: steam wisps, ghost trails, red head glow, white cracked arm
- `v2_arm_burst_red_starburst_t10.05.png`: rip moment, starburst, star wound, shattering digits
- `v2_fallen_wound_star_detached_arm_lazy_eating_t11.00.png`: face-down body, wound star, arm left on bar, Lazy with drumstick
- `v2_lazy_front_drumstick_t07.50.png`: Lazy front face + drumstick
- `v2_jesus_front_halo_beard_t18.00.png`: Jesus front view
- `v2_heal_glow_kneeling_jesus_t19.55.png`: kneeling Jesus + golden healing glow, grey arm
- `v2_lift_hands_glow_t21.65.png`: lift, clasped hands spark, bone on floor
