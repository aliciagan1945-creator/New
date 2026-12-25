# STYLE: "Be Kind For No Reason", in numbers

Source: 480x854, 30 fps, 57.03 s, 1,711 frames. Every frame was extracted with FFmpeg and analysed. The same data, plus brightness for every frame, is in `style.json`. `frames.jpg` shows three frames from each shot.

**How to read it**
- Frames are 0-based. Time = frame / 30, exact to 1 frame (0.033 s).
- A cut time is the first frame of the new shot.
- "1080" values are the measured values x 2.25, for a 1080x1920 video.
- **Measured** by script: cuts, colours, brightness, line widths, zoom, pan, tilt, bubbles. **Estimated by eye**: anything marked `~` (camera pitch, some hero heights).
- The source is small and compressed. Hex values are good to about +/-5 per channel, line widths to about +/-0.3 px at 480 (0.7 px at 1080). Zoom factors are good to about +/-8%.

## 1. The main findings

| | Value |
|---|---|
| Shots | 9 |
| Hard cuts | 0 |
| Whip-pan cuts | 7 |
| White flash dissolve | 1 (f1522, 50.73 s) |
| Fade to black | 1 (f1698-1708, 56.60-56.93 s) |
| Average / median shot | 6.34 s / 5.07 s |
| Shortest / longest shot | 2.53 s / 22.80 s |
| **Music tempo** | **94.7 BPM: 1 beat = 19.0 frames = 0.634 s** |
| Outline | 6.1% of head width, near-black, scales with the zoom |
| Hero | pure white `#ffffff`, no face, head 3.1 to 7.9% of frame height |

**Everything is cut to the beat.** All 8 cuts and 14 of the 20 flashes land on a whole beat, with a typical error of 0.3 frames. The other 6 flashes are off the beat or on a half-beat. As a check, 60 sets of random times never fitted any beat better than 3.0 frames. The tempo measured from the sound alone is the same, 94.7 BPM. Shots last 4, 8 or 36 beats; the ending runs about 10.

## 2. Timing of each cut

| # | Shot | Start frame | Start (s) | End (s) | Length (s) | Frames | On beat | Beats long | Transition in |
|---|---|---|---|---|---|---|---|---|---|
| 1 | Bus stop, rain | 0 | 0.000 | 5.100 | 5.100 | 153 | 0 | 8 | start |
| 2 | Subway, soda machine | 153 | 5.100 | 7.633 | 2.533 | 76 | 8 | 4 | whip pan |
| 3 | Snow street, scarf gift | 229 | 7.633 | 12.700 | 5.067 | 152 | 12 | 8 | whip pan |
| 4 | Sunset hill, runaway pram | 381 | 12.700 | 17.800 | 5.100 | 153 | 20 | 8 | whip pan |
| 5 | Neon sign repair | 534 | 17.800 | 20.333 | 2.533 | 76 | 28 | 4 | whip pan |
| 6 | Duck crossing | 610 | 20.333 | 22.867 | 2.533 | 76 | 32 | 4 | whip pan |
| 7 | Stadium race | 686 | 22.867 | 27.933 | 5.067 | 152 | 36 | 8 | whip pan |
| 8 | Rooftop rescue, storm to dawn | 838 | 27.933 | 50.733 | 22.800 | 684 | 44 | 36 | whip pan |
| 9 | Sunrise ending, title | 1522 | 50.733 | 57.033 | 6.300 | 189 | 80 | 9.9 | white flash dissolve |

### Whip pans, frame by frame

How far the picture moves each frame, in px at 480x854. Out = old shot, In = new shot.

| Cut | Time (s) | Camera direction | Out: px per frame | In: px per frame | Peak, % of frame side | Total frames |
|---|---|---|---|---|---|---|
| f153 | 5.10 | right | 11, 48, 85, 113 | 116, 114, 66, 30, 9 | 24.2% | 10 |
| f229 | 7.63 | left, then right | 11, 54, 95, 135 | ?, 111, 65, 30, 9 | 28.1% | 10 |
| f381 | 12.70 | left | 8, 49, 93, 137 | ?, 108, 69, 35, 12 | 28.5% | 10 |
| f534 | 17.80 | right | 4, 41, 88, 138, 174 | 129, 81, 43, 16, 2 | 36.2% | 9 |
| f610 | 20.33 | left, then right | 3, 37, 83, 123, 110 | 132, 78, 45, 19, 4 | 27.5% | 9 |
| f686 | 22.87 | up | 2, 53, 115, 171, 176 | 195, 106, 58, 24, 4 | 22.8% | 9 |
| f838 | 27.93 | right | 2, 24, 66, 107, 129 | 138, 90, 49, 20 | 28.7% | 9 |

- **Shape:** speed up over 4 to 5 frames, swap at top speed, slow down over 4 to 5 frames. About 9 to 10 frames in all (0.3 s).
- **Speed:** ease-in out of the old shot (about 2%, 10%, 18%, 26% of frame width per frame), ease-out into the new one (27%, 18%, 9%, 4%).
- The streak blur is only along the pan direction. Two of the seven pans (f229, f610) reverse direction at the swap; the other five keep going the same way.
- "?" = too blurred to track.

**White dissolve (f1518-1531):** 4 to 5 frames up to full white (brightness 0.54 to 0.98 at f1522), then 9 frames down to the new shot.

## 3. Flashes and lightning

Impact moments use a flash of the whole frame instead of a cut.

| Frame | Time (s) | Beat | Type | Moment | Brightness before | Peak | Rise (frames) | Half gone after | 90% gone after |
|---|---|---|---|---|---|---|---|---|---|
| 191 | 6.37 | 9.98 | white flash | machine shoved | 0.41 | 0.54 | 2 | 2 | 7 |
| 450 | 15.00 | 23.60 | white flash + burst | hero grabs pram | 0.39 | 0.78 | 2 | 2 | 4 |
| 458 | 15.27 | 24.02 | white flash + burst | brakes, truck stops | 0.54 | 0.75 | 1 | 3 | 9 |
| 590 | 19.67 | 30.96 | pink-white flash + burst | neon sign lights | 0.20 | 0.76 | 2 | 4 | 17 |
| 629 | 20.97 | 33.01 | soft white flash | traffic stops | 0.56 | 0.66 | 1 | 3 | 17 |
| 819 | 27.30 | 43.01 | white flash + burst | finish tape breaks | 0.39 | 0.70 | 1 | 8 | 19 |
| 843 | 28.10 | 44.27 | lightning | rooftop opens | 0.22 | 0.32 | 1 | 5 | 11 |
| 905 | 30.17 | 47.53 | sky flash | hero nears cat | 0.24 | 0.32 | 1 | 2 | 6 |
| 914 | 30.47 | 48.00 | lightning | hero picks up cat | 0.24 | 0.51 | 1 | 5 | 12 |
| 990 | 33.00 | 52.00 | lightning + small burst | plank snaps | 0.23 | 0.43 | 2 | 4 | 12 |
| 1059 | 35.30 | 55.63 | white flash + burst | scarf catches wrist | 0.19 | 0.81 | 1 | 3 | 5 |
| 1066 | 35.53 | 56.00 | red burst | full weight on scarf | 0.34 | 0.71 | 2 | 3 | 8 |
| 1142 | 38.07 | 59.99 | lightning | more helpers | 0.24 | 0.32 | 2 | 4 | 15 |
| 1209 | 40.30 | 63.52 | lightning | chain grows | 0.22 | 0.30 | 1 | 4 | 7 |
| 1218 | 40.60 | 63.99 | sky flash | PULL!! | 0.24 | 0.46 | 2 | 4 | 10 |
| 1256 | 41.87 | 65.99 | soft flash | punch in to hero | 0.23 | 0.35 | 2 | 4 | 8 |
| 1294 | 43.13 | 67.99 | lightning | pan back to crowd | 0.24 | 0.45 | 2 | 4 | 11 |
| 1332 | 44.40 | 69.98 | soft flash | crowd pulls | 0.23 | 0.35 | 2 | 3 | 10 |
| 1370 | 45.67 | 71.98 | soft flash | hero lands | 0.27 | 0.44 | 2 | 3 | 6 |
| 1518 | 50.60 | 79.77 | full white-out | dissolve to ending | 0.54 | 0.98 | 5 | 5 | 8 |

- **Impact flash:** rises in 1 to 2 frames to 0.70-0.81, half gone after 3 frames. A star of thin white spikes grows from the contact point for about 8 frames.
- **Lightning:** rises in 1 to 2 frames to 0.30-0.51, half gone after 4 frames. The bolt stays visible about 15 frames.
- Beats ending in about .5 are half-beats. f450, f843 and f1059 are off the grid. f1518 is the start of the white-out, which peaks on the beat at f1522.

## 4. Colours

### Palette of the whole video (share of picture)

`#29314c` 23.6%, `#131927` 13.9%, `#4f404e` 10.2%, `#4f5a6f` 10.1%, `#895b71` 7.3%, `#8b95a5` 7.3%, `#e3dce0` 7.0%, `#473a74` 5.2%, `#827459` 4.3%, `#e59c93` 4.2%, `#f8c385` 3.6%, `#d15b4a` 3.3%

### Palette of each shot (title and watermark excluded)

| Shot | Main colours |
|---|---|
| 1 Bus stop, rain | `#11131e` 27%, `#2b3246` 27%, `#424a5e` 16%, `#3a2a32` 13%, `#f1bd75` 5%, `#c3e1ef` 5%, `#707d9e` 4%, `#845e42` 4% |
| 2 Subway | `#141c24` 30%, `#7d9098` 24%, `#57676e` 23%, `#baced5` 11%, `#9a812f` 4%, `#2c79ce` 3%, `#eadebb` 3%, `#ea6c5d` 2% |
| 3 Snow street | `#594d58` 28%, `#2c2a3c` 19%, `#8796c4` 14%, `#484f6c` 14%, `#e7e5ec` 11%, `#9e7b57` 7%, `#efc080` 6%, `#bc3d3d` 1% |
| 4 Sunset hill street | `#7a516c` 27%, `#412b3d` 17%, `#4e2f63` 14%, `#e6a483` 13%, `#b1919f` 9%, `#c35f74` 9%, `#f9dfd7` 7%, `#2b969f` 3% |
| 5a Neon sign off | `#2e2745` 31%, `#100f1e` 20%, `#1c1832` 19%, `#3b3559` 15%, `#4e4988` 10%, `#bfbee0` 3%, `#676781` 2%, `#dfb156` 1% |
| 5b Neon sign on | `#403154` 32%, `#664a72` 19%, `#201930` 19%, `#5d5696` 13%, `#6887ad` 6%, `#aa457f` 5%, `#dcd7f0` 4%, `#eaa65c` 2% |
| 6 Duck crossing | `#5e676e` 26%, `#c3ccc3` 24%, `#909d9f` 24%, `#4d623b` 11%, `#82977a` 8%, `#1f1812` 3%, `#d85650` 2%, `#f0cd58` 2% |
| 7 Stadium | `#26264a` 24%, `#4a4871` 23%, `#d25c49` 20%, `#ded7e6` 9%, `#934a4c` 9%, `#888a9b` 7%, `#5678c4` 3%, `#4c8d57` 3% |
| 8a Storm roof | `#1f2a43` 32%, `#333d5a` 28%, `#11192b` 16%, `#4c5c78` 10%, `#9395a5` 5%, `#574e51` 4%, `#e2d2e5` 3%, `#b5915f` 2% |
| 8b Dawn roof | `#413b4b` 21%, `#5d515c` 20%, `#8b767c` 18%, `#b38e8a` 15%, `#eda895` 11%, `#fcc29a` 6%, `#fbebe4` 6%, `#271611` 3% |
| 9 Sunrise ending | `#7a5060` 37%, `#413477` 15%, `#ee8698` 10%, `#fba88d` 10%, `#a86494` 9%, `#fdd694` 8%, `#ecd3c6` 7%, `#2d1206` 4% |

### Characters and props

| Item | Main colour | Other |
|---|---|---|
| Hero, day and night | `#ffffff` | far arm and leg `#b3bcd8` at night, `#babcc2` at dawn |
| Other people (grey bodies) | `#a79a91` | at dawn; only the hero is white |
| Red scarf (story prop) | `#fd3230` | `#dd3236` subway, `#d12b35` storm, `#ff4845` sunrise |
| Old lady dress | `#9f6caa` | handbag `#d94e66` |
| Teal dress | `#219583` | `#318f81` sunrise; hair `#894c30` |
| Brown coat | `#856049` | `#61554b` at night; beanie `#90835b`; blanket `#b38a59` |
| Yellow raincoat | `#f8ac24` | `#c1aa2d` at night |
| Worker | vest `#f7832d` | helmet `#ffcc40` |
| Schoolboy | cap `#3f8af9` | backpack `#429358` |
| Dog | `#e6a65d` | `#d88854` sunrise |
| Cat | `#e38b3f` |  |
| Ducklings | `#ffe655` |  |
| Soda machine | `#1f78d6` | header `#ffa289` |
| Bus sign / taxi | `#fecc44` | `#fce581` |
| Bus / blue car / truck | `#d7443f` | `#677f9b` / `#1b9ca3` |
| Neon letters, lit | pink `#ffa9e2` | cyan `#acffff` |
| Finish board / track | `#fb4554` | `#de6347` |
| Title text | `#fffdff` | second line `#f85858` |
| Speech bubble | `#ffffff` | black outline and black text |

### Skies, top to bottom

| Sky | Colours |
|---|---|
| Rain night (shot 1) | `#10161e` |
| Sunset (shot 4) | `#3c2456` to `#9b4769` to `#f26b73` to `#f7f3e7` |
| Stadium night (shot 7) | `#1f2248` |
| Storm (shot 8) | `#162138` |
| Clearing (f1400) | `#605561` |
| Dawn (f1510) | `#cb9999` to `#feb896` |
| Sunrise (shot 9) | `#453985` to `#874f87` to `#f08691` to `#fb9f8e` |

## 5. Strokes

**Main rule:** one outline weight for the whole character, and it scales with the camera zoom. This is different from the references in the main `style.md`, where the outline stays the same width at any shot size.

| Frame | Head width with outline (px) | Head, % of frame height | Outline (px) | Outline at 1080 (px) | Outline, % of head width |
|---|---|---|---|---|---|
| 20 | 38.3 | 4.49% | 2.7 | 6.1 | 7.04% |
| 45 | 39.4 | 4.61% | 2.1 | 4.7 | 5.33% |
| 100 | 45.7 | 5.35% | 3.1 | 7.0 | 6.78% |
| 180 | 46.2 | 5.41% | 2.8 | 6.3 | 6.06% |
| 200 | 50.0 | 5.86% | 3.2 | 7.2 | 6.4% |
| 260 | 45.0 | 5.27% | 2.3 | 5.2 | 5.11% |
| 330 | 61.1 | 7.15% | 3.6 | 8.1 | 5.89% |
| 490 | 46.1 | 5.4% | 2.8 | 6.3 | 6.07% |
| 575 | 38.7 | 4.53% | 2.4 | 5.4 | 6.2% |
| 645 | 40.8 | 4.78% | 2.5 | 5.6 | 6.12% |
| 672 | 49.9 | 5.84% | 3.1 | 7.0 | 6.22% |
| 860 | 35.9 | 4.2% | 2.4 | 5.4 | 6.69% |
| 950 | 45.2 | 5.29% | 2.5 | 5.6 | 5.53% |
| 1130 | 33.8 | 3.96% | 2.1 | 4.7 | 6.21% |
| 1200 | 26.4 | 3.09% | 1.9 | 4.3 | 7.21% |
| 1280 | 50.9 | 5.96% | 2.8 | 6.3 | 5.5% |
| 1400 | 50.8 | 5.95% | 3.0 | 6.8 | 5.9% |
| 1450 | 30.2 | 3.53% | 1.9 | 4.3 | 6.3% |
| 1580 | 54.1 | 6.34% | 3.1 | 7.0 | 5.73% |
| 1660 | 38.4 | 4.5% | 2.1 | 4.7 | 5.46% |

- **Median outline:** 2.6 px at 480 = 5.9 px at 1080, or 6.1% of head width (range 5.1 to 7.2%).
- **To rebuild it:** head 108 px wide at 1080 gets an outline of about 6.6 px. Scale both together.
- **Ink:** near-black, about `#050508`. No texture, no taper, round joins and caps.

**Body build** (outer width, divided by head width)

| Part | Ratio | At 1080 when the head is 108 px |
|---|---|---|
| Torso | 0.51 | 55 px |
| Thigh | 0.46 | 50 px |
| Shin | 0.45 | 49 px |
| Upper arm | 0.41 | 44 px |
| Standing height | ~5.3 heads | ~570 px |

Limbs are plain capsules with one bend. No hands, feet or face. The far arm and leg are drawn behind in grey.

**Outlines on props**

| Line | Frame | Width (px) | Width at 1080 (px) |
|---|---|---|---|
| bubble border, WHY? | 1400 | 2.4 | 5.4 |
| bubble border, MY CAT! | 860 | 2.2 | 5.0 |
| bubble border, NO REASON (group) | 1450 | 2.2 | 5.0 |
| bubble border, STOP! | 645 | 2.5 | 5.6 |
| vending machine side | 180 | 3.0 | 6.8 |
| vending machine top | 200 | 3.0 | 6.8 |
| building roof edge | 1400 | 2.6 | 5.9 |
| red bus left side | 672 | 2.5 | 5.6 |
| blue car roof | 672 | 2.1 | 4.7 |
| taxi roof | 672 | 2.0 | 4.5 |
| sign board, CENTRAL | 200 | 1.9 | 4.3 |
| truck cab top | 490 | 2.5 | 5.6 |
| ledge underside, end | 1660 | 2.4 | 5.4 |
| FINISH sign top | 735 | 2.2 | 5.0 |
| stage barrier post | 735 | 2.1 | 4.7 |

- Props the hero touches carry the same black outline as the hero. Buildings use thinner, darker shades of their own colour. Far city blocks, trees and crowds have no outline.
- Speech bubble outline stays about 2.3 px (5.2 px at 1080) at every size.

## 6. Lighting

### Each shot

| # | Shot | Brightness (0-1) | Darkest 5% | Median | Brightest 5% | Saturation | Lab a / b | Top / middle / bottom third |
|---|---|---|---|---|---|---|---|---|
| 1 | Bus stop, rain | 0.27 | 0.04 | 0.20 | 0.87 | 0.40 | +4 / -5 | 0.21 / 0.36 / 0.23 |
| 2 | Subway, soda machine | 0.41 | 0.07 | 0.43 | 0.88 | 0.31 | -2 / -4 | 0.28 / 0.59 / 0.38 |
| 3 | Snow street, scarf gift | 0.44 | 0.14 | 0.36 | 0.92 | 0.30 | +6 / -5 | 0.34 / 0.42 / 0.56 |
| 4 | Sunset hill, runaway pram | 0.43 | 0.16 | 0.38 | 0.83 | 0.38 | +18 / -3 | 0.40 / 0.57 / 0.31 |
| 5 | Neon sign repair | 0.24 | 0.09 | 0.21 | 0.53 | 0.44 | +11 / -16 | 0.17 / 0.32 / 0.22 |
| 6 | Duck crossing | 0.55 | 0.29 | 0.53 | 0.92 | 0.18 | -4 / +4 | 0.64 / 0.60 / 0.41 |
| 7 | Stadium race | 0.40 | 0.14 | 0.36 | 0.85 | 0.45 | +17 / -4 | 0.28 / 0.52 / 0.39 |
| 8 | Rooftop rescue, storm to dawn | 0.30 | 0.12 | 0.27 | 0.62 | 0.41 | +5 / -10 | 0.25 / 0.39 / 0.26 |
| 9 | Sunrise ending, title | 0.47 | 0.17 | 0.40 | 0.96 | 0.41 | +21 / -1 | 0.37 / 0.67 / 0.36 |

The middle third, where the characters are, is the brightest part of the frame in most shots. Lab a: + is red, - is green. Lab b: + is yellow, - is blue.

### Light against shadow, same material

| Material | Lit | Shadow | Brightness ratio | Real light ratio | Stops |
|---|---|---|---|---|---|
| Hero near limb to far limb, night f1280 | `#ffffff` | `#b3bcd8` | 0.74 | 0.51 | -1.0 |
| Hero near limb to far limb, dawn f1400 | `#ffffff` | `#babcc2` | 0.74 | 0.5 | -1.0 |
| Snow, lamp pool to dark f330 | `#e7e5f0` | `#7e8ebf` | 0.62 | 0.35 | -1.5 |
| Floor, sunray to shadow f1580 | `#8d5f73` | `#654159` | 0.7 | 0.48 | -1.1 |
| Road, open to cast shadow f645 | `#606872` | `#4f585f` | 0.84 | 0.7 | -0.5 |

### Vignette (centre = 1.00)

| Distance to corner | 0-10% | 10-20% | 20-30% | 30-40% | 40-50% | 50-60% | 60-70% | 70-80% | 80-90% | 90-100% |
|---|---|---|---|---|---|---|---|---|---|---|
| Vignette alone, read from the full-white frame f1522 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 1.00 | 0.97 | 0.88 | 0.82 |
| Average of all shots, scenery included | 1.00 | 0.97 | 0.93 | 0.90 | 0.86 | 0.81 | 0.69 | 0.54 | 0.41 | 0.33 |

The exact corners are at 0.78 on the white frame. That frame is partly clipped, so treat 0.78 as the lightest the corners get.

### Glow and blur

| Item | Value |
|---|---|
| Neon glow (red channel above the letters, on minus off) | +0.49 at the letter, +0.25 at 15 px, +0.21 at 27 px, still +0.09 at 135 px |
| Same, at 1080 | bright halo about 35 px wide, soft tail about 300 px |
| Sun, solid disc | radius 50 px = 10% of frame width (112 px at 1080) |
| Sun, falloff (brightness) | 0.99 disc, 0.94 at edge, 0.80 at 2x radius, 0.63 at 3.8x radius |
| Foreground blur (bushes, crowd) | sigma 7 to 8 px (16 to 18 px at 1080) |
| Foreground blur (subway platform edge) | sigma 3.5 px (8 px at 1080) |
| Character edge | sigma 0.6 px (sharp) |

- **Light sources are always in the picture:** street lamp cone, shop windows, neon, tube lights, floodlights, sun. The character itself stays flat, with no shading beyond a very light edge.
- **Depth is three layers:** blurred dark foreground at the bottom 15 to 25% of the frame, sharp character layer, soft hazy background.
- **Wet or shiny floors** (shots 1, 2, 5) show a faint flipped copy of the characters.

## 7. Camera

**One rule:** the camera looks straight on from the side, at about eye level. There are no close-ups of faces, no over-the-shoulder shots and no top-down shots. Energy comes from zoom, pan and tilt.

| # | Shot | Zoom (start = 1.00) | Lean (deg) | Pitch (deg) | Hero feet, % down the frame | Hero height, % of frame | Usual drift, % width/s | Fast moments, % width/s |
|---|---|---|---|---|---|---|---|---|
| 1 | Bus stop, rain | 1.00 to 1.20 (push after the splash, f81-95) | 0 | ~0 to -5 | ~71% | 24.6 (f45) | 2.5 | 8.6 |
| 2 | Subway, soda machine | 1.00 to 1.17 (f195) to 1.06 | 0 | ~-5 | ~69% | 30 (f200) | 3.5 | 16.8 |
| 3 | Snow street, scarf gift | 1.00 to 1.69 (main push f276-306) | 0 | ~-5 | ~68 to 77% | 27 (f260) to 38 (f330) | 2.4 | 16.9 |
| 4 | Sunset hill, runaway pram | 1.00 to 0.88 (f440), punch in x1.6 at f449-453, back out at f458-461, then 1.00 to 1.19 | 3 to 6, back to 0 at f458-472 | ~0 | ~68% | 29 (f490) | 17.2 | 121.2 |
| 5 | Neon sign repair | 1.00 to 1.09, then 0.91 after the sign lights | 0 | ~0 | ~75 to 82% | 24 (f575) | 7.1 | 21.6 |
| 6 | Duck crossing | 1.00 to 1.35 (main push f650-663) | 0 | ~-5 to -10 | ~67% | 23 (f645) | 10.2 | 28.4 |
| 7 | Stadium race | 1.00 to 1.34 (f775) to 1.10 | 0 | ~-5 | ~67% | 26 (f735) | 37.0 | 86.3 |
| 8 | Rooftop rescue, storm to dawn | see the reframe table | 0, 2 to 4 during the fall (f1002-1040) | ~0 for the roof; city below painted as if from ~-25 | ~68% | 23 (f860) to 29 (f950) | 7.3 | 93.9 |
| 9 | Sunrise ending, title | 1.00 to 0.86 (f1555) to 0.98 (f1610) to 0.71 (f1640) | 0 | ~0 to -10 | ~63% | back view, cut at wall | 1.0 | 35.1 |

### Moves inside the 22.8 s rooftop shot

There is no cut here for 36 beats. These moves do the job of cuts. Head size is the hero's head as % of frame height ("-" = not in frame or not measured).

| Frames | Seconds | Move | Head from (%) | Head to (%) |
|---|---|---|---|---|
| 838-1000 | 27.93-33.33 | slow push while hero walks the plank | 4.2 | 5.3 |
| 1000-1040 | 33.33-34.67 | tilt down with the fall, frame leans 2 to 4 deg | 5.3 | 6.0 |
| 1059-1065 | 35.30-35.50 | push in on the catch | 6.0 | 7.9 |
| 1066-1080 | 35.53-36.00 | fast pull back | 7.9 | 4.1 |
| 1080-1216 | 36.00-40.53 | slow pull back as helpers join | 4.1 | 3.1 |
| 1257-1265 | 41.90-42.17 | punch in to hero | 3.1 | 5.8 |
| 1290-1298 | 43.00-43.27 | pull out and pan left to helpers | 6.0 | - |
| 1299-1322 | 43.30-44.07 | pan left along the chain | - | - |
| 1323-1331 | 44.10-44.37 | pull back to all | - | 3.1 |
| 1338-1345 | 44.60-44.83 | punch in to hero | 3.1 | 4.8 |
| 1383-1395 | 46.10-46.50 | ease in to hero sitting up | - | 5.7 |
| 1428-1436 | 47.60-47.87 | pull back to the group | 5.9 | 3.5 |
| 1457-1464 | 48.57-48.80 | punch in to the hug | 3.5 | 6.0 |

- **Punch in / pull back:** 7 to 9 frames (0.23 to 0.30 s), scale x1.6 to x1.9, fastest in the middle (up to 10% per frame), eased at both ends, with motion blur.
- **Slow pull back:** 4.6 s to shrink the hero to 75% while more people arrive.
- **Shot 4 lean:** the picture leans 3 deg at the start and 6 deg by f440. The street itself slopes about 11 deg on screen. The lean snaps back to 0 when the truck stops (f458-472). This is the only long tilted shot.
- **Shake after hits:** small, 2 to 8 px (4 to 18 px at 1080), gone in about 8 to 10 frames.

## 8. Speech bubbles and title

| Bubble | First frame | Last frame | Start (s) | On screen (s) | Biggest size, vs resting | Resting size, % of frame |
|---|---|---|---|---|---|---|
| WHY?! | 96 | 117 | 3.20 | 0.73 | 113% | 32.3 x 9.4% |
| NO REASON. | 118 | 145 | 3.93 | 0.93 | 101% | 49.6 x 7.8% |
| MY BABY! | 386 | 411 | 12.87 | 0.87 | 89% | 42.7 x 8.5% |
| STOP! | 621 | 646 | 20.70 | 0.87 | 100% | 29.6 x 8.5% |
| quack. | 656 | 665 | 21.87 | 0.33 | 108% | 19.9 x 5.7% |
| ?! | 734 | 743 | 24.47 | 0.33 | 102% | 14.5 x 5.3% |
| MY CAT! | 844 | 874 | 28.13 | 1.03 | 108% | 36.5 x 7.6% |
| uh oh. | 982 | 989 | 32.73 | 0.27 | 106% | 19.6 x 5.4% |
| NO!! | 1007 | 1019 | 33.57 | 0.43 | 103% | 16.8 x 7.9% |
| GOT YOU! | 1077 | 1105 | 35.90 | 0.97 | 112% | 45.2 x 10.0% |
| PULL!! | 1218 | 1247 | 40.60 | 1.00 | 107% | 39.0 x 9.6% |
| WHY? | 1398 | 1429 | 46.60 | 1.07 | 113% | 35.8 x 10.5% |
| NO REASON. | 1434 | 1455 | 47.80 | 0.73 | 110% | 77.5 x 10.4% |
| brrr... | 1572 | 1591 | 52.40 | 0.67 | 109% | 25.2 x 8.2% |

Sizes are the bubble's white area, tail included. They can be a little low where a hand or edge covers the bubble.

- **Pop-in, size on each frame:** 25%, 61%, 92%, 108%, 112%, 110%, 106%, 102%, 99%, 98%, 99%, 99%.
- **Pop-out, last 4 frames:** 99%, 91%, 70%, 39%, then gone.
- **Letter height:** 23 to 35 px at 480 = 52 to 79 px at 1080. Heavy sans, capitals, except soft lines ("uh oh.", "quack.", "brrr...").
- Median time on screen: 0.80 s. 1 or 2 words each. 14 bubbles, no captions.

**Title**

| Item | Value at 480 | At 1080 |
|---|---|---|
| "BE KIND" | 319 px wide, letters 56 px high, `#feffff` | 718 px, 126 px |
| "FOR NO REASON" | 314 px wide, letters 27 px high, `#f85858` | 707 px, 61 px |
| Position | first line centred at 14.3% of frame height, second at 21.5% | same |
| Tilt | rises to the right by 1.1 deg | same |
| Outline | black with a soft drop shadow | same |


| Frame | Time (s) | Event |
|---|---|---|
| 0 | 0.00 | both lines already on, shrinking from 117% and 128% |
| 9 | 0.30 | settled at 97 to 100% |
| 146 | 4.87 | fade out starts |
| 150 | 5.00 | gone |
| 1542 | 51.40 | BE KIND drops in at 148% or more |
| 1547 | 51.57 | overshoots to 93% |
| 1553 | 51.77 | settled at 100% |
| 1560 | 52.00 | FOR NO REASON drops in at 148% or more |
| 1566 | 52.20 | overshoots to 93% |
| 1572 | 52.40 | settled at 100% |
| 1698 | 56.60 | picture fades to black, title stays |
| 1708 | 56.93 | black, title only |

## 9. Settings to copy this style at 1080x1920, 30 fps

| Setting | Value |
|---|---|
| Music | 94.7 BPM, 19 frames per beat |
| Short scene | 4 beats = 76 frames = 2.53 s |
| Normal scene | 8 beats = 152 frames = 5.07 s |
| Final story scene | 36 beats = 22.8 s, one take |
| Cut | whip pan: 4 frames out, 5 frames in, peak about 27% of frame width per frame |
| Hit | flash up in 1 to 2 frames, half gone in 3; star burst 8 frames; shake 4 to 18 px |
| Hero | white, no face, 5.3 heads tall, 23 to 38% of frame height |
| Outline | 6.1% of head width, scales with zoom |
| Far limbs | 74% of the near limb's brightness |
| Vignette | corners 0.78 or darker, starting 70% of the way out |
| Foreground blur | sigma 16 to 18 px |
| Bubble | 5 frames to 113%, settle by frame 9, 4 frames out |
