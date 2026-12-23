# STYLE: "Luckiest Man Alive" reference shorts, in numbers

Sources: Titanic (75.00 s), Viking Raid (69.60 s of picture), Pompeii (73.00 s). All are 360x640, 30 fps. All 6,528 frames were analysed. The same data is in `style.json`.

**How to read it**
- Frames are 0-based. Time = frame / 30, so timing is exact to 1 frame (0.033 s).
- A cut time is the first frame of the new shot.
- Pixel sizes marked "1080" are the measured 360-wide values x 3.
- **Measured** by script: cuts, colours, luma, line widths, on-screen motion. **Estimated by eye**: head size (about +/-3 points), camera pitch (about +/-10 deg), light direction. Estimated columns are marked `~`.
- The sources are small and compressed, so hex values are good to about +/-5 per channel and line widths to about +/-0.3 px at 360 (1 px at 1080).

## 1. Cut timing summary

| | Titanic | Viking | Pompeii | All |
|---|---|---|---|---|
| Shots | 30 | 40 | 37 | 107 |
| Cuts / transitions | 29 | 39 | 36 | 104 |
| Hard cuts | 21 | 39 | 30 | 90 |
| Average shot (s) | 2.50 | 1.74 | 1.97 | 2.03 |
| Median shot (s) | 1.80 | 1.47 | 1.77 | 1.70 |
| Shortest (s) | 0.40 | 0.43 | 0.17 | 0.17 |
| Longest (s) | 8.33 | 5.07 | 4.13 | 8.33 |
| Shots under 1 s | 1 | 9 | 4 | 14 |
| Shots 1 to 2 s | 16 | 22 | 20 | 58 |
| Shots 2 to 4 s | 9 | 7 | 12 | 28 |
| Shots 4 s or more | 4 | 2 | 1 | 7 |
| Cuts per minute | 23.2 | 33.6 | 29.6 | 28.7 |

**Transition lengths (frames)**

| Type | Count | Length of each |
|---|---|---|
| Hard cut | 90 | 0 (instant) |
| smoke wipe | 6 | 15 (Titanic f179), 18 (Titanic f1236), 23 (Titanic f2088), 17 (Titanic f2238), 12 (Pompeii f5), 22 (Pompeii f687) |
| iris | 3 | 15 (Titanic f429), 7 (Pompeii f562), 8 (Pompeii f1374) |
| dip black | 1 | 13 (Titanic f563) |
| zoom cut | 3 | 8 (Titanic f833), 10 (Titanic f1289), 6 (Pompeii f840) |
| whip cut | 1 | 15 (Pompeii f1896) |

Inside a smoke wipe the exact swap frame is hidden by the smoke; the listed frame is the best estimate and the full span is in `style.json`. Pompeii f687 has the widest uncertainty (+/-7 frames).

## 2. Colour

### Overall palette (share of picture, captions and pills excluded)

- **Titanic:** `#3e68a5` 13.3%, `#28447f` 10.9%, `#e1bf8e` 9.9%, `#434f48` 9.9%, `#1f1b27` 9.8%, `#9c9fb7` 8.7%, `#faf3c8` 8.4%, `#8d6f5d` 8.3%, `#cad0e7` 7.2%, `#be7335` 5.2%, `#399d9c` 5.0%, `#853322` 3.3%
- **Viking Raid:** `#88888e` 12.7%, `#552f18` 11.0%, `#6a482e` 10.6%, `#9b4d22` 10.0%, `#896b44` 9.5%, `#b77d3c` 8.6%, `#312124` 7.8%, `#bdb1ae` 6.7%, `#f4d6ba` 6.7%, `#e9b385` 6.1%, `#4b5a74` 5.7%, `#90ad44` 4.6%
- **Pompeii:** `#825e4f` 16.4%, `#5a4545` 15.8%, `#321b17` 9.7%, `#dd925c` 9.4%, `#a07a64` 9.1%, `#f4ba7f` 7.4%, `#843916` 6.7%, `#c05c21` 6.5%, `#f0e7c1` 5.1%, `#beb7b4` 5.0%, `#459fb4` 4.8%, `#227497` 4.1%

### Averages

| | Titanic | Viking | Pompeii |
|---|---|---|---|
| Mean luma (0-1) | 0.492 | 0.450 | 0.452 |
| Black level, 5th percentile | 0.175 | 0.165 | 0.181 |
| Median luma | 0.501 | 0.436 | 0.451 |
| White level, 95th percentile | 0.826 | 0.786 | 0.722 |
| Mean saturation (HSV, 0-1) | 0.435 | 0.493 | 0.472 |
| Lab a (green - / red +) | +4.5 | +9.1 | +12.1 |
| Lab b (blue - / yellow +) | -2.1 | +19.0 | +16.2 |

### Hero and prop colours by lighting (hex, luma)

| Frame | Samples |
|---|---|
| titanic_f2 | skin `#fde6ba` 0.91, hoodie_lit `#a59bb3` 0.62, hoodie_shadow `#937e79` 0.51, hair `#3a2a3c` 0.18, hair_streak `#524257` 0.28, mug `#e1dbb6` 0.85, clover `#5aa64b` 0.56, shirt `#fae0bd` 0.89, coffee `#6c2e21` 0.23, eye_white `#feffff` 1.00, lid `#fad3aa` 0.85, lid_band `#f8b99e` 0.77 |
| titanic_f310 | skin `#f9dabe` 0.87, hoodie_lit `#ada3c1` 0.66, hoodie_shadow `#88747a` 0.47, jeans `#526fab` 0.43, night_sky `#3963ad` 0.37, pill_fill `#fcfaee` 0.98, pill_stroke `#1f1931` 0.11 |
| titanic_f1700 | moon `#fbfcee` 0.98, sky `#7771b9` 0.47, skin `#b7a5ab` 0.66, hoodie_lit `#626a8e` 0.42, hoodie_shadow `#393a55` 0.23, jeans_lit `#243a76` 0.23, jeans_shadow `#1e3664` 0.20, shirt `#7a7b8e` 0.49 |
| viking_f990 | hair `#2c1f26` 0.13, hair_streak `#463943` 0.24, skin `#fac593` 0.80, neck_shadow `#f5a67b` 0.70, blush `#fba577` 0.71, lid `#f6b784` 0.76, lid_band `#eea27a` 0.69, eye_white `#fceec7` 0.93, brow `#371f28` 0.14, hoodie_lit `#958b8c` 0.55, hoodie_shadow `#4b4a58` 0.29, shirt `#fce9c1` 0.92, mug `#e5c595` 0.79, coffee `#5c2914` 0.20, clover `#5f9d5b` 0.55 |
| viking_f1090 | bread `#d47926` 0.53, cheese `#e89419` 0.62, sail_red `#ab1312` 0.20, sea `#44789d` 0.44 |
| viking_f1460 | skin_storm `#bda3a7` 0.66, hoodie_storm `#727ea4` 0.49, sky_storm `#53617b` 0.38 |
| pompeii_f20 | skin `#fad1a1` 0.84, hoodie_lit `#62636f` 0.39, smoke `#3c2b3b` 0.19 |
| pompeii_f985 | skin `#e78a5f` 0.61, hoodie `#7c5e54` 0.39, shirt `#f6b98d` 0.76 |
| pompeii_f2090 | skin `#fac896` 0.81, hoodie_lit `#969495` 0.58, hoodie_shadow `#5d606b` 0.38, tub `#d5842b` 0.56, pool `#aeefcc` 0.87, clover `#397843` 0.40 |

### Overlay colours

| Item | Hex |
|---|---|
| Caption white | `#fefdff` |
| Caption green (luck words) | `#8eef79` |
| Caption yellow (irony, objects) | `#f5e064` |
| Caption orange (danger) | `#ea8153` to `#ed885e` |
| Status pill fill | `#fcfaee` |
| Status pill stroke | `#1f1931` |

## 3. Lines and strokes

**Main rule:** body and prop outlines keep the same width on screen at any shot size. Eye and brow lines grow with the head.

| Line | Samples | Width at 360 (px) | Width at 1080 (px) | % of head height |
|---|---|---|---|---|
| jaw | 7 | 1.28 to 1.75, median 1.48 | 4.4 | not proportional |
| shirt edge | 4 | 1.77 to 1.87, median 1.80 | 5.4 | not proportional |
| hoodie out | 2 | 1.40 to 2.06, median 1.73 | 5.2 | not proportional |
| mug side | 7 | 1.32 to 2.39, median 1.64 | 4.9 | not proportional |
| eye ring bottom | 7 | 1.46 to 3.37, median 2.73 | 8.2 | 0.80 (0.75 to 0.91) |
| eye ring top | 5 | 1.59 to 3.16, median 2.56 | 7.7 | 0.75 (0.65 to 0.81) |
| lid line | 7 | 2.66 to 5.71, median 4.28 | 12.8 | 1.39 (1.31 to 1.50) |
| brow | 5 | 5.62 to 8.37, median 6.86 | 20.6 | 2.63 (2.27 to 2.89) |
| mouth | 1 | 3.91 to 3.91, median 3.91 | 11.7 | 1.14 (1.14 to 1.14) |

- **Outline to use at 1080x1920:** 4.9 px (median of 20 samples, with the head from 20% to 64% of frame height). Eight more samples in wide shots (head 10 to 16% of frame height) measure 4.7 to 7.2 px, so the line does not get thinner as the camera pulls back.
- **Ink colour:** near-black warm purple. Hair base `#2c1f26`, brow `#371f28`.
- **Eye:** ring height 0.25 of head height including hair; the lid covers 45 to 52% of the eye at rest.

**Caption and pill geometry**

| Item | Value |
|---|---|
| Letter height | 32 px at 360 = 96 px at 1080 = 5.0% of frame height |
| Caption centre | Titanic and Pompeii 71.2% of frame height; Viking 74.5% |
| Caption stroke | about 2.3 px sides, 3.0 px top and bottom at 360 = 7 to 9 px at 1080 |
| Caption pop-in | about 74%, 90%, 100% of full size over 3 frames (0.10 s) |
| Status pill | 293 x 59 px at 360 = 81% x 9% of frame, centre at 13% height, tilted about -2 deg |

## 4. Light

**Shadow against lit side, same material**

| Material | Lit | Shadow | Luma ratio | Linear light ratio | Stops |
|---|---|---|---|---|---|
| Hoodie, Titanic f2 (cool side, warm side) | `#a59bb3` | `#937e79` | 0.82 | 0.65 | -0.6 |
| Hoodie, Titanic f310 | `#ada3c1` | `#88747a` | 0.72 | 0.49 | -1.0 |
| Hoodie, Titanic night f1700 | `#626a8e` | `#393a55` | 0.56 | 0.31 | -1.7 |
| Hoodie, Viking day f990 | `#958b8c` | `#4b4a58` | 0.53 | 0.27 | -1.9 |
| Hoodie, Pompeii beach f2090 | `#969495` | `#5d606b` | 0.65 | 0.39 | -1.3 |
| Skin, face to neck, Viking f990 | `#fac593` | `#f5a67b` | 0.88 | 0.77 | -0.4 |
| Grass, cast shadow, Viking f571 | `#89b137` | `#6b9647` | 0.85 | 0.69 | -0.5 |

**Vignette** (average brightness by distance from centre, centre = 1.00)

| Distance to corner | 0-10% | 10-20% | 20-30% | 30-40% | 40-50% | 50-60% | 60-70% | 70-80% | 80-90% | 90-100% |
|---|---|---|---|---|---|---|---|---|---|---|
| Titanic | 1.00 | 0.95 | 0.90 | 0.88 | 0.88 | 0.87 | 0.82 | 0.76 | 0.69 | 0.64 |
| Viking Raid | 1.00 | 0.96 | 0.92 | 0.90 | 0.86 | 0.84 | 0.83 | 0.81 | 0.76 | 0.76 |
| Pompeii | 1.00 | 0.98 | 0.96 | 0.95 | 0.94 | 0.92 | 0.87 | 0.82 | 0.77 | 0.72 |

These values include the scenery as well as the vignette effect, so treat about 0.70 at the corners as the upper limit of the darkening.

**Direction (~ by eye):** the key is in front of the hero and slightly to camera right, about 30 to 50 deg up. Cast shadows fall to screen left and behind (Viking f90, f571). Faces stay almost flat-lit.

**Light presets (measured on the shots named)**

| Preset | Shots | Mean luma | p5 | p95 | Saturation | Lab a | Lab b |
|---|---|---|---|---|---|---|---|
| Night deck | Titanic 21-27 | 0.34 | 0.11 | 0.67 | 0.57 | +9 | -26 |
| Warm interior | Titanic 4, 9, 11, 12, 13, 14 | 0.62 | 0.22 | 0.96 | 0.47 | +3 | +24 |
| Green corridor | Titanic 5-8 | 0.34 | 0.14 | 0.72 | 0.32 | -7 | +1 |
| Pink dawn | Titanic 28-29 | 0.59 | 0.12 | 0.87 | 0.37 | +9 | +4 |
| Golden village day | Viking Raid 1-16 | 0.48 | 0.18 | 0.81 | 0.48 | +9 | +24 |
| Storm at sea | Viking Raid 23-33 | 0.38 | 0.15 | 0.69 | 0.46 | +7 | +4 |
| Volcanic dusk | Pompeii 3, 5, 6, 7, 8, 17, 18, 19, 20, 21 | 0.36 | 0.15 | 0.60 | 0.43 | +14 | +15 |
| Oven fire | Pompeii 12, 15 | 0.37 | 0.02 | 0.73 | 0.59 | +14 | +25 |
| Fire over sea | Pompeii 26, 27, 28, 30 | 0.50 | 0.22 | 0.79 | 0.56 | +12 | +16 |
| Bright beach | Pompeii 33-37 | 0.68 | 0.28 | 0.96 | 0.29 | +0 | +15 |

## 5. Camera

**Shot size** comes from the hero's head height with hair, as % of frame height: ECU 75+, CU 40-74, MCU 25-39, MS 14-24, WS 6-13, EWS under 6. TOP = pitch of -60 deg or lower. INS = insert with no head visible. WS* = hero's head not visible.

| Opening size of shot | Titanic | Viking | Pompeii | All | % |
|---|---|---|---|---|---|
| ECU | 0 | 0 | 2 | 2 | 2 |
| CU | 3 | 4 | 4 | 11 | 10 |
| MCU | 3 | 6 | 8 | 17 | 16 |
| MS | 11 | 13 | 5 | 29 | 27 |
| WS | 3 | 11 | 7 | 21 | 20 |
| EWS | 2 | 2 | 5 | 9 | 8 |
| TOP | 4 | 1 | 3 | 8 | 7 |
| INS | 1 | 0 | 1 | 2 | 2 |
| WS* | 3 | 3 | 2 | 8 | 7 |

| Opening pitch (~) | Shots | % |
|---|---|---|
| Low angle, +10 deg or more | 7 | 7 |
| Eye level, -5 to +5 | 72 | 67 |
| High, -10 to -45 | 20 | 19 |
| Top-down, -60 to -90 | 8 | 7 |

**Movement across all 107 shots**
- Typical on-screen drift: 7.9% of frame width per second (median of shot medians).
- Fast moments: 41% per second (median of shot 95th percentiles), up to 376%.
- Net zoom in (scale over 1.05): 70 shots. Net zoom out (under 0.95): 22. Nearly fixed: 15.
- Median scale of the zoom-in shots: x1.20.

**Fast moves inside one shot (these are not cuts)**

| Video | Frames | Seconds | Length (frames) | Move |
|---|---|---|---|---|
| Titanic | 271-281 | 9.03-9.37 | 11 | whip tilt from top-down to face |
| Titanic | 557-563 | 18.57-18.77 | 7 | push down into black |
| Titanic | 1108-1118 | 36.93-37.27 | 11 | crane up to top-down |
| Titanic | 1139-1153 | 37.97-38.43 | 15 | tilt down from top-down |
| Titanic | 1560-1573 | 52.00-52.43 | 14 | pull back through chimney |
| Titanic | 1924-1931 | 64.13-64.37 | 8 | tilt |
| Viking Raid | 142-149 | 4.73-4.97 | 8 | runner crosses lens |
| Viking Raid | 214-226 | 7.13-7.53 | 13 | whip pan following axe |
| Viking Raid | 428-434 | 14.27-14.47 | 7 | quick reframe |
| Viking Raid | 712-717 | 23.73-23.90 | 6 | whip down with hammer |
| Viking Raid | 720-726 | 24.00-24.20 | 7 | whip back up |
| Viking Raid | 926-931 | 30.87-31.03 | 6 | reframe to hero |
| Viking Raid | 1026-1030 | 34.20-34.33 | 5 | whip pan to field |
| Viking Raid | 1048-1056 | 34.93-35.20 | 9 | pan to ship |
| Viking Raid | 1257-1262 | 41.90-42.07 | 6 | lightning flash, 6 frames |
| Viking Raid | 1646-1655 | 54.87-55.17 | 10 | tilt down with butter |
| Viking Raid | 1876-1881 | 62.53-62.70 | 6 | reframe after swing |
| Viking Raid | 1916-1922 | 63.87-64.07 | 7 | push in to hero |
| Pompeii | 202-209 | 6.73-6.97 | 8 | tilt down with tub |
| Pompeii | 265-272 | 8.83-9.07 | 8 | tilt and zoom to cup |
| Pompeii | 549-558 | 18.30-18.60 | 10 | whip following rock |
| Pompeii | 846-858 | 28.20-28.60 | 13 | crash zoom out |
| Pompeii | 1545-1547 | 51.50-51.57 | 3 | reframe |
| Pompeii | 1937-1943 | 64.57-64.77 | 7 | whip to beach |

## 6. Every shot

**Columns:** Scale, Pan and Roll are the net on-screen change across the shot. Pan is % of frame width (+ = picture moves right) and % of height (+ = picture moves down). Speed is median / 95th percentile in % of width per second. These come from tracking picture features, not from a 3D camera, so strong foreground motion affects them. `!` marks shots where under 90% of frames could be tracked.

### Titanic: timing and camera

| # | Frame | Start s | End s | Length s | Frames | Transition in | Size | Head % ~ | Pitch ~ | Scale | Pan x / y | Roll | Speed | Content |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0.000 | 3.367 | 3.367 | 101 | start | CU→WS | 62→11 | 0→25 | 0.17 | 78.3 / 61.2 | -13.2 | 26.3 / 143.1 | hero close-up pulls out to iceberg and top-hat man |
| 2 | 101 | 3.367 | 5.967 | 2.600 | 78 | hard | WS→MS | 12→16 | 5 | 1.319 | 2.7 / -18.2 | -1.6 | 14.2 / 29.3 | hero on deck under iceberg |
| 3 | 179 | 5.967 | 14.300 | 8.333 | 250 | smoke wipe | TOP→CU | 12→45 | -90→0 | 7.054 | 1.5 / -27.1 | 37.5 | 3.9 / 95.0 | top-down deck, then whip to hero, then into mug |
| 4 | 429 | 14.300 | 18.767 | 4.467 | 134 | iris | MCU→MS | 32→17 | 0→-25 | 0.73 | -5.7 / -14.7 | 1.1 | 2.8 / 17.7 | grand staircase |
| 5 | 563 | 18.767 | 21.067 | 2.300 | 69 | dip black | MS | 21 | 0 | 0.93 | -0.6 / -16.1 | -0.0 | 13.6 / 101.3 | flooding corridor, walk to camera |
| 6 | 632 | 21.067 | 24.500 | 3.433 | 103 | hard | MS | 17→22 | 0 | 0.993 | -1.5 / -6.3 | 15.3 | 12.4 / 25.7 | side view, doors slam |
| 7! | 735 | 24.500 | 25.967 | 1.467 | 44 | hard | INS | - | 0 | 1.181 | 15.5 / 0.4 | 6.7 | 11.1 / 91.7 | feet insert |
| 8 | 779 | 25.967 | 27.767 | 1.800 | 54 | hard | MS→ECU | 20→110 | 0 | 5.908 | 7.0 / 43.6 | -2.0 | 48.4 / 77.7 | crash zoom to eye |
| 9 | 833 | 27.767 | 30.967 | 3.200 | 96 | zoom cut | CU→MCU | 60→36 | 0→-10 | 0.548 | -4.6 / -9.5 | -6.1 | 4.5 / 31.2 | zoom out: flooded kitchen, steps in pot |
| 10 | 929 | 30.967 | 32.000 | 1.033 | 31 | hard | TOP | 28→30 | -80 | 1.137 | -2.6 / -0.1 | 44.1 | 3.7 / 5.5 | top-down pot |
| 11 | 960 | 32.000 | 33.267 | 1.267 | 38 | hard | MS→WS | 14→8 | 0 | 0.799 | -37.3 / -3.9 | 9.4 | 34.4 / 56.0 | tilted kitchen, pot drifts |
| 12 | 998 | 33.267 | 35.767 | 2.500 | 75 | hard | MS→MCU | 20→30 | 0 | 1.721 | -6.3 / -23.6 | 8.1 | 5.1 / 71.9 | coffee pot slides, fills cup |
| 13 | 1073 | 35.767 | 37.567 | 1.800 | 54 | hard | MCU→TOP | 37→17 | 0→-85 | 0.513 | 3.4 / 3.3 | 4.2 | 4.6 / 52.6 | refill, then rises to top-down |
| 14! | 1127 | 37.567 | 41.200 | 3.633 | 109 | hard | TOP→MCU | 22→34 | -85→15 | 1.329 | 3.3 / 6.4 | 4.5 | 4.4 / 29.6 | pot rises four floors |
| 15! | 1236 | 41.200 | 42.967 | 1.767 | 53 | smoke wipe | WS* | - | -20 | 1.173 | -0.4 / 4.3 | 1.3 | 1.3 / 39.3 | ship at sea, giant wave |
| 16 | 1289 | 42.967 | 45.367 | 2.400 | 72 | zoom cut | MS | 17 | -5 | 1.081 | 15.8 / 4.5 | -9.0 | 8.5 / 18.1 | pot carried by wave |
| 17 | 1361 | 45.367 | 46.700 | 1.333 | 40 | hard | MS→MCU | 20→28 | -5 | 1.134 | -1.5 / 2.0 | 1.9 | 11.1 / 34.3 | best seat on board |
| 18! | 1401 | 46.700 | 48.267 | 1.567 | 47 | hard | MCU | 25 | 20 | 1.123 | 34.2 / 3.3 | 6.0 | 40.6 / 65.7 | over shoulder, chimney snaps |
| 19 | 1448 | 48.267 | 49.867 | 1.600 | 48 | hard | EWS | 5 | 10→-10 | 1.176 | 29.3 / -17.7 | 7.3 | 30.4 / 97.2 | chimney falls |
| 20 | 1496 | 49.867 | 57.167 | 7.300 | 219 | hard | EWS→MCU | 5→25 | 0→10 | 3.546 | -5.5 / 4.6 | -109.0 | 8.3 / 89.6 | through chimney, aerial of break-up, half going up |
| 21 | 1715 | 57.167 | 58.167 | 1.000 | 30 | hard | WS* | - | 0 | 1.041 | 0.4 / 2.6 | -2.3 | 4.4 / 18.6 | bow sinks |
| 22 | 1745 | 58.167 | 59.500 | 1.333 | 40 | hard | TOP | 25 | -80 | 2.114 | 2.3 / -5.7 | 10.5 | 7.6 / 14.4 | over head, straight down |
| 23 | 1785 | 59.500 | 60.567 | 1.067 | 32 | hard | MS | 20→22 | 5 | 1.106 | 0.3 / 0.0 | 0.2 | 0.8 / 2.9 | elevator gag |
| 24 | 1817 | 60.567 | 63.667 | 3.100 | 93 | hard | WS | 9→10 | 0 | 1.066 | -13.0 / -7.0 | 6.6 | 5.5 / 46.4 | ground floor, lifeboat arrives |
| 25 | 1910 | 63.667 | 64.767 | 1.100 | 33 | hard | WS* | - | -30→-20 | 1.113 | -16.3 / -0.8 | -0.7 | 25.4 / 55.6 | steps into lifeboat |
| 26 | 1943 | 64.767 | 69.600 | 4.833 | 145 | hard | WS→MS | 8→17 | 0 | 2.019 | -33.3 / 14.0 | 0.2 | 2.0 / 68.8 | splash, two-shot in boat |
| 27! | 2088 | 69.600 | 70.900 | 1.300 | 39 | smoke wipe | MS | 18 | 0 | 1.024 | -1.2 / 0.6 | 2.5 | 2.7 / 6.2 | after ice drop |
| 28 | 2127 | 70.900 | 72.867 | 1.967 | 59 | hard | MS | 19→17 | 0 | 0.848 | -2.4 / 0.2 | 1.1 | 1.8 / 4.6 | same framing at dawn |
| 29 | 2186 | 72.867 | 74.600 | 1.733 | 52 | hard | MS | 14 | -5 | 0.719 | 1.3 / -3.4 | -2.8 | 4.3 / 6.2 | comment-box CTA |
| 30 | 2238 | 74.600 | 75.000 | 0.400 | 12 | smoke wipe | CU | 62 | 0 | 1.009 | 0.7 / -0.3 | 0.4 | 1.6 / 11.0 | loop back to first frame |

### Titanic: colour and light

| # | Luma | p5 | p95 | Saturation | Lab a / b | Main colours |
|---|---|---|---|---|---|---|
| 1 | 0.61 | 0.10 | 0.92 | 0.27 | +4 / -9 | `#261d2e` 22%, `#b0c6eb` 19%, `#86a7d3` 17%, `#dedff8` 17%, `#f9d9b9` 14% |
| 2 | 0.65 | 0.12 | 0.92 | 0.27 | +4 / -10 | `#e2dff9` 31%, `#b4c8ea` 29%, `#8bafd6` 13%, `#1d1217` 12%, `#977852` 9% |
| 3 | 0.56 | 0.20 | 0.90 | 0.32 | +10 / +4 | `#8e6351` 27%, `#f7ecea` 24%, `#a58383` 16%, `#efbca5` 12%, `#322535` 12% |
| 4 | 0.57 | 0.17 | 0.98 | 0.47 | +9 / +27 | `#e6c676` 24%, `#888d83` 20%, `#fcfcc0` 18%, `#443a31` 13%, `#9f1122` 12% |
| 5 | 0.31 | 0.10 | 0.75 | 0.32 | -6 / -0 | `#425850` 28%, `#2d3d38` 24%, `#111a23` 24%, `#567265` 11%, `#98ab9b` 8% |
| 6 | 0.32 | 0.15 | 0.70 | 0.32 | -9 / +1 | `#41584f` 46%, `#25342f` 34%, `#317e7e` 7%, `#cdd0c7` 5%, `#8ea79d` 5% |
| 7 | 0.32 | 0.21 | 0.64 | 0.38 | -7 / -1 | `#414f40` 46%, `#264765` 31%, `#889c97` 7%, `#1e312b` 7%, `#818723` 6% |
| 8 | 0.43 | 0.14 | 0.80 | 0.26 | -4 / +3 | `#41544e` 40%, `#d1bc9c` 19%, `#24272d` 16%, `#53676c` 12%, `#91a092` 8% |
| 9 | 0.65 | 0.31 | 0.93 | 0.42 | -2 / +19 | `#d6bb8a` 41%, `#ede3ae` 21%, `#38a29d` 13%, `#3b7b77` 12%, `#d26a2d` 8% |
| 10 | 0.59 | 0.34 | 0.95 | 0.46 | -7 / +12 | `#488c8b` 29%, `#4ca9a2` 22%, `#c0b492` 17%, `#ef7c38` 15%, `#fbf9d2` 10% |
| 11 | 0.68 | 0.30 | 0.97 | 0.47 | -11 / +14 | `#f8ebb4` 33%, `#38aaa4` 28%, `#c6c8a2` 15%, `#248788` 12%, `#e3803e` 7% |
| 12 | 0.64 | 0.21 | 0.93 | 0.44 | +1 / +25 | `#a3b791` 24%, `#f0c486` 22%, `#f9e6a6` 20%, `#ad5a28` 16%, `#3b668b` 10% |
| 13 | 0.64 | 0.22 | 0.96 | 0.37 | -5 / +17 | `#a7a88f` 24%, `#fcffbc` 20%, `#399f9a` 18%, `#dccd91` 15%, `#463838` 14% |
| 14 | 0.59 | 0.18 | 0.96 | 0.58 | +9 / +32 | `#fcf294` 22%, `#e9be70` 20%, `#cc652b` 19%, `#39a9a3` 15%, `#9e1220` 12% |
| 15 | 0.42 | 0.15 | 0.80 | 0.52 | +8 / -24 | `#4d6ba8` 47%, `#1c4d8a` 20%, `#7f8eb0` 10%, `#d2cce2` 9%, `#765833` 8% |
| 16 | 0.50 | 0.18 | 0.84 | 0.55 | +9 / -10 | `#899fd5` 28%, `#bc7a37` 24%, `#14669e` 22%, `#e0dfe7` 12%, `#181c47` 8% |
| 17 | 0.48 | 0.17 | 0.89 | 0.48 | +9 / -19 | `#839bd0` 31%, `#426caa` 28%, `#e5d9df` 12%, `#a6532f` 11%, `#30336f` 11% |
| 18 | 0.41 | 0.15 | 0.89 | 0.43 | +13 / -3 | `#724f81` 26%, `#2d2f58` 24%, `#68481e` 20%, `#e6dce1` 13%, `#b4a8b9` 9% |
| 19 | 0.54 | 0.27 | 0.89 | 0.39 | +6 / -3 | `#3369a5` 19%, `#644c34` 19%, `#a37439` 17%, `#e0def0` 16%, `#bbb2c2` 16% |
| 20 | 0.40 | 0.18 | 0.71 | 0.58 | +6 / -16 | `#1f67a3` 37%, `#a27945` 19%, `#41467a` 18%, `#4f9cb8` 12%, `#161424` 8% |
| 21 | 0.33 | 0.08 | 0.48 | 0.53 | +10 / -26 | `#4f68ac` 42%, `#3a4980` 33%, `#161325` 10%, `#604f40` 10%, `#831d2c` 4% |
| 22 | 0.30 | 0.03 | 0.81 | 0.68 | +5 / -25 | `#141123` 30%, `#1867a9` 29%, `#06468c` 21%, `#834d39` 6%, `#778ab0` 6% |
| 23 | 0.31 | 0.09 | 0.65 | 0.45 | +10 / -19 | `#334172` 28%, `#231c25` 25%, `#486aaf` 24%, `#857363` 9%, `#b7a8b0` 8% |
| 24 | 0.32 | 0.15 | 0.60 | 0.64 | +9 / -32 | `#2e3f83` 37%, `#1a65a3` 36%, `#1f2555` 12%, `#907463` 7%, `#abb1ce` 5% |
| 25 | 0.38 | 0.08 | 0.75 | 0.39 | +8 / -8 | `#737a9b` 22%, `#3a4569` 17%, `#5c4437` 17%, `#141223` 16%, `#8c6d5a` 15% |
| 26 | 0.35 | 0.12 | 0.70 | 0.59 | +9 / -29 | `#224280` 36%, `#3d64a5` 28%, `#9798b1` 12%, `#18152b` 8%, `#b0b6d2` 8% |
| 27 | 0.36 | 0.10 | 0.66 | 0.47 | +10 / -22 | `#3c4d86` 34%, `#4c6eb4` 22%, `#7a6a6f` 18%, `#1c182f` 11%, `#b4a6bc` 10% |
| 28 | 0.59 | 0.12 | 0.86 | 0.34 | +11 / +7 | `#f6d2ba` 30%, `#cca8a5` 29%, `#aa7c90` 13%, `#9f5a3f` 10%, `#2a1a22` 10% |
| 29 | 0.58 | 0.13 | 0.87 | 0.41 | +6 / +1 | `#eccbb1` 33%, `#b7a598` 28%, `#1e79a2` 14%, `#0f5284` 11%, `#a55540` 8% |
| 30 | 0.67 | 0.26 | 0.95 | 0.20 | +3 / -4 | `#b7bfd9` 29%, `#dce7f7` 17%, `#f8dab9` 17%, `#342533` 16%, `#9da5be` 13% |

### Viking Raid: timing and camera

| # | Frame | Start s | End s | Length s | Frames | Transition in | Size | Head % ~ | Pitch ~ | Scale | Pan x / y | Roll | Speed | Content |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0.000 | 3.300 | 3.300 | 99 | start | MCU→WS | 35→10 | 0→-10 | 0.353 | -22.1 / -0.6 | -10.2 | 3.1 / 40.9 | hero at table, pull out to raid |
| 2 | 99 | 3.300 | 6.567 | 3.267 | 98 | hard | MS→MCU | 17→31 | 0 | 2.349 | 9.5 / -17.1 | 4.2 | 11.4 / 102.4 | running villager, land on hero |
| 3 | 197 | 6.567 | 11.300 | 4.733 | 142 | hard | MCU→TOP | 25→26 | 0→-60 | 1.684 | -61.8 / -18.7 | 1.5 | 10.4 / 209.3 | viking throws axe, whip to hero, butter pot |
| 4 | 339 | 11.300 | 12.367 | 1.067 | 32 | hard | MCU | 25 | -30 | 1.218 | 0.4 / -0.4 | 0.8 | 0.8 / 1.4 | cream pot insert |
| 5 | 371 | 12.367 | 15.400 | 3.033 | 91 | hard | MS→MCU | 20→29 | -10 | 1.361 | -20.4 / -11.2 | -9.3 | 7.3 / 97.0 | shakes the pot |
| 6 | 462 | 15.400 | 17.233 | 1.833 | 55 | hard | WS* | - | 0 | 1.023 | -41.0 / 7.5 | 2.0 | 31.0 / 143.5 | viking steals pot |
| 7 | 517 | 17.233 | 18.400 | 1.167 | 35 | hard | MS→MCU | 23→33 | 0 | 1.116 | -3.6 / -0.1 | -1.1 | 3.0 / 6.8 | excellent |
| 8 | 552 | 18.400 | 21.567 | 3.167 | 95 | hard | TOP→MS | 12→20 | -70→-10 | 1.43 | 23.2 / -10.2 | -2.0 | 28.3 / 156.5 | top-down to cart |
| 9 | 647 | 21.567 | 23.267 | 1.700 | 51 | hard | MS | 14 | 10 | 1.118 | 5.5 / 7.9 | 1.3 | 7.1 / 22.0 | viking with hammer |
| 10 | 698 | 23.267 | 24.900 | 1.633 | 49 | hard | CU→MS | 40→18 | 0 | 0.912 | -27.7 / 25.2 | 4.0 | 5.9 / 376.2 | hammer, whip down and up |
| 11 | 747 | 24.900 | 26.667 | 1.767 | 53 | hard | MS | 16 | 0 | 1.135 | 4.6 / 0.5 | -5.4 | 8.1 / 20.5 | bumpy road |
| 12 | 800 | 26.667 | 28.133 | 1.467 | 44 | hard | MCU→MS | 30→20 | -5 | 0.9 | -25.6 / 17.8 | 3.3 | 41.9 / 98.3 | butter, burning |
| 13 | 844 | 28.133 | 30.300 | 2.167 | 65 | hard | WS→MS | 10→14 | -35→-10 | 1.528 | -11.7 / -10.0 | -5.5 | 22.1 / 67.7 | chase, arrows |
| 14 | 909 | 30.300 | 31.567 | 1.267 | 38 | hard | MCU | 25→30 | -30→-5 | 1.031 | 30.1 / 13.0 | 16.3 | 64.1 / 123.5 | arrow makes toast |
| 15 | 947 | 31.567 | 33.300 | 1.733 | 52 | hard | CU | 45→62 | 0 | 1.243 | 0.1 / 0.9 | -0.3 | 5.2 / 14.1 | push to face |
| 16! | 999 | 33.300 | 34.467 | 1.167 | 35 | hard | WS* | - | -15→0 | 1.124 | -24.5 / 1.9 | -2.1 | 71.0 / 171.2 | toast cools, whip to field |
| 17 | 1034 | 34.467 | 35.367 | 0.900 | 27 | hard | WS | 10 | 0 | 1.146 | -73.8 / 2.7 | -4.3 | 135.9 / 283.5 | cart flies off dock |
| 18 | 1061 | 35.367 | 35.967 | 0.600 | 18 | hard | WS | 12 | 20 | 1.042 | -31.3 / 3.9 | 0.4 | 40.0 / 121.9 | cart lands on ship |
| 19 | 1079 | 35.967 | 36.467 | 0.500 | 15 | hard | CU | 48 | 0 | 0.999 | -1.2 / 0.1 | 2.7 | 2.6 / 4.7 | spear passes face |
| 20 | 1094 | 36.467 | 37.800 | 1.333 | 40 | hard | WS | 10 | 5 | 1.109 | -0.1 / 1.2 | -2.6 | 2.9 / 11.3 | no ticket |
| 21 | 1134 | 37.800 | 40.067 | 2.267 | 68 | hard | MS | 14 | -40 | 0.945 | 4.5 / -2.8 | 7.0 | 3.1 / 40.7 | four axes |
| 22 | 1202 | 40.067 | 41.733 | 1.667 | 50 | hard | MS→MCU | 19→26 | -5 | 1.281 | 4.1 / 11.6 | 6.3 | 13.4 / 25.1 | sliced cheese |
| 23 | 1252 | 41.733 | 43.133 | 1.400 | 42 | hard | WS | 10→13 | 0 | 1.114 | 9.9 / -25.4 | -2.5 | 28.0 / 124.2 | storm, lightning |
| 24 | 1294 | 43.133 | 44.100 | 0.967 | 29 | hard | WS | 9 | -10 | 1.132 | -0.5 / 0.9 | 0.6 | 4.8 / 9.2 | sick vikings |
| 25 | 1323 | 44.100 | 45.000 | 0.900 | 27 | hard | MS | 15→16 | 0 | 1.027 | -7.6 / 5.3 | -3.0 | 17.9 / 26.4 | sea-sick crew |
| 26 | 1350 | 45.000 | 46.333 | 1.333 | 40 | hard | MS→WS* | 22→- | -35→-45 | 1.109 | 22.6 / -22.5 | 1.5 | 51.8 / 60.0 | butter jar |
| 27 | 1390 | 46.333 | 49.367 | 3.033 | 91 | hard | WS→MCU | 11→35 | 0 | 2.209 | -22.2 / 4.2 | -7.0 | 19.4 / 44.7 | chief with axe |
| 28 | 1481 | 49.367 | 50.400 | 1.033 | 31 | hard | MS | 17→20 | 5 | 1.075 | -9.4 / -1.4 | -4.7 | 11.9 / 14.1 | he swings |
| 29 | 1512 | 50.400 | 50.933 | 0.533 | 16 | hard | MS | 14→16 | 0 | 1.018 | 2.2 / 1.1 | 10.9 | 6.4 / 8.8 | ship tips |
| 30 | 1528 | 50.933 | 52.900 | 1.967 | 59 | hard | MS→MCU | 19→25 | -15→-10 | 1.12 | 9.1 / -5.0 | 5.3 | 16.1 / 63.9 | jar smashed |
| 31 | 1587 | 52.900 | 54.167 | 1.267 | 38 | hard | EWS | 5 | -15 | 1.128 | -1.8 / -0.7 | -1.2 | 2.4 / 31.8 | whale tail |
| 32 | 1625 | 54.167 | 54.600 | 0.433 | 13 | hard | WS | 10→8 | 0 | 1.184 | 5.8 / 20.2 | 1.4 | 86.2 / 168.2 | butter in the air |
| 33 | 1638 | 54.600 | 56.100 | 1.500 | 45 | hard | MS→MCU | 18→25 | 5→-10 | 1.298 | 8.5 / -37.7 | -5.1 | 1.6 / 228.0 | butter lands |
| 34 | 1683 | 56.100 | 58.067 | 1.967 | 59 | hard | EWS | 3 | 0 | 1.21 | -2.9 / 0.8 | -7.1 | 5.0 / 9.3 | ship on giant wave |
| 35 | 1742 | 58.067 | 59.333 | 1.267 | 38 | hard | WS* | - | 10 | 1.259 | 26.3 / 0.1 | 6.8 | 13.2 / 57.3 | village, ship arrives |
| 36! | 1780 | 59.333 | 60.300 | 0.967 | 29 | hard | WS | 7→11 | 10→5 | 1.035 | -14.3 / 2.2 | 0.2 | 19.3 / 55.2 | ship parks |
| 37 | 1809 | 60.300 | 61.100 | 0.800 | 24 | hard | WS | 9 | 5 | 1.082 | -0.5 / -3.1 | -3.7 | 8.1 / 10.8 | chief takes one |
| 38 | 1833 | 61.100 | 66.167 | 5.067 | 152 | hard | WS→MCU | 9→34 | 5→0 | 2.548 | 43.7 / -23.1 | 2.1 | 1.2 / 122.4 | last swing, sandwich closes |
| 39 | 1985 | 66.167 | 67.633 | 1.467 | 44 | hard | CU | 48→52 | 0 | 1.153 | -0.2 / 0.5 | -0.6 | 0.7 / 1.1 | needs pickles |
| 40 | 2029 | 67.633 | 69.600 | 1.967 | 59 | hard | MCU | 36→39 | 0 | 1.162 | 4.6 / 5.5 | 9.0 | 4.7 / 15.4 | loop pose |

### Viking Raid: colour and light

| # | Luma | p5 | p95 | Saturation | Lab a / b | Main colours |
|---|---|---|---|---|---|---|
| 1 | 0.50 | 0.17 | 0.80 | 0.43 | +7 / +22 | `#9b6c42` 31%, `#e4c1a8` 20%, `#948b87` 18%, `#5f4222` 13%, `#9a9f44` 10% |
| 2 | 0.52 | 0.18 | 0.84 | 0.41 | +7 / +20 | `#e1c5ac` 28%, `#a16f44` 22%, `#614b33` 16%, `#9c8e8c` 14%, `#332529` 12% |
| 3 | 0.46 | 0.18 | 0.79 | 0.49 | +9 / +24 | `#a66939` 33%, `#604b33` 21%, `#948a89` 14%, `#f0be9b` 11%, `#8d9c42` 10% |
| 4 | 0.48 | 0.26 | 0.92 | 0.52 | +14 / +27 | `#9c5327` 42%, `#9c7448` 19%, `#928786` 15%, `#fcedc6` 9%, `#573020` 8% |
| 5 | 0.46 | 0.16 | 0.86 | 0.49 | +9 / +24 | `#9d612f` 34%, `#5e4832` 19%, `#998a86` 15%, `#f8cda0` 14%, `#312226` 11% |
| 6 | 0.43 | 0.18 | 0.73 | 0.48 | +8 / +19 | `#94633c` 30%, `#59311c` 23%, `#586680` 16%, `#9f8c86` 14%, `#8c993e` 11% |
| 7 | 0.50 | 0.14 | 0.87 | 0.46 | +11 / +23 | `#f4c799` 24%, `#9e5c25` 22%, `#9e8e89` 20%, `#322227` 12%, `#593419` 12% |
| 8 | 0.49 | 0.18 | 0.73 | 0.57 | +3 / +33 | `#89b039` 25%, `#bf7e43` 19%, `#542e15` 17%, `#834f24` 15%, `#e1a36c` 13% |
| 9 | 0.57 | 0.18 | 0.86 | 0.36 | +7 / +13 | `#ded5cb` 38%, `#925934` 19%, `#7f87a6` 15%, `#4e2b14` 14%, `#c48f57` 10% |
| 10 | 0.46 | 0.17 | 0.77 | 0.49 | +11 / +24 | `#995627` 22%, `#8a7f7b` 16%, `#6d543a` 16%, `#d6c1a5` 16%, `#4a2c19` 15% |
| 11 | 0.47 | 0.17 | 0.81 | 0.49 | +9 / +24 | `#90837e` 26%, `#562d12` 21%, `#824c24` 19%, `#e3b68a` 19%, `#a1cd5c` 8% |
| 12 | 0.42 | 0.16 | 0.78 | 0.53 | +12 / +24 | `#984e25` 25%, `#5b3418` 22%, `#887d78` 20%, `#d79e58` 13%, `#f1c3a2` 10% |
| 13 | 0.45 | 0.17 | 0.78 | 0.54 | +9 / +28 | `#8e532a` 25%, `#4f2c17` 20%, `#bd8245` 19%, `#7e726c` 17%, `#9cc458` 12% |
| 14 | 0.49 | 0.18 | 0.84 | 0.53 | +9 / +29 | `#955324` 25%, `#56301c` 20%, `#897d76` 19%, `#f6c79f` 13%, `#d59334` 12% |
| 15 | 0.54 | 0.13 | 0.89 | 0.35 | +9 / +17 | `#f3bd8f` 29%, `#8c817e` 26%, `#302026` 20%, `#fbe5c2` 10%, `#8d5327` 8% |
| 16 | 0.49 | 0.25 | 0.81 | 0.60 | +12 / +35 | `#d37d23` 28%, `#915425` 24%, `#5d391c` 15%, `#928884` 14%, `#ebc7a2` 10% |
| 17 | 0.50 | 0.19 | 0.82 | 0.54 | +6 / +14 | `#e4c298` 30%, `#3ea7b5` 22%, `#58321a` 19%, `#8d5026` 14%, `#3f768a` 8% |
| 18 | 0.44 | 0.15 | 0.85 | 0.52 | +15 / +17 | `#552e17` 28%, `#e1d4c6` 26%, `#6986a8` 16%, `#7c4e2a` 15%, `#b91412` 13% |
| 19 | 0.52 | 0.14 | 0.83 | 0.51 | +12 / +24 | `#f3bb8d` 27%, `#8e8c90` 25%, `#c1711d` 20%, `#312226` 14%, `#a22413` 11% |
| 20 | 0.42 | 0.15 | 0.85 | 0.63 | +23 / +30 | `#b41311` 27%, `#f8d197` 26%, `#654122` 17%, `#9a5e2e` 13%, `#391f0e` 9% |
| 21 | 0.42 | 0.16 | 0.75 | 0.50 | +8 / +14 | `#522f1c` 26%, `#777781` 25%, `#9b512a` 20%, `#99a9ad` 13%, `#d8a26c` 10% |
| 22 | 0.43 | 0.14 | 0.82 | 0.58 | +9 / +28 | `#563019` 26%, `#8b5026` 23%, `#5d854b` 17%, `#d37f23` 12%, `#f6cb93` 12% |
| 23 | 0.38 | 0.21 | 0.66 | 0.40 | +8 / +2 | `#4f5875` 26%, `#3c312c` 20%, `#6b5137` 19%, `#858790` 14%, `#cecabf` 11% |
| 24 | 0.41 | 0.17 | 0.62 | 0.48 | -1 / -3 | `#547a99` 28%, `#6f98ae` 20%, `#422d1f` 20%, `#73543d` 14%, `#45516a` 9% |
| 25 | 0.35 | 0.17 | 0.60 | 0.47 | +7 / +2 | `#5f4028` 24%, `#7387a3` 22%, `#415072` 20%, `#432b1d` 16%, `#7e5a38` 14% |
| 26 | 0.35 | 0.14 | 0.67 | 0.54 | +12 / +17 | `#794931` 47%, `#462c1b` 26%, `#717da2` 9%, `#a4916e` 7%, `#c6c1c5` 5% |
| 27 | 0.38 | 0.15 | 0.67 | 0.43 | +7 / +3 | `#69748f` 26%, `#735234` 21%, `#482e1c` 20%, `#313b58` 13%, `#b3a8be` 12% |
| 28 | 0.34 | 0.13 | 0.64 | 0.41 | +8 / -0 | `#525c7b` 28%, `#462817` 22%, `#69472d` 15%, `#8c8287` 12%, `#253856` 12% |
| 29 | 0.36 | 0.16 | 0.74 | 0.44 | +8 / +5 | `#664027` 30%, `#71829e` 20%, `#442c1a` 19%, `#46506a` 14%, `#c6c3c6` 9% |
| 30 | 0.36 | 0.14 | 0.71 | 0.47 | +8 / +5 | `#4c2e1c` 32%, `#654d38` 20%, `#7085a6` 20%, `#a67e57` 10%, `#c2b8bc` 9% |
| 31 | 0.42 | 0.14 | 0.80 | 0.51 | +1 / -9 | `#4693ae` 38%, `#46658e` 16%, `#3e261b` 15%, `#323e5d` 12%, `#8b1922` 10% |
| 32 | 0.40 | 0.16 | 0.78 | 0.42 | +14 / +7 | `#c1c3bc` 30%, `#8c151b` 24%, `#363d61` 14%, `#38281e` 12%, `#66462c` 10% |
| 33 | 0.40 | 0.14 | 0.76 | 0.47 | +10 / +14 | `#6b4b2e` 28%, `#422c1a` 23%, `#bfbbb6` 20%, `#727996` 10%, `#a58039` 10% |
| 34 | 0.53 | 0.21 | 0.85 | 0.51 | +2 / +2 | `#deba96` 33%, `#3588a4` 20%, `#14597f` 16%, `#74acb8` 14%, `#4c3521` 10% |
| 35 | 0.53 | 0.20 | 0.85 | 0.46 | +6 / +20 | `#9d96a7` 26%, `#633619` 19%, `#e1cfba` 18%, `#a37a43` 17%, `#8ca13f` 15% |
| 36 | 0.44 | 0.17 | 0.84 | 0.54 | +14 / +24 | `#936c3e` 28%, `#703e1b` 20%, `#9c949d` 16%, `#f3d19c` 14%, `#472813` 13% |
| 37 | 0.46 | 0.14 | 0.85 | 0.52 | +12 / +24 | `#926d42` 34%, `#432410` 15%, `#693e20` 15%, `#f7d39e` 15%, `#bcb4b0` 14% |
| 38 | 0.39 | 0.14 | 0.78 | 0.59 | +14 / +26 | `#743e1b` 31%, `#95663b` 24%, `#402414` 18%, `#e8c2a3` 12%, `#ac8e3c` 9% |
| 39 | 0.49 | 0.12 | 0.82 | 0.42 | +11 / +20 | `#f4b88a` 26%, `#8e857e` 26%, `#2f1f23` 17%, `#a76227` 14%, `#5f4122` 14% |
| 40 | 0.41 | 0.13 | 0.80 | 0.55 | +15 / +24 | `#773d17` 26%, `#352323` 22%, `#aa6222` 16%, `#f7bf90` 16%, `#958b8a` 14% |

### Pompeii: timing and camera

| # | Frame | Start s | End s | Length s | Frames | Transition in | Size | Head % ~ | Pitch ~ | Scale | Pan x / y | Roll | Speed | Content |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0.000 | 0.167 | 0.167 | 5 | start | CU | 50 | 0 | 0.99 | 0.2 / 0.1 | 0.0 | 1.4 / 2.7 | cloud frame, loop seam |
| 2 | 5 | 0.167 | 4.300 | 4.133 | 124 | smoke wipe | CU→WS | 50→9 | 0→5 | 0.261 | -24.6 / -8.1 | -1.0 | 6.6 / 64.8 | hero close-up pulls out to street |
| 3 | 129 | 4.300 | 5.967 | 1.667 | 50 | hard | WS→MS | 11→14 | 5 | 1.088 | -5.2 / 0.2 | 0.5 | 8.5 / 34.0 | pillows on heads |
| 4 | 179 | 5.967 | 7.167 | 1.200 | 36 | hard | MS | 19→22 | 0 | 1.019 | 1.3 / -32.4 | 3.3 | 14.7 / 208.0 | bathtub falls |
| 5 | 215 | 7.167 | 10.200 | 3.033 | 91 | hard | MCU→TOP | 30→- | 0→-70 | 1.368 | 2.2 / -7.5 | -2.1 | 1.8 / 36.2 | under tub, tilt into cup |
| 6 | 306 | 10.200 | 13.800 | 3.600 | 108 | hard | MS | 14→15 | 15 | 1.049 | 5.4 / 2.6 | -1.3 | 2.7 / 16.3 | needs something hot |
| 7 | 414 | 13.800 | 14.833 | 1.033 | 31 | hard | MCU | 26→28 | 5 | 1.121 | 2.7 / 0.1 | -0.2 | 3.0 / 5.4 | holds out cup |
| 8 | 445 | 14.833 | 16.700 | 1.867 | 56 | hard | TOP | - | -90 | 1.353 | -1.3 / 0.6 | -0.9 | 0.6 / 6.2 | top-down cup, rocks miss |
| 9 | 501 | 16.700 | 18.167 | 1.467 | 44 | hard | CU | 52→58 | 0 | 1.182 | 5.6 / -0.0 | 3.0 | 6.2 / 13.5 | side then front close-up |
| 10! | 545 | 18.167 | 18.733 | 0.567 | 17 | hard | WS* | - | 0 | 1.045 | -5.3 / 1.7 | 0.6 | 88.9 / 186.2 | follows rock, whip |
| 11 | 562 | 18.733 | 20.367 | 1.633 | 49 | iris | WS* | - | -10 | 0.88 | -26.7 / -2.9 | -2.7 | 18.0 / 40.2 | bakery |
| 12 | 611 | 20.367 | 21.767 | 1.400 | 42 | hard | MS→MCU | 22→30 | 0 | 1.237 | -0.0 / 7.7 | -0.8 | 0.5 / 58.1 | view from inside oven |
| 13 | 653 | 21.767 | 22.900 | 1.133 | 34 | hard | TOP | - | -90 | 1.06 | -1.8 / 1.0 | -0.8 | 3.7 / 18.1 | roof top-down |
| 14! | 687 | 22.900 | 24.667 | 1.767 | 53 | smoke wipe | TOP | - | -90 | 1.101 | -1.5 / 0.1 | 0.0 | 0.2 / 1.6 | collapsed roof top-down |
| 15 | 740 | 24.667 | 28.000 | 3.333 | 100 | hard | MCU | 28→32 | 0 | 2.432 | 9.7 / -5.3 | 1.2 | 0.9 / 22.4 | inside oven, fire out, crash zoom |
| 16 | 840 | 28.000 | 30.200 | 2.200 | 66 | zoom cut | ECU→WS | 130→9 | 0→5 | 0.06 | -8.7 / -28.3 | -1.6 | 42.6 / 114.5 | eye, zoom out, earthquake |
| 17 | 906 | 30.200 | 31.767 | 1.567 | 47 | hard | MS | 20 | 0 | 1.566 | 14.8 / -3.8 | -0.7 | 12.6 / 20.0 | over shoulder, hill |
| 18! | 953 | 31.767 | 33.400 | 1.633 | 49 | hard | CU | 47→52 | -5→5 | 1.07 | 5.5 / -1.2 | 2.1 | 7.0 / 62.8 | cannot steer |
| 19 | 1002 | 33.400 | 35.333 | 1.933 | 58 | hard | WS | 9 | -30 | 3.853 | -11.4 / 28.6 | 1.2 | 39.2 / 104.1 | behind tub going downhill |
| 20 | 1060 | 35.333 | 37.467 | 2.133 | 64 | hard | MCU | 27→25 | 0 | 3.289 | -9.2 / 8.7 | -5.0 | 12.1 / 18.3 | over shoulder, wall |
| 21 | 1124 | 37.467 | 39.767 | 2.300 | 69 | hard | EWS | 3→5 | -45→10 | 0.36 | -77.0 / -48.4 | -5.0 | 45.5 / 187.6 | rocks, ramp, flight |
| 22! | 1193 | 39.767 | 41.467 | 1.700 | 51 | hard | EWS→WS | 3→12 | 0 | 1.899 | 32.7 / -12.1 | -2.1 | 34.3 / 121.2 | crash into boat |
| 23 | 1244 | 41.467 | 44.400 | 2.933 | 88 | hard | MS | 20 | -15 | 0.915 | -6.3 / 8.5 | 4.7 | 7.9 / 252.3 | mast plugs drain |
| 24 | 1332 | 44.400 | 45.800 | 1.400 | 42 | hard | ECU | 110→130 | 0 | 3.559 | 11.1 / 1.9 | -0.2 | 28.1 / 61.8 | eye close-up, zoom into pupil |
| 25 | 1374 | 45.800 | 49.200 | 3.400 | 102 | iris | EWS | 2 | 0 | 0.894 | -0.6 / -6.1 | 0.2 | 3.4 / 5.3 | volcano wide |
| 26 | 1476 | 49.200 | 52.733 | 3.533 | 106 | hard | WS | 9 | 0 | 1.2 | -1.5 / 7.4 | -0.7 | 3.5 / 34.9 | sail pushed |
| 27 | 1582 | 52.733 | 55.867 | 3.133 | 94 | hard | WS→MS | 8→14 | -5 | 1.986 | -32.1 / -2.7 | 5.5 | 13.8 / 26.9 | fire chases |
| 28 | 1676 | 55.867 | 57.800 | 1.933 | 58 | hard | INS | - | 0 | 1.092 | -0.6 / -0.1 | -0.0 | 0.6 / 1.3 | cup and fire insert |
| 29 | 1734 | 57.800 | 58.567 | 0.767 | 23 | hard | EWS | 2 | -35 | 0.936 | -1.5 / 2.3 | -4.9 | 19.0 / 62.9 | cloud over sea |
| 30 | 1757 | 58.567 | 61.433 | 2.867 | 86 | hard | WS | 8 | -5 | 1.172 | -21.0 / -19.7 | 0.2 | 18.9 / 48.2 | cloud cools |
| 31 | 1843 | 61.433 | 63.200 | 1.767 | 53 | hard | MCU→INS | 29→- | -15 | 1.293 | -27.6 / 0.4 | 0.8 | 7.4 / 161.3 | cloud touches cup, whip |
| 32 | 1896 | 63.200 | 64.133 | 0.933 | 28 | whip cut | MCU | 37 | 0 | 0.915 | 52.9 / 15.0 | 4.4 | 41.9 / 315.9 | still cold |
| 33! | 1924 | 64.133 | 65.500 | 1.367 | 41 | hard | EWS→MS | 5→18 | 0 | 2.196 | -13.7 / -1.5 | 0.7 | 10.9 / 81.7 | beaches |
| 34 | 1965 | 65.500 | 66.667 | 1.167 | 35 | hard | WS | 8→9 | -10 | 1.227 | 23.3 / -0.9 | 3.7 | 14.1 / 94.7 | slides into spring |
| 35 | 2000 | 66.667 | 68.200 | 1.533 | 46 | hard | MCU | 27→30 | -5 | 1.196 | 3.2 / -0.1 | 0.2 | 6.1 / 19.2 | hot bath |
| 36 | 2046 | 68.200 | 70.167 | 1.967 | 59 | hard | MCU | 37 | 0 | 0.917 | -1.7 / 0.7 | 3.2 | 2.6 / 17.3 | too hot |
| 37 | 2105 | 70.167 | 73.000 | 2.833 | 85 | hard | WS | 10→8 | -15→-20 | 0.602 | -28.7 / 13.7 | -10.6 | 9.7 / 34.9 | comment-box CTA |

### Pompeii: colour and light

| # | Luma | p5 | p95 | Saturation | Lab a / b | Main colours |
|---|---|---|---|---|---|---|
| 1 | 0.62 | 0.14 | 0.98 | 0.16 | +4 / +4 | `#eeeae5` 22%, `#545460` 18%, `#c5bfc5` 18%, `#f9d3a3` 16%, `#2c242c` 14% |
| 2 | 0.46 | 0.19 | 0.75 | 0.37 | +10 / +13 | `#6a5d5f` 31%, `#ad8762` 28%, `#955a41` 14%, `#412d32` 12%, `#f6c99e` 11% |
| 3 | 0.37 | 0.15 | 0.59 | 0.42 | +14 / +15 | `#774740` 31%, `#6e5c55` 28%, `#9e6d3f` 16%, `#3f211f` 12%, `#a78672` 8% |
| 4 | 0.41 | 0.12 | 0.71 | 0.59 | +21 / +27 | `#ec9e60` 32%, `#a73e15` 19%, `#311c26` 17%, `#986f54` 11%, `#68290f` 10% |
| 5 | 0.34 | 0.13 | 0.60 | 0.44 | +11 / +13 | `#574749` 39%, `#7a4719` 22%, `#917561` 17%, `#39140b` 9%, `#e9966a` 8% |
| 6 | 0.32 | 0.13 | 0.54 | 0.46 | +15 / +13 | `#6e4b48` 36%, `#8b6651` 21%, `#3c2a31` 19%, `#441b0e` 11%, `#9c351d` 7% |
| 7 | 0.31 | 0.11 | 0.58 | 0.45 | +12 / +12 | `#5e4a45` 42%, `#826558` 17%, `#292c2e` 16%, `#4b1b0c` 13%, `#e59066` 6% |
| 8 | 0.34 | 0.23 | 0.51 | 0.30 | +9 / +10 | `#67554f` 61%, `#574641` 26%, `#91756e` 5%, `#df5e32` 3%, `#eeb44b` 3% |
| 9 | 0.35 | 0.10 | 0.68 | 0.48 | +16 / +17 | `#f29465` 28%, `#4b4143` 22%, `#281617` 17%, `#47240b` 17%, `#917871` 8% |
| 10 | 0.30 | 0.13 | 0.46 | 0.53 | +13 / +18 | `#7e593c` 31%, `#604d46` 30%, `#47190b` 17%, `#653f0c` 11%, `#917569` 8% |
| 11 | 0.45 | 0.16 | 0.64 | 0.68 | +24 / +37 | `#bb7040` 31%, `#a65e33` 26%, `#d68e59` 24%, `#9d3113` 8%, `#563015` 7% |
| 12 | 0.43 | 0.02 | 0.84 | 0.70 | +17 / +36 | `#0a0502` 24%, `#e8a64d` 23%, `#a36046` 14%, `#7e3313` 14%, `#e56711` 13% |
| 13 | 0.37 | 0.22 | 0.59 | 0.69 | +37 / +36 | `#de4723` 33%, `#7d5546` 30%, `#bf3919` 26%, `#581a0a` 6%, `#f4b24c` 4% |
| 14 | 0.48 | 0.17 | 0.75 | 0.54 | +22 / +27 | `#c1b1a1` 22%, `#bc6942` 21%, `#d28f65` 19%, `#7e4d36` 18%, `#b7391e` 10% |
| 15 | 0.35 | 0.02 | 0.68 | 0.54 | +13 / +20 | `#784a3d` 25%, `#a8735c` 20%, `#311f1f` 19%, `#0a0502` 16%, `#e38b2e` 11% |
| 16 | 0.38 | 0.15 | 0.67 | 0.47 | +18 / +19 | `#6d4e46` 32%, `#e8915f` 29%, `#50393c` 12%, `#351d16` 9%, `#9b6941` 9% |
| 17 | 0.39 | 0.12 | 0.69 | 0.45 | +16 / +17 | `#7c534b` 28%, `#583b3c` 23%, `#9a7260` 19%, `#3c1a18` 10%, `#eb9043` 10% |
| 18 | 0.41 | 0.10 | 0.70 | 0.48 | +18 / +20 | `#e99566` 35%, `#2e1719` 18%, `#8e6f5d` 15%, `#74544d` 14%, `#4b3132` 12% |
| 19 | 0.40 | 0.18 | 0.64 | 0.41 | +13 / +16 | `#825f52` 32%, `#5d443f` 26%, `#9d7768` 21%, `#d0813a` 8%, `#45201a` 8% |
| 20 | 0.36 | 0.12 | 0.63 | 0.48 | +17 / +17 | `#936551` 25%, `#744840` 25%, `#573a3e` 18%, `#a97e6b` 11%, `#e89243` 10% |
| 21 | 0.39 | 0.19 | 0.56 | 0.42 | +15 / +15 | `#875e4e` 36%, `#684442` 25%, `#a67b6a` 21%, `#422521` 8%, `#db9b76` 6% |
| 22 | 0.45 | 0.27 | 0.79 | 0.51 | +12 / +12 | `#90664a` 48%, `#6f4245` 22%, `#2085aa` 10%, `#eeaf7e` 10%, `#e6f2f6` 6% |
| 23 | 0.47 | 0.19 | 0.68 | 0.66 | +5 / +8 | `#41abbf` 28%, `#1c6e93` 22%, `#c66d26` 19%, `#8c4517` 16%, `#dca46d` 10% |
| 24 | 0.56 | 0.09 | 0.82 | 0.48 | +19 / +27 | `#f6ab78` 28%, `#f29e6c` 24%, `#271619` 18%, `#dd8a64` 12%, `#7f6860` 10% |
| 25 | 0.41 | 0.22 | 0.70 | 0.49 | +10 / +7 | `#926748` 36%, `#785354` 21%, `#4b3643` 13%, `#3b9aaf` 12%, `#21698f` 9% |
| 26 | 0.47 | 0.20 | 0.79 | 0.52 | +15 / +16 | `#f7bb82` 28%, `#503a4b` 24%, `#92684a` 17%, `#367ea0` 15%, `#b52413` 12% |
| 27 | 0.49 | 0.23 | 0.77 | 0.62 | +10 / +16 | `#217c9f` 19%, `#f6bd4f` 18%, `#40a3b7` 18%, `#b24721` 18%, `#5d343f` 14% |
| 28 | 0.50 | 0.28 | 0.77 | 0.57 | +13 / +17 | `#b53d14` 22%, `#f0af53` 21%, `#3a9cb2` 20%, `#8c7168` 14%, `#42546c` 12% |
| 29 | 0.33 | 0.21 | 0.47 | 0.31 | +5 / -8 | `#5d505a` 37%, `#453b45` 27%, `#357ca3` 18%, `#285384` 12%, `#934637` 4% |
| 30 | 0.53 | 0.22 | 0.84 | 0.53 | +10 / +14 | `#f5b97e` 25%, `#338ba9` 24%, `#5c474c` 18%, `#cac8cc` 14%, `#ae2513` 10% |
| 31 | 0.46 | 0.12 | 0.76 | 0.54 | +14 / +21 | `#ad6730` 22%, `#843e16` 21%, `#d79e71` 21%, `#7a748e` 17%, `#2d1b1f` 10% |
| 32 | 0.47 | 0.11 | 0.77 | 0.48 | +11 / +15 | `#836c6a` 20%, `#f5ba7a` 18%, `#2c1d21` 16%, `#51acbd` 16%, `#c99166` 15% |
| 33 | 0.72 | 0.33 | 0.94 | 0.31 | -2 / +20 | `#decb96` 33%, `#f5e9b5` 22%, `#a5aebb` 20%, `#8fa652` 13%, `#865b33` 8% |
| 34 | 0.68 | 0.34 | 0.96 | 0.23 | +0 / +10 | `#837160` 30%, `#d4c9b7` 20%, `#b2abaf` 19%, `#fae9be` 17%, `#d1fff9` 10% |
| 35 | 0.65 | 0.16 | 0.96 | 0.33 | +2 / +18 | `#f3e8bd` 28%, `#c9c0b0` 25%, `#958776` 17%, `#cb8431` 15%, `#2f252a` 9% |
| 36 | 0.66 | 0.18 | 0.92 | 0.36 | +5 / +22 | `#e2c5a9` 28%, `#eee6be` 23%, `#d3862f` 17%, `#969191` 14%, `#825718` 11% |
| 37 | 0.71 | 0.35 | 0.98 | 0.22 | -3 / +8 | `#f7fcd3` 27%, `#d3c9b6` 24%, `#adb1b8` 23%, `#948772` 15%, `#776759` 9% |

## 7. Where this differs from the older notes

- `reference/SHOT_BREAKDOWN.md` lists about 53 Titanic "shots" because it splits long takes into story beats. Counting only real cuts and transitions gives 30 shots.
- Fixed in `MASTER_PROMPT.md` and the engine: outlines used a constant **world** width. They now have a constant **screen** width of 4.9 px.
- Fixed in `MASTER_PROMPT.md` and the engine: the lid covered about 55% of the eye. It now covers about 50%.
