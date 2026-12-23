# "ALONE vs WITH JESUS" split-screen faith Shorts: script, direction and sound

This is a reverse-engineered breakdown of 3 reference Shorts, made so a three.js build can copy the format 1:1.
It covers scripting, beat timing, direction and audio. Look, colour and lighting are covered elsewhere.

| ID | File | Size | Length | Metaphor |
|---|---|---|---|---|
| **V1** | `a562af10-…10_Years_Digging_Alone…720P.mp4` | 720×1280, 29.9 fps | **30.50 s** | Mine / pickaxe / diamonds |
| **V2** | `5ff4851b-…Jesus_Carries_It_vs._YOU_Carry_It…720P.mp4` | 720×1280, 29.9 fps | **31.63 s** | Hill / pushing labelled boulders |
| **V3** | `af76a5a6-videoplayback.mp4` | 360×640, 29.9 fps | **30.00 s** | Dusk battlefield / shield vs flaming arrows |

Frames used in this analysis are in `analysis/script_frames/`: 5 fps timestamped sheets `v{1,2,3}_5fps_{0,6,12,18,24,30}.jpg`, tail sheets, full-res crops.
Audio files are in `analysis/audio/`: spectrograms, waveforms and a residual file.
All times are in seconds. They come from 5 fps frames (±0.1 s), cross-checked at 10–30 fps around transitions.

---

## 0. TL;DR: the formula in one paragraph

A vertical screen is split into two stacked panels showing the **same task at the same moment**.
- **TOP** = "`<VERB> ALONE`". The white stickman **YOU** works alone while **JESUS** stands idle beside him, waiting.
- **BOTTOM** = "`LET HIM <VERB>`". **JESUS** does the work while YOU stands relaxed and trusting.

A gold-keyword title asks "**WHO <VERBS> THE <GOAL>?**" (V1, V3). A pill on the divider jumps time in **6 escalating steps** (DAY 1 → … → YEAR 10).
In each step:
- Jesus offers help, often with a Bible-paraphrase line.
- Top-YOU refuses proudly ("I'VE GOT IT.").
- Bottom-YOU answers with trust ("I TRUST YOU, LORD.").

Speech is only shown in **typed speech bubbles**. There is **no voiceover**.

The top panel loses light, colour and posture step by step. In the final step YOU breaks: "**I CAN'T DO IT ALONE.**" / "**I CAN'T…**".
Then:
1. The top panel **takes over the full frame**.
2. Jesus walks over during a silent music gap.
3. On the track's biggest hit (**t ≈ 28.0 s**) a flash miracle solves the task.
4. YOU stands up restored. The top header is deleted and retyped as a gold answer caption: "**HE REACHED THEM FOR HIM.**" / "**HE STOOD FOR HIM.**".
5. The bottom panel slides back. Both panels now show the **same happy outcome**.
6. It loops back to frame 1, either with a hard loop or a 0.3–0.4 s crossfade.

**All three videos use the same music track.** V2 runs exactly +1.00 s late. Every edit is locked to that track's landmarks (see §4).

---

## 1. Per-video beat timelines

### Shared on-screen elements (all 3)

| Element | Behaviour |
|---|---|
| **Title band** (V1, V3 only) | Black band across the top, ~9% of height. White condensed bold caps, with the **goal word in gold** (`WHO REACHES THE **DIAMONDS**?`, `WHO STAYS **STANDING**?`). Holds 0.0–2.4 s, then slides up and out 2.4–2.8 s. Both panels reflow upward with a small overshoot that settles by 3.2 s. |
| **Panel headers** | Centred white caps at the top of each panel. Top: `DO IT ALONE` / `CARRY IT ALONE` / `FIGHT ALONE`. Bottom: `LET HIM MINE` / `LET HIM CARRY IT` / `LET HIM SHIELD YOU`. |
| **Divider + time pill** | A thin light line between the panels, with a small dark pill outlined in gold and cream text centred on it. Changing the pill text gives a little pop (scale ≈1.3→1.0 in 0.3 s). The pill is hidden during the full-frame takeover. It is absent on the V1/V2 end cards and reads `DAY 1` on the V3 end card. |
| **Name tags** | Small rounded labels above the heads: `YOU` (white tag, black text) and `JESUS` (gold tag, dark text). **A tag is hidden while its owner has a bubble on screen** (the bubble takes its place). It comes back when the bubble fades. |
| **Speech bubbles** | Rounded rectangle with a small down-pointing tail above the speaker. **YOU = white fill, thin dark outline. JESUS = warm cream/ivory fill with a soft gold glow.** Text is black condensed bold caps. **The box appears at its final size** and the text is pre-laid-out, each line centred. Glyphs are revealed left to right at **~45–55 chars/s**, so a bubble is fully typed in **0.2–0.6 s**. It holds, then fades out in ~0.2 s. Lines are 1–2, wrapping only when over ~26 characters. A new bubble in the same panel appears right after the old one fades (0–0.2 s gap). |
| **Counter** (V3 only) | `BLOCKED n` in small grey caps under the header at top-right, in **both panels and kept in sync**. It goes up by 1 on every arrow hit. Rate: ~1 per 0.6 s early, ~1 per 0.3 s later. At the breaking point the top counter turns **red** and freezes at 53. |
| **Focus split** (all) | The divider is **not fixed**. It slides about 0.3 s **before** dialogue to make the speaking panel bigger: top focus ≈ 0.53–0.56, bottom focus ≈ 0.44–0.46, neutral 0.50. See §3.2. |

---

### V1: "WHO REACHES THE DIAMONDS?" (DO IT ALONE / LET HIM MINE), 30.50 s

**Setup.**
- **Top:** dark rock wall at right. YOU (light grey-white) swings a pickaxe in a loop (~0.6 s cycle, rock chips on every strike). Jesus stands idle at left facing YOU. Lighting is cool and dim.
- **Bottom:** warm, amber, lamp-lit. Jesus digs at right with the same rhythm. YOU stands relaxed at left with small idle sways.

| t (s) | Panel | Event | Exact text / action |
|---|---|---|---|
| 0.0 | global | Title band on | **WHO REACHES THE DIAMONDS?** ("DIAMONDS" gold). Pill **DAY 1**. Divider 0.559 (title band pushes it down). |
| 0.0→0.4 | top | YOU bubble types | **"I CAN DO IT ALONE."** |
| 0.0→0.4 | bottom | YOU bubble types (simultaneous) | **"I TRUST YOU, LORD."** |
| 0.4–2.2 | both | Hold. Digging continues in both panels | — |
| 2.2→2.4 | both | Both bubbles fade | — |
| 2.4→2.8 | global | Title slides up and out; panels reflow up | Divider 0.556 → 0.475 (overshoot) → 0.500 by 3.2 |
| 2.8–4.4 | both | Pure parallel action (digging), no text | — |
| 4.4→4.7 | divider | Focus → bottom (0.463) | — |
| 4.6 | pill | **DAY 1 → MONTH 1** | — |
| 4.6→4.8 | bottom | JESUS | **"FOLLOW ME."** (fades 6.0–6.2) |
| 6.2→6.8 | bottom | YOU | **"WHERE ARE WE GOING?"** (fades 7.4–7.6) |
| 7.6→7.8 | bottom | JESUS | **"YOU'LL SEE."** (fades 8.2–8.5) |
| 8.4 | pill | **MONTH 3**. Top panel a step darker, YOU greyer | — |
| 8.4→8.8 | divider | Focus → top (0.534) | — |
| 8.4 | top | Jesus turns to YOU and holds out an open hand | — |
| 8.6→8.8 | top | JESUS | **"LET ME HELP."** (fades 9.6–9.9) |
| 9.2–10.2 | both | **Rock-fall beat.** Top: rocks rain from the ceiling and pile on the floor. Bottom: rocks fall around YOU but **turn into gold sparkles** (protection) | (SFX: crumble/rumble) |
| 9.8→10.2 | top | YOU (still digging, doesn't turn) | **"I'VE GOT IT."** (fades 11.0–11.2). Jesus lowers his hand at 10.0 |
| 11.3 | divider | Neutral 0.500 | — |
| 12.3→12.6 | divider | Focus → bottom | — |
| 12.4 | pill | **YEAR 1**. Top darker, YOU mid-grey | — |
| 12.6→13.0 | bottom | YOU (cheerful) | **"I'M NOT EVEN TIRED."** (fades 14.2–14.5) |
| 14.5 | divider | Neutral | — |
| 16.3→16.5 | divider | Focus → top | — |
| 16.4 | pill | **YEAR 5**. Top much darker, vignette closes in. YOU dark grey, near-silhouette by 19 s | — |
| 16.4→17.0 | top | YOU (still swinging, slower) | **"WHY IS IT SO HARD?"** (fades 18.2–18.5) |
| 18.5→19.1 | divider | Neutral → bottom focus | — |
| 19.0→19.4 | bottom | YOU (to Jesus) | **"YOU NEVER STOP."** (fades 20.2–20.5) |
| 20.4→20.8 | bottom | JESUS | **"I NEVER WILL."** (fades 21.4–21.7) |
| 21.7 | divider | Neutral | — |
| 21.8 | pill | **YEAR 10**. Top almost black; Jesus' own glow is the only light (spotlight around him) | — |
| 22.4 | top | **YOU drops to his knees**, head down, pickaxe gone | — |
| 22.4 | bottom | **Bottom panel dims/desaturates**, bottom-YOU turns grey (pulls attention to the top) | — |
| 22.5→22.8 | divider | Focus → top | — |
| 22.7→23.2 | top | YOU (kneeling) | **"I CAN'T DO IT ALONE."** Longest hold of the video: fades 25.4–25.7 |
| 23.0–25.6 | top | Slow camera push-in (~8%) | — |
| 24.2 | divider | Neutral (both panels have bubbles) | — |
| 24.4→24.6 | bottom | JESUS (digging) | **"ALMOST THERE."** (fades 25.8–26.0) |
| 25.7→26.0 | divider | Anticipation dip to 0.466 | — |
| 25.8 | top | **YOU collapses face-down**, prone | (SFX: low thud) |
| 26.0→26.8 | global | **Full-frame takeover**: divider sweeps 0.47 → 1.0 and the bottom panel is pushed off the bottom | — |
| 26.8–27.4 | full | Jesus walks right to the fallen YOU and stops by the wall | (music tension gap) |
| 27.6 | full | Jesus raises the pickaxe high | — |
| 27.8→28.1 | full | Header "DO IT ALONE" **deletes backwards** letter by letter | — |
| **28.0** | full | **IMPACT.** Pickaxe strikes, white dust flash (~0.15 s), wall bursts, rocks fly. **Glowing cyan diamond pile revealed.** Lighting goes fully warm | **Music's biggest hit** |
| 28.2–28.4 | full | YOU pushes up from the rubble and stands **restored to bright white** (blue tie), left of the diamonds, Jesus at right | — |
| 28.2→29.2 | full | **Caption types** in cream-gold in the header slot | **"HE REACHED THEM FOR HIM."** |
| 29.0→29.4 | global | **Bottom panel slides back up** (divider 0.95 → 0.50) | — |
| 29.4–30.5 | both | **End card.** 50/50 split. **Both panels show the same scene**: YOU + Jesus beside sparkling diamonds. Top header = caption, bottom header "LET HIM MINE". No pill, no bubbles | music outro hits 29.2/29.8/30.2 |
| 30.5 | — | End, no crossfade. The platform loop jumps back to the title | — |

**Line count:** 13 bubbles (top-YOU 4, top-JESUS 1, bottom-YOU 5, bottom-JESUS 4, with one simultaneous pair).
**Pills:** DAY 1, MONTH 1, MONTH 3, YEAR 1, YEAR 5, YEAR 10.

---

### V2: (no title) CARRY IT ALONE / LET HIM CARRY IT, 31.63 s

**Setup.**
- **Top:** a slope rising to the right with a big soft sunset sun and blue/green distant hills. YOU pushes a grey boulder labelled **BILLS** uphill (walk-in-place push). Jesus stands at left facing YOU.
- **Bottom:** the same slope. Jesus pushes the same boulder(s) easily while YOU walks behind relaxed.
- **New labelled boulders drop in from the sky into BOTH panels about 0.2 s before each pill change.** They stack, and labels stay readable.

| t (s) | Panel | Event | Exact text / action |
|---|---|---|---|
| 0.0 | global | **No title band**. Starts straight in the split. Pill **DAY 1**. Divider 0.500. Opening impact SFX 0.0–0.6 | — |
| 0.0→0.6 | top | JESUS (hand out) | **"LET ME CARRY IT."** |
| 0.0→0.6 | bottom | JESUS (simultaneous, same line) | **"LET ME CARRY IT."** (both fade 1.8–2.0) |
| 2.0→2.2 | top | YOU (pushing) | **"I'VE GOT IT."** |
| 2.0→2.2 | bottom | YOU (simultaneous) | **"I BELIEVE YOU."** (both fade 3.2–3.4) |
| 3.4→3.7 | divider | Focus → top (0.562) | — |
| 3.6→4.2 | top | JESUS (2-line bubble) | **"YOU DON'T HAVE TO DO THIS / ALONE."** (fades 5.4–5.7) |
| 4.4–4.6 | both | Boulder **FEAR** drops in and lands next to BILLS | (thud) |
| 4.6 | pill | **MONTH 3** (MONTH 1 is skipped) | — |
| 5.8→6.0 | top | YOU | **"I'M FINE."** (fades 7.2–7.5) |
| 7.5→7.7 | divider | Focus → bottom (0.438) | — |
| 7.6→8.0 | bottom | JESUS | **"CAST IT ALL ON ME."** (fades 9.4–9.7) |
| 9.8→10.2 | bottom | YOU | **"THANK YOU, LORD."** (fades 11.4–11.6) |
| 10.4 | both | Boulder **ANXIETY** drops onto the pile. Sky moves to lavender dusk | — |
| 10.6 | pill | **YEAR 1** | — |
| 11.6→11.8 | divider | Focus → top | — |
| 11.8→12.2 | top | JESUS (reaching) | **"I'M STILL HERE."** (fades 13.4–13.7) |
| 13.8→14.0 | top | YOU (straining) | **"NOT NOW!"** (fades 15.2–15.4) |
| 14.8–15.0 | both | Boulder **GRIEF** drops in | — |
| 15.2 | pill | **YEAR 3**. Top YOU crouches lower; sky deep purple | — |
| 15.5→15.7 | divider | Focus → bottom | — |
| 15.6→16.2 | bottom | JESUS | **"I WILL NEVER LEAVE YOU."** (fades 17.4–17.6) |
| 17.6→17.8 | bottom | YOU | **"I KNOW."** (fades 18.8–19.0) |
| **19.0** | pill | **THE STORM**. **Both panels** go to night with diagonal rain. Rain SFX starts | — |
| 19.1→19.2 | divider | Focus → top | — |
| 19.2 | top | YOU now **crawls on hands and knees** pushing the pile | — |
| 19.2→19.8 | top | YOU | **"I CAN DO THIS MYSELF."** (fades 21.0–21.2) |
| 21.2 | bottom | Lightning flash (white frame flash ~0.1 s) | thunder (inferred) |
| 21.2→21.3 | divider | Focus → bottom | — |
| 21.2→21.8 | bottom | YOU (arms up, frightened) | **"LORD, IT'S TOO MUCH!"** (fades 22.8–23.0) |
| 22.2 | top | Lightning flash | — |
| 23.0→23.4 | bottom | JESUS **raises his right hand to the sky** | **"PEACE. BE STILL."** (fades 24.6–24.8) |
| 23.8–24.0 | bottom | Gold sparkles. **Bottom storm stops**: sky turns warm gold again (the miracle happens in the bottom panel first). Top stays stormy | — |
| 24.8–25.0 | both | Giant boulder **SHAME** slams on top of the pile | deep boom |
| 25.0 | pill | **BREAKING POINT** | — |
| 25.0→26.3 | global | **Partial takeover**: divider slides 0.50 → 0.666. Bottom becomes a dim, desaturated strip about one third high | — |
| 25.8 | top | **YOU collapses**, crushed on knees and elbows under the pile | low rumble |
| 26.4–27.0 | top | Jesus walks right to YOU | — |
| 27.0–28.8 | top | **Jesus kneels and puts both hands on YOU's back/shoulders**, holding him. No dialogue (V2 has no "I can't" line) | music tension gap (28.0–28.8 in V2 time) |
| **29.0** | global | **IMPACT.** Gold-sepia flash. Bottom strip slides away (full frame). **Boulders lift off and fly up**, then crumble into gold dust (29.2–29.6). YOU stands up (29.2–29.4). Header "CARRY IT ALONE" fades out | **biggest hit** |
| 29.8–30.2 | full | Clean sunrise: YOU and Jesus stand together on the hill, no text, slow camera push-in | — |
| 30.2→30.6 | global | Bottom panel slides back up. Header "CARRY IT ALONE" returns. **No answer caption in V2** | — |
| 30.6–31.2 | both | End composition: **both panels identical**. Jesus + YOU walk up the hill with no boulders | — |
| 31.2→31.6 | global | **Crossfade into frame 0** (BILLS boulder fades back in, DAY 1 pill) to make a seamless loop | — |

**Line count:** 15 bubbles (two simultaneous pairs). **Pills:** DAY 1, MONTH 3, YEAR 1, YEAR 3, THE STORM, BREAKING POINT.
**Burden labels in order:** BILLS → FEAR → ANXIETY → GRIEF → **SHAME** (biggest).

---

### V3: "WHO STAYS STANDING?" (FIGHT ALONE / LET HIM SHIELD YOU), 30.00 s

**Setup.**
- **Both panels:** dusk sky (purple-indigo with an orange glow on the horizon) over dark rolling hills. Flaming arrows streak in diagonally from the upper right.
- **Top:** YOU holds a small **round wooden shield** and takes the hits (impact flash on each). Jesus stands idle at left.
- **Bottom:** Jesus holds a large **glowing gold oval shield with a cross**. YOU, at left, bounces in a relaxed "boxer" stance behind him.
- `BLOCKED n` counter top-right in both panels, in sync.
- **Dialogue structure: Jesus says the SAME line in both panels. Top-YOU refuses, bottom-YOU accepts.**

| t (s) | Panel | Event | Exact text / action |
|---|---|---|---|
| 0.0 | global | Title **WHO STAYS STANDING?** ("STANDING" gold). Pill **1 MINUTE**. `BLOCKED 0` both. Divider 0.594 | — |
| 0.0→0.6 | top | YOU | **"I CAN TAKE THE HITS."** (fades 2.4–2.6). Arrow hit at 1.2 (white flash on shield) |
| 0.6, 1.2, 2.0… | both | Arrows hit both shields. Counters 1, 2, 3… | — |
| 2.4→2.8 | global | Title slides out. Divider → bottom focus (0.438 → 0.463) | — |
| 2.6→3.0 | bottom | YOU | **"I TRUST YOU, LORD."** (fades 4.2–4.5) |
| 4.4→4.8 | divider | Focus → top (0.531) | — |
| 4.6 | pill | **10 MINUTES** | — |
| 4.6→5.0 | top | JESUS (hand out) | **"DON'T BE AFRAID."** (fades 5.4–5.6) |
| 5.6→5.8 | top | YOU | **"I'M NOT."** (fades 6.4–6.6) |
| 6.4→6.8 | divider | Focus → bottom | — |
| 6.6→7.0 | bottom | JESUS | **"DON'T BE AFRAID."** (fades 7.4–7.6) |
| 7.6→7.8 | bottom | YOU | **"I WON'T BE, LORD."** (fades 8.2–8.5) |
| 8.4 | pill | **1 HOUR**. Focus → top. Top shield shows cracks | — |
| 8.6→9.0 | top | JESUS | **"DON'T BE TROUBLED."** (fades 9.2–9.5) |
| 9.5→9.6 | top | YOU | **"I'M FINE."** (fades 10.2–10.5) |
| 10.3→10.8 | divider | Focus → bottom | — |
| 10.6→11.0 | bottom | JESUS | **"DON'T BE TROUBLED."** (fades 11.2–11.4) |
| 11.4→11.8 | bottom | YOU | **"I'M AT PEACE."** (fades 12.2–12.4) |
| 12.4 | pill | **5 HOURS**. Focus → top. Top shield now **burning**, arrows stuck in it; sun glow fading | — |
| 12.4→12.8 | top | JESUS | **"COME TO ME."** (fades 13.0–13.3) |
| 13.4→13.8 | top | YOU | **"I'VE GOT THIS."** (fades 14.2–14.4) |
| 14.3→14.7 | divider | Focus → bottom | — |
| 14.4→15.0 | bottom | JESUS | **"I'LL ALWAYS BE WITH YOU."** (fades 15.2–15.4) |
| 15.4→15.8 | bottom | YOU | **"I KNOW, LORD."** (fades 16.2–16.4) |
| 16.4 | pill | **12 HOURS**. Focus → top. **Top YOU drops to one knee** behind the burning shield (16.6). Sky near-night | — |
| 16.6→16.8 | top | JESUS | **"I GIVE YOU PEACE."** (fades 17.2–17.4) |
| 17.4→17.8 | top | YOU (angry) | **"LEAVE ME ALONE!"** (fades 18.2–18.4) |
| 18.3→18.7 | divider | Focus → bottom | — |
| 18.4→18.8 | bottom | JESUS | **"I GIVE YOU PEACE."** (fades 19.2–19.4) |
| 19.4→19.8 | bottom | YOU | **"THANK YOU, JESUS."** (fades 20.2–20.4) |
| 20.4→20.7 | divider | Neutral 0.500 (no dialogue; arrows intensify) | — |
| 21.6 | top | Huge multi-arrow hit | — |
| **21.8** | top | **Shield SHATTERS** into wooden pieces. Pill **1 DAY**. **Top counter turns red and freezes at `BLOCKED 53`.** Focus → top | — |
| 22.0–22.4 | bottom | Bottom counter also stops at 53. **Bottom panel desaturates to grey** (focus to top) | — |
| 22.1→22.2 | top | YOU (kneeling, empty-handed) | **"I CAN'T…"** (fades 24.0–24.2) |
| 24.2→24.4 | divider | Neutral | — |
| 24.4 | top | **YOU is knocked flat face-down** | thud |
| 24.6–25.2 | top | A **volley of labelled flaming arrows** sweeps in: `LIES, SHAME, …ION (partly hidden, likely ACCUSATION), DOUBT, FEAR, TEMPTATION / REGRET, LIES, ANXIETY, FEAR, DOUBT, SHAME` | whoosh |
| 24.9→25.4 | global | **Full-frame takeover** (fast, 0.5 s) with a camera push and motion blur | music re-entry hit 25.2 |
| 25.4–27.8 | full | **Time-freeze**: the arrow volley **hangs in mid-air**. YOU lies prone. Jesus stands at left | — |
| 27.0–27.8 | full | Jesus **steps forward over YOU** into the arrows' path (motion-blurred stride) | music gap |
| **28.0** | full | **IMPACT.** Gold flash. Jesus raises the **glowing gold cross shield**. The arrows **disintegrate into gold sparks** | **biggest hit** |
| 28.2→28.6 | full | JESUS | **"I HAVE OVERCOME THE WORLD."** (fades 29.4–29.6) |
| 28.2→28.6 | full | Header "FIGHT ALONE" deletes backwards | — |
| 28.4→28.6 | full | YOU rises and stands **glowing white** beside Jesus | — |
| 28.6→29.2 | full | **Caption types** (cream-gold) | **"HE STOOD FOR HIM."** |
| 29.0→29.4 | global | Bottom panel slides back up. Pill reappears as **DAY 1** | — |
| 29.4–29.75 | both | **End card**: both panels identical (YOU beside Jesus holding the gold shield). Top `BLOCKED 53` red, bottom `BLOCKED 53` grey | — |
| 29.75→30.0 | global | **Crossfade to frame 0** (title, 1 MINUTE, BLOCKED 0) for a seamless loop | — |

**Line count:** 20 bubbles. **Pills:** 1 MINUTE, 10 MINUTES, 1 HOUR, 5 HOURS, 12 HOURS, 1 DAY (end card: DAY 1).

---

## 2. The formula (template)

### 2.1 Story template (identical arc in all three)

| Act | Name | What happens | V1 (30.5 s) | V2 (31.6 s) | V3 (30.0 s) | **% of runtime** |
|---|---|---|---|---|---|---|
| 0 | **HOOK** | Gold-keyword question title (optional) + opening lines that set the contrast at once (proud line top, trust line bottom) | 0–2.8 | 0–3.4 | 0–2.6 | **~9–11%** |
| 1 | **SETUP** | First time-skip. Jesus' first offer. Bottom shows the trust relationship | 2.8–8.4 | 3.4–10.6 | 2.6–8.4 | **~19%** |
| 2 | **ESCALATION** | 3 more time-skips. Each one: Jesus offers again, top refuses (lines get shorter and angrier), bottom thanks him. Top gets darker/heavier each skip; the burden or enemy grows in both panels, but bottom is unharmed | 8.4–21.8 | 10.6–25.0 (includes THE STORM) | 8.4–21.8 | **~44–45%** |
| 3 | **BREAKING POINT** | Final skip (YEAR 10 / BREAKING POINT / 1 DAY). Shield breaks or YOU kneels; bottom panel desaturates; YOU admits "I CAN'T…". YOU collapses face-down | 21.8–25.8 | 25.0–26.3 | 21.8–24.4 | **~9–13%** |
| 4 | **TAKEOVER + SUSPENSE** | Top panel fills the frame. Jesus crosses to YOU in a quiet music gap (V3 freezes time) | 25.8–28.0 | 26.3–29.0 | 24.4–28.0 | **~7–12%** |
| 5 | **MIRACLE** | Flash on the track's biggest hit. Problem solved by Jesus. YOU stands, colour restored. Header retypes into the answer caption. Optional Jesus closing line | 28.0–29.2 | 29.0–30.2 | 28.0–29.2 | **~4%** |
| 6 | **CONVERGENCE END CARD + LOOP** | Bottom panel returns. Both panels show the same blessed outcome. Hold, then crossfade or hard cut to frame 0 | 29.2–30.5 | 30.2–31.6 | 29.2–30.0 | **~3–4%** |

**Time blocks.** V1 and V3 use **the same block grid**: pill changes at **4.6 / 8.4 / 12.4 / 16.4 / 21.8 s**. Blocks are ~4 s, the 5th is 5.4 s.
V2's grid is 4.6 / 10.6 / 15.2 / 19.0 / 25.0, longer because the storm sub-act carries the final escalation.

### 2.2 Six-step time ladder

| | Step 1 | 2 | 3 | 4 | 5 | 6 (break) | End card |
|---|---|---|---|---|---|---|---|
| V1 | DAY 1 | MONTH 1 | MONTH 3 | YEAR 1 | YEAR 5 | YEAR 10 | (none) |
| V2 | DAY 1 | MONTH 3 | YEAR 1 | YEAR 3 | **THE STORM** | **BREAKING POINT** | (none) |
| V3 | 1 MINUTE | 10 MINUTES | 1 HOUR | 5 HOURS | 12 HOURS | 1 DAY | DAY 1 |

Rules:
- Always 6 pills.
- Roughly geometric growth: each step ×3 to ×10.
- Choose the unit scale to suit the metaphor: battle = minutes/hours, toil = months/years.
- Pills 5–6 may be **named events** in caps instead of durations (`THE STORM`, `BREAKING POINT`).
- Pill text is short: 1–2 words, ≤14 chars.

### 2.3 Labels and title naming

| Slot | Pattern | Examples |
|---|---|---|
| Title (hook) | `WHO <VERB>S THE <GOAL>?` or `WHO <STAYS/…> <STATE>?`. Last word in gold | WHO REACHES THE **DIAMONDS**? · WHO STAYS **STANDING**? |
| Top header | `<VERB> IT ALONE` / `<VERB> ALONE` / `DO IT ALONE` | DO IT ALONE · CARRY IT ALONE · FIGHT ALONE |
| Bottom header | `LET HIM <VERB> [IT/YOU]`, using the **same verb as the task** | LET HIM MINE · LET HIM CARRY IT · LET HIM SHIELD YOU |
| End caption | `HE <PAST VERB> [OBJ] FOR HIM.` (HE = Jesus, HIM = YOU). Directly answers the title question | HE REACHED THEM FOR HIM. · HE STOOD FOR HIM. |
| Burden labels (optional) | One emotional noun per prop, caps: the "weight" or "attack" | BILLS, FEAR, ANXIETY, GRIEF, SHAME · LIES, DOUBT, TEMPTATION, REGRET, ACCUSATION |
| Counter (optional) | `<VERB>ED n` in both panels | BLOCKED 53 |

### 2.4 Dialogue pattern

**Cast voices.**
- **Top-YOU (pride):** short, self-reliant, gets more irritated each time. "I CAN DO IT ALONE." → "I'VE GOT IT." → "I'M FINE." → "NOT NOW!" → "I CAN DO THIS MYSELF." → "LEAVE ME ALONE!" The final line is always a broken admission: "I CAN'T DO IT ALONE." / "I CAN'T…".
- **Top-YOU (strain variant, V1):** "WHY IS IT SO HARD?" in block 5, a complaint before the break.
- **Bottom-YOU (trust):** short, warm, always addresses him: "I TRUST YOU, LORD." · "I BELIEVE YOU." · "THANK YOU, LORD." · "I KNOW, LORD." · "I'M AT PEACE." · "THANK YOU, JESUS." · "I'M NOT EVEN TIRED." · "YOU NEVER STOP." Under pressure (V2 storm) bottom-YOU may cry out "LORD, IT'S TOO MUCH!", and Jesus answers with a miracle line.
- **Jesus:** always calm, short, second person, often a Gospel line or paraphrase. In the top panel he **offers and is refused**. In the bottom panel he **reassures and is thanked**. V3 uses the strongest version: **the same Jesus line is spoken in both panels** and only YOU's reply differs.

**Exchange unit (V3, the tightest version).** About 4 s per time block:
1. top-JESUS offer (~1.0 s)
2. top-YOU refusal (~1.0 s)
3. bottom-JESUS offer, same words (~1.0 s)
4. bottom-YOU acceptance (~1.0 s)

V1 is looser: 2–3 bubbles per block, mostly bottom chat, with one top offer. V2 uses 2 bubbles per block, alternating which panel gets the exchange.

**Bubble metrics (measured).**

| Metric | V1 | V2 | V3 | Rule for the build |
|---|---|---|---|---|
| Bubbles per video | 13 | 15 | 20 | 13–20 |
| Words per bubble | 2–5 (avg 3.4) | 2–7 (avg 3.6) | 2–5 (avg 3.3) | **2–5 words, ≤26 chars per line**; one 2-line bubble allowed |
| Typing time | 0.2–0.6 s | 0.2–0.6 s | 0.2–0.6 s | **≈50 chars/s**, minimum 0.2 s |
| Hold after typing | 0.6–2.4 s | 1.0–1.4 s | 0.2–1.2 s | **~1.0–1.4 s** typical. Breaking line ("I CAN'T…") **2.0–2.4 s** |
| Total on screen | 0.8–2.6 s | 1.4–2.0 s | 0.6–1.8 s | ≈ 0.3 s + 0.35 s/word, clamped to 0.8–2.6 s |
| Effective reading speed | ~2–3 words/s | ~2 words/s | ~3 words/s | 2–3 words/s |
| Gap between bubbles | 0–0.4 s | 0–0.2 s | 0–0.2 s | the next bubble starts as the previous one finishes fading |
| Simultaneous bubbles | opening pair | 2 opening pairs | none | allowed only for the **opening contrast** |

**Bible verses behind the lines.** Jesus' lines are short paraphrases. The setting metaphors are verses too.

| Line / image | Verse (KJV) |
|---|---|
| "FOLLOW ME." (V1) | Matthew 4:19; Matthew 16:24 |
| "YOU'LL SEE." (V1) | John 13:7 ("what I do thou knowest not now; but thou shalt know hereafter"); John 1:39 "Come and see" |
| "LET ME HELP." / "LET ME CARRY IT." | Psalm 55:22 ("Cast thy burden upon the LORD, and he shall sustain thee"); Matthew 11:28–30 |
| "WHY IS IT SO HARD?" (alone) | Matthew 11:30 ("my yoke is easy"); Psalm 127:1–2 ("Except the LORD build the house, they labour in vain") |
| "I NEVER WILL [stop]." | Philippians 1:6; Psalm 121:4 ("he that keepeth Israel shall neither slumber nor sleep") |
| "ALMOST THERE." | Galatians 6:9 ("in due season we shall reap, if we faint not") |
| "I CAN'T DO IT ALONE." | John 15:5 ("without me ye can do nothing"); 2 Corinthians 12:9 |
| Diamonds found in the dark mine / "HE REACHED THEM FOR HIM." | Isaiah 45:2–3 ("I will … give thee the treasures of darkness, and hidden riches of secret places") |
| "I TRUST YOU, LORD." | Proverbs 3:5–6; Psalm 28:7 |
| "YOU DON'T HAVE TO DO THIS ALONE." | Deuteronomy 31:8; Isaiah 41:10; Galatians 6:2 |
| "CAST IT ALL ON ME." | **1 Peter 5:7** ("Casting all your care upon him; for he careth for you") |
| "I'M STILL HERE." | Revelation 3:20 ("Behold, I stand at the door, and knock"); Matthew 28:20 |
| "I WILL NEVER LEAVE YOU." | **Hebrews 13:5** (Deut 31:6) |
| "I CAN DO THIS MYSELF." (pride) | Proverbs 16:18; contrast Philippians 4:13 |
| "LORD, IT'S TOO MUCH!" | Matthew 8:25 ("Lord, save us: we perish") |
| "PEACE. BE STILL." | **Mark 4:39** |
| Jesus kneels and lifts crushed YOU | Psalm 145:14 ("raiseth up all those that be bowed down"); Isaiah 40:29–31 |
| Boulders BILLS/FEAR/ANXIETY/GRIEF/SHAME | Matthew 11:28; Psalm 68:19 ("daily loadeth us with benefits" / "bears our burdens", NIV) |
| Shield vs flaming arrows | **Ephesians 6:16** ("shield of faith … quench all the fiery darts of the wicked"); Psalm 3:3; Psalm 91:4–5 |
| "DON'T BE AFRAID." | Isaiah 41:10; Matthew 14:27 |
| "DON'T BE TROUBLED." / "I GIVE YOU PEACE." | **John 14:27** ("Peace I leave with you … Let not your heart be troubled"); John 14:1 |
| "I'M AT PEACE." | Philippians 4:7 |
| "COME TO ME." | **Matthew 11:28** |
| "I'LL ALWAYS BE WITH YOU." | **Matthew 28:20** |
| "I HAVE OVERCOME THE WORLD." | **John 16:33** |
| "HE STOOD FOR HIM." | Exodus 14:14 ("The LORD shall fight for you"); 2 Chronicles 20:15 |

---

## 3. Scene direction rules

### 3.1 Camera and cuts
- **No hard cuts at all** inside the story. Everything is one continuous take per panel, moved only by layout animations (title slide, focus split, takeover, slide-back) and flashes.
- Each panel uses a **locked-off side-on camera** (2.5D stage, characters in profile/three-quarter, ground line in the lower third).
- **Camera moves are rare and slow:**
  - a slow ~8% push-in on the top panel during the breaking line (V1 23.0–25.6)
  - a fast push with motion blur during the V3 takeover (24.9–25.4)
  - a gentle push on the post-miracle full-frame shot (V2 29.8–30.2)
- Flashes (white, gold or sepia, 0.1–0.3 s) replace cuts at the moments of storm lightning and the miracle.

### 3.2 Focus split (the main "editing" device)
- Before a panel's bubble appears, the divider eases (≈0.3 s, ease-in-out) to **give that panel ~7–12% more height**:
  - V1/V3: 0.463 ↔ 0.534 (±3.5% of H)
  - V2: 0.438 ↔ 0.562 (±6%)
- The move starts **0.1–0.2 s before** the bubble.
- It goes back to **0.50 when nobody speaks** or when both panels have a bubble.
- V3 swaps focus every ~2 s (every exchange). V1 holds one focus for 2–4 s.
- **Before the takeover there is an anticipation dip:** the top first gets slightly *smaller* (0.466, V1 25.7–26.0), then sweeps to full frame.
- **Takeover:** 0.5 s (V3) to 1.0 s (V1).
- **V2 variant:** a 1.3 s partial takeover to 2/3, then full frame only at the miracle.
- **Slide-back** after the miracle: 0.4 s, bottom panel rising from below.

### 3.3 Parallel action (sync between panels)
- Both panels share **the same world, props, time-of-day progression and event timing**. Only who does the work and how it's received differ.
- Both panels change pill at the same moment (there is one shared pill on the divider).
- **Hazards and props appear in both panels at the same frame:** V2 boulders drop into both, V3 arrows fly at both and the counters stay equal, the V1 rock-fall hits both. In the bottom panel the hazard is **harmless**: rocks turn to gold sparkles, arrows flash off the gold shield, Jesus pushes the boulders easily.
- The digging/pushing/blocking loops run at the **same tempo** in both panels, so the screen reads as one rhythm.
- In the bottom panel the work is always done by Jesus, and YOU is calm: standing, walking behind or bouncing. In the top panel Jesus is always present but **idle**, standing at left and facing YOU. He turns and reaches out only when he offers help.

### 3.4 Step-by-step deterioration of the "alone" panel (one step per pill)

| Step | Light / colour | YOU body | Burden / prop |
|---|---|---|---|
| 1 | Normal dusk/cave light, slightly cooler than bottom | upright, working energetically | first burden only |
| 2 | −1 stop | still upright | +1 burden / first cracks |
| 3 | −2 stops; YOU tint starts going grey (V1) | slower, leaning | +1 burden; hazard beat (rock-fall) |
| 4 | −3 stops; sky to purple / lamps dimming | crouched lower | +1 burden; shield burning |
| 5 | near-night; vignette closes in; YOU dark grey (V1) | one knee (V3) / crawling (V2) / slow swings (V1) | storm / heavy damage |
| 6 BREAK | almost black; **only Jesus' glow lights the scene**; bottom panel desaturated to grey | **kneels → collapses face-down** | shield shatters / giant SHAME boulder / volley of labelled arrows |

Meanwhile the bottom panel keeps its warm light the whole time. It only follows the time-of-day shift (V2/V3 dusk), and **dims/desaturates only during the breaking point** to push attention to the top.

### 3.5 Climax staging (identical beats)
1. **Collapse** (YOU face-down) right as the music breaks down.
2. **Takeover** to full frame on the music re-entry.
3. **Quiet approach:** Jesus walks to YOU or steps over him during the 0.8 s music gap. V3 freezes the hazard in mid-air; V2 has Jesus kneel and hold YOU.
4. **The act.** Jesus does the one decisive action the task needed: strikes the wall, raises the shield, lifts the burden. It lands **exactly on the track's biggest hit** (track t = 28.0 s).
5. **Flash** (white dust / gold), then the problem **turns into reward or light**: diamonds revealed, arrows to gold sparks, boulders to gold dust.
6. **YOU rises in 0.2–0.4 s, restored to bright white**, and stands beside Jesus.
7. **Header retypes:** the old label deletes backwards (~0.3 s), then the answer caption types in cream-gold (~0.6–1.0 s). An optional final Jesus verse-line bubble appears (V3: "I HAVE OVERCOME THE WORLD.").

### 3.6 End card composition and loop trick
- 50/50 split again. **Both panels show the identical resolved tableau**: YOU (white, upright) at left and Jesus at right with the reward (diamond pile, gold shield, empty hill).
- Top header = answer caption (V1/V3) or the original header (V2). Bottom header unchanged. Pill hidden (V1/V2) or `DAY 1` (V3, "a new beginning").
- Hold 0.6–1.3 s.
- **Loop:** V2 and V3 **crossfade (0.3–0.4 s) into frame 0**, so a replay starts seamlessly with the title or first line. V1 hard-cuts at the end and relies on the platform loop.
- The music is built so the ending hits flow back into the loud opening (see §4). **The caption answers the title question**, so the replay closes the loop in meaning too.

---

## 4. Audio

### 4.1 What's there
- **No voiceover and no narration.** No speech formants anywhere in the spectrograms; all dialogue is on-screen text. (High confidence.)
- **One music bed shared by all three videos.** Measured:
  - V1 vs V3 waveform correlation is **0.985** at offset −0.003 s, i.e. the same mix.
  - V2 vs V1 is **0.915** at an offset of exactly **+1.000 s**. V2's music starts 1 s late, after an extra opening impact.
  - Integrated loudness: V1 −10.1 LUFS, V2 −9.6 LUFS, V3 −10.1 LUFS. LRA ~5.5 LU. Loud, compressed Shorts mastering with no silence anywhere.
- **SFX are sparse and sit low under the music.** V2 has the most (typing blips, rain, booms). V1 and V3 are almost pure music with a few hits.

### 4.2 The music (inferred from spectrograms; not listened to)
- **Tempo:** onset autocorrelation peaks at 0.33 / 0.66 / 0.99 / 1.32 s. That is a **~91 BPM half-time feel with 8th-note pulse at ~182 BPM**; a bar is ≈2.64 s.
- **Instrumentation guess:**
  - **Intro:** a sustained string/pad chord with vibrato on the upper harmonics, plus a plucked/staccato arpeggio (harp/pizzicato/music-box-like) on 8th notes. Bass is filtered out.
  - **Drop:** full electronic-cinematic beat with heavy sub bass, side-chain-pumped pads (16th tremolo visible at ~250 Hz) and arpeggiated synth/piano over an 8th-note bell/hat figure in the 6–8 kHz band.
- **Mood:** emotional, hopeful, "inspirational trailer / motivational" instrumental. It builds and stays driving. No lyric vocal is evident (medium confidence; a wordless pad/choir layer is possible).

**Track map (track time T; V1/V3: t = T, V2: t = T + 1.0).** Use this as the edit grid.

| T (s) | Music event (RMS) | Visual sync in the references |
|---|---|---|
| 0.0–1.2 | Loud intro chord + arp (−10…−11 dB RMS) | Title + opening bubble pair |
| 1.2–2.0 | Decays | Bubbles hold |
| 2.0–5.3 | Quiet filtered intro (−21…−30 dB), soft 8th plucks | Title leaves (2.4); first time-skip (4.6) |
| **5.4** | **DROP**: full beat, sub in (−7…−10 dB), runs to 24.0 | Block 2 dialogue (no hard sync) |
| 5.4–24.0 | Driving, steady | Escalation blocks (pills at 8.4 / 12.4 / 16.4 / 21.8) |
| **24.0–25.2** | **BREAKDOWN**: energy falls ~10 dB (−14…−22 dB) | "I CAN'T…" hold; V3 YOU knocked flat (24.4); arrow volley (24.6) |
| **25.2** | Re-entry hit, mid-level build (−11…−14 dB) | V3 full takeover + time-freeze (25.2–25.4); V1 collapse + takeover (25.8–26.8) |
| **27.0–27.8** | **Tension gap** (−17…−20 dB) with riser | Jesus approaches YOU / raises pickaxe / steps over |
| **28.0** | **BIGGEST IMPACT** (peak −2 dB RMS at 28.2), full triumphant section | **MIRACLE FLASH** in all 3 (V2 at 29.0) |
| 28.6 / 29.2 / 29.8 / 30.2 | Strong accent hits | Caption typing; bottom slides back (29.0–29.4); end card |
| ~30.5 | Track end (designed to loop into the loud T=0 chord) | Loop |

### 4.3 SFX cue lists (each marked with how it was found)

Methods:
- **[S]** seen directly in a spectrogram.
- **[Δ]** found by subtracting the shared music (V1↔V3 aligned at −65 samples, V2 shifted −1.000 s): energy present in one video but not the other.
- **[I]** inferred from visuals only, too quiet to confirm.

**V1 (mine)**

| t | SFX | Evidence |
|---|---|---|
| 0–25.8 | Pickaxe "chink"/rock-chip hits on strikes (~0.6 s cycle, both panels), very low in the mix | [Δ] periodic small residual bumps every 0.5–0.6 s; [I] |
| 9.2–10.0 | Rock-fall crumble / rumble | [Δ] residual jumps ~12 dB above baseline at 9.2–9.8 |
| 25.8–26.4 | Low body-fall thud / boom as YOU collapses and the takeover starts | [Δ] extra sub energy in V1 vs V3 at 26.0–26.2 (+8…+11 dB) |
| 27.6–27.9 | Pickaxe swing whoosh | [Δ] V1-only high-band energy (+4…+6 dB) |
| 28.0 | Wall-break blast on the music's biggest hit | [S] music hit; [I] blast layered |
| 28.2–30.5 | Diamond sparkle/shimmer | [I] |
| — | No typing sounds detectable | [Δ] nothing extra at bubble times |

**V2 (hill / boulders)**

| t | SFX | Evidence |
|---|---|---|
| 0.0–0.6 | **Opening impact / boom-whoosh** before the music (RMS −5 dB, flux spike) | [S][Δ] |
| every bubble | **Text "blip" typing sound**: short tonal beeps at **~2.2–2.4 kHz**, ~20 blips/s, alternating two pitches. Heard at 0.0–0.6, 2.0–2.4, 3.6–4.3, 5.7–6.0, 7.6–8.0, 9.8–10.3, 11.8–12.2, 13.8–14.0, 15.6–16.2, 17.6–17.8, 19.2–19.8, 21.2–21.8, 23.0–23.4 | [S] clearly visible in the quiet intro (`audio/zoom_v2_typing.png`); [Δ] +7…+20 dB in the 2.0–2.6 kHz band at typing times |
| bubble start | **Pop/"bloop"**: a descending chirp ~1.6 kHz → 0.7 kHz in ~0.1 s as each bubble appears (2.0, 3.55) | [S] |
| 4.4–5.2 | Boulder landing thud (FEAR) / low drone under the intro | [Δ] sub +30…+50 dB vs V1 |
| 10.4, 14.8 | Boulder thuds (ANXIETY, GRIEF) | [I], weak [Δ] |
| **19.0–26.5** | **Rain loop** (broadband hiss 2–10 kHz) | [S] visible noise band; [Δ] +15…+28 dB at 6–10 kHz, exactly from THE STORM pill |
| 21.2, 22.2 | Thunder crack with lightning flashes | [Δ] small high-band peaks; [I] low confidence |
| 23.8–24.0 | Sparkle/shimmer as the bottom storm calms | [I] |
| **25.0–26.8** | **Deep boom + rumble**: SHAME boulder slam and collapse | [S][Δ] sub +17…+28 dB |
| 27.7–29.0 | Wind/riser into the miracle | [Δ] high band +8…+16 dB |
| **29.0** | **Miracle impact** (music's biggest hit) + whoosh of lifting boulders | [S] |
| 29.2–29.8 | Gold-dust sparkle | [I] |
| 31.2–31.6 | Loud hit flowing into the loop restart | [S] |

**V3 (shields / arrows)**

| t | SFX | Evidence |
|---|---|---|
| 0–21.8 | Arrow whoosh + shield "thunk" on hits, intermittent and quiet (clear spots at 2.3, 3.0, 3.7, 4.1–4.4, 5.0, 5.6, 6.9–7.0, 14.2, 16.9) | [Δ] +6…+20 dB in the 6–10 kHz band vs V1 |
| 21.6–21.8 | Shield shatter crack | [I] (not distinct under the music) |
| 24.4–25.2 | Body-fall thud + **arrow-volley whoosh** | [Δ] sub +7…+12 dB vs V1 |
| 25.2 | Time-freeze accent = music re-entry hit | [S] |
| 28.0 | **Gold blast** = music's biggest hit; arrows disintegrate (crackle) | [S] + [I] |
| 29.75–30.0 | Crossfade back to start | — |

### 4.4 Audio rules for the build
1. **One ~30.5 s motivational track** with this exact landmark layout. If you use another track, re-time the visuals to its landmarks, not the other way round:
   - soft intro → drop at ~5.4
   - breakdown at ~24.0
   - re-entry at ~25.2
   - **0.8 s gap at ~27.0–27.8**
   - **biggest hit at ~28.0** = miracle frame
2. No VO. Mix music at about −10 LUFS integrated.
3. SFX layer (≤ −12 dB under music):
   - text blips ~2.3 kHz while typing, plus a pop on bubble appear (V2 style)
   - work loop hits (pickaxe / arrows)
   - prop-drop thuds on each new burden
   - weather beds when the story calls for them (rain 6–10 kHz hiss)
   - a deep boom at the breaking point
   - riser in the gap
   - huge impact + shimmer on the miracle
4. Optional +1 s pre-roll impact (V2 style) if the video opens without a title.

---

## 5. Three new example episodes (same format, new metaphors)

All three use the **V1/V3 music-locked grid** (30.5 s): pills at 4.6 / 8.4 / 12.4 / 16.4 / 21.8, breakdown 24.0, re-entry 25.2, gap 27.0–27.8, **miracle 28.0**, caption 28.2–29.2, slide-back 29.0–29.4, end card to 30.5.
Bubble times are *start → typed* and the bubble fades ~0.2 s before the next one in that panel.
The focus split follows the panel that speaks next (§3.2).

### Episode A: "WHO FILLS THE NET?" (Sea of Galilee at night → dawn)
- **Headers:** top `FISH ALONE` · bottom `LET HIM FISH`
- **Setting:** small wooden boat on a black lake under stars. Hanging lantern on the mast. Mist on the water. Distant shore lights.
- **Props:** rope net, lantern, oars, glowing silver fish.
- **Counter:** `FISH n` in both panels. **Top stays 0** (turns red at the break). Bottom climbs (≈1 per 0.5 s).
- **Top:** YOU hauls up an empty net again and again (net loop ~1.2 s); Jesus sits idle at the stern.
- **Bottom:** Jesus casts on the right side and hauls a shimmering full net; YOU helps happily.
- **Verses:** Luke 5:4–6 ("we have toiled all the night, and have taken nothing… at thy word I will let down the net") · John 21:6, 11 (153 fish).

| t | Panel | Event / line |
|---|---|---|
| 0.0 | global | Title **WHO FILLS THE NET?** ("NET" gold). Pill **1ST CAST**. `FISH 0` both |
| 0.0→0.4 | top | YOU: **"I KNOW THESE WATERS."** |
| 0.0→0.4 | bottom | YOU: **"WHERE SHOULD I CAST, LORD?"** |
| 2.4→2.8 | global | Title slides out |
| 4.6 | pill | **1 HOUR** |
| 4.6→4.8 | bottom | JESUS: **"THE RIGHT SIDE."** |
| 6.2→6.6 | bottom | YOU: **"IT'S SO DEEP THERE."** |
| 7.6→7.8 | bottom | JESUS: **"TRUST ME."** (net comes up full, counter jumps +5) |
| 8.4 | pill | **3 HOURS**. Top lantern dims a stop |
| 8.6→8.8 | top | JESUS (reaching toward the right side): **"TRY THE OTHER SIDE."** |
| 9.2–10.2 | both | **Wave beat**: a big swell rocks both boats. Top: water splashes in. Bottom: the wave breaks into silver sparkles |
| 9.8→10.2 | top | YOU (hauling): **"I'VE DONE THIS FOR YEARS."** |
| 12.4 | pill | **6 HOURS**. Mist thickens on top |
| 12.6→13.0 | bottom | YOU (laughing, net overflowing): **"IT'S TOO HEAVY!"** |
| 16.4 | pill | **MIDNIGHT**. Top lantern sputters; YOU greys |
| 16.4→17.0 | top | YOU: **"WHERE ARE ALL THE FISH?"** |
| 19.0→19.4 | bottom | YOU: **"YOU NEVER RUN OUT."** |
| 20.4→20.8 | bottom | JESUS: **"THERE'S ALWAYS MORE."** |
| 21.8 | pill | **ALL NIGHT**. **Top lantern goes out.** Top counter red `FISH 0`. Bottom desaturates |
| 22.4 | top | YOU drops to his knees in the boat, net in a heap |
| 22.7→23.2 | top | YOU: **"I CAUGHT NOTHING."** (hold to 25.4) |
| 24.4→24.6 | bottom | JESUS: **"LET DOWN THE NET."** |
| 25.8 | top | YOU slumps over the side of the boat |
| 26.0→26.8 | global | Full-frame takeover |
| 26.8–27.8 | full | **Jesus walks on the water** toward the boat (ripples under his feet, music gap) and lays a hand on the net |
| 27.8 | full | Header "FISH ALONE" deletes |
| **28.0** | full | **IMPACT**: dawn flash on the horizon. The net heaves up **bursting with glowing fish**. Top counter rolls 0 → **153** |
| 28.2→29.2 | full | Caption **"HE FILLED IT FOR HIM."**. YOU stands up, white again, beside Jesus |
| 29.0→29.4 | global | Bottom slides back. End card: both boats full at sunrise, `FISH 153` both |
| 29.75→30.0 | global | Crossfade to frame 0 (optional) |

### Episode B: "WHO CROSSES THE CANYON?" (red-rock canyon, V2-style storm variant)
- **Headers:** top `BUILD IT ALONE` · bottom `LET HIM BUILD IT`
- **Setting:** two red sandstone cliffs at golden hour, a deep shadowy gorge, a hawk circling, dust haze.
- **Props:** wooden planks, rope railings, hammer. **Planks are labelled** with what YOU tries to cross on: `SAVINGS`, `HARD WORK`, `GOOD DEEDS`, `REPUTATION`, `WILLPOWER` (top). Bottom Jesus lays plain planks and they hold.
- **Top:** each new plank YOU nails cracks and falls into the gorge on the next pill. Jesus waits at the cliff edge.
- **Bottom:** Jesus hammers planks steadily; YOU walks out behind him.
- **Verses:** John 14:6 ("I am the way") · 1 Timothy 2:5 · Isaiah 43:2.

| t | Panel | Event / line |
|---|---|---|
| 0.0 | global | Title **WHO CROSSES THE CANYON?** ("CANYON" gold). Pill **DAY 1** |
| 0.0→0.4 | top | YOU: **"I'LL BUILD MY OWN WAY."** |
| 0.0→0.4 | bottom | YOU: **"SHOW ME THE WAY, LORD."** |
| 2.4→2.8 | global | Title slides out |
| 4.4–4.6 | both | Plank **SAVINGS** placed (top) / plain plank (bottom) |
| 4.6 | pill | **WEEK 2** |
| 4.6→5.0 | top | JESUS: **"I AM THE WAY."** |
| 5.6→5.8 | top | YOU: **"I'M ALMOST ACROSS."** |
| 6.6→7.0 | bottom | JESUS: **"I AM THE WAY."** |
| 7.6→7.8 | bottom | YOU: **"I'LL FOLLOW YOU."** |
| 8.4 | pill | **MONTH 6**. Top plank SAVINGS cracks and drops into the gorge |
| 8.6→9.0 | top | JESUS: **"WALK WITH ME."** |
| 9.4→9.6 | top | YOU (nailing HARD WORK): **"NOT YET."** |
| 10.6→11.0 | bottom | JESUS: **"WALK WITH ME."** |
| 11.4→11.8 | bottom | YOU: **"I'M RIGHT BEHIND YOU."** |
| 12.4 | pill | **YEAR 2**. HARD WORK falls; YOU nails GOOD DEEDS + REPUTATION |
| 12.4→12.8 | top | JESUS: **"LET ME FINISH IT."** |
| 13.4→13.8 | top | YOU: **"I'VE GOT THIS."** |
| 14.4→15.0 | bottom | JESUS: **"IT IS FINISHED."** (bottom bridge complete; YOU steps onto the far half) |
| 15.4→15.8 | bottom | YOU: **"THANK YOU, JESUS."** |
| 16.4 | pill | **THE WINDSTORM**. Both panels: red dust gale, ropes whip. Bottom bridge holds steady |
| 16.6→16.8 | top | JESUS: **"HOLD ON TO ME."** |
| 17.4→17.8 | top | YOU (clinging to WILLPOWER plank): **"LEAVE ME ALONE!"** |
| 18.4→18.8 | bottom | YOU: **"LORD, THE WIND!"** |
| 19.4→19.8 | bottom | JESUS (hand raised; the gale drops to a breeze): **"I'VE GOT YOU."** |
| 21.8 | pill | **BREAKING POINT**. The whole top bridge **snaps**; YOU dangles from the cliff-edge rope. Bottom desaturates |
| 22.1→22.2 | top | YOU: **"I CAN'T…"** (hold to 24.0) |
| 24.4 | top | Rope slips; YOU drops onto a narrow ledge, face-down |
| 24.9→25.4 | global | Fast full-frame takeover; **falling planks freeze mid-air** |
| 27.0–27.8 | full | Jesus steps off the cliff edge onto **nothing**; the air holds him |
| **28.0** | full | **IMPACT**: gold flash. A **glowing wooden cross beam** swings down and spans the gorge as the bridge; the frozen planks turn to gold dust |
| 28.2→28.6 | full | JESUS: **"I AM THE WAY."** (optional closing line) |
| 28.6→29.2 | full | Caption **"HE BECAME THE BRIDGE."**. YOU climbs up and stands, white, at Jesus' side on the cross-bridge |
| 29.0→29.4 | global | Bottom returns. End card: both panels, YOU + Jesus standing on the far cliff at sunset. Pill **DAY 1** |
| 29.75→30.0 | global | Crossfade to frame 0 |

### Episode C: "WHO MAKES IT THROUGH?" (desert crossing)
- **Headers:** top `WALK IT ALONE` · bottom `LET HIM LEAD YOU`
- **Setting:** endless dunes under a white-hot sun, heat shimmer, cracked salt flat, a far mirage, bleached rocks.
- **Props:** leather canteen, wooden staff, a **water meter** `WATER 100%` in both panels. Top drains ~2% per second; bottom stays 100% because Jesus refills it from his hand.
- **Top:** YOU trudges forward (walk cycle into the wind) with Jesus pacing beside him unasked.
- **Bottom:** Jesus walks ahead with a staff, YOU follows sipping water, and **little green shoots** spring up in Jesus' footprints.
- **Verses:** Isaiah 43:19 ("rivers in the desert") · John 4:14 · John 7:37–38 · Exodus 17:6.

| t | Panel | Event / line |
|---|---|---|
| 0.0 | global | Title **WHO MAKES IT THROUGH?** ("THROUGH" gold). Pill **DAY 1**. `WATER 100%` both |
| 0.0→0.4 | top | YOU: **"I KNOW THE WAY."** |
| 0.0→0.4 | bottom | YOU: **"LEAD THE WAY, LORD."** |
| 2.4→2.8 | global | Title slides out |
| 4.6 | pill | **DAY 3**. Top `WATER 82%` |
| 4.6→4.8 | bottom | JESUS: **"DRINK."** (offers canteen) |
| 6.2→6.6 | bottom | YOU: **"IT NEVER RUNS DRY!"** |
| 7.6→7.8 | bottom | JESUS: **"IT NEVER WILL."** |
| 8.4 | pill | **DAY 7**. Top `WATER 60%`; sun harsher |
| 8.6→8.8 | top | JESUS (holding out cupped water): **"TAKE THIS WATER."** |
| 9.2–10.2 | both | **Dust-devil beat**: a whirlwind sweeps both panels. Top: YOU staggers. Bottom: the whirlwind breaks into sparkling droplets |
| 9.8→10.2 | top | YOU: **"I HAVE MY OWN."** (shakes canteen, a few drops) |
| 12.4 | pill | **DAY 14**. Top `WATER 35%`; YOU tint greying |
| 12.6→13.0 | bottom | YOU (beside a sprouting palm): **"IT'S GROWING HERE!"** |
| 16.4 | pill | **DAY 30**. Top `WATER 9%`; vultures circle |
| 16.4→17.0 | top | YOU: **"WHY IS IT SO FAR?"** |
| 19.0→19.4 | bottom | YOU: **"YOU KNOW EVERY STEP."** |
| 20.4→20.8 | bottom | JESUS: **"FOLLOW ME HOME."** |
| 21.8 | pill | **DAY 40**. Top meter red **`WATER 0%`**; sandstorm haze; canteen dropped. Bottom desaturates |
| 22.4 | top | YOU falls to his knees in the sand |
| 22.7→23.2 | top | YOU: **"I CAN'T GO ON."** (hold to 25.4) |
| 24.4→24.6 | bottom | JESUS: **"ALMOST HOME."** |
| 25.8 | top | YOU collapses face-down; sand blows over him |
| 26.0→26.8 | global | Full-frame takeover |
| 26.8–27.6 | full | Jesus walks to YOU through the sandstorm and **lifts his staff** |
| 27.8 | full | Header "WALK IT ALONE" deletes |
| **28.0** | full | **IMPACT**: Jesus strikes the rock. A **spring bursts out** (bright cyan water), the sandstorm clears to blue sky, palms spring up in a ring |
| 28.2–28.4 | full | Water splashes YOU's face; he rises, white again. Meter refills 0 → 100% |
| 28.2→29.2 | full | Caption **"HE BROUGHT HIM THROUGH."** |
| 29.0→29.4 | global | Bottom returns. End card: both panels at the same oasis, YOU + Jesus by the spring |
| 30.5 | — | Hard end (V1-style) |

**Why these generalise.** Each keeps the same pieces:
- one verb shared by the task and both headers
- a goal object for the title and caption
- a six-step time ladder
- a hazard beat at ~9.2 s that is harmless in the bottom panel
- a step-by-step drain on the top (light, posture, meter or counter)
- a collapse plus "I CAN'T…" at pill 6
- a takeover, a gap approach, a miracle on the 28.0 hit, a "HE ___ FOR HIM." caption, and a convergence end card

---

## 6. Build checklist (paste into the prompt)

1. **Canvas and layout:** 1080×1920. Two stacked panels and a shared divider with a centred pill. Optional title band for 0–2.4 s, sliding out 2.4–2.8. All layout changes are eased tweens of `dividerY` (0.0 top → 1.0 bottom).
2. **Timeline-driven:** events of type `title | header | pill | bubble | split | action | light | fx | camera | caption | layout | endcard | audio`. See `v1_timeline.json`.
3. **Bubbles:**
   - box at final size, glyphs revealed at 50 chars/s, hold, 0.2 s fade
   - YOU = white, JESUS = cream with gold glow
   - hide the speaker's name tag while the bubble shows
4. **Focus split:** divider moves to 0.534 (top speaks) / 0.463 (bottom speaks) / 0.500 (neutral), 0.3 s ease, 0.15 s before the bubble.
5. **Parallel sync:** the same props, hazards and time-of-day in both panels. Bottom hazards are harmless. Counters are equal until the break.
6. **Deterioration ladder** on the top panel per pill (light −1 stop per step, YOU tint toward grey, posture lower). Bottom desaturates at pill 6.
7. **Climax:**
   - collapse at ~25.8 (or 24.4)
   - anticipation dip, then takeover to full frame
   - Jesus approaches during the 27.0–27.8 music gap
   - **miracle flash on the 28.0 hit**
   - YOU restored to white
   - header backspace, then gold caption typing
8. **End:** bottom slides back (29.0–29.4). Both panels identical. Hold, then crossfade to frame 0 (29.75–30.0) for a seamless loop.
9. **Audio:** shared motivational track mapped as in §4.2, no VO, quiet SFX layer (blips, work hits, thuds, rain, boom, riser, impact, shimmer).
