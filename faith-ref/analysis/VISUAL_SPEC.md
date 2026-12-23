# VISUAL SPEC: "Alone vs With Jesus" split-screen faith Shorts (look and motion)

Measured from 3 reference Shorts:
- **V1 (mine)** "WHO REACHES THE DIAMONDS?": 720×1280, 29.94 fps, 30.5 s, 913 frames.
- **V2 (hill)** "Jesus Carries It vs YOU Carry It": 720×1280, 29.94 fps, 31.6 s, 947 frames.
- **V3 (dusk shields)** "WHO STAYS STANDING?": 360×640, 30 fps, 30.0 s, 898 frames.

How it was measured: every frame was decoded. Colours are medians of pixel patches. Sizes come from thresholded masks and row/column scans. Timings come from per-frame luminance and divider tracking.

Units used below:
- **H / W**: full frame height and width (1280 and 720 in V1/V2). Multiply by 1.5 for a 1080×1920 build.
- **PH**: the height of the panel a thing lives in. World content scales with the panel (see §2.3), so all character and prop sizes are given in PH.
- **f**: frame at 30 fps.

Reference images: `faith-ref/analysis/key_frames/` (01 to 12). Dense frames: `faith-ref/analysis/visual_frames/v{1,2,3}/d30/` (every frame, 360×640) and `…/full/` (2 fps, native resolution).

---

## 0. One-paragraph summary (paste first)

Vertical 9:16 split-screen parable. The **top panel** shows the white stickman "YOU" doing a hard task ALONE while Jesus stands aside. The **bottom panel** shows Jesus doing the same task for YOU, who follows. The look is **2.5D vector**: flat, outline-free, gently shaded 2D characters (white capsule stickman with a crescent-shaded round head and a thin blue tie; faceless Jesus with a brown hood of hair, a dark beard wedge, a red robe over a white undergarment, a gold belt and a thin gold halo ring). They stand on soft, painterly, **depth-blurred** backdrops with strong radial vignettes, warm glows and bloom.

The camera is static and locked off. The life comes from four things:
1. Fast, snappy pose-to-pose action loops (10-frame pickaxe cycle, 20-frame arrow volleys, in-place push and walk cycles).
2. Typewriter speech bubbles that pop in.
3. A **"breathing" divider** that slides toward whichever panel is speaking.
4. A slow grade drift in which the ALONE panel goes from warm to cold to near-black over ~22 s while the YOU in it turns grey.

At ~26 s the ALONE panel expands to full screen. YOU collapses, Jesus walks over and acts, and a **white flash at 27.9 s** reveals the rescued, brightly lit scene. The panel label is backspaced and retyped as a gold caption ("HE REACHED THEM FOR HIM." / "HE STOOD FOR HIM."), then the bottom panel slides back for a 50/50 end card.

---

## 1. 2D, 2.5D or 3D? Verdict and build recipe

### 1.1 Evidence
| observation | measured / seen | conclusion |
|---|---|---|
| Camera | Background patches stay pixel-identical inside stable holds (V1 f140–249: best match at dx=dy=0). The only moves are panel resize and zoom, and one push-in at the climax. | Locked-off camera, no parallax drift. |
| Characters | Flat fills. No outline. The 1 px dark ring and 1 px bright rim at edges are encoder sharpening (bg 90 → edge 63 → rim 250 → fill 234), not art. | 2D vector cut-outs. |
| Character shading | YOU's head has a second, offset grey disc that leaves a lit crescent (sphere-like). Limbs are flat. The robe is flat red with 2–3 dark fold strokes. | "Soft 2D" shading, no real lighting. |
| Scene lighting on characters | Each panel's characters take a **global tint**: dark mine → YOU grey #afb2bb to #1a1d24; warm lit panel → #e0e5ef plus bloom halo. | Per-panel colour multiply plus bloom, not directional light. |
| Backgrounds | Painterly blobs (rock), soft gradients (sky), blurred hills and bokeh sun. All are soft relative to the crisp characters. | Depth-of-field look: backdrop layers pre-blurred. |
| Perspective | V3 climax floor has receding perspective tile lines. V2 hills recede in 3 blurred layers. V1 tunnel is a band with ceiling and floor rock masses. | Layered depth, mostly frontal. |
| Shadows | No cast shadows from characters. Only darkening at panel bottoms and vignette. | No shadow maps. |

**Verdict: 2.5D.** Flat 2D characters and props in a layered, depth-blurred, glow-lit backdrop, shot by a static camera. three.js is the right tool: depth layers, additive glows, bloom, and per-panel viewports with zoom.

### 1.2 three.js build (recommended)
- **Renderer**: `WebGLRenderer({antialias:true})`, `outputColorSpace = SRGBColorSpace`, `toneMapping = ACESFilmicToneMapping`, exposure 1.0. Render at 1080×1920 and 30 fps, deterministic (frame index → time), captured headless with Playwright and encoded with ffmpeg (`-c:v libx264 -crf 16 -pix_fmt yuv420p -r 30`).
- **Two panels = two scenes + two cameras, drawn with `setScissor`/`setViewport`.** Each panel is a rectangle [0, yTop, W, yBot]:
  - **Camera**: `PerspectiveCamera(fov = 18°, aspect = panelW/panelH)` at z = 30, looking at the panel's stage centre. A fixed **vertical** FOV gives exactly the measured behaviour: content scales with panel height, about the panel centre (§2.3).
  - **Optional**: an `OrthographicCamera` whose frustum height is fixed in world units behaves identically. Use perspective only if you want the subtle floor perspective of the V3 climax.
- **Layers** (z in world units, camera at z = +30; scale planes by (30 − z)/30 so they fill the frame):
  | z | layer | build |
  |---|---|---|
  | −40 | sky / far wall gradient | `PlaneGeometry` + `ShaderMaterial` (vertical gradient + radial glow), or a CanvasTexture |
  | −30 | sun disc / far mountains | CanvasTexture plane, pre-blurred (canvas `filter: blur(6px)` at 1080p) |
  | −20 | mid hills / tunnel back wall / rock masses | CanvasTexture, blur 3–4 px |
  | −8 | lamps, dust haze, glow sprites | `Sprite` + radial-gradient texture, `AdditiveBlending`, `depthWrite:false` |
  | 0 | ground slope / floor band, boulders, diamonds, shields | CanvasTexture planes (crisp, blur 0–1 px) |
  | +0.5 … +2 | characters (each limb a separate plane, z-sorted per pose) | `MeshBasicMaterial({map: CanvasTexture, transparent:true})` with `color` used as the per-panel tint multiplier |
  | +4 | particles (rock chips, rain, embers, sparkles, foreground bokeh) | `Points` or instanced quads; foreground bokeh discs pre-blurred |
  - **Materials**: everything unlit (`MeshBasicMaterial`), because the look is flat. Do "lighting" with a per-panel tint uniform (material.color), additive glow sprites, and bloom.
- **Post** (EffectComposer per panel, or one pass on the composited frame):
  - `UnrealBloomPass(strength 0.55, radius 0.45, threshold 0.80)`. Raise strength to 0.9 in "Jesus-lit" panels; drop to 0.15 in dark ALONE panels.
  - Vignette shader: radial, corners at **0.50–0.60** of centre brightness, smoothstep 0.35 → 1.05 of the half-diagonal. **Apply it per panel, not per frame**: each panel gets its own vignette, and the bottom ~12 % PH of every panel goes darker.
  - No film grain. The references are clean vector; any noise is compression.
- **UI layer** (screen space, constant pixel size, never scaled with the panel): title, panel labels, divider, time pill, name tags, bubbles, counter, captions. Draw them in a 2D canvas overlay composited last, or use an orthographic HUD scene. Tags and bubbles follow the projected head position of their character, but their **size never changes** (measured: YOU tag stays 55×30 px whatever the panel size).
- **Fonts**: Anton (primary) for every text element. Fallback Oswald 700, then Bebas Neue. Preload with `document.fonts.load('700 40px Anton')` before frame 0.

---

## 2. Frame layout

### 2.1 Static geometry (V1/V2 at 720×1280; fractions are of H or W)
| element | value |
|---|---|
| Title band (intro only, 0–2.5 s) | Full width, y 0 → **0.11 H**. Fill #07040a at top → #0f0d13 at bottom. No border. Hard edge where the top panel begins. |
| Title text | Cap height **0.033 H** (42 px), text spans y 0.041–0.073 H, total width **0.81 W**, centred. White #f6f5f6 plus one key word in gold #f4da87 (centre ~#f8df8a, highlight #fff3ae). Soft warm glow on the gold word (blur ~8 px, 35 % opacity). |
| Panel label (e.g. DO IT ALONE / LET HIM MINE) | White Anton, cap **0.027 H** (35 px), centred. Top-panel label baseline sits ~0.03 H below the panel's top edge (y 0.139–0.167 H under the title; y 0.019–0.047 H without the title). Bottom-panel label sits ~0.014 H below the divider. Labels stay in place while their panel scales; they move with the panel edge. |
| Divider | Full-width white line **3 px (0.0023 H)**: core #ffffff, 1 px dark (#0e0500) edge above and below. Soft glow ±6 px (+20–30 lum). |
| Time pill | Centred on the divider. Height **0.036 H** (46 px), fully rounded. Fill navy **#0a0f24** (range #010b1d–#0d0c21). Gold border **2 px #f4da87** plus a 1 px black outer stroke. Text gold #f4da87 (highlight #ffffd7), Anton cap **0.015 H** (19 px). Horizontal padding ~0.033 W each side; width fits the text (DAY 1 ≈ 0.16 W, BREAKING POINT ≈ 0.30 W). |
| BLOCKED counter (V3) | Right-aligned at x ≈ **0.93 W**, ~0.07 H below the panel's top edge (just under the label, to the right). Anton cap **0.014 H**. Colour #cfd3f0 at ~85 % opacity. Turns **red #d9605a** when the shield breaks (top panel only; bottom stays grey #8a8e99 dimmed). Present in both panels with identical counts. |
| Safe margins | Text never closer than 0.03 W to the side edges. Bubbles may extend to x = 0.015 W (V2 top-left bubble at x 0.02 W). Keep important action within 0.08–0.92 W. |

### 2.2 The breathing divider (core layout mechanic)
The divider's y position (fraction of H) depends on who is talking.
| state | V1, V3 | V2 |
|---|---|---|
| intro with title band | **0.559** (V3: 0.595) | 0.500 (no title band in V2; the label sits at the top) |
| nobody / both speaking | **0.500** | 0.500 |
| **top** panel speaking (top grows) | **0.536** | **0.562** |
| **bottom** panel speaking (bottom grows) | **0.463** | **0.438** |
| climax: bottom squeezed | → 1.00 (top becomes full frame) | 0.666 hold (top 2/3), then 1.00 |
| end card | **0.498–0.500** | 0.500 |

- **Transition**: ease-in-out (sine) over **12–14 f** for a full 0.463 ↔ 0.536 swing (~3 px per f at 640 px height), and **7–9 f** for a half swing. It starts 2–4 f **before** the speaker's bubble pops.
- **Title exit** (V1 f76–98, V3 f78–93): the title band and the whole layout slide **up** together, with ~6 f of vertical motion blur. The divider springs 0.559 → **0.477 (overshoot)** → 0.498: undershoot at f85, settled by f93. Total **~17 f**.
- **Takeover** (V1 f790–802, 26.33–26.73 s; V2 25.1 → 26.2 s to 0.666; V3 24.4–24.8 s): the divider accelerates down (ease-in quad) and pushes the bottom panel off the bottom edge in **~12 f**. The squeezed bottom panel keeps rendering, scaled down, with its pill riding the divider until it exits.
- **Return** (V1 f871–880, V3 ~f847–859, V2 ~f905–916): the bottom panel slides up from the bottom edge to 0.50 in **~9–12 f** (ease-out cubic). The end-card bottom label reappears unchanged.

### 2.3 Panel content scaling (measured)
When the divider moves, everything inside the panel **scales uniformly about the panel centre, in proportion to the panel height**. Example: bottom panel height 687 → 640 → 594 px (ratio 0.93 per step); the YOU tag anchor moves y 834 → 863 → 892 and x 179 → 190 → 200, matching scale 0.93 about the panel centre.

This is what a fixed vertical FOV gives you, so you get it for free with one camera per viewport. UI elements (tags, bubbles, labels, pills) do **not** scale.

### 2.4 Panel dimming
In the final act (V1 from 22.3 s, V3 from 22.1 s, V2 at 27 s) the **bottom panel is dimmed to ~50 %** (mean luminance 89 → 46), as if focus shifts to the top. Within it, YOU turns translucent grey (#e1e6f0 → #7a7a82); Jesus stays vivid but darker. Fade the bottom panel tint over **~15 f**.

---

## 3. Characters

All values are in PH (panel height). Reference: V1 intro bottom panel, PH = 564 px, where YOU's head = 60 px.

### 3.1 "YOU": white stickman
| part | spec |
|---|---|
| Overall height (head top → feet) | **0.535 PH** (~0.24 H in a half panel) |
| Head | Circle, **D = 0.106 PH**. Base fill #f4f5f8 (lit, bottom panel #fdf9ef in warm light). Inner **shade disc** pale blue-grey **#c8ccd8** (#e2e2ea in warm light, #afb2bb when tinted dark) with D ≈ 0.80 × head D, offset 0.14 D toward the **back** of the head and 0.08 D down, clipped to the head. This leaves a lit crescent ~0.2 D wide on the facing side and top. No face features. |
| Neck gap | ~0.01 PH between the head and the top of the torso capsule |
| Torso | Rounded capsule, width **0.036 PH** (20 px), length **0.195 PH**, tilted with the pose |
| Tie | Thin tapered stripe on the **front edge** of the torso: from the neck down **55 %** of the torso length, max width 0.008 PH tapering to a point. Colour **#2f62b8** (range #2b5aa5 dark panel to #3c82e6 bright). It reads as a blue line on the chest seen side-on. |
| Limbs | Capsules (round caps), thickness **0.028–0.033 PH** (15–19 px; ≈ 0.28–0.31 × head D). Upper and lower segments jointed at elbow and knee. Arm length 0.18 PH (two equal segments). Leg length 0.23 PH (thigh 0.115, shin 0.115). Hands and feet are just the capsule ends; no mitts and no shoes. |
| Fill | Same white as the head, flat. Limbs on the far side are ~6 % darker (#e6e7ec) for depth. |
| Outline | **None.** |
| Glow | In lit panels a soft outer glow: radius **0.02 W** (12–16 px at 720), +30 lum at the edge, Gaussian falloff. Implement as an additive blurred copy of the silhouette (opacity 0.35), or let bloom handle it. Off in dark panels. |
| Weakening (ALONE panel) | Tint multiplier over time (V1, sampled on the head's shade disc): 0–12 s **#afb2bb** → 13.5 s #9ba0a9 → 19 s **#343c43** → 21.5 s #21262e → 26 s **#1a1d24** (nearly invisible against #0c0c11, about 25 % lum). It reads as a ghostly dark-grey figure. Ramp linearly over each time-skip, ~1.5 s per step. V2 keeps YOU white, but the boulders pile up and the world darkens. V3 keeps YOU white until the collapse. |
| Poses | Swing (§6.2), strain-walk / push (lean 25–35° forward), kneel (one knee down, torso upright, arms limp or on the shield), collapse (prone face-down, legs bent at the knees, one arm forward; V2 adds "crushed flat" under boulders), confident walk (V1/V2 bottom), jaunty bounce-walk (V3 bottom). |

### 3.2 "JESUS"
| part | spec |
|---|---|
| Overall height | Same as YOU (**0.53–0.55 PH**). Robe hem at **0.80** of height from the top of the head; legs show below as two white capsules like YOU's (#f2f0ec). |
| Head / face | Same white head circle as YOU, but the visible **face window is white #ffffff with no eyes, nose or mouth** (faceless). |
| Hair | Large brown **hood-like mass** from the crown, draping behind the head down to the shoulders and upper back. Length **0.17 PH** below the crown, width **1.25 × head D**, rounded top, flat-ish fall at the back with a slight outward curl at the bottom. Base **#6b492b** (lit) / **#5a381e** (normal). 2–3 thin lighter strand curves #8a6040 sweep from the crown toward the back. The face window is cut out of the front ~45 % of the head. |
| Beard | Dark brown **#56361e** (#533521) wedge covering the **lower 45 %** of the face window, from under the ear forward to the chin, top edge slightly concave. Chin point protrudes 0.01 PH below the head circle. |
| Robe | Red **#bd2222** (lit) / #a21b1a (shade), flat. Trapezoid from the shoulders to a hem **0.18 PH** wide, slightly A-line, back edge flared. 2–3 dark **fold strokes #7a1210** (2–3 px, vertical, slightly curved) on the back half. The near sleeve is a red capsule; the forearm and hand are white. |
| Undergarment | White **#f6ebe4** vertical panel down the **front** quarter of the robe (shows as a cream stripe the full robe length), plus white below the hem. |
| Belt | Gold **#eaab5f** (#d48a3f in shade), a 0.009 PH band at **0.42** of height, slightly curved, with a short hanging tie end. |
| Halo | **Thin gold ellipse ring**, outline only. Stroke 3–4 px (0.006 PH). Size **1.15 × head D wide, 0.28 × head D tall**. Floats **0.03 PH above the crown**. Gold #f0c75e with a soft yellow glow (blur 6 px, 50 %). The name tag sits directly above it, almost touching. Always present, though in some top-panel shots it hides behind the tag. |
| Glow / aura | In Jesus panels a warm radial aura behind him: radius **0.35 PH**, #ffcf80 at 25–35 % opacity, additive. It is the "light source" of the WITH panel (§5). |
| Poses | Mining (same 10 f swing as YOU, but strong and steady), pushing a boulder with one arm extended, holding the gold shield forward, standing calm with hands folded at the belt (ALONE panel, waiting at the left, sometimes gesturing with an open palm when speaking), walking, kneeling to touch YOU, raising the pickaxe overhead (climax). |
| Placement | ALONE panel: Jesus stands **at the left** (x 0.08–0.30 W), facing right toward YOU, and does not act until the climax. WITH panel: Jesus works **at the right** (x 0.55–0.75 W) while YOU follows on the left (x 0.20–0.35 W). |

### 3.3 Name tags (screen-space UI above heads)
| tag | spec |
|---|---|
| YOU | Pill **55×30 px** (0.077 W × 0.023 H), radius 8 px. Fill white #ffffff, 1 px dark outline #222. Black Anton text, cap **0.016 H**. |
| JESUS | Pill **78×30 px**, fill **gold gradient** #f5da91 (top) → #ebd489 (bottom), highlight #fdf0b5, plus a soft gold glow (blur 10 px, 45 %). Black Anton text, cap 0.016 H. |
| Position | Centred above the head, bottom edge ~0.01 H above the halo (Jesus) or the head top (YOU). |
| Speaking rule | **The speaker's tag is hidden while their bubble is up.** Fade out over 3 f just before the bubble pops; fade back in 3 f after the bubble fades. |

### 3.4 Mercy Stick `jesus_head.js` (branch `claude/awesome-darwin-jkizbi`): does it match? **No.**
That head was traced from a different channel's style:
- Skin-tone face #f8cb9e with solid dark oval eyes, brows, blush, nose and ear.
- Ink-outlined, wavy, shoulder-length hair with strand lines.
- A full beard with a moustache.
- A white robe with a red sash, drawn in pure 2D canvas.

The Jesus in these references is **faceless**: a white face disc with only a dark beard wedge, a smooth hood-like hair mass, a red robe over a white undergarment, a gold belt, and no outlines. Do **not** reuse `jesus_head.js` for this style.

The only transferable ideas are the halo-as-ellipse-ring concept, and the separation of a hair layer behind the body from a face layer in front.

---

## 4. Sets and props

### 4.1 V1: Mine
- **Layout of the set** (full-frame view, key frame 05):
  - A horizontal **tunnel band** from y 0.37 to 0.77 of the panel.
  - **Thick rock ceiling** above, whose lower edge is a jagged, irregular, sawtooth silhouette (amplitude ~0.03 PH).
  - A **rock floor band** below.
  - YOU / Jesus mine into a **rock face on the right** (x 0.78–1.0 W of the panel). The face is a vertical, ragged, darker rock mass with chunks.
  - In the ALONE panel the tunnel interior behind YOU is a **dark void** #1a181f (the "tunnel darkness" he has dug); around Jesus on the left it is a slightly lighter dark brown-grey #3d342f.
- **Rock texture**: painterly. Overlapping soft-edged **round and oval blobs** (0.04–0.12 PH) in 3–4 close browns, plus thin dark **zig-zag crack strokes** (1.5–2 px, #150c06, 3–6 segments, angular "Z/N" shapes) scattered at ~1 per 0.05 PH². Slight blur (1–2 px).
  - Lit palette: base #59442f, blobs #4a3826 / #6b5038 / #3a2b1e, crack #150c06.
  - Dark palette: #251b14 / #30261c / #35291d.
- **Floor**: a row of flat pale **oval pebbles** (#5b503f, 0.05 × 0.012 PH) along the floor line. Floor band #302416 (lit) / #141215 (dark).
- **Hanging lamps**: a thin dark cord (#36210a, 2 px, 0.03 PH long) from the ceiling, plus a small rounded-rectangle bulb **0.025 × 0.035 PH**, fill #fbe385 (lit) / #c29d5a (dim). Glow sprite radius **0.12 PH**, #ffb85a, additive 45 %. Spaced ~0.35 W apart at y ≈ 0.42 PH. Flicker ±6 % brightness, random 4–8 Hz. In the ALONE panel the lamps dim and go out as it darkens (gone by Year 5).
- **Pickaxe**: wooden handle **#6b4a2a**, length 0.14 PH, 3 px thick. The head is a **thin pale steel crescent arc #c8ccd4** (0.13 PH chord, 4 px thick, curved), drawn perpendicular to the handle. It reads as a white "(" shape.
- **Rock chips** (on each impact): 4–7 irregular pentagons, 0.012–0.025 PH, #6b5038 / #8a6a48 / #4a3826. They burst from the contact point (velocity 0.6–1.2 PH/s, mostly down and outward), fall under gravity (≈2.5 PH/s²), spin ±360°/s, and live **15–20 f** before fading. Add a dust puff: radial blurred disc 0.08 PH, #8a6a48 at 30 %, expanding 1 → 1.6× and fading over 15 f.
- **Ceiling rubble shower** (Month 3 time-skip, V1 9.2–10 s): ~25 large round pebbles (0.03–0.06 PH), amber-brown #b68a55 with a lighter rim, **out of focus** (blurred, slightly transparent). They rain down in **both** panels over ~20 f and pile at the floor (the pile stays in the ALONE panel). The top panel also gets a lighter dusty overlay band (+15 lum) for those 20 f.
- **Diamonds** (resolution): a pyramid pile of **faceted rhombus gems** (each 0.04–0.05 PH: a diamond-shaped quad with 2–4 lighter facet triangles). Colours light #cbf1ff, mid **#a1e0fb**, edge #5fb4e8. A cyan glow haze (sprite radius 0.25 PH, #9fdcff at 35 %, additive) plus small 4-point sparkle glints (#ffffff, 0.01 PH, twinkling 8–12 f). The pile sits on the floor right of centre, ~0.25 PH tall and 0.35 W wide.
- **Rock-wall burst** (at the flash): 10–14 big chunks (0.03–0.07 PH), brown #6b5038 / #4a3826, flying **left** from the wall at 1.5–2.5 PH/s, with gravity, over 15–20 f.

### 4.2 V2: Hillside
- **Slope**: a straight diagonal ground line rising **left to right at ~22–25°**, from (0, 0.83 PH) to (W, 0.45 PH) in the top panel.
  - Edge: a thin bright-green **grass rim** (#7db35a lit / #404d72 dusk, 3 px) with tufts of 3–4 short strokes every ~0.08 W.
  - Body: dark earth gradient **#312715 → #0d0805 → #040200** (top to bottom), with scattered small flat oval **pebbles** (#5a4a3a at 40 %, 0.02 × 0.008 PH).
- **Sky**: vertical gradient (top → horizon). Warm phase: **#4c3b31 → #715644 → #7f6149**, with a big soft **sun disc** (D 0.22 PH, #d9c090 core, #e3be90 edge, blurred 8 px) at x 0.80 W, y 0.33 PH, plus 3–5 faint bokeh orbs (D 0.05–0.10 PH, #f0d6a8 at 15–25 %).
- **Mountains**: 2 rows of blurred rounded ridges. Far: blue **#374366 / #313c5b**. Near: green-grey #4e6a55 → #6f717f. Blur 4–6 px. They sit behind the slope at about 0.38–0.48 PH.
- **Boulders**: rounded irregular **hexagonal / octagonal** rocks, sizes 0.15–0.20 PH (SHAME up to 0.30 PH).
  - Fill **#90959d** (lit side) → #868b93 → #626869 (shaded bottom-right), with a soft radial highlight top-left.
  - **Dark outline #2a2c30, 2.5 px** (the only outlined objects in the style).
  - 2–3 short crack strokes #4a4d55.
  - **Label**: white Anton, cap 0.035 PH, with a dark 2 px stroke and drop shadow (#1d1e22, offset 1.5 px). Rotated −5° to +5°.
  - Labels: BILLS, FEAR, ANXIETY, GRIEF, SHAME.
  - New boulders **drop in** from above the panel: fall 8–10 f (ease-in), land with a squash (scale y 0.9) and a 1–2 bounce of 0.03 PH, plus a small dust puff.
- **Rain** (storm): thin streaks 1.5 px × 0.04–0.06 PH, #c8d0e0 at 25–35 %, slanted **~15° from vertical** (falling left to right). Density ~60 per panel, speed 2.5 PH/s.
- **Lightning**: a single-frame flash (+55 lum, ≈2× brightness) decaying over **6 f**. Occurs at 19.1 s (storm onset) and 22.2 s.
- **Gold sparkle dissolve** (resolution): the boulders burst into ~150 tiny gold square particles (#f3dca0, 2–4 px) that drift up and out (0.1–0.3 PH/s) and fade over ~40 f.

### 4.3 V3: Dusk battlefield
- **Sky**: vertical gradient **#0b0e20 → #1a1b39 → #242547 → #2e2946 → #4f3042 (horizon band) → #513242**, plus a warm horizon glow from the right (#c8603a at 30 %, radius 0.5 W, centred x 0.9 W at the horizon). Faint stars (#ffffff, 1–2 px, 20–30 count).
- **Hills**: 2 silhouette layers. Mid **#2a2540** rounded ridges (blur 2 px). Ground #1b1d2d → #0d0d19.
- **Climax floor**: a dark plane **#09080d** with subtle **perspective tile lines** (#16161f, 1 px) converging to a vanishing point at the horizon centre, plus a few small grey pebbles and grass tufts.
- **Wood shield (YOU)**:
  - Vertical oval **0.20 × 0.30 PH**, held at chest height in front of YOU.
  - 4–5 vertical planks **#a8723e / #885832** with dark seams #452c16 (2 px). Rim #5a3a1c, 4 px. Central round **metal boss** pale blue-grey #b8c4d0 (D 0.05 PH).
  - **Damage progression**: thin black crack zig-zags are added every few hits (1 → 6 cracks). From "5 HOURS" on, glowing **ember burns** (#ff8a2a, radius 0.02–0.04 PH, flicker). At "1 DAY" it **shatters** into 3–4 plank pieces lying on the ground.
- **Gold shield (Jesus)**:
  - Vertical oval **0.22 × 0.33 PH**. Radial gold gradient **#feebbf (centre) → #f1d48f → #c2973f (rim)**, rim stroke 3 px #a87a2a.
  - Embossed **cross**: vertical bar 0.20 PH, crossbar 0.11 PH at 30 % of the bar's height. Bar width 0.025 PH. Colour #9a7428 with a lighter left edge.
  - **Huge soft glow**: radius **1.6 × shield**, #ffd27a at 55 %, additive. It is the main light of the WITH panel.
- **Flaming arrows**:
  - Pale shaft #e8dcc8 (0.18 PH × 3 px), red fletching #c0392b at the tail.
  - **Flaming head**: an orange ellipse #f08a2a (core #ffd08a), 0.03 × 0.02 PH.
  - A long dark **smoke trail** behind: a gradient ribbon #3a2a2a → transparent, 0.25 PH long. Plus a short fire flare.
  - Flight: they enter from the **top-right edge** on a path **~25° below horizontal**, travelling **~0.075 W per frame** (crossing to the shield in ~4–5 f).
  - Labels (climax volley) ride alongside: white Anton with a dark stroke, cap 0.025 PH, rotated to the arrow angle (~−25°). Words: LIES, SHAME, DOUBT, FEAR, TEMPTATION, REGRET, ANXIETY.
- **Impact**:
  - A white-hot radial flash on the shield (D 0.6 × shield, #fff4d0, additive), decaying over **4 f**.
  - 8–12 orange embers (#ff9a3a, 2–3 px) spraying out, living 8–12 f.
  - The **counter ticks on the impact frame**.
  - Panel jolt: **+6 px / 640 (0.009 H) vertical, +2 px horizontal for 2 f**, then settle over 4 f.
  - YOU recoils: a 2 f motion-blurred jerk backward of ~0.02 PH. Jesus does not recoil.
- **Arrow rhythm**: one arrow every **~20 f** (0.67 s), synced in both panels (same count).

---

## 5. Lighting, glow, texture and grade

### 5.1 Principle
The **WITH-Jesus panel is lit by Jesus**: a warm amber aura, a glowing gold shield or a lantern-lit tunnel, plus bloom on the whites. The **ALONE panel** starts in normal scene light and **loses light step by step** with each time skip: warm → neutral → cold blue-black. YOU fades with it.

### 5.2 Per-panel median background colour and mean luminance over time (measured)
| t (s) | V1 top (alone) | V1 bottom (with) | V2 top | V2 bottom | V3 top | V3 bottom |
|---|---|---|---|---|---|---|
| 0–3 | #2c211c L45 | #654528 L82 | #615748 L80 | #625846 L83 | #2a2948 L59 | #353253 L82 |
| 6–9 | #352822 L53 | #6e4b2c L88 | #625449 L82 | #6e5d4d L89 | #2e2e4f L70 | #3c3655 L86 |
| 12–15 | #302620 L50 | #704d2e L92 | #3a2d34 L63 | #6e5a48 L88 | #1f1b2f L53 | #423c57 L92 |
| 18–21 | #111012 L29 | #73502f L91 | #121218 L51 (storm) | #17181b L49 (storm) | #17151e L44 | #454058 L93 |
| 22–26 | #0c0c11 L26–31 | #382716 L46 (dimmed) | #121319 L43 | #584b3d L71 | #13111a L41 | #201e2e L48 (dimmed) |
| climax dark | #08080d L20 | — | #181718 L50 | #2e2820 L40 | #131019 L36 | — |
| after flash | #705e51 L106 | #886e50 L120 | #948976 L131 | — | #6d605e L111 | #484131 L80 |

### 5.3 Palettes (hex)
- **V1 mine, WITH panel (warm amber)**:
  - Radial glow centre **#b6804a** (behind Jesus), mid wall #59442f, edges #442b13, floor #302416.
  - Lamp #fbe385, glow #ffb85a.
- **V1 mine, ALONE panel**:
  - Day 1: walls #251b14, interior #3d342f, void #1a181f, floor #141215.
  - Year 5: everything → #111012 / #0d0d11.
  - Year 10: **#0c0c11**, with only a faint cool spotlight around Jesus (#2a2a33, radius 0.4 PH).
- **V1 resolution (full frame)**: tunnel **#bc9f7b → #c9b18e** (bright warm haze), walls #4d3521, rock ceiling #32281e, diamonds #a1e0fb, glow cyan.
- **V2 hill, warm**: sky #4c3b31 / #715644 / #7f6149, sun #d9c090, mountains #374366, earth #312715 → #040200, boulders #90959d.
- **V2 hill, ALONE dusk** (9–15 s): sky #3e302c → #584339, then purple **#141019 → #2a212e**.
- **V2 storm**: sky **#06070c → #0f0f19**, boulders #595c65, earth #140e09.
- **V2 resolution**: sky **#544b43 → #928060**, warm gold, white sparkles.
- **V3 dusk**: see §4.3 (navy / violet + orange horizon).
  - ALONE darkens to **#070917 → #241c30** (13 s), then **#010007 → #0f0d17** (24 s).
  - WITH panel stays **#0d1326 → #594d5b → #78534a**, with the gold shield glow #ffd27a.
- **V3 resolution**: **#29252e → #d1b998** (bright dawn-gold sky band) → #9e7e5e.

### 5.4 Glow, bloom and vignette
- **Bloom** on bright whites and golds in lit panels: threshold 0.80, strength 0.55–0.9, radius 0.45.
  - YOU's glow width ≈ 0.02 W.
  - Name-tag gold glow and the Jesus bubble glow are UI glows (blur 8–10 px, 40 %).
- **Radial glows** (additive sprites): Jesus aura (0.35 PH), lamps (0.12 PH), gold shield (1.6× shield), diamonds (0.25 PH), sun (0.3 PH).
- **Vignette per panel**: corners at 0.5–0.6 of centre brightness (V2 row: edge 93 vs centre 149; V3 row: 35 vs 94 including the shield glow). The bottom 12 % of each panel goes darker (floor falloff).
- **Depth blur**: far layers 6–8 px, mid layers 3–4 px, ground and characters crisp (at 1080p).
- **Texture**: smooth vector fills and soft painterly blobs; no paper texture, no grain.

### 5.5 Climax lighting
- **Flash** (V1 f838, V2 f869, V3 f838 = **27.93 s / 28.97 s**): cut to a white overlay at **~75 % opacity** over the new bright scene on frame 0 (mean lum jumps 19 → 194). Then exponential decay: lum 172, 161, 154, 145, 134, 124, 117, 110 … settling by **~15 f** (half-life ≈ 4 f). V3 has a 1 f pre-ramp (lum 48).
- **After the flash** the full-frame scene is **bright, warm, hazy** (lum ~85–110): a warm volumetric glow fills the frame, with bloom high (strength 1.0) for 30 f and then easing to 0.6.

---

## 6. Motion

All timings are at 30 fps.

### 6.1 General feel
- Pose-to-pose, snappy, with almost no in-betweens on fast actions: 2 f moves, 2–4 f holds, ease-out on impacts. Slow actions (walk, collapse, the camera push) use smooth ease-in-out.
- Characters never stand frozen. Idle = slow breathing scale of the torso (±1.5 %, 60 f period) plus head bob ±0.003 PH.
- **Nothing moves the world** in normal beats: the camera stays locked, and walks and pushes are **in place** (treadmill).

### 6.2 Pickaxe swing (V1, measured frame by frame), cycle = **10 f** (3 swings/s)
| phase | frames | pose |
|---|---|---|
| Raise | 2 f (e.g. f22→24) | arm snaps from horizontal to overhead; pickaxe rotates ~120° back over the head |
| Top hold | 2 f (f24–25) | pickaxe vertical behind the head, slight back-lean of the torso (−5°) |
| Strike | 2 f (f26–27) | arm whips down to horizontal; torso leans forward (+8°) |
| **Impact** + hold | 4 f (f28–31) | pick head touches the wall. **Rock chips and a dust puff spawn on the impact frame**. Arm stays horizontal, small 2 px recoil on f29 |

- Both panels swing **in sync** during Day 1 – Month 3.
- At Year 5 the ALONE YOU slows to a **~20 f cycle** with a smaller arc (the pickaxe rises only to head height, ~70°) and sags.
- By Year 10 YOU stops swinging: kneel, then collapse.
- Jesus keeps the 10 f cycle throughout.

### 6.3 Push / strain cycle (V2 ALONE YOU)
- **In-place step cycle ~30 f per stride** (15 f per step).
- Torso leans 30–35° forward and both hands are on the boulder.
- Strain shake: ±1 px random jitter at 15 Hz on the whole figure.
- Head bob ±0.005 PH per step.
- As boulders accumulate, the lean increases to ~50° (19 s), then to crawling, then flat under SHAME (25 s).
- The boulder stack jiggles ±1 px in sync with the steps.

### 6.4 Walk cycle (WITH-panel YOU following, V2 bottom)
- **32 f per stride**, in place. Legs swing ±22°, arms ±15° in counter-phase, vertical body bob 0.006 PH at 2× stride frequency.
- V3 bottom YOU does a bouncier "confident" walk: 24 f stride, ±28° legs, bob 0.01 PH.
- Jesus' push stride (V2) is calm and the same 32 f.

### 6.5 Kneel and collapse (ALONE climax)
- **Kneel**: 12–15 f ease-in-out. The back knee drops to the ground, torso stays upright, arms hang. Hold with a slow tremble (±1 px, 6 Hz). The bubble "I CAN'T…" appears here.
- **Collapse**: 10–12 f ease-in (falling) then 2 f settle. The body tips forward onto the face, ending prone with the head on the ground, legs bent at the knees (feet up), one arm extended.
- Let it lie still for ~1 s before Jesus acts.

### 6.6 Jesus acts (climax, full frame)
1. Walk from the left at a calm 32 f stride across ~0.3 W, over ~1.2 s, ending beside YOU's head.
2. Then perform the action:
   - **V1**: raise the pickaxe overhead (8 f) and **strike on the flash frame**.
   - **V2**: kneel and lay a hand on YOU (15 f) under the boulders, hold, then flash.
   - **V3**: step in front of YOU and raise the gold shield into the arrow volley (6 f), then flash.
3. **After the flash**: YOU **rises from prone to standing in ~10 f** (ease-out back, slight overshoot). YOU returns to full white #fdf9ef with glow, and Jesus stands beside him.

### 6.7 Camera
- Static in normal beats.
- **Takeover push-in**: as the top panel grows to full frame, the content scales ×2 automatically (fixed vertical FOV). V2 additionally pushes in ×1.2 toward YOU over ~30 f.
- During the V1 walk the framing re-centres on Jesus (truck right ~0.15 W over 15 f, ease-in-out) between f816 and f831.
- Impact jolt (V3 only): §4.3.

### 6.8 Transitions
- Inside the split: **no cuts at all**. Time skips change only the pill text, the grade and the props.
- **Title exit**: slide up with motion blur (§2.2).
- **Takeover**: divider slide (§2.2).
- **Flash**: hard white flash (§5.5). It is the only "cut", because the scene behind it changes to the lit version.
- **Return to split**: bottom panel slides up (§2.2).
- **Loop out** (V2, V3): the last 7–8 f fade or cross-dissolve into frame 0 (V3 f890 → 897 lum 107 → 63, with the frame-0 title ghosting in) for a seamless loop.

### 6.9 Speech bubbles (measured)
- **Pop-in**: f0 tiny sliver (scale ~0.05), f1 0.8, f2 **1.08 overshoot**, f3 1.03, f4 1.00. This is ease-out-back over 4 f. Add a 1 f motion blur on f1 (seen in V3).
- **The bubble is pre-sized to the full final text** (box at final width from the first frame); only the text types on.
- **Typewriter**: **1.3–1.5 characters per frame** (~40–45 cps), including spaces. "I CAN DO IT ALONE." (18 chars) typed f2 → f14. "I'M NOT." in 4 f. Text starts on the frame the bubble reaches scale 0.8.
- **Hold**: ~1.0–2.3 s after typing ends (≈ 0.6 s + 0.06 s per character).
- **Fade-out**: **4–5 f linear** to 0 opacity (V3 adds a slight blur). The next bubble may pop **2 f** later.
- **Simultaneous bubbles**: allowed at the intro (both panels speak at once in V1/V2 at 0–2 s). Otherwise one speaker at a time, and the divider follows the speaker.

### 6.10 Time pill change
- Text swaps **instantly**.
- Same frame: the pill **pops** to scale 1.15, its **border flashes white** (#ffffff) and fades back to gold over 5 f, and the scale settles to 1.0 over 5 f (ease-out). The width re-fits the new text.
- The change coincides with the start of a divider swing.

### 6.11 Counter tick (V3)
- The number increments on the impact frame, with a 1.12× scale pop over 4 f.
- Turns red (#d9605a) on the shield-shatter beat and stays red. Red is applied to the top panel only.

### 6.12 End caption
- The panel label **backspaces** (~1 character per 1.5 f: "DO IT ALONE" deleted over f838–846, i.e. during the flash).
- Then the new caption **types in gold** #d3bf7e → #f4da87 at ~1 character per 1.3 f ("HE REACHED THEM FOR HIM." = 24 chars over f847–877, 30 f).
- It sits at the label position (top of the frame, cap 0.027 H) and stays to the end.
- V3 also shows Jesus' bubble "I HAVE OVERCOME THE WORLD." (gold-cream Jesus bubble).

---

## 7. Typography and UI (all text is Anton, all caps)
| element | fill | text | size (cap) | extras |
|---|---|---|---|---|
| Title (intro) | — | white #f6f5f6 + gold #f4da87 key word | 0.033 H | gold glow; dark title band #07040a |
| Panel label | — | white #ffffff | 0.027 H | soft dark shadow (0 2 6 px #000 at 50 %) |
| YOU bubble | **white #fefcfc**, radius ≈ 0.017 W (12 px), 1.5 px dark outline #1e1e1e, drop shadow 0 3 px 6 px at 35 % | near-black #111 | **0.020 H** (26 px) | tail: downward isosceles triangle 16×16 px, under the bubble at the speaker's head x, offset toward centre |
| JESUS bubble | **cream #fdf5df** (V1 can also be white), same shape | near-black | 0.020 H | **gold outer glow** (blur 12 px, #ffd98a at 55 %) |
| Bubble box | height **0.041 H** for one line (≈ 0.073 H for two); padding 0.024 W horizontal, 0.007 H vertical | | | positioned ~0.03 H above the speaker's head; may extend to x 0.015 W from the edge |
| Name tags | §3.3 | | 0.016 H | |
| Time pill | navy #0a0f24, gold border | gold #f4da87 | 0.015 H | §2.1 |
| BLOCKED counter | none | #cfd3f0 / red #d9605a | 0.014 H | right-aligned 0.93 W |
| Boulder / arrow labels | none | white, dark stroke 2 px + shadow | 0.025–0.035 PH | world space, rotate with the object |
| End caption | none | gold #f4da87 (centre #d3bf7e) | 0.027 H | typed (§6.12) |

Time-pill sequences: V1 DAY 1 → MONTH 1 → MONTH 3 → YEAR 1 → YEAR 5 → YEAR 10. V2 DAY 1 → MONTH 3 → YEAR 1 → YEAR 3 → THE STORM → BREAKING POINT. V3 1 MINUTE → 10 MINUTES → 1 HOUR → 5 HOURS → 12 HOURS → 1 DAY.

---

## 8. Master timeline template (≈30.5 s; all three refs follow it within ±0.5 s)
| t (s) | layout | pill | ALONE (top) | WITH (bottom) | look |
|---|---|---|---|---|---|
| 0.0–2.5 | title band + split 0.559 | stage 1 | YOU states the challenge ("I CAN DO IT ALONE.", "I CAN TAKE THE HITS.", or Jesus offers "LET ME CARRY IT."); action loop starts | YOU trusts ("I TRUST YOU, LORD.") or Jesus offers; Jesus works | both panels lit normally |
| 2.5–3.1 | title slides up, divider springs to 0.50 | | | | motion blur |
| 3.1–8.3 | divider swings to the speaker | stage 2 at ~4.5 | loops continue; Jesus offers help, YOU declines ("I'VE GOT IT", "I'M FINE") | Jesus leads ("FOLLOW ME.", "CAST IT ALL ON ME.") | ALONE slightly cooler |
| 8.3–12.3 | swings | stage 3 at ~8.5 | Jesus "LET ME HELP." / "I'M STILL HERE."; first big setback (rubble shower, new boulder, cracks) | | ALONE dusk |
| 12.3–16.5 | swings | stage 4 at ~12.5 | YOU visibly slower | YOU relaxed ("I'M NOT EVEN TIRED.", "I KNOW, LORD.") | ALONE darker; YOU greys |
| 16.5–21.5 | swings | stage 5 at ~16.5 (V2: THE STORM at 19) | YOU struggles ("WHY IS IT SO HARD?", "NOT NOW!", "LEAVE ME ALONE!"); storm / fire / void | Jesus reassures ("I NEVER WILL.", "PEACE. BE STILL.") | ALONE near-black, lamps out, lightning |
| 21.5–25.5 | swings | stage 6 at ~21.5 (YEAR 10 / 1 DAY / BREAKING POINT) | YOU kneels: "I CAN'T DO IT ALONE." / "I CAN'T…" | "ALMOST THERE." ; **bottom panel dims to 50 %** | counter red (V3) |
| 25.5–26.8 | top expands to full frame (12 f) | | YOU collapses prone | squeezed off | |
| 26.8–27.9 | full frame | | Jesus walks to YOU and acts | — | darkest frame (lum ~20) |
| **27.93** | **WHITE FLASH** | | reveal: problem destroyed (rocks burst / boulders dissolve / arrows blocked), reward appears (diamonds / sunrise / shield glow), YOU stands | | bright warm, bloom high |
| 27.9–29.0 | full frame | | label backspaces → gold caption types "HE ___ FOR HIM." | | |
| 29.0–29.3 | bottom slides back to 0.50 | | | bottom shows the same happy end | |
| 29.3–30.5 | 50/50 end card hold | | caption + YOU and Jesus side by side | label "LET HIM ___" | optional 8 f loop dissolve into frame 0 |

---

## 9. Implementation checklist for an exact match
1. Use Anton everywhere. Text sizes are fractions of H and the UI never scales with panels.
2. Use one perspective camera per panel with a fixed vertical FOV, so that a divider move scales the content.
3. Divider: 0.463 / 0.500 / 0.536 (V2 0.438 / 0.562), 12–14 f ease-in-out, moving 2–4 f before the bubble.
4. Characters: flat, outline-free, white capsules. Head with an offset shade disc. Blue tie. Limbs 0.03 PH. Height 0.535 PH. Faceless Jesus with hood hair, beard wedge, red robe, white front panel, gold belt and gold ring halo.
5. ALONE panel grade ramps to #0c0c11 by ~22 s. YOU tint ramps to #1a1d24 (V1), or a story-appropriate equivalent.
6. WITH panel: warm aura, bloom and glow on whites. Dim it to 50 % in the final act.
7. Bubbles: 4 f back-out pop, pre-sized box, 1.4 characters per frame typing, 4–5 f fade. The speaker's tag hides.
8. Pickaxe 10 f cycle, impact on frame 6 of the cycle, chips plus dust. Arrows every 20 f, impact flash, 2 f jolt, counter tick.
9. Climax: 12 f takeover → collapse → Jesus walks → white flash at 27.93 s (75 % white, 4 f half-life) → YOU stands in 10 f → caption backspace and retype → 10 f bottom return → hold.
10. Render at 1080×1920 and 30 fps. Bloom threshold 0.8. Per-panel vignette. No grain.
