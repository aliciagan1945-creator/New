# MASTER PROMPT: "ALONE vs LET HIM" split-screen faith Shorts (three.js, 2.5D, 1:1 replica)

Paste this whole file into your code agent (Claude Code / Gemini / Antigravity).

**Attach these with it:**
- the 3 reference videos
- `faith-ref/analysis/key_frames/` (12 measured reference boards)
- `faith-ref/analysis/VISUAL_SPEC.md`, the full measured look and motion spec
- `faith-ref/analysis/SCRIPT_STRUCTURE.md`, the full shot-by-shot timelines, all dialogue, the audio map and 3 new episodes
- `faith-ref/analysis/v1_timeline.json`, a machine-readable V1 timeline

This prompt is the build order. The two spec files hold every measurement behind it. If anything here is ambiguous, the spec files win, and the reference frames win over everything.

---

## 0. MISSION

Build a deterministic **three.js (r160+) engine** that renders vertical **1080×1920, 30 fps, ~30.5 s** Shorts that are a **one-of-one replica** of the reference style.

- **No Blender, no AI video, no stock footage.** Everything is code.
- Render headless: Playwright + Chromium steps frame index → time, captures each frame, then ffmpeg encodes `-c:v libx264 -crf 16 -pix_fmt yuv420p -r 30` and muxes the audio.
- The same input must always give the same frames. Use seeded random numbers.
- An episode is **one JSON file** (`episode.json`, §11). The engine never changes between episodes.

**Before anything else:** render 6 stills and stop for approval. The stills are frame 0, t = 5 s, 12 s, 22.5 s, 28.3 s and 30 s. Match them side by side against `key_frames/01, 03, 04, 05`.

---

## 1. THE FORMAT IN ONE PARAGRAPH (what the viewer sees)

A vertical screen is split into **two stacked panels showing the same task at the same moment**.

- **TOP = "`<VERB> ALONE`"** (DO IT ALONE / CARRY IT ALONE / FIGHT ALONE). The white stickman **YOU** struggles alone while **JESUS** stands idle at the left, waiting, and offers help that YOU keeps refusing.
- **BOTTOM = "`LET HIM <VERB>`"** (LET HIM MINE / LET HIM CARRY IT / LET HIM SHIELD YOU). Jesus does the work while YOU follows, relaxed and trusting.
- A gold-keyword **hook title** asks "**WHO <VERB>S THE <GOAL>?**".
- A **time pill** on the divider jumps time **6 times** (DAY 1 → MONTH 1 → MONTH 3 → YEAR 1 → YEAR 5 → YEAR 10).
- All dialogue is **typed speech bubbles**. There is **no voiceover**.

The top panel loses light, colour and posture with each pill. At the last pill YOU says "**I CAN'T DO IT ALONE.**" and collapses face-down. Then:
1. The top panel **takes over the full frame**.
2. Jesus walks over during a silent gap in the music.
3. On the music's biggest hit (**t = 28.0 s**), a **white flash miracle** solves the task.
4. YOU stands up, restored to white.
5. The top header backspaces and retypes as a gold answer caption: "**HE REACHED THEM FOR HIM.**"
6. The bottom panel slides back and **both panels show the same happy ending**.
7. The video loops into frame 0.

---

## 2. RENDERING MODEL: 2.5D (verdict from frame-by-frame measurement)

- **Flat 2D characters and props in a layered, depth-blurred, glow-lit 3D stage, shot by a locked-off camera.**
- There are **no outlines** on characters. The faint dark ring and bright rim seen in the video are YouTube sharpening, not art. Do not draw them.
- There are **no cast shadows** and no parallax drift.
- The life of the frame comes from four things: snappy pose-to-pose action loops, typewriter bubbles, a "breathing" divider, and a slow grade drift.

**three.js setup:**
- `WebGLRenderer({antialias:true})`, `outputColorSpace = SRGBColorSpace`, `toneMapping = ACESFilmicToneMapping`, exposure 1.0.
- **Two panels = two `Scene`s + two cameras**, drawn into their rectangles with `setScissorTest(true)` + `setScissor` / `setViewport`.
  - Each camera is a `PerspectiveCamera(fov = 18°, aspect = panelW/panelH)` at z = 30, looking at the stage centre.
  - A **fixed vertical FOV** gives the measured behaviour for free: when the divider moves, **everything in a panel scales uniformly about the panel centre in proportion to panel height**.
- **All materials are unlit** (`MeshBasicMaterial` with `CanvasTexture` maps, `transparent:true`).
  - "Lighting" = a per-panel **tint multiplier** (`material.color`), additive glow sprites (`AdditiveBlending`, `depthWrite:false`), and bloom.
- **Depth layers** (camera at z = +30; scale each plane by (30 − z)/30 so it fills the frame):

| z | Layer | Build |
|---|---|---|
| −40 | sky / far wall gradient | ShaderMaterial (vertical gradient + radial glow) |
| −30 | sun disc, far mountains | CanvasTexture, **pre-blurred 6–8 px** (canvas `filter: blur()` at 1080p) |
| −20 | mid hills, tunnel back wall, rock masses | CanvasTexture, blur 3–4 px |
| −8 | lamps, haze, glow sprites | Sprite + radial gradient, additive |
| 0 | ground / floor band, boulders, diamonds, shields | CanvasTexture, crisp (0–1 px) |
| +0.5…+2 | characters: **each limb is its own plane**, z-sorted per pose | MeshBasicMaterial, color = panel tint |
| +4 | particles (rock chips, rain, embers, sparkles, foreground bokeh) | instanced quads / Points |

- **Post**, per panel:
  - `UnrealBloomPass(strength 0.55, radius 0.45, threshold 0.80)`. Use **0.9** in Jesus-lit panels, **0.15** in dark ALONE panels, and **1.0** for 30 f after the miracle, easing to 0.6.
  - **Per-panel vignette**: corners at 0.50–0.60 of centre brightness, smoothstep 0.35 → 1.05 of the half-diagonal, and the bottom 12 % of each panel darker.
  - **No film grain, no paper texture.** It is clean vector with painterly soft backdrops.
- **UI layer**: one 2D canvas overlay composited last, in screen space. It holds the title, labels, divider, pill, tags, bubbles, counter and caption. **The UI never scales with the panels.** Tags and bubbles follow the *projected* head position of their character, but their size is constant.
- **Font**: **Anton**, all caps, for every text element (fallback Oswald 700, then Bebas Neue). Run `await document.fonts.load('40px Anton')` before frame 0.

---

## 3. FRAME LAYOUT (sizes are fractions of H = 1920 and W = 1080)

| Element | Spec |
|---|---|
| **Title band** (0–2.4 s only) | Full width, y 0 → 0.11 H. Fill #07040a → #0f0d13. Text cap height 0.033 H, width ≈ 0.81 W, centred at y ≈ 0.057 H. White #f6f5f6 with the **goal word in gold #f4da87** (highlight #fff3ae) and a soft gold glow (blur 8 px, 35 %). |
| **Panel label** | White Anton, cap 0.027 H, centred, soft shadow (0 2 6 px #000 at 50 %). Top label ≈ 0.03 H below the top panel's edge. Bottom label ≈ 0.014 H below the divider. Labels ride the panel edges and do not scale. |
| **Divider** | Full-width white line, 0.0023 H thick (≈4 px at 1080p), with a 1 px dark #0e0500 edge on each side and a soft glow of ±9 px. |
| **Time pill** | Centred on the divider. Height 0.036 H, fully rounded. Fill navy **#0a0f24**, **2 px gold border #f4da87** plus a 1 px black outer stroke. Gold text, cap 0.015 H. Padding 0.033 W per side; width fits the text. |
| **Counter** (optional, e.g. "BLOCKED n") | Right-aligned at x 0.93 W, ≈0.07 H below the panel top. Cap 0.014 H, #cfd3f0 at 85 %. Present in **both** panels with equal counts. Turns **red #d9605a** (top only) at the break. |
| **Safe area** | Text ≥ 0.03 W from the sides. Action within 0.08–0.92 W. |

### 3.1 THE BREATHING DIVIDER: the core editing device. There are no cuts.

`dividerY` is a fraction of H; it is the top panel's bottom edge.

| State | dividerY |
|---|---|
| Intro with title band | **0.559** |
| Nobody speaking, or both speaking | **0.500** |
| **Top** panel speaking (top grows) | **0.536** (V2 variant 0.562) |
| **Bottom** panel speaking (bottom grows) | **0.463** (V2 variant 0.438) |
| Anticipation dip just before the takeover | 0.466 |
| Takeover | → **1.00** (V2 variant: hold 0.666 first, then 1.00) |
| End card | 0.500 |

- **Swing**: sine ease-in-out, **12–14 f** for a full swing and 7–9 f for a half swing. It **starts 2–4 f (≈0.1–0.15 s) before** the speaker's bubble pops, and returns to 0.50 when nobody speaks.
- **Title exit** (2.4–2.8 s): the title band and the whole layout slide **up** together with ~6 f of vertical motion blur. The divider springs 0.559 → **0.477 (overshoot)** → 0.500, settled by ≈3.1 s (~17 f).
- **Takeover**: the divider accelerates down (ease-in quad) and pushes the bottom panel off the bottom edge in **~12 f**. The squeezed panel keeps rendering, with the pill riding the divider until it exits.
- **Return**: the bottom panel slides up from the bottom edge to 0.50 in **9–12 f** (ease-out cubic).

---

## 4. CHARACTERS (sizes in PH = the height of the panel the character lives in)

### 4.1 "YOU": white stickman, flat, no outline, no face

| Part | Spec |
|---|---|
| Height | **0.535 PH**, head top to feet |
| Head | Circle, **D = 0.106 PH**. Fill #f4f5f8 (#fdf9ef in warm light). An **inner shade disc #c8ccd8**, 0.80 D, offset **0.14 D toward the back** of the head and 0.08 D down, clipped to the head. This leaves a **lit crescent** on the facing side and top. **No eyes, no mouth.** |
| Neck | 0.01 PH gap between the head and the torso |
| Torso | Rounded capsule, 0.036 PH wide, 0.195 PH long |
| **Tie** | Thin tapered stripe on the **front edge** of the torso, the top 55 % of its length, max width 0.008 PH tapering to a point. Colour **#2f62b8** (#3c82e6 in bright scenes). |
| Limbs | Capsules with round caps, **0.028–0.033 PH** thick. Arm 0.18 PH (2 equal segments), leg 0.23 PH (thigh 0.115 + shin 0.115). Hands and feet are just the capsule ends. Far-side limbs are 6 % darker (#e6e7ec). |
| Glow | Lit panels only: an additive blurred copy of the silhouette, radius 0.02 W, opacity 0.35. Off in dark panels. |
| Name tag | White pill (≈83×45 px at 1080p), radius 12 px, 1 px #222 outline, black Anton "YOU", cap 0.016 H. Sits 0.01 H above the head. |

### 4.2 "JESUS": faceless, flat, no outline

| Part | Spec |
|---|---|
| Height | Same as YOU (0.53–0.55 PH). Robe hem at 0.80 of his height; white capsule legs #f2f0ec below. |
| Face | The same white head circle, but the visible **face window is plain white #ffffff with no features**, cut out of the front ~45 % of the head. |
| Hair | A large brown **hood-like mass** from the crown, falling behind the head to the shoulders: 0.17 PH below the crown, 1.25 × head D wide, with a slight outward curl at the bottom. Fill **#6b492b** (lit) / **#5a381e**. Add 2–3 lighter strand curves #8a6040. |
| Beard | A dark brown **#56361e wedge** over the lower 45 % of the face window, from under the ear to the chin, top edge slightly concave. The chin pokes 0.01 PH below the head circle. |
| Robe | Red **#bd2222** (shade #a21b1a), an A-line trapezoid with a 0.18 PH hem and a flared back edge. Add 2–3 dark **fold strokes #7a1210** on the back half. Sleeve = red capsule; forearm and hand = white. |
| Undergarment | A **cream #f6ebe4 vertical panel** down the front quarter of the robe |
| Belt | Gold **#eaab5f** band, 0.009 PH, at 0.42 of his height, with a short hanging tie end |
| **Halo** | A **thin gold ellipse ring, outline only**: stroke 0.006 PH, 1.15 D wide × 0.28 D tall, floating 0.03 PH above the crown. Colour #f0c75e with a 6 px yellow glow at 50 %. |
| Aura | WITH panel: a warm additive radial glow behind him, radius 0.35 PH, #ffcf80 at 25–35 %. **He is the light source of the bottom panel.** |
| Name tag | A **gold gradient pill** #f5da91 → #ebd489 (highlight #fdf0b5), ≈117×45 px, with a soft gold glow (blur 10 px, 45 %). Black "JESUS". It sits right on top of the halo. |
| Placement | ALONE panel: stands **left** (x 0.08–0.30 W) facing right toward YOU, hands folded at the belt, idle until the climax. He turns and holds out an open palm only when he offers help. WITH panel: works **right** (x 0.55–0.75 W) while YOU follows on the left (x 0.20–0.35 W). |

**Speaking rule:** **the speaker's name tag fades out over 3 f just before their bubble pops** and fades back in 3 f after the bubble is gone.

### 4.3 Rig

Each character is a hierarchy of `Group`s: pelvis → torso → neck → head, plus shoulder → upper arm → forearm and hip → thigh → shin. Every part is a plane with a canvas texture, pivoted at its joint.

**Pose library (keyframed angle sets):** idle, swing raise / top / strike / impact, push lean, strain, walk A/B/C/D, bounce-walk, offer palm, folded hands, kneel, prone collapse, rise, hold shield, raise tool overhead.

Interpolate pose-to-pose with per-segment easing (§6).

---

## 5. LOOK: LIGHT, COLOUR, TEXTURE, AND HOW IT CHANGES OVER TIME

**Principle:**
- **The WITH panel is lit by Jesus**: a warm amber aura, a glowing gold shield or lamp-lit tunnel, with bloom on the whites.
- **The ALONE panel starts in normal scene light and loses light at every pill**: warm → neutral → cold blue-black.
- The YOU in the ALONE panel fades with it.

**ALONE panel deterioration ladder** (one step per pill; ramp each change over ~1.5 s):

| Pill | Light / colour (V1 measured) | YOU tint | YOU body | Burden |
|---|---|---|---|---|
| 1 | normal, slightly cooler than the bottom; bg #2c211c, L45 | #afb2bb | upright, energetic | first burden |
| 2 | −1 stop | #afb2bb | upright | +1 burden / first cracks |
| 3 | −2 stops | #9ba0a9 | slower, leaning | hazard beat (rock-fall, new boulder) |
| 4 | −3 stops, sky to purple, lamps dimming | grey | crouched lower | +1 burden, shield burning |
| 5 | near night, vignette closing in, lamps out; bg #111012 | **#343c43** → #21262e | slow, small swings (20 f cycle) / crawling | storm / heavy damage |
| 6 BREAK | almost black **#0c0c11**; **only Jesus' faint spotlight** (#2a2a33, r 0.4 PH) | **#1a1d24** (ghostly) | **kneels → collapses face-down** | shield shatters / giant final boulder / labelled volley |

- **The WITH panel stays warm the whole time.** It follows only the time-of-day shift.
- At pill 6 the WITH panel **dims to ~50 %** over 15 f (L89 → 46), and the YOU in it turns grey (#7a7a82), to push attention to the top.

**Per-set palettes (measured hex):**
- **Mine, WITH panel**:
  - glow centre #b6804a, wall #59442f, edges #442b13, floor #302416
  - lamp #fbe385, lamp glow #ffb85a
  - rock blobs #4a3826 / #6b5038 / #3a2b1e, cracks #150c06
- **Mine, ALONE panel**:
  - walls #251b14, interior #3d342f, dug void #1a181f, floor #141215
  - → #111012 → #0c0c11
- **Mine, after the miracle**: tunnel #bc9f7b → #c9b18e (bright warm haze), walls #4d3521; diamonds #cbf1ff / **#a1e0fb** / #5fb4e8 with a cyan glow.
- **Hill, warm**:
  - sky #4c3b31 → #715644 → #7f6149, sun #d9c090
  - far mountains #374366, near ridges #4e6a55
  - earth #312715 → #040200, grass rim #7db35a
  - boulders #90959d → #626869 with a **#2a2c30 outline** (boulders are the only outlined objects)
- **Hill, ALONE dusk → storm**: #3e302c → #141019 → storm #06070c → #0f0f19.
- **Dusk battlefield**:
  - sky #0b0e20 → #1a1b39 → #242547 → #4f3042 (horizon) with a warm horizon glow #c8603a at the right, faint stars
  - gold shield #feebbf → #f1d48f → #c2973f with a glow #ffd27a at 55 %
- **Depth blur**: far 6–8 px, mid 3–4 px, ground and characters crisp.
- **Glows** (additive): Jesus aura 0.35 PH, lamps 0.12 PH, gold shield 1.6× its size, diamonds 0.25 PH, sun 0.3 PH. Lamps flicker ±6 % at a random 4–8 Hz.

---

## 6. MOTION (30 fps; the "smooth as the reference" rules)

- **General feel**: pose-to-pose and snappy on fast actions (2 f moves, 2–4 f holds, ease-out into impacts); smooth ease-in-out on slow actions.
- **Nothing ever freezes.** Idle = torso breathing scale ±1.5 % over a 60 f period, plus a head bob of ±0.003 PH.
- **The world never moves in normal beats.** The camera is locked; walks and pushes are **in place** (treadmill).

| Action | Timing |
|---|---|
| **Tool swing** (pickaxe) | **10 f cycle**: raise 2 f (tool rotates ~120° back) → top hold 2 f (torso −5°) → strike 2 f (torso +8°) → **impact + hold 4 f**, with 2 px recoil on impact+1. **Chips + dust spawn on the impact frame.** Both panels swing **in sync**. ALONE YOU slows to a **20 f** cycle with a 70° arc at pill 5 and stops at pill 6. Jesus keeps 10 f. |
| Rock chips | 4–7 irregular pentagons, 0.012–0.025 PH, burst at 0.6–1.2 PH/s mostly down and out, gravity 2.5 PH/s², spin ±360°/s, life 15–20 f. Dust puff: 0.08 PH blurred disc at 30 % opacity, growing 1 → 1.6× and fading over 15 f. |
| Push / strain | In place, **30 f per stride**. Lean 30–35° (→ 50° → crawl → flat as burdens pile up). Strain jitter ±1 px at 15 Hz. The burden stack jiggles ±1 px in step. |
| Walk | In place, **32 f per stride**, legs ±22°, arms ±15° in counter-phase, bob 0.006 PH at 2× stride frequency. Confident bounce-walk: 24 f, ±28°, bob 0.01 PH. |
| Hazard rhythm (arrows) | One every **20 f** in both panels, crossing in 4–5 f on a path ~25° below horizontal. On impact: a 4 f white flash, 8–12 embers, counter +1, panel jolt +0.009 H for 2 f then settling over 4 f, and the ALONE YOU recoils 0.02 PH. |
| New burden drop | Falls 8–10 f (ease-in), lands with a squash to 0.9 y, 1–2 small bounces, dust puff. It lands in **both** panels ≈0.2 s before a pill change. |
| Kneel | 12–15 f ease-in-out. Tremble ±1 px at 6 Hz while held. |
| Collapse | 10–12 f ease-in fall + 2 f settle. Ends prone, face-down, knees bent with feet up, one arm forward. Lies still ~1 s. |
| Jesus approach | A calm 32 f stride across ~0.3 W over ~1.2 s. The framing re-centres (truck ~0.15 W over 15 f). |
| Jesus' decisive act | Tool overhead in 8 f, **striking on the flash frame** (or kneel + hand on YOU in 15 f, or shield raised in 6 f). |
| YOU rises | Prone → standing in **~10 f**, ease-out-back with a slight overshoot. His tint snaps back to bright white #fdf9ef with glow. |
| Lightning | 1 f spike (+55 lum), decaying over 6 f |
| Gold dissolve | Burdens burst into ~150 tiny gold squares (#f3dca0, 2–4 px) drifting up and out at 0.1–0.3 PH/s and fading over 40 f |

---

## 7. TEXT ANIMATION AND UI (measured)

### 7.1 Speech bubbles

**Shape:**
- Rounded rectangle, radius ≈ 0.017 W, 1.5 px #1e1e1e outline, drop shadow 0 3 6 px at 35 %.
- Tail: a downward isosceles triangle (≈24×24 px) under the bubble at the speaker's head x, offset toward the centre.
- One line = 0.041 H tall, two lines = 0.073 H.
- Text is near-black #111 Anton, cap **0.020 H**, centred.
- The bubble sits ≈0.03 H above the speaker's head and may reach 0.015 W from the frame edge.

**Colours:**
- **YOU bubble**: white #fefcfc.
- **JESUS bubble**: cream **#fdf5df** with a **gold outer glow** (blur 12 px, #ffd98a at 55 %).

**Animation:**
- **Pop-in, 4 f**: scale 0.05 → 0.8 → **1.08** → 1.03 → 1.00 (ease-out-back), with a 1 f motion blur on frame 1.
- **The box is pre-sized to the final text from frame 0.** Only the glyphs type on.
- **Typewriter**: **1.4 chars per frame (≈42–50 cps)**, spaces included. Typing starts when the scale reaches 0.8.
- **Hold**: ≈ 0.6 s + 0.06 s per character, usually 1.0–1.4 s. The breaking line holds **2.0–2.4 s**.
- **Fade out**: 4–5 f linear. The next bubble may pop 2 f later.
- **One speaker at a time**, and the divider follows the speaker. The only exception is the **opening contrast pair**, where both panels speak at once at 0.0 s.

### 7.2 Other text

- **Time pill change**: the text swaps instantly. The pill pops to 1.15 and its border flashes white, both settling over 5 f, and the width re-fits. This coincides with the start of a divider swing.
- **Counter tick**: increments on the impact frame with a 1.12× pop over 4 f.
- **End caption**:
  - The top label **backspaces** at ~1 char per 1.5 f, during the flash.
  - Then the caption **types in gold** #d3bf7e → #f4da87 at ~1 char per 1.3 f, in the label slot at cap 0.027 H.
  - It stays to the end.
  - It may be followed by a final Jesus bubble, e.g. "I HAVE OVERCOME THE WORLD."

---

## 8. MASTER TIMELINE: music-locked, identical grid for every episode (≈30.5 s)

| t (s) | Layout | Pill | TOP (ALONE) | BOTTOM (WITH) | Look / sound |
|---|---|---|---|---|---|
| 0.0–2.4 | title band, divider 0.559 | 1 | YOU's proud opening line, e.g. "I CAN DO IT ALONE." (typed at 0.0); work loop running | YOU's trust line, e.g. "I TRUST YOU, LORD." (same moment); Jesus working | loud intro chord |
| 2.4–3.1 | title slides up, spring to 0.50 | | | | motion blur |
| 3.1–4.4 | 0.50 | | pure parallel action, no text | | quiet intro |
| **4.6** | swing to the speaker | **2** | | Jesus leads ("FOLLOW ME.") + YOU replies | |
| 5.4 | | | | | **music DROP** |
| **8.4** | | **3** | Jesus offers ("LET ME HELP."); **hazard beat in both panels** (rock-fall / new burden); YOU refuses ("I'VE GOT IT.") | the hazard is harmless here (rocks → gold sparkles) | ALONE −2 stops |
| **12.4** | | **4** | YOU visibly slower | YOU relaxed ("I'M NOT EVEN TIRED.") | ALONE purple / dim, YOU greys |
| **16.4** | | **5** | YOU strains ("WHY IS IT SO HARD?" / "NOT NOW!" / "LEAVE ME ALONE!"); storm / fire / void | Jesus reassures ("I NEVER WILL." / "PEACE. BE STILL.") | ALONE near-black, lamps out, lightning |
| **21.8** | | **6** | YOU **kneels**: "I CAN'T DO IT ALONE." (held 2.0–2.4 s); slow ~8 % push-in 23.0–25.6 | Jesus: "ALMOST THERE."; **panel dims to 50 %** | counter turns red |
| 24.0–25.2 | | | | | **music breakdown** (−10 dB) |
| 25.7–26.0 | anticipation dip to 0.466 | | **YOU collapses face-down** | | low thud |
| 26.0–26.8 | **TAKEOVER → full frame** (12 f) | hidden | | squeezed off | re-entry hit (25.2) |
| 26.8–27.8 | full frame | | Jesus walks to YOU, then raises the tool / kneels / lifts the shield | | **silent tension gap 27.0–27.8** + riser |
| **27.93–28.0** | **WHITE FLASH**: 75 % white over the *new bright scene*, half-life 4 f, settled by ~15 f | | problem destroyed (wall bursts / burdens → gold dust / arrows → sparks); **reward revealed** (diamonds / sunrise) | | **BIGGEST HIT**, bloom 1.0 |
| 28.0–28.4 | full | | **YOU rises, restored to white** (10 f) | | |
| 27.8–29.2 | full | | label backspaces → gold caption types "HE ___ FOR HIM." | | accent hits 28.6 / 29.2 |
| 29.0–29.4 | bottom slides back to 0.50 | | | the **same** happy tableau | |
| 29.4–30.5 | 50/50 **end card** | hidden (or "DAY 1") | caption + YOU and Jesus beside the reward | label "LET HIM ___" | crossfade the last 8 f into frame 0 for a seamless loop |

- **Bubbles per video: 13–20**, at **2–5 words, ≤26 chars per line**.
- **Speaking pattern per pill block (~4 s):**
  1. Jesus offers on top.
  2. YOU refuses on top; the refusals get shorter and angrier each block.
  3. Jesus says the **same line** on the bottom.
  4. YOU accepts on the bottom.
- Looser variant: 2–3 bubbles per block, alternating panels.

---

## 9. SCRIPT FORMULA (fill this in for every new episode)

| Slot | Pattern | Examples |
|---|---|---|
| Hook title | `WHO <VERB>S THE <GOAL>?` / `WHO STAYS <STATE>?`, last word gold | WHO REACHES THE **DIAMONDS**? · WHO STAYS **STANDING**? |
| Top label | `<VERB> IT ALONE` / `<VERB> ALONE` | DO IT ALONE · CARRY IT ALONE · FIGHT ALONE |
| Bottom label | `LET HIM <SAME VERB> [IT/YOU]` | LET HIM MINE · LET HIM CARRY IT · LET HIM SHIELD YOU |
| 6 pills | ×3–×10 jumps; toil = days → years, battle = minutes → hours; pills 5–6 may be named events | DAY 1 · MONTH 1 · MONTH 3 · YEAR 1 · YEAR 5 · YEAR 10 / … · THE STORM · BREAKING POINT |
| Burden labels (optional) | one emotional noun per prop | BILLS · FEAR · ANXIETY · GRIEF · SHAME / LIES · DOUBT · TEMPTATION · REGRET |
| Pride ladder (top YOU) | "I CAN DO IT ALONE." → "I'VE GOT IT." → "I'M FINE." → "NOT NOW!" → "I CAN DO THIS MYSELF." → "LEAVE ME ALONE!" → **"I CAN'T DO IT ALONE." / "I CAN'T…"** | |
| Trust lines (bottom YOU) | "I TRUST YOU, LORD." · "I BELIEVE YOU." · "THANK YOU, LORD." · "I KNOW, LORD." · "I'M AT PEACE." · "YOU NEVER STOP." | |
| Jesus lines (Bible paraphrases) | "FOLLOW ME." (Mt 4:19) · "LET ME CARRY IT." (Ps 55:22) · "CAST IT ALL ON ME." (1 Pet 5:7) · "COME TO ME." (Mt 11:28) · "I WILL NEVER LEAVE YOU." (Heb 13:5) · "DON'T BE AFRAID." (Is 41:10) · "I GIVE YOU PEACE." (Jn 14:27) · "PEACE. BE STILL." (Mk 4:39) · "I'LL ALWAYS BE WITH YOU." (Mt 28:20) · "ALMOST THERE." (Gal 6:9) · "I HAVE OVERCOME THE WORLD." (Jn 16:33) | |
| End caption | `HE <PAST VERB> [IT/THEM] FOR HIM.`, which answers the hook | HE REACHED THEM FOR HIM. · HE STOOD FOR HIM. · HE CARRIED IT FOR HIM. |
| Parallel rule | Same world, props, hazards and time-of-day in both panels at the same frame. In the bottom panel the hazard is **harmless** and the work is Jesus'. | |
| CTA (outside the frame) | The references have no on-screen CTA. Put the CTA in the post description / pinned comment, e.g. "Type AMEN if He carried you." | |

---

## 10. AUDIO

- **No voiceover.**
- **One ~30.5 s emotional "inspirational / cinematic" instrumental, ~91 BPM half-time** (sustained strings / pad + plucked 8th-note arp intro → full cinematic beat with sub and pumping pads). **The edit is locked to its landmarks:**

| Track time | Event | Visual |
|---|---|---|
| 0.0–1.2 | loud intro chord | title + opening pair |
| 2.0–5.3 | quiet filtered intro | title exit, pill 2 |
| **5.4** | **drop** | escalation runs |
| **24.0–25.2** | **breakdown** | "I CAN'T…", collapse |
| **25.2** | re-entry hit | takeover |
| **27.0–27.8** | **silent gap + riser** | Jesus approaches |
| **28.0** | **biggest hit** | **MIRACLE FLASH** |
| 28.6 / 29.2 / 29.8 / 30.2 | accents | caption, slide-back, end card |

- If you use a different track, **re-time the visuals to its landmarks**, never the reverse. Use the user's own or a licensed track; don't rip the reference audio.
- **Mix**: music at about −10 LUFS integrated.
- **SFX layer, ≤ −12 dB under the music:**
  - typing blips ~2.3 kHz (~20/s, two alternating pitches) + a 1.6 → 0.7 kHz "bloop" on each bubble pop
  - tool "chink" on every impact frame
  - a thud on each burden drop
  - a rock-fall rumble
  - arrow whoosh + shield thunk
  - a rain bed (6–10 kHz hiss) during a storm
  - thunder on the lightning frames
  - a deep boom on the collapse
  - a riser in the gap
  - a huge impact + shimmer on the miracle
- Optional: a 1 s pre-roll impact if the video has no title (V2 style).

---

## 11. ENGINE ARCHITECTURE AND EPISODE FILE

```
engine/
  index.html            # loads three, fonts, engine, episode.json
  core/clock.js         # frame → t, seeded RNG, easing (sine, quad, cubic, back)
  core/layout.js        # dividerY tween track, title band, takeover/return, panel rects
  core/panels.js        # 2 scenes + 2 cameras, scissor render, per-panel bloom + vignette + tint
  chars/you.js          # YOU rig (head + shade disc, tie, capsules), poses
  chars/jesus.js        # Jesus rig (hood hair, beard wedge, robe, belt, halo), poses
  chars/poses.js        # pose library + pose-to-pose interpolation
  sets/mine.js  sets/hill.js  sets/dusk.js  sets/<new>.js   # layered canvas-texture backdrops
  fx/particles.js       # chips, dust, rain, embers, sparkles, gold dissolve, bokeh
  fx/flash.js           # white flash, lightning, impact flash, jolt
  ui/overlay.js         # title, labels, divider, pill, tags, bubbles, counter, caption
  render.js             # Playwright: step frames, capture PNGs; ffmpeg encode + audio mux
episodes/<slug>/episode.json
```

`episode.json` (every event has a time in seconds; the engine derives all tweens):

```json
{
  "title": {"text": "WHO REACHES THE DIAMONDS?", "gold": "DIAMONDS"},
  "labels": {"top": "DO IT ALONE", "bottom": "LET HIM MINE"},
  "set": "mine", "task": "swing", "reward": "diamonds",
  "pills": [[0,"DAY 1"],[4.6,"MONTH 1"],[8.4,"MONTH 3"],[12.4,"YEAR 1"],[16.4,"YEAR 5"],[21.8,"YEAR 10"]],
  "bubbles": [
    {"t":0.0, "panel":"top", "who":"you", "text":"I CAN DO IT ALONE."},
    {"t":0.0, "panel":"bottom", "who":"you", "text":"I TRUST YOU, LORD."},
    {"t":4.6, "panel":"bottom", "who":"jesus", "text":"FOLLOW ME."}
  ],
  "events": [
    {"t":9.2, "type":"hazard", "name":"rockfall", "panels":["top","bottom"]},
    {"t":22.4, "type":"pose", "panel":"top", "who":"you", "pose":"kneel"},
    {"t":25.8, "type":"pose", "panel":"top", "who":"you", "pose":"collapse"},
    {"t":26.0, "type":"takeover"},
    {"t":27.93, "type":"miracle"},
    {"t":29.0, "type":"return"}
  ],
  "caption": {"t":27.8, "text":"HE REACHED THEM FOR HIM."},
  "audio": {"music":"music.mp3", "sfx":"auto"}
}
```

**Engine behaviour:**
- **Auto-focus**: the divider tween is computed from the bubble list (0.536 / 0.463 / 0.500, starting 0.12 s early), unless an event overrides it.
- **Auto-ladder**: the ALONE-panel tint, YOU tint, lamp state and posture are driven by the pill index (§5).
- **Auto-SFX**: blips, pops, impacts and thuds are placed from the bubbles and action events.

The full V1 replica as events is in `faith-ref/analysis/v1_timeline.json`. **Build V1 first as the calibration episode**, then compare frame by frame (§12).

---

## 12. ACCEPTANCE TESTS (do not skip)

1. **Calibration replica.** Render V1 ("WHO REACHES THE DIAMONDS?") from `v1_timeline.json`. Put your frame and the reference frame side by side at t = 1, 5, 10, 14, 19, 23, 26.5, 28.3 and 30 s. Check:
   - layout lines ±1 %
   - character sizes ±3 %
   - palette ΔE < 8
   - bubble pop and typing timing ±1 f
   - flash on frame 838 (27.93 s)
2. **Motion check.** Export a 60-frame strip of the pickaxe cycle and compare it to `key_frames/09` and `10`. Do the same for the time-pill pop vs `key_frames/12` and the arrow impact vs `key_frames/11`.
3. **Divider check.** Plot dividerY over time and compare it to the measured values in §3.1.
4. **No-go list:**
   - outlines on characters
   - faces on YOU or Jesus
   - cast shadows
   - camera drift in normal beats
   - film grain
   - UI that scales with panels
   - hard cuts inside the split
   - voiceover
5. **Stills first.** Show the 6 approval stills (§0) before rendering any full video.

---

## 13. NEW-EPISODE RECIPE

1. Pick a **burden metaphor** with a clear task verb, a hazard that hits both panels, and a **reward** to reveal in the flash. Examples: fishing at night → net bursting with fish; building a bridge over a canyon → the bridge completes; crossing a desert → an oasis; climbing in a blizzard → the summit; rowing in a storm → calm sea and shore.
2. Fill §9: title, labels, 6 pills, burden labels, pride ladder, trust lines, Jesus verse-lines, end caption.
3. Build the set as layered canvas planes with the deterioration ladder (§5). **Every new episode gets a new setting.** Don't reuse mine / hill / dusk battlefield for originals.
4. Keep the **music-locked grid of §8 exactly**.
5. Deliver the 6 stills for approval, then render.
6. After rendering, also deliver:
   - a thumbnail: a separately composed frame, not a video still
   - a post title
   - a post description with the CTA and the Bible verse the episode is built on

Three fully timed example episodes ("WHO FILLS THE NET?", "WHO CROSSES THE CANYON?", "WHO MAKES IT THROUGH?") are in `SCRIPT_STRUCTURE.md` §5.
