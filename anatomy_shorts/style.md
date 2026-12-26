# STYLE: anatomy animal shorts (Camel, Dog), in numbers

Sources: Camel (1,945 frames, 64.83 s) and Dog (2,194 frames, 73.13 s). Both 360x640, 30 fps, H.264. All 4,139 frames were extracted with FFmpeg and measured. The same data is in `style.json`.

**How to read it**
- Frames are 0-based. Time = frame / 30. A cut time is the first frame of the new shot, exact to 1 frame (0.033 s).
- "1080" sizes are the 360-wide measurement x 3.
- **Measured by script:** cuts, colours, luma, line widths, zoom, pan, roll, speed. **Judged by eye:** shot size, subject height, camera pitch (about +/-10 deg), light direction and elevation. Columns judged by eye are marked `~`.
- Zoom is the size change of the main subject. Pan is how far the background slides across the shot, in % of frame width (x) or height (y); + means it moves right or down. Roll is in degrees. Speed is % of frame width per second, median / peak. All were tracked by script; 23 shots where the tracker had followed the wrong thing were corrected by hand. "-" means it could not be measured (very dark, or a whip).
- The last frame in a frame range is included, so length = (last - first + 1) / 30.
- Subject height is the visible part of the main subject, from its top to its bottom or the picture edge.
- Captions and number labels are left out of the colour numbers.
- The files are small and compressed: hex values are good to about +/-5 per channel, widths to about +/-0.3 px at 360.

## 1. Cut timing

|  | Camel | Dog | Both |
|---|---|---|---|
| Shots | 19 | 32 | 51 |
| Cuts / transitions | 18 | 31 | 49 |
| Hard cuts | 18 | 31 | 49 |
| Average shot (s) | 3.41 | 2.29 | 2.71 |
| Median shot (s) | 3.20 | 2.35 | 2.57 |
| Shortest (s) | 1.67 | 0.93 | 0.93 |
| Longest (s) | 7.03 | 3.17 | 7.03 |
| Under 1 s | 0 | 1 | 1 |
| 1 to 2 s | 2 | 10 | 12 |
| 2 to 3 s | 6 | 16 | 22 |
| 3 to 4 s | 6 | 5 | 11 |
| 4 s or more | 5 | 0 | 5 |
| Cuts per minute | 16.7 | 25.4 | 21.3 |

**Cuts against captions:** Camel: 18 of 18 cuts land within 3 frames of a new caption, 18 within 5; Dog: 28 of 31 cuts land within 3 frames of a new caption, 30 within 5.

**Effects inside shots (not cuts)**

| Video | Frames | Start s | Length s | What |
|---|---|---|---|---|
| Camel | 81-107 | 2.70 | 0.90 | sun disc arcs right to left across the sky, day 1 |
| Camel | 105-113 | 3.50 | 0.30 | time-lapse night 1: mean luma 0.52 -> 0.11 (f109) -> 0.55 |
| Camel | 117-143 | 3.90 | 0.90 | day 2 sun arc |
| Camel | 141-150 | 4.70 | 0.33 | time-lapse night 2: mean luma 0.42 -> 0.12 (f145) -> 0.52 |
| Camel | 153-162 | 5.10 | 0.33 | day 3 sun arc |
| Camel | 236-262 | 7.87 | 0.90 | fat-cell layer grows tail to head with glowing cream dissolve edge |
| Camel | 273-292 | 9.10 | 0.67 | sun disc and light rays fade in |
| Camel | 335-385 | 11.17 | 1.70 | fat heats from yellow to orange |
| Camel | 382-398 | 12.73 | 0.57 | burnt brown patches spread, haze rises, head droops |
| Camel | 440-480 | 14.67 | 1.37 | fat dissolves off from neck and legs, chunks fly to the back and build the hump |
| Camel | 498-511 | 16.60 | 0.47 | expanding pulse ring on hump, 12-14 frames |
| Camel | 551-554 | 18.37 | 0.13 | wipe right to left: hump turns to blue water cells (4 frames) |
| Camel | 580-587 | 19.33 | 0.27 | water level drops, empty brown cells left |
| Camel | 584-615 | 19.47 | 1.07 | blue drops spill over the body |
| Camel | 594-605 | 19.80 | 0.40 | hump back to fat + pulse ring |
| Camel | 626-694 | 20.87 | 2.30 | sweat drops fall, wet spots collect on sand |
| Camel | 696-706 | 23.20 | 0.37 | sun disc and rays fade in |
| Camel | 753-782 | 25.10 | 1.00 | orange heat colour climbs from feet to head |
| Camel | 859-872 | 28.63 | 0.47 | thermometer mercury rises |
| Camel | 888-899 | 29.60 | 0.40 | pulse ring at thermometer top |
| Camel | 1025-1148 | 34.17 | 4.13 | cells turn round to oval and queue through the narrow vessel |
| Camel | 1063-1072 | 35.43 | 0.33 | small ring marks one cell |
| Camel | 1216-1230 | 40.53 | 0.50 | head swings down to water with motion blur |
| Camel | 1237-1310 | 41.23 | 2.47 | blue-white glow pulses travel up the neck |
| Camel | 1345-1392 | 44.83 | 1.60 | cells swell and burst; none left by f1392 |
| Camel | 1400-1484 | 46.67 | 2.83 | one cell grows, white ring outline on it |
| Camel | 1485-1541 | 49.50 | 1.90 | dust wall climbs and covers the sky |
| Camel | 1588-1625 | 52.93 | 1.27 | two rows of lashes grow |
| Camel | 1625-1648 | 54.17 | 0.80 | sand grains collect on the eye |
| Camel | 1645-1658 | 54.83 | 0.47 | third eyelid sweeps once |
| Camel | 1667-1679 | 55.57 | 0.43 | third eyelid sweeps again |
| Camel | 1698-1707 | 56.60 | 0.33 | nostril slit closes |
| Camel | 1710-1722 | 57.00 | 0.43 | pulse ring on nostril |
| Camel | 1735-1742 | 57.83 | 0.27 | sun fades in |
| Camel | 1747-1770 | 58.23 | 0.80 | fur grows legs to head with white dissolve edge |
| Camel | 1845-1880 | 61.50 | 1.20 | sun rays strengthen |
| Dog | 92-94 | 3.07 | 0.10 | time lapse: day to night in 3 frames |
| Dog | 94-102 | 3.13 | 0.30 | night hold, 9 frames |
| Dog | 102-104 | 3.40 | 0.10 | night to day in 3 frames, dog shadow sweeps the gate |
| Dog | 110-112 | 3.67 | 0.10 | day to night in 3 frames |
| Dog | 112-122 | 3.73 | 0.37 | night hold, 11 frames |
| Dog | 123-123 | 4.10 | 0.03 | one day frame right before the cut |
| Dog | 152-200 | 5.07 | 1.63 | thief hands, eyes, then shoulders rise over cardboard |
| Dog | 222-234 | 7.40 | 0.43 | eye cutaway opens in the skull |
| Dog | 256-275 | 8.53 | 0.67 | mirror layer wipes round the back of the eye, white then teal |
| Dog | 288-292 | 9.60 | 0.17 | three light beams shoot into the eye |
| Dog | 292-302 | 9.73 | 0.37 | beams cross and turn teal after the mirror |
| Dog | 303-320 | 10.10 | 0.60 | almost black screen, 18 frames |
| Dog | 320-340 | 10.67 | 0.70 | scene fades up very slightly |
| Dog | 341-350 | 11.37 | 0.33 | green eye-shine flash: up 5 frames, peak f345, down 5 |
| Dog | 379-384 | 12.63 | 0.20 | eye glow switches on over about 5 frames |
| Dog | 571-576 | 19.03 | 0.20 | nose pops on |
| Dog | 594-604 | 19.80 | 0.37 | cutaway opens in the snout |
| Dog | 608-640 | 20.27 | 1.10 | receptor dots light up from right to left |
| Dog | 692-698 | 23.07 | 0.23 | small dots appear on boy nose |
| Dog | 785-803 | 26.17 | 0.63 | scent threads travel from chicken to dog |
| Dog | 841-876 | 28.03 | 1.20 | orange scent dots drift out |
| Dog | 876-900 | 29.20 | 0.83 | breath smoke pushes scent away |
| Dog | 907-933 | 30.23 | 0.90 | scent dots return and drift off |
| Dog | 965-977 | 32.17 | 0.43 | dark slit opens on side of nose |
| Dog | 1018-1032 | 33.93 | 0.50 | blue breath lines come out of the slit, orange dots go in the front |
| Dog | 1110-1130 | 37.00 | 0.70 | sun fills frame then camera tilts down |
| Dog | 1128-1160 | 37.60 | 1.10 | heat steam rises from the dog |
| Dog | 1177-1183 | 39.23 | 0.23 | round fur patch grows in 7 frames |
| Dog | 1215-1230 | 40.50 | 0.53 | whip move from leg to underside of paw, 16 frames |
| Dog | 1253-1290 | 41.77 | 1.27 | sweat drops on black pads |
| Dog | 1319-1328 | 43.97 | 0.33 | jaw drops open |
| Dog | 1329-1336 | 44.30 | 0.27 | tongue rolls out in 8 frames |
| Dog | 1578-1590 | 52.60 | 0.43 | belly cutaway opens in 13 frames |
| Dog | 1603-1608 | 53.43 | 0.20 | stomach pops in with rice |
| Dog | 1635-1655 | 54.50 | 0.70 | rice glows gold and floats off as energy, pile shrinks |
| Dog | 1808-1818 | 60.27 | 0.37 | brow muscles heat to orange then settle |
| Dog | 1824-1834 | 60.80 | 0.37 | brow muscles contract and lift |
| Dog | 1912-1926 | 63.73 | 0.50 | head tilts, eyes grow into puppy eyes |
| Dog | 2003-2022 | 66.77 | 0.67 | fur grows nose to tail in 20 frames with a glowing cream edge |

## 2. Colour

### Palette (share of picture, weighted by time)

- **Camel:** `#cea481` 24.7%, `#a6adba` 13.9%, `#d0c3bb` 11.6%, `#b9875b` 8.8%, `#943a2e` 7.8%, `#a59181` 6.2%, `#b96b61` 6.0%, `#6a3022` 5.7%, `#3a1c16` 5.5%, `#6a86a8` 5.0%, `#5c5138` 3.6%, `#c96531` 1.3%
- **Dog:** `#121018` 17.3%, `#2a3336` 12.9%, `#c5b9af` 11.1%, `#908985` 11.1%, `#58585b` 9.9%, `#32171a` 9.1%, `#614c43` 8.2%, `#652a27` 6.7%, `#b27f67` 3.8%, `#a33f37` 3.8%, `#3e6093` 3.7%, `#396446` 2.5%

### Averages

|  | Camel | Dog |
|---|---|---|
| Mean luma (0-1) | 0.55 | 0.32 |
| Black level, 5th percentile | 0.17 | 0.03 |
| Median luma | 0.62 | 0.28 |
| White level, 95th percentile | 0.78 | 0.73 |
| Contrast (luma std) | 0.19 | 0.22 |
| Saturation (HSV, 0-1) | 0.38 | 0.39 |
| Lab a (green - / red +) | 11.75 | 5.98 |
| Lab b (blue - / yellow +) | 14.23 | 2.82 |
| Red / blue ratio | 1.41 | 1.16 |

### Materials

| Video | Material | Frame | Lit | Shadow | Highlight |
|---|---|---|---|---|---|
| Camel | muscle | 560 | `#a24b3d` | `#752b21` | `#c6a08f` |
| Camel | muscle_far | 200 | `#b45c52` | `#7f3022` | `#cfa797` |
| Camel | muscle_storm | 1530 | `#a05947` | `#762b16` | `#d2a48c` |
| Camel | bone_leg | 680 | `#c2ae9d` | `#856f59` | - |
| Camel | tendon | 560 | `#cbbcab` | `#a55f55` | `#d8c0ae` |
| Camel | fat | 620 | `#e1b88a` | `#c39964` | `#fbdcc0` |
| Camel | fat_suit | 300 | `#c78f4d` | `#ac6615` | `#deb286` |
| Camel | fat_hot | 385 | `#d37337` | `#ba510c` | `#eaa278` |
| Camel | fur | 1920 | `#bf9169` | `#a77342` | `#d0a884` |
| Camel | sand | 200 | `#cea382` | `#cb9f7c` | `#cfa583` |
| Camel | sand_near | 200 | `#cfa581` | `#c99f7b` | `#d3aa88` |
| Camel | sand_storm | 1530 | `#c98d59` | `#c18248` | `#ce945f` |
| Camel | sky_top | 60 | `#648bb9` | `#6188b8` | `#668cbd` |
| Camel | sky_mid | 200 | `#a9b1bd` | `#a4adbc` | `#abb3bd` |
| Camel | sky_horizon | 200 | `#b9babd` | `#b2b8be` | `#bbbbbd` |
| Camel | storm_dust | 1530 | `#b28456` | `#b3824e` | `#ae8865` |
| Camel | storm_cloud | 1530 | `#7c7c7c` | `#7c7c7c` | `#818181` |
| Camel | cactus | 560 | `#505f3a` | `#444925` | - |
| Camel | pyramid_lit | 560 | `#c1a792` | `#bda38e` | `#c2a893` |
| Camel | pyramid_shade | 560 | `#896e58` | `#7c624d` | `#907662` |
| Camel | water | 1290 | `#416b80` | `#2c5d75` | `#7c879d` |
| Camel | heat_orange | 800 | `#df8861` | `#ca673a` | `#ecae98` |
| Camel | blood_vessel | 1470 | `#993425` | `#851f1a` | `#d0a197` |
| Camel | blood_cell | 1470 | `#b82818` | `#891511` | `#c65b4e` |
| Camel | vessel_wall | 1010 | `#cc8684` | - | - |
| Camel | cutaway_hole | 1470 | `#3f1a19` | `#2d100b` | - |
| Camel | cutaway_rim | 1470 | `#e0d2c6` | `#cfa097` | `#ead3cb` |
| Camel | water_hump | 560 | `#5092b6` | `#2d7395` | `#9ac1e2` |
| Camel | thermometer_red | 890 | `#f8877f` | `#f07562` | `#f8cabc` |
| Camel | eyelid_muscle | 1660 | `#a54a30` | `#5b1f08` | `#5a352a` |
| Camel | eyeball | 1600 | `#2b150a` | `#1c0600` | `#3e2517` |
| Camel | sun_disc | 1920 | `#fffff8` | - | - |
| Camel | sand cast shadow | 200 | `#cda37f` | `#3b2f2d` | - |
| Camel | empty brown hump cells | 590 | `#7a3e2e` | - | - |
| Dog | muscle, day sun (close) | 1820 | `#c46158` | `#601b1d` | `#e88a79` |
| Dog | muscle, day sun (whole animal) | 1150 | `#7f373d` | `#311319` | `#b66766` |
| Dog | muscle, open shade | 1935 | `#67333c` | `#220c13` | `#a25f63` |
| Dog | muscle, night | 436 | `#2a0f13` | `#14040b` | `#3d2325` |
| Dog | muscle, night near warm window | 240 | `#602125` | `#1e0911` | `#663c38` |
| Dog | muscle, gate shot (cooler pink) | 75 | `#af5855` | `#4c1c1d` | `#cd7c7a` |
| Dog | cheek bone, day | 1820 | `#dcccbc` | `#93796e` | - |
| Dog | cheek bone, night | 240 | `#baa69d` | `#92796d` | - |
| Dog | leg bone, day | 1455 | `#a9968e` | `#715853` | - |
| Dog | nose, day | 1000 | `#372f36` | `#0c0a12` | `#696163` |
| Dog | nose, night | 588 | `#08070d` | `#010207` | `#939bb0` |
| Dog | fur tan, final dog | 2140 | `#b87a4a` | `#5c3621` | `#d5ab8d` |
| Dog | fur tan, close-up | 2080 | `#ab6c3f` | `#37221b` | `#c58856` |
| Dog | fur white chest | 2140 | `#e2d3c6` | `#d2b8a5` | - |
| Dog | fur patch (balahibo) | 1200 | `#bd885f` | `#6b4026` | `#dba591` |
| Dog | wolf fur | 1552 | `#938a81` | `#544e4c` | - |
| Dog | gate green, sun | 75 | `#267051` | `#246b4d` | - |
| Dog | gate green, open shade (last shot) | 2140 | `#10372c` | `#10352c` | `#264d41` |
| Dog | gate green, night time-lapse | 116 | `#011415` | `#030e0c` | `#0c1f20` |
| Dog | wall grey plaster | 2035 | `#625d58` | `#55504d` | - |
| Dog | wall teal band | 1200 | `#203745` | `#1f3643` | - |
| Dog | wall cream | 2080 | `#d3bfa9` | `#baa894` | - |
| Dog | wall pink | 860 | `#5c4141` | `#302a2a` | - |
| Dog | block wall, day | 740 | `#69564f` | `#554540` | `#b57d5f` |
| Dog | block wall, night | 200 | `#5e616c` | `#4e5059` | - |
| Dog | cardboard on wall, night | 200 | `#766050` | `#6b5547` | - |
| Dog | ground concrete, day | 2140 | `#aba29b` | `#89837e` | - |
| Dog | ground concrete, gate shot | 75 | `#c7c0b9` | `#b3aca4` | - |
| Dog | ground concrete, night | 470 | `#61616a` | `#504f59` | - |
| Dog | forest floor | 1520 | `#6f5142` | `#453229` | - |
| Dog | soil / dirt yard | 860 | `#695346` | `#52473b` | - |
| Dog | sky top, day | 1745 | `#5984b0` | `#4872a1` | - |
| Dog | sky middle, day (lower than sky top) | 1700 | `#3665a8` | `#2a5590` | - |
| Dog | night sky | 470 | `#1a2437` | `#0d182b` | - |
| Dog | night sky behind head | 436 | `#0b1322` | `#010507` | `#111a2c` |
| Dog | thief clothes | 470 | `#14151d` | `#020209` | `#17181e` |
| Dog | boy skin, sun | 700 | `#cc8a60` | `#4e2d23` | `#e0af86` |
| Dog | boy shirt | 1745 | `#ca4438` | `#31080e` | `#e06254` |
| Dog | boy shirt close | 700 | `#bd3c2a` | `#941d15` | `#c13b28` |
| Dog | boy jeans | 1745 | `#373f55` | `#091020` | `#4d5268` |
| Dog | boy hair | 700 | `#352725` | `#171113` | `#665a4e` |
| Dog | blue barrel, night | 470 | `#053270` | `#01102b` | `#5870a5` |
| Dog | steel bowl | 75 | `#c8c6c7` | `#726f70` | `#fefdf9` |
| Dog | roast chicken | 740 | `#d87f52` | `#5c2510` | `#f1be9d` |
| Dog | tongue | 1360 | `#dd9b9b` | `#c07378` | - |
| Dog | slipper sole | 1700 | `#dfd8d2` | `#b9b6b6` | - |
| Dog | slipper strap | 1700 | `#75a0c6` | `#1a4979` | `#bfc5d1` |
| Dog | fan blades | 1385 | `#5184b1` | `#1d4f7d` | `#88b5e0` |
| Dog | intestine | 1640 | `#793c3a` | `#170409` | `#ad5c53` |
| Dog | stomach lining | 1640 | `#92503f` | `#2b1115` | `#b16b4f` |
| Dog | cavity dark | 1640 | `#220d11` | `#100107` | - |
| Dog | eye retina | 240 | `#84180f` | `#20050a` | `#7c453c` |
| Dog | eye shell (sclera rim) | 240 | `#9f9093` | `#4a393f` | - |
| Dog | eye lens | 240 | `#898e99` | `#707481` | - |
| Dog | tapetum mirror teal (shadow_hex is the retina beside it) | 298 | `#569785` | `#391617` | - |
| Dog | warm lit window | 240 | `#e4ceb7` | `#b8a48c` | - |
| Dog | steel window blind day | 2035 | `#525962` | `#2d353f` | `#827d86` |
| Dog | rice | 1455 | `#c2bcb9` | `#97908e` | - |
| Dog | leaves, forest | 1520 | `#414d3e` | `#222c22` | `#606e56` |

## 3. Strokes and lines

| Video | Item | Samples | Range at 360 px | Median 360 | Median 1080 | Colour | Note |
|---|---|---|---|---|---|---|---|
| Camel | caption stroke, letter side | 6 | 3.34 to 4.34 | 3.47 | 10.4 | `#000000` | median 33 settled captions on light ground, p10-p90 3.31-4.50; first 6 samples listed; median_360 below is the 33-sample value |
| Camel | caption stroke, below letter | 6 | 3.27 to 4.07 | 3.41 | 10.2 | `#000000` | 270 samples, p10-p90 3.23-5.53; first 6 from f11 listed; median_360 is the 270-sample value |
| Camel | caption letter height | 3 | 14.68 to 18.81 | 18.57 | 55.7 | `#fffcfc` | p10/p50/p90 of 2954 stem columns across 103 captions, constant for all settled captions |
| Camel | counter digit height | 5 | 24.00 to 24.00 | 24.00 | 72.0 | `#ffffff` | white fill rows, integer px |
| Camel | counter unit label letter height | 3 | 10.00 to 10.00 | 10.00 | 30.0 | `#ffffff` | white fill rows, integer px |
| Camel | counter underline | 6 | 1.80 to 2.00 | 1.90 | 5.7 | `#f6d042` | thin dark edge around it; runs the full label width |
| Camel | counter label stroke | 4 | 1.80 to 2.50 | 2.00 | 6.0 | `#000000` |  |
| Camel | subject silhouette edge transition (no ink outline) | 6 | 1.41 to 1.94 | 1.54 | 4.6 | - | 10-90 pct luma transition. No drawn outline: luma dip beside the edge only [11.0, 24.0, 4.0, 16.0, 17.0, 6.0] of 255, no dark line visible |
| Camel | muscle fibre stripe spacing | 7 | 4.45 to 10.90 | 7.10 | 21.3 | - | peak-to-peak; scales with zoom: about 10.9 in f1010, 7-8 in f1470, 5 in f560 and f200 |
| Camel | muscle fibre bright stripe width | 7 | 1.94 to 4.31 | 3.07 | 9.2 | `#c6a08f` | half-maximum |
| Camel | tendon / rib strip width, close shot | 3 | 8.50 to 13.40 | 9.00 | 27.0 | `#cbbcab` |  |
| Camel | tendon / rib strip width, whole-body shot | 3 | 3.40 to 6.20 | 3.60 | 10.8 | `#cbbcab` |  |
| Camel | cutaway rim width | 5 | 17.20 to 24.90 | 19.60 | 58.8 | `#e0d2c6` | outer side is soft/feathered, inner side is sharp and slightly ragged |
| Camel | blood vessel wall width | 5 | 7.00 to 12.10 | 10.40 | 31.2 | `#cc8684` |  |
| Camel | eyelash width | 8 | 2.70 to 3.10 | 2.95 | 8.9 | - | dark strands near the tip, extreme close-up |
| Camel | ring drawn on blood cell | 4 | 1.34 to 1.86 | 1.50 | 4.5 | - | thin cream ellipse |
| Camel | pulse ring | 4 | 8.70 to 12.50 | 10.15 | 30.5 | - | soft white ring, expands and fades |
| Camel | dissolve glow edge | 3 | 5.30 to 10.10 | 5.80 | 17.4 | - | cream-white glowing seam while fur or fat grows |
| Camel | fat cell spacing | 4 | 5.00 to 15.60 | - | - | - | crack-to-crack highlights; scales with zoom |
| Camel | sun disc diameter | 3 | 67.40 to 71.70 | 70.00 | 210.0 | `#fffff8` | half-maximum along a horizontal line; rays may widen it slightly |
| Dog | caption stroke, top edge | 9 | 2.38 to 2.88 | 2.75 | 8.2 | `#060205` | median over letter columns, half-maximum |
| Dog | caption stroke, bottom edge | 9 | 2.31 to 2.62 | 2.50 | 7.5 | `#060205` | ring is even, any soft shadow is too weak to measure |
| Dog | caption letter height | 7 | 18.12 to 18.56 | 18.38 | 55.1 | `#ffffff` | full-size capitals on dark frames |
| Dog | counter big number height | 2 | 24.40 to 24.50 | 24.45 | 73.3 | `#ffffff` | only two counters exist; 90th percentile of columns |
| Dog | counter unit word height | 2 | 10.00 to 10.10 | 10.05 | 30.2 | `#ffffff` | only two counters exist |
| Dog | counter underline thickness | 2 | 2.00 to 2.00 | 2.00 | 6.0 | `#f9e364` | 2 px bar 5 px under the number, full label width |
| Dog | ink outline: none (silhouette 10-90% edge) | 8 | 0.95 to 2.45 | 2.05 | 6.1 | - | no ink line: extra dark dip at the edge is 27, 4, 4, 0, 3, 0, 0, 0 of 255; the 27 is the boy's own dark hair rim |
| Dog | muscle fibre spacing, whole-body and half-body shots | 4 | 3.85 to 8.90 | 3.97 | 11.9 | - | light stripe to light stripe, across the fibres |
| Dog | muscle fibre spacing, head and close shots | 4 | 6.55 to 12.50 | 10.82 | 32.5 | - | few stripes per profile (4 to 10), wide spread |
| Dog | muscle fibre light stripe width | 6 | 1.57 to 5.19 | 2.43 | 7.3 | `#c46158` | light stripe luma 0.29-0.70, groove 0.14-0.47 |
| Dog | tendon / white seam | 6 | 3.70 to 12.45 | 6.70 | 20.1 | `#e8d0c5` | close shots; irregular torn edge |
| Dog | eye cutaway shell rim | 4 | 7.85 to 9.40 | 8.38 | 25.1 | `#a49693` | about 3.4% of the eye diameter |
| Dog | belly cutaway rim | 5 | 11.10 to 16.05 | 15.55 | 46.7 | `#c2a79f` | grows with the zoom; inner edge sharp, outer edge soft |
| Dog | breath line, blue | 3 | 3.90 to 4.05 | 4.00 | 12.0 | `#0963a6` | flat colour, with pale blue beads |
| Dog | scent thread, gold | 3 | 1.75 to 3.60 | 2.05 | 6.1 | `#e1c398` | 3.6 sample is where two threads touch |
| Dog | light beam in the eye | 3 | 12.05 to 12.30 | 12.15 | 36.5 | `#f5d8bc` | cream before the mirror, mint after it |
| Dog | boy eyebrow | 2 | 3.10 to 4.10 | 3.60 | 10.8 | `#130100` | solid mesh, not a drawn line; two samples only |
| Dog | ground crack | 2 | 4.45 to 6.75 | 5.60 | 16.8 | - | baked in texture; two clean samples only |
| Dog | gate bar | 3 | 5.00 to 5.60 | 5.00 | 15.0 | `#314325` | mid-distance bars |

## 4. Captions and number labels

|  | Camel | Dog |
|---|---|---|
| Centre, % of frame height | 72.2 | 68.98 |
| Letter height at 360 (px) | 18.6 | 18.4 |
| Widest line, % of width | 72.2 | 80.3 |
| Font (guess) | Arial Black / Archivo Black style heavy sans, all capitals (est) | Montserrat ExtraBold, all capitals (est) |
| Fill | #fffcfc | #ffffff |
| Highlight | #f6d042 | #f9d448 |
| Stroke | #000000 | #060205 |
| Pop-in | 3 frames, scale [0.84, 0.92, 1.0] | 3 frames, scale [0.83, 0.91, 1.0] |
| Captions | 103 | 114 |
| Average length (s) | 0.59 | 0.59 |
| Words per minute, whole video | 140 | 157 |
| Captions with a highlighted word | 52% | 57% |

**Number labels**

| Video | Text | Start s | End s | x % | y % |
|---|---|---|---|---|---|
| Camel | 7+ ARAW | 3.10 | 5.30 | 26.9 | 20.2 |
| Camel | 50 °C | 11.03 | 12.40 | 24.8 | 29.7 |
| Camel | 41 °C | 25.90 | 27.50 | 24.8 | 29.7 |
| Camel | 100 LITRO | 40.57 | 43.37 | 30.1 | 20.2 |
| Camel | 2X+ LAKI | 48.23 | 49.30 | 26.9 | 20.2 |
| Dog | 300 MILYON | 20.10 | 22.10 | 26.9 | 20.8 |
| Dog | 6 MILYON | 23.10 | 23.90 | 26.9 | 20.8 |

## 5. Light

Light direction: 0 = from behind the camera, + = from screen right, - = from screen left, 90 = exactly from the side, 180 = from behind the subject. Directions are by eye, about +/-10 deg for Camel and +/-20 deg for Dog. The sideways shift is only the part of the shadow you see across the screen; the full shadow also runs away from the camera.

| Video | Frame | Setup | Light direction (deg) ~ | Key elevation (deg) ~ | Sideways shadow shift / height | Shadow edge blur (px) | Shadow / lit luma | Corner / centre | Colour note |
|---|---|---|---|---|---|---|---|---|---|
| Camel | 200 | clear day, no visible sun | 30 | 55 | 0.45 | 2.28 | 0.291 | 1.0 | neutral-warm key, blue-grey sky; sand #cda37f; head tip cropped so ratio is a minimum |
| Camel | 300 | day with visible sun and rays: fake back sun, key still from right front | 30 | 55 | - | - | 0.301 | - | hazier, warmer sky |
| Camel | 800 | day with visible sun top left: shadows do not follow it | 30 | 55 | - | - | 0.381 | - | warm haze |
| Camel | 109 | time-lapse night, darkest frame | - | - | - | - | - | - | mean frame luma 0.114 against 0.585 by day |
| Camel | 130 | time-lapse day: head shadow falls to the right, so the key moves here | -70 | 60 | 0.22 | - | 0.719 | - | thin shadow, ratio is an upper bound |
| Camel | 680 | close body shot | 30 | 55 | - | 1.6 | 0.281 | - | neutral-warm |
| Camel | 890 | thermometer shot, prop shadow goes up-left | 30 | 60 | - | 2.07 | 0.354 | 1.099 | neutral-warm, greyer sky |
| Camel | 1200 | oasis | 30 | 58 | 0.375 | - | 0.294 | - | neutral-warm, blue sky |
| Camel | 1530 | sandstorm | 30 | 58 | 0.34 | 1.59 | 0.357 | 1.027 | strong orange grade: sand #c98d59, dust #b28456, grey cloud #7c7c7c |
| Camel | 1700 | sandstorm close-up | - | - | - | - | - | - | orange grade, blurred ground shadows |
| Camel | 1920 | finale: visible sun top right with rays | 40 | 50 | 0.61 | 1.67 | 0.392 | - | warm sand, blue sky, front of camel still fully lit |
| Dog | 20 | day, gate, shot 1 | 50 | 35 | - | - | 0.81 | - | Warm white sun, cool blue sky fill. |
| Dog | 58 | day, gate and bowl | -45 | 60 | - | 2.05 | 0.84 | - | neutral-warm sun, bowl shadow falls to the right |
| Dog | 103 | time-lapse sunrise frame on gate | -60 | 15 | - | - | 0.23 | - | sun low from the left, dog shadow lands on the gate |
| Dog | 116 | time-lapse night | - | - | - | - | - | - | blue-black, frame luma 0.13 against 0.38 by day |
| Dog | 200 | night, block wall | 30 | 60 | - | 7.75 | 0.45 | - | cool grey-blue; shadow measured under the cardboard |
| Dog | 240 | night, warm window behind the head | 160 | 30 | - | - | - | - | warm window #d8c1aa behind, near-black navy elsewhere |
| Dog | 345 | green eye-shine flash | - | - | - | - | - | 0.78 | flat green overlay, peak frame luma 0.47 |
| Dog | 436 | night, dog with glowing eyes | 60 | 55 | - | - | - | - | cool rim on top of the head, eyes are the brightest point |
| Dog | 470 | night, barrel | 40 | 55 | - | - | - | - | cool moonlight on navy sky #121e32 |
| Dog | 700 | day, boy face | 45 | 30 | - | - | - | - | warm sun; lit skin #cc8a60, shadow #4e2d23 |
| Dog | 815 | day, dog behind gate | 60 | 45 | - | 3.05 | 0.24 | - | warm sun from the right, in front; dog shadow falls on the gate at the left |
| Dog | 1140 | noon yard | 35 | 60 | - | 4.2 | 0.85 | 0.76 | hard white ground, slightly warm; steam above |
| Dog | 1213 | noon yard, leg | 35 | 60 | - | 2.7 | 0.85 | 0.82 | same setup as f1140 |
| Dog | 1385 | noon yard, fan | 40 | 55 | - | 7.2 | - | 0.82 | white sun, ground close to clipping |
| Dog | 1520 | forest, wolf | 0 | 60 | - | - | - | - | soft green-brown shade, no hard shadow |
| Dog | 1935 | open shade, front view | 0 | 60 | - | - | - | - | cooler, muscle turns purple-red |
| Dog | 2035 | late sun, finished dog | 55 | 30 | - | - | - | - | warm sun from the right, long shadows to the left |
| Dog | 2140 | late sun, last shot | 55 | 30 | - | 3.0 | 0.8 | 0.77 | warm sun on fur, gate in shade is 0.49 of its sunny luma |

**Focus: edge width in px at 360 (bigger = blurrier)**

| Video | Frame | Subject | Background | Background / subject |
|---|---|---|---|---|
| Camel | 200 | 1.54 | 1.58 | 1.0 |
| Camel | 200 | 1.43 | 3.61 | 2.5 |
| Camel | 560 | - | 1.74 | - |
| Camel | 890 | 1.74 | 3.13 | 1.8 |
| Camel | 1010 | - | 2.4 | - |
| Camel | 1700 | - | 4.2 | - |
| Camel | 1700 | - | 4.3 | - |
| Camel | 1920 | 1.41 | 0.9 | 0.6 |
| Dog | 860 | 2.3 | 10.9 | 4.7 |
| Dog | 1000 | 5.3 | 24.0 | 4.5 |
| Dog | 1270 | 2.1 | 16.5 | 7.9 |
| Dog | 1780 | 2.15 | 6.85 | 3.2 |
| Dog | 1820 | 2.45 | 11.95 | 4.9 |
| Dog | 1552 | 1.8 | 3.8 | 2.1 |
| Dog | 1150 | 2.85 | 2.1 | 0.7 |
| Dog | 2035 | 4.2 | 2.55 | 0.6 |

## 6. Camera

**Shot size at the start of the shot ~**

| Size | Camel | Dog |
|---|---|---|
| WS | 8 | 10 |
| MS | 2 | 9 |
| CU | 1 | 8 |
| INS | 5 | 0 |
| ECU | 1 | 3 |
| EWS | 2 | 1 |
| MCU | 0 | 1 |

**View ~**

| View | Camel | Dog |
|---|---|---|
| side | 18 | 11 |
| 3q-front | 1 | 16 |
| front | 0 | 3 |
| 3q-back | 0 | 1 |
| side → front, underside | 0 | 1 |

**Angle at the start ~**

| Angle | Camel | Dog |
|---|---|---|
| eye level | 18 | 23 |
| low angle, looks up 5 deg or more | 0 | 4 |
| high angle, looks down 5 deg or more | 1 | 5 |

**Movement**

|  | Camel | Dog |
|---|---|---|
| Shots that zoom in (scale over 1.05) | 15 | 26 |
| Shots that zoom out (under 0.95) | 0 | 2 |
| Steady size | 4 | 2 |
| Median scale change | 1.21 | 1.22 |
| Largest scale change | 2.33 | 5.06 |
| Median speed (% width / s) | 5.2 | 14.5 |
| Shots with 5 deg roll or more | 0 | 2 |

## 7. Sound level

|  | Camel | Dog |
|---|---|---|
| Loudness (LUFS) | -14.1 | -14.2 |
| Loudness range (LU) | 2.8 | 2.2 |
| True peak (dB) | -0.1 | -0.2 |

## 8. Every shot

### Camel: timing and camera

| # | Frame | Start s | End s | Length s | Frames | Transition in | Size ~ | Subject height % ~ | Pitch ~ | View ~ | Move ~ | Zoom | Pan x / y | Roll | Speed | Content |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0.000 | 2.600 | 2.600 | 78 | start | WS | 32→41.5 | 0 | side | push in, tracking the walk right | 1.40 | -10.0 / 0.4 | 0.0 | 10 / 13 | muscle camel walks across the desert |
| 2 | 78 | 2.600 | 5.433 | 2.833 | 85 | hard | EWS | 22→25 | 0 | side | pan (tracks walk), no zoom | 1.02 | 8.7 / 0.4 | 0.8 | 8 / 25 | a week without water, days race past |
| 3 | 163 | 5.433 | 9.067 | 3.633 | 109 | hard | WS | 38→46 | 0 | side | push in, slow | 1.13 | -2.5 / -0.2 | 1.6 | 2 / 4 | fat coat wraps the whole body |
| 4 | 272 | 9.067 | 13.300 | 4.233 | 127 | hard | WS | 39→41 | 0→2 | side | push in, slow | 1.21 | 0.6 / -2.0 | 0.0 | 2 / 3 | overheats under the sun in fat |
| 5 | 399 | 13.300 | 17.067 | 3.767 | 113 | hard | WS→MS | 42→55 | 0 | side | push in + pan right | 1.52 | -12.0 / 7.0 | -0.3 | 4 / 17 | fat gathers into one hump |
| 6 | 512 | 17.067 | 20.700 | 3.633 | 109 | hard | MS→ECU | 64→68 | 0→-5 | side | push in, strong | 1.85 | 14.5 / 4.2 | 0.0 | 10 / 18 | hump holds fat, not water |
| 7 | 621 | 20.700 | 23.167 | 2.467 | 74 | hard | MS | 62→76 | 0 | side | push in + drift down | 1.27 | 8.7 / -11.8 | 0.5 | 11 / 13 | sweating wastes water |
| 8 | 695 | 23.167 | 28.633 | 5.467 | 164 | hard | WS | 36→51 | 0 | side | push in, slow | 1.43 | -2.0 / -2.1 | 1.6 | 2 / 8 | body heats up to 41 degrees |
| 9 | 859 | 28.633 | 30.833 | 2.200 | 66 | hard | INS | 65→84 | 0 | side | push in + pan | 1.20 | -6.8 / 3.5 | 1.7 | 6 / 11 | thermometer: fever for a human |
| 10 | 925 | 30.833 | 34.167 | 3.333 | 100 | hard | INS | - | 0 | side | push in, slow | 1.28 | -2.9 / 0.5 | -1.5 | 6 / 14 | neck cutaway, blood thickens |
| 11 | 1025 | 34.167 | 38.300 | 4.133 | 124 | hard | INS | - | 0 | side | drift, slight pull out | 0.96 | -4.7 / 2.2 | 0.4 | 3 / 7 | oval cells pass a narrow vessel |
| 12 | 1149 | 38.300 | 40.500 | 2.200 | 66 | hard | EWS→WS | 27→30 | 0 | side | pan right with walk | 0.95 | -22.9 / -3.3 | 0.0 | 13 / 16 | camel arrives at the oasis |
| 13 | 1215 | 40.500 | 43.700 | 3.200 | 96 | hard | WS→MS | 32→48 | 0→-5 | side | push in + pan | 1.35 | -10.2 / -4.1 | 0.0 | 5 / 17 | drinks 100 litres in 15 minutes |
| 14 | 1311 | 43.700 | 46.467 | 2.767 | 83 | hard | INS | - | 0 | side | push in, slow | 1.16 | -0.5 / -0.7 | 0.7 | 5 / 6 | other animals: cells swell and burst |
| 15 | 1394 | 46.467 | 49.500 | 3.033 | 91 | hard | INS | - | 0 | side | push in, slow | 1.09 | -0.4 / -0.2 | 0.5 | 3 / 6 | camel cell swells over double |
| 16 | 1485 | 49.500 | 51.400 | 1.900 | 57 | hard | WS | 31→34 | 0 | side | push in, slow | 1.09 | -1.6 / -1.1 | 0.4 | 4 / 16 | sandstorm rolls in |
| 17 | 1542 | 51.400 | 56.133 | 4.733 | 142 | hard | CU→ECU | 67→89 | 0 | side | push in, strong + pan | 2.33 | 22.7 / 4.3 | 3.9 | 22 / 37 | lashes grow, third eyelid wipes |
| 18 | 1684 | 56.133 | 57.800 | 1.667 | 50 | hard | ECU | 56→69 | -15 | 3q-front | push in | 1.49 | -4.1 / 1.1 | 0.0 | 8 / 11 | nostril closes |
| 19 | 1734 | 57.800 | 64.833 | 7.033 | 211 | hard | WS | 36→40 | 0→3 | side | slow tilt up, slight pan | 0.98 | 3.7 / 8.1 | 0.5 | 3 / 8 | fur grows, finished camel, CTA |

### Camel: colour and light

| # | Luma | p5 | p95 | Saturation | Lab a / b | Red/blue | Light from ~ | Main colours |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.60 | 0.26 | 0.73 | 0.32 | +6 / +7 | 1.14 | 1h high front | `#cba382` 42%, `#acb3bb` 23%, `#7b96ba` 20%, `#7d3b31` 9%, `#5c5138` 6% |
| 2 | 0.54 | 0.14 | 0.73 | 0.37 | +5 / +1 | 1.02 | moving (time-lapse sun) | `#a5aeb9` 31%, `#c29574` 31%, `#5984b8` 17%, `#4b3021` 14%, `#374860` 7% |
| 3 | 0.62 | 0.28 | 0.74 | 0.31 | +8 / +12 | 1.27 | 1h high front | `#cda582` 51%, `#b4b7bb` 19%, `#91a2ba` 17%, `#8b4237` 9%, `#5a4831` 4% |
| 4 | 0.67 | 0.38 | 0.86 | 0.32 | +9 / +19 | 1.51 | 1h high front; visible sun 1h back | `#d2a782` 42%, `#d9cabd` 29%, `#afa8aa` 13%, `#be7031` 12%, `#5e4226` 4% |
| 5 | 0.63 | 0.29 | 0.74 | 0.31 | +8 / +13 | 1.30 | 1h high front | `#cfa887` 48%, `#a6afbb` 34%, `#8a4134` 7%, `#c18f58` 7%, `#5e4b35` 4% |
| 6 | 0.54 | 0.21 | 0.75 | 0.35 | +12 / +12 | 1.35 | 1h high front | `#acb3ba` 30%, `#cca789` 30%, `#aa574e` 18%, `#723329` 15%, `#584d39` 8% |
| 7 | 0.53 | 0.18 | 0.71 | 0.38 | +12 / +11 | 1.32 | 1h high front | `#cda485` 37%, `#96a5ba` 27%, `#713026` 14%, `#a3544c` 13%, `#483328` 8% |
| 8 | 0.66 | 0.29 | 0.84 | 0.30 | +9 / +16 | 1.48 | 1h high front; visible sun 11h back | `#cca27e` 43%, `#d4cac1` 30%, `#aeadb6` 12%, `#67412d` 8%, `#cd6c39` 8% |
| 9 | 0.63 | 0.31 | 0.73 | 0.30 | +10 / +16 | 1.39 | 1h high front | `#cba07c` 46%, `#c4b4aa` 21%, `#a7a5aa` 19%, `#7a4129` 9%, `#dd7567` 5% |
| 10 | 0.51 | 0.13 | 0.78 | 0.44 | +20 / +16 | 1.59 | 1h high front | `#cc9a80` 35%, `#a34b42` 34%, `#d4bfb5` 12%, `#45201c` 11%, `#95a4bb` 8% |
| 11 | 0.49 | 0.14 | 0.79 | 0.44 | +20 / +17 | 1.66 | 1h high front | `#a1473e` 25%, `#cda280` 23%, `#c67a71` 18%, `#4c2722` 17%, `#c6bbb9` 16% |
| 12 | 0.61 | 0.29 | 0.74 | 0.29 | +5 / +6 | 1.12 | 1h high front | `#cba382` 41%, `#7c93b0` 24%, `#b1b5b9` 22%, `#56513c` 8%, `#834134` 4% |
| 13 | 0.56 | 0.27 | 0.74 | 0.31 | +4 / +3 | 1.06 | 1h high front | `#a3acb9` 36%, `#caa282` 28%, `#496678` 20%, `#594b36` 8%, `#8a463c` 8% |
| 14 | 0.42 | 0.10 | 0.77 | 0.50 | +22 / +17 | 1.78 | 1h high front | `#9d4439` 39%, `#c9977c` 18%, `#3b1c18` 16%, `#c4b9b6` 15%, `#865b4d` 12% |
| 15 | 0.41 | 0.09 | 0.79 | 0.51 | +23 / +18 | 1.84 | 1h high front | `#a5544b` 32%, `#bd9278` 20%, `#3c1b18` 19%, `#912d22` 17%, `#cfbdb6` 13% |
| 16 | 0.51 | 0.23 | 0.61 | 0.45 | +12 / +26 | 1.86 | 1h high front (dust-softened) | `#bf8752` 46%, `#86817e` 23%, `#af8661` 19%, `#7b3218` 7%, `#493d17` 4% |
| 17 | 0.34 | 0.07 | 0.63 | 0.61 | +17 / +20 | 2.10 | 1h high front | `#a89481` 32%, `#88341f` 23%, `#53200f` 19%, `#2c1206` 15%, `#9d6a4a` 10% |
| 18 | 0.47 | 0.15 | 0.65 | 0.59 | +18 / +30 | 2.23 | 1h high front | `#c7905e` 46%, `#903c28` 19%, `#be9978` 16%, `#551d0d` 14%, `#58491f` 5% |
| 19 | 0.61 | 0.32 | 0.81 | 0.28 | +6 / +12 | 1.22 | 1h high front; visible sun 1h back | `#ba8e68` 44%, `#c3bfbe` 31%, `#96a0b7` 14%, `#53523d` 8%, `#855436` 4% |

### Dog: timing and camera

| # | Frame | Start s | End s | Length s | Frames | Transition in | Size ~ | Subject height % ~ | Pitch ~ | View ~ | Move ~ | Zoom | Pan x / y | Roll | Speed | Content |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0 | 0.000 | 1.767 | 1.767 | 53 | start | MS | 73.0→82.0 | 0 | 3q-front | push in + slight pan right | 1.24 | -7.6 / 0.4 | 1.9 | 23 / 60 | muscle dog patrols past green gate |
| 2 | 53 | 1.767 | 4.133 | 2.367 | 71 | hard | MS | 56→60 | -10→-8 | 3q-front | slow push in | 1.08 | 0.0 / 12.7 | 0.0 | 16 / 29 | dog eats empty bowl, day-night time lapse |
| 3 | 124 | 4.133 | 6.967 | 2.833 | 85 | hard | WS | 38.5→17.0 | 0→3 | 3q-front | push in, tilt up | 1.23 | 2.8 / 8.6 | -0.8 | 7 / 15 | night wall, thief climbs over cardboard |
| 4 | 209 | 6.967 | 10.100 | 3.133 | 94 | hard | CU→INS | 68→100.0 | 0 | side | fast push in through skin | 5.06 | -3.0 / 10.4 | -5.3 | 16 / 112 | dog head, zoom into cut-open eye |
| 5 | 303 | 10.100 | 12.433 | 2.333 | 70 | hard | WS | 72.0→85 | 0 | side | slow push in, slight pan | - | - | - | - | dark view, green flash reveals thief |
| 6 | 373 | 12.433 | 15.000 | 2.567 | 77 | hard | MS→CU | 68→85 | 0 | 3q-front | slow push in | 1.90 | 0.2 / -1.8 | 4.2 | 12 / 25 | dog in dark, eyes start to glow |
| 7 | 450 | 15.000 | 17.767 | 2.767 | 83 | hard | WS | 49.5→55.5 | 0 | side | locked, slow push in | 1.13 | 1.2 / 1.8 | -2.9 | 3 / 6 | thief hides behind blue barrel |
| 8 | 533 | 17.767 | 19.667 | 1.900 | 57 | hard | CU→ECU | 69→70 | 0 | side | push in | 2.28 | 33.0 / 2.7 | 4.0 | 25 / 108 | head without nose, nose pops on |
| 9 | 590 | 19.667 | 22.233 | 2.567 | 77 | hard | ECU→INS | 62.5→100.0 | 0 | side | fast push in through snout | 3.05 | 25.6 / -5.1 | -1.4 | 30 / 65 | snout opens, scent scrolls light up |
| 10 | 667 | 22.233 | 23.967 | 1.733 | 52 | hard | CU | 80.0→88.5 | 0 | 3q-front | slow push in | 1.38 | 2.6 / 1.9 | -0.5 | 14 / 24 | boy face, few dots on nose |
| 11 | 719 | 23.967 | 25.900 | 1.933 | 58 | hard | WS | 92.0→98.0 | 8 | 3q-front | slow push in, follows walk | 1.15 | -56.0 / -0.6 | 0.0 | 50 / 56 | boy walks with roast chicken |
| 12 | 777 | 25.900 | 28.033 | 2.133 | 64 | hard | WS | 45.5→49 | -3 | 3q-back | slow push in | 1.17 | 3.7 / 5.4 | -1.8 | 4 / 5 | dog smells chicken through gate |
| 13 | 841 | 28.033 | 31.133 | 3.100 | 93 | hard | CU→ECU | 78→48 | 0 | 3q-front | tilt up and drift right while the head shoves forward | 1.11 | -10.0 / 17.5 | 0.7 | 7 / 58 | scent dots blown away by breath |
| 14 | 934 | 31.133 | 33.867 | 2.733 | 82 | hard | ECU | 51→77 | 0 | 3q-front | push in | 3.50 | -17.1 / -0.7 | 0.4 | 30 / 63 | nose close-up, side slit |
| 15 | 1016 | 33.867 | 37.000 | 3.133 | 94 | hard | ECU | 55→53.5 | 0 | side | near locked, very slow pull out | 0.84 | -0.9 / -0.1 | 1.4 | 4 / 8 | blue breath exits slit, orange scent enters |
| 16 | 1110 | 37.000 | 38.800 | 1.800 | 54 | hard | EWS→WS | 23.5→68 | 22→5 | 3q-front | tilt down from sun, push in | 1.18 | 20.7 / -48.0 | -0.8 | 35 / 161 | giant sun, tilt down to hot dog |
| 17 | 1164 | 38.800 | 40.400 | 1.600 | 48 | hard | MS | 70.5→72.0 | 0 | side | slow push in | 1.68 | 7.6 / -0.5 | -0.5 | 12 / 20 | round fur patch pops on body |
| 18 | 1212 | 40.400 | 43.100 | 2.700 | 81 | hard | MS→ECU | 82→60.0 | -8→12 | side → front, underside | whip down and round to paw | - | - | - | - | leg to underside of paw, sweat |
| 19 | 1293 | 43.100 | 45.700 | 2.600 | 78 | hard | CU | 68.5→92 | 0 | side | push in | 1.87 | -20.5 / -8.0 | 0.3 | 22 / 152 | jaw drops, tongue rolls out |
| 20 | 1371 | 45.700 | 47.700 | 2.000 | 60 | hard | WS | 51→60.0 | 0 | front | slow push in | 1.19 | -3.2 / 1.3 | 1.9 | 8 / 12 | dog next to big electric fan |
| 21 | 1431 | 47.700 | 49.767 | 2.067 | 62 | hard | MS | 77→97 | -10 | 3q-front | tilt up, no net size change | 0.96 | -6.0 / 25.4 | 0.8 | 25 / 52 | dog eats leftover rice |
| 22 | 1493 | 49.767 | 52.167 | 2.400 | 72 | hard | WS→MS | 54→76 | 0 | side | slow push in, tilt up | 1.21 | 1.6 / 26.2 | 0.0 | 25 / 37 | wolf refuses rice in forest |
| 23 | 1565 | 52.167 | 55.267 | 3.100 | 93 | hard | MS→INS | 71→100.0 | 0 | side | fast push in through belly | 3.14 | -0.5 / -6.3 | -2.7 | 15 / 34 | belly opens, stomach digests rice |
| 24 | 1658 | 55.267 | 57.733 | 2.467 | 74 | hard | MCU | 74→72 | 10 | 3q-front | slow push in, bounce | 1.27 | 1.2 / -4.1 | 6.2 | 23 / 50 | dog chews slipper |
| 25 | 1732 | 57.733 | 58.667 | 0.933 | 28 | hard | MS | 82.0→84.0 | 18 | front | slow push in | 1.19 | -2.0 / 6.6 | 1.9 | 24 / 30 | angry boy holds slipper, low angle |
| 26 | 1760 | 58.667 | 61.267 | 2.600 | 78 | hard | CU→ECU | 71→78.5 | 0 | 3q-front | push in | 3.32 | 10.2 / 19.6 | 2.5 | 21 / 45 | head, brow muscles light up |
| 27 | 1838 | 61.267 | 63.433 | 2.167 | 65 | hard | CU | 66.0→73 | 0→5 | 3q-front | slow push in, orbit | 1.17 | -2.1 / 1.4 | 0.0 | 8 / 20 | raised brows, sad-eye face |
| 28 | 1903 | 63.433 | 65.400 | 1.967 | 59 | hard | WS→MCU | 82.0→84 | -20→-25 | front | push in, tilt down, orbit (background slides left 27%) | 1.65 | -27.0 / -8.0 | -0.2 | 10 / 24 | dog looks up with puppy eyes |
| 29 | 1962 | 65.400 | 66.500 | 1.100 | 33 | hard | MS | 48→45 | 0 | side | slow push in | 1.18 | 1.2 / -0.3 | 1.7 | 11 / 17 | boy pets dog, no longer angry |
| 30 | 1995 | 66.500 | 68.400 | 1.900 | 57 | hard | WS | 66.0→70.0 | -5 | 3q-front | orbit (background slides left 33%), slow push in | 1.05 | -33.0 / -0.7 | 1.9 | 7 / 19 | fur grows over whole body |
| 31 | 2052 | 68.400 | 69.967 | 1.567 | 47 | hard | CU | 69.5→72.0 | 0 | 3q-front | orbit (background slides right 32%), slow push in | 1.26 | 32.0 / 1.4 | 0.0 | 5 / 18 | finished dog head |
| 32 | 2099 | 69.967 | 73.133 | 3.167 | 95 | hard | WS | 77→57.5 | -3 | 3q-front | slow pull out | 0.81 | -3.6 / -10.7 | -1.4 | 10 / 28 | finished dog at gate, tongue out |

### Dog: colour and light

| # | Luma | p5 | p95 | Saturation | Lab a / b | Red/blue | Light from ~ | Main colours |
|---|---|---|---|---|---|---|---|---|
| 1 | 0.35 | 0.08 | 0.71 | 0.41 | +5 / +4 | 1.14 | 2h high front | `#a79d95` 34%, `#263b34` 28%, `#361a1d` 19%, `#873535` 13%, `#406493` 6% |
| 2 | 0.34 | 0.04 | 0.74 | 0.45 | -3 / +1 | 0.91 | 10h high front | `#14181c` 29%, `#b3aba4` 23%, `#266048` 23%, `#565d6c` 17%, `#723331` 8% |
| 3 | 0.22 | 0.04 | 0.40 | 0.36 | +3 / -4 | 0.91 | 1h soft, dim night | `#585962` 37%, `#091120` 25%, `#1e1417` 17%, `#39383e` 11%, `#6e574a` 9% |
| 4 | 0.21 | 0.01 | 0.76 | 0.53 | +9 / +5 | 1.44 | 12h warm window behind | `#1a0d11` 52%, `#8f7c72` 15%, `#5b1a16` 14%, `#433a41` 11%, `#d9c6b0` 8% |
| 5 | 0.10 | 0.01 | 0.34 | 0.65 | -2 / -4 | 0.52 | 12h very dim | `#03050d` 51%, `#131b23` 29%, `#21423c` 8%, `#323b46` 8%, `#4c8772` 4% |
| 6 | 0.06 | 0.01 | 0.14 | 0.68 | +3 / -6 | 0.63 | 2h high rim | `#09060e` 57%, `#131d30` 30%, `#1f0c12` 12%, `#4c3f41` 2%, `#b4b9bd` 1% |
| 7 | 0.17 | 0.03 | 0.38 | 0.48 | +3 / -11 | 0.59 | 1h high moon | `#111c2f` 36%, `#595861` 25%, `#0f0e13` 18%, `#082b61` 12%, `#2a272b` 9% |
| 8 | 0.22 | 0.02 | 0.82 | 0.46 | +4 / -2 | 1.03 | 12h warm window behind | `#0f1017` 40%, `#303343` 28%, `#2d1118` 16%, `#dbc4ae` 15%, `#75625c` 3% |
| 9 | 0.21 | 0.02 | 0.75 | 0.56 | +12 / +8 | 1.75 | 11h soft, dim night | `#171014` 38%, `#3d1918` 22%, `#682c24` 18%, `#8b6c5d` 15%, `#e8c5a7` 7% |
| 10 | 0.32 | 0.10 | 0.60 | 0.51 | +19 / +20 | 2.19 | 2h warm front | `#342925` 32%, `#bc754d` 20%, `#733725` 20%, `#ae3020` 15%, `#968576` 14% |
| 11 | 0.33 | 0.12 | 0.60 | 0.35 | +7 / +2 | 1.13 | 1h high front | `#5d4e4b` 39%, `#282725` 21%, `#998d87` 15%, `#385b8f` 13%, `#a9593b` 12% |
| 12 | 0.40 | 0.11 | 0.66 | 0.36 | -4 / +6 | 1.02 | 2h high front | `#38643d` 30%, `#3c3938` 27%, `#a6968a` 23%, `#6e8aa9` 14%, `#934339` 6% |
| 13 | 0.32 | 0.11 | 0.57 | 0.30 | +8 / +7 | 1.37 | 1h high front | `#645045` 31%, `#4a3c3a` 26%, `#95857d` 22%, `#251b21` 11%, `#722728` 10% |
| 14 | 0.28 | 0.06 | 0.61 | 0.33 | +7 / +2 | 1.16 | 2h high front | `#2b353e` 32%, `#978c86` 22%, `#1d1519` 18%, `#5b514b` 14%, `#792928` 14% |
| 15 | 0.33 | 0.06 | 0.65 | 0.27 | +3 / +2 | 1.09 | 1h soft, shade | `#3e433b` 28%, `#7d7b7b` 24%, `#a39a94` 18%, `#1c181f` 17%, `#4c2125` 13% |
| 16 | 0.51 | 0.14 | 0.84 | 0.24 | +5 / -2 | 1.01 | 1h high | `#c7beba` 36%, `#8c817e` 22%, `#532a2d` 15%, `#38434a` 14%, `#5e7ba8` 13% |
| 17 | 0.39 | 0.07 | 0.81 | 0.35 | +9 / +6 | 1.28 | 1h high | `#28272d` 30%, `#c3bab3` 23%, `#635d5b` 17%, `#75322f` 16%, `#b17256` 13% |
| 18 | 0.51 | 0.11 | 0.83 | 0.21 | +4 / +3 | 1.09 | 1h high | `#bfb6b0` 52%, `#302b2f` 23%, `#7e7466` 13%, `#743a3c` 8%, `#526f92` 4% |
| 19 | 0.41 | 0.08 | 0.80 | 0.29 | +7 / +3 | 1.16 | 1h high | `#3a464d` 26%, `#c4b7ad` 26%, `#746c68` 19%, `#34181e` 17%, `#aa5657` 12% |
| 20 | 0.43 | 0.08 | 0.84 | 0.22 | +3 / -2 | 0.98 | 1h high front | `#ccc6c0` 28%, `#544d4e` 25%, `#241c21` 23%, `#949095` 14%, `#39597e` 10% |
| 21 | 0.33 | 0.07 | 0.67 | 0.34 | +9 / +5 | 1.30 | 1h high front | `#311518` 29%, `#837c78` 26%, `#3f3d3d` 18%, `#b3a59d` 16%, `#782b27` 12% |
| 22 | 0.32 | 0.15 | 0.61 | 0.23 | +2 / +7 | 1.25 | 12h soft forest shade | `#4a4a3e` 30%, `#2e2d28` 25%, `#644737` 19%, `#776d62` 19%, `#b5aba5` 8% |
| 23 | 0.27 | 0.03 | 0.59 | 0.45 | +12 / +7 | 1.52 | 12h high | `#1f0f13` 30%, `#4a2325` 23%, `#746d68` 21%, `#844942` 13%, `#af8f77` 13% |
| 24 | 0.32 | 0.08 | 0.78 | 0.42 | +6 / -8 | 0.81 | 12h high | `#40474b` 37%, `#315a95` 25%, `#2d171d` 16%, `#813f3e` 11%, `#cbbebb` 10% |
| 25 | 0.40 | 0.07 | 0.80 | 0.43 | +9 / -3 | 0.97 | 2h high front | `#5c84b0` 29%, `#4d5053` 20%, `#271b23` 19%, `#c2b5af` 17%, `#a6382e` 16% |
| 26 | 0.35 | 0.09 | 0.72 | 0.45 | +18 / +8 | 1.48 | 11h high front | `#9a3d3b` 29%, `#6a5954` 24%, `#3c1a1e` 18%, `#bfa094` 18%, `#32476d` 11% |
| 27 | 0.34 | 0.09 | 0.69 | 0.43 | +15 / +8 | 1.47 | 11h high front | `#993e3c` 29%, `#371e20` 26%, `#6b6050` 22%, `#b4a3a1` 16%, `#3e5374` 7% |
| 28 | 0.38 | 0.06 | 0.70 | 0.29 | +6 / +4 | 1.18 | 12h soft shade | `#2a161c` 26%, `#8d827e` 23%, `#b0a79f` 22%, `#5c3534` 16%, `#5b675e` 14% |
| 29 | 0.37 | 0.08 | 0.73 | 0.32 | +7 / +7 | 1.30 | 2h high | `#bdad9e` 23%, `#764431` 22%, `#2d191a` 21%, `#3e3b3d` 17%, `#7f837e` 17% |
| 30 | 0.42 | 0.16 | 0.74 | 0.26 | +4 / +5 | 1.17 | 2h high front | `#b3a79e` 35%, `#5d5854` 26%, `#293741` 17%, `#472721` 12%, `#915d3f` 10% |
| 31 | 0.45 | 0.06 | 0.75 | 0.30 | +6 / +11 | 1.33 | 2h high front | `#beaf9e` 40%, `#282122` 24%, `#787a70` 13%, `#683e2a` 12%, `#a26943` 11% |
| 32 | 0.41 | 0.12 | 0.75 | 0.37 | -1 / +5 | 1.08 | 2h high front | `#b3a9a1` 32%, `#16332c` 31%, `#5f686a` 18%, `#573627` 12%, `#bd8762` 6% |

## 9. Every caption

### Camel

| Start frame | Start s | Length s | Text | Highlighted |
|---|---|---|---|---|
| 0 | 0.00 | 0.43 | GUSTO MO | - |
| 13 | 0.43 | 0.53 | NG HAYOP | HAYOP |
| 29 | 0.97 | 0.53 | NA TATAWID | - |
| 45 | 1.50 | 0.83 | SA DISYERTO. | DISYERTO. |
| 81 | 2.70 | 0.43 | MAHIGIT | - |
| 94 | 3.13 | 1.10 | ISANG LINGGO, | LINGGO, |
| 127 | 4.23 | 0.43 | WALANG | WALANG |
| 140 | 4.67 | 0.60 | INOM! | INOM! |
| 166 | 5.53 | 0.40 | KAILANGAN | - |
| 178 | 5.93 | 0.23 | NIYA NG | - |
| 185 | 6.17 | 0.80 | BAON. | BAON. |
| 209 | 6.97 | 0.53 | KAYA | - |
| 225 | 7.50 | 0.57 | BABALUTIN | BABALUTIN |
| 242 | 8.07 | 0.23 | MO SIYA | - |
| 249 | 8.30 | 0.77 | NG TABA. | TABA. |
| 275 | 9.17 | 0.73 | KASO, | - |
| 297 | 9.90 | 0.43 | PARA SIYANG | - |
| 310 | 10.33 | 0.60 | NAKA-JACKET | NAKA-JACKET |
| 328 | 10.93 | 0.80 | SA 50 | 50 |
| 352 | 11.73 | 0.50 | DEGREES. | DEGREES. |
| 375 | 12.50 | 0.67 | LUTO! | LUTO! |
| 401 | 13.37 | 0.30 | KAYA | - |
| 410 | 13.67 | 0.63 | IIPUNIN MO | - |
| 429 | 14.30 | 0.53 | ANG TABA | TABA |
| 445 | 14.83 | 0.63 | SA IISANG | - |
| 464 | 15.47 | 0.83 | LUGAR. | LUGAR. |
| 489 | 16.30 | 0.77 | SA LIKOD. | LIKOD. |
| 515 | 17.17 | 0.50 | AYAN ANG | - |
| 530 | 17.67 | 0.80 | UMBOK. | UMBOK. |
| 554 | 18.47 | 0.67 | HINDI TUBIG | TUBIG |
| 574 | 19.13 | 0.80 | ANG LAMAN. | - |
| 598 | 19.93 | 0.60 | TABA. | TABA. |
| 624 | 20.80 | 0.73 | KASO, | - |
| 646 | 21.53 | 0.33 | SAYANG | - |
| 656 | 21.87 | 0.47 | ANG TUBIG | TUBIG |
| 670 | 22.33 | 0.83 | SA PAWIS. | PAWIS. |
| 698 | 23.27 | 0.30 | KAYA | - |
| 707 | 23.57 | 0.73 | HAHAYAAN MONG | - |
| 729 | 24.30 | 0.40 | UMINIT | UMINIT |
| 741 | 24.70 | 0.43 | ANG KATAWAN | KATAWAN |
| 754 | 25.13 | 0.33 | NIYA | - |
| 764 | 25.47 | 0.43 | HANGGANG | - |
| 777 | 25.90 | 1.43 | 41 DEGREES | 41 |
| 820 | 27.33 | 0.37 | BAGO SIYA | - |
| 831 | 27.70 | 0.93 | PAGPAWISAN. | PAGPAWISAN. |
| 862 | 28.73 | 0.63 | SA 'YO, | - |
| 881 | 29.37 | 0.50 | DELIKADONG | DELIKADONG |
| 896 | 29.87 | 0.30 | LAGNAT | LAGNAT |
| 905 | 30.17 | 0.67 | NA 'YON. | - |
| 927 | 30.90 | 0.67 | KASO, | - |
| 947 | 31.57 | 0.30 | HABANG | - |
| 956 | 31.87 | 0.93 | NATUTUYO SIYA, | NATUTUYO |
| 984 | 32.80 | 0.70 | LUMALAPOT | LUMALAPOT |
| 1005 | 33.50 | 0.67 | ANG DUGO. | DUGO. |
| 1028 | 34.27 | 0.20 | KAYA | - |
| 1034 | 34.47 | 0.67 | GAGAWIN MONG | - |
| 1054 | 35.13 | 0.73 | HUGIS-ITLOG | HUGIS-ITLOG |
| 1076 | 35.87 | 0.37 | ANG RED | RED |
| 1087 | 36.23 | 0.80 | BLOOD CELLS, | BLOOD |
| 1111 | 37.03 | 0.23 | PARA | - |
| 1118 | 37.27 | 0.40 | MAKALUSOT | MAKALUSOT |
| 1130 | 37.67 | 0.63 | PA RIN. | - |
| 1152 | 38.40 | 0.67 | TAPOS, | - |
| 1172 | 39.07 | 0.43 | NAKAKITA | - |
| 1185 | 39.50 | 0.27 | SIYA NG | - |
| 1193 | 39.77 | 0.73 | TUBIG. | TUBIG. |
| 1217 | 40.57 | 0.67 | ISANDAANG | ISANDAANG |
| 1237 | 41.23 | 0.73 | LITRO, | LITRO, |
| 1259 | 41.97 | 0.40 | WALA PANG | - |
| 1271 | 42.37 | 0.53 | LABINLIMANG | LABINLIMANG |
| 1287 | 42.90 | 0.80 | MINUTO! | MINUTO! |
| 1313 | 43.77 | 0.50 | SA IBANG | - |
| 1328 | 44.27 | 0.53 | HAYOP, | HAYOP, |
| 1344 | 44.80 | 0.50 | PUPUTOK | PUPUTOK |
| 1359 | 45.30 | 0.30 | ANG RED | - |
| 1368 | 45.60 | 0.87 | BLOOD CELLS. | - |
| 1396 | 46.53 | 0.80 | SA KANYA, | KANYA, |
| 1420 | 47.33 | 0.70 | LOLOBO LANG | LOLOBO |
| 1441 | 48.03 | 0.63 | NANG MAHIGIT | - |
| 1460 | 48.67 | 0.83 | DOBLE. | DOBLE. |
| 1488 | 49.60 | 0.73 | HULI. | - |
| 1510 | 50.33 | 0.20 | MAY | - |
| 1516 | 50.53 | 0.87 | SANDSTORM. | SANDSTORM. |
| 1545 | 51.50 | 0.27 | KAYA | - |
| 1553 | 51.77 | 0.50 | BIBIGYAN MO | - |
| 1568 | 52.27 | 0.30 | SIYA NG | - |
| 1577 | 52.57 | 0.37 | DALAWANG | DALAWANG |
| 1588 | 52.93 | 0.40 | HANAY NG | HANAY |
| 1600 | 53.33 | 0.83 | PILIKMATA, | PILIKMATA, |
| 1625 | 54.17 | 0.57 | IKATLONG | - |
| 1642 | 54.73 | 0.40 | TALUKAP | TALUKAP |
| 1654 | 55.13 | 0.40 | NA PARANG | - |
| 1666 | 55.53 | 0.60 | WIPER, | WIPER, |
| 1687 | 56.23 | 0.53 | AT ILONG | ILONG |
| 1703 | 56.77 | 0.07 | NA | - |
| 1705 | 56.83 | 0.97 | NAISASARA. | NAISASARA. |
| 1737 | 57.90 | 0.53 | NAKAGAWA | - |
| 1753 | 58.43 | 0.33 | KA NA NG | - |
| 1763 | 58.77 | 0.80 | CAMEL! | CAMEL! |
| 1795 | 59.83 | 1.63 | HINDI. | HINDI. |
| 1844 | 61.47 | 0.37 | DIOS | DIOS |
| 1855 | 61.83 | 0.27 | ANG MAY | - |
| 1863 | 62.10 | 1.40 | GAWA NITO. | - |

### Dog

| Start frame | Start s | Length s | Text | Highlighted |
|---|---|---|---|---|
| 0 | 0.00 | 0.47 | GUSTO MO | - |
| 14 | 0.47 | 0.43 | NG BANTAY | BANTAY |
| 27 | 0.90 | 0.67 | SA GATE. | GATE. |
| 54 | 1.80 | 0.20 | WALANG | - |
| 60 | 2.00 | 0.80 | SUWELDO, | SUWELDO, |
| 84 | 2.80 | 0.20 | WALANG | - |
| 90 | 3.00 | 1.13 | DAY OFF! | DAY |
| 125 | 4.17 | 0.80 | KASO, | - |
| 149 | 4.97 | 0.37 | GABI KUNG | GABI |
| 160 | 5.33 | 0.50 | UMATAKE | UMATAKE |
| 175 | 5.83 | 1.13 | ANG MAGNANAKAW. | MAGNANAKAW. |
| 211 | 7.03 | 0.13 | KAYA | - |
| 215 | 7.17 | 0.67 | LALAGYAN MO | - |
| 235 | 7.83 | 0.50 | NG PARANG | - |
| 250 | 8.33 | 0.40 | SALAMIN | SALAMIN |
| 262 | 8.73 | 0.57 | ANG LIKOD | LIKOD |
| 279 | 9.30 | 0.80 | NG MATA NIYA. | MATA |
| 303 | 10.10 | 0.53 | KAUNTING | - |
| 319 | 10.63 | 0.83 | ILAW LANG, | ILAW |
| 344 | 11.47 | 0.70 | KITA NA NIYA. | KITA |
| 374 | 12.47 | 0.53 | KAYA PALA | - |
| 390 | 13.00 | 0.47 | KUMIKINANG | KUMIKINANG |
| 404 | 13.47 | 0.43 | ANG MATA NIYA | MATA |
| 417 | 13.90 | 1.10 | SA DILIM! | DILIM! |
| 452 | 15.07 | 0.83 | KASO, PAANO | - |
| 477 | 15.90 | 0.13 | KUNG | - |
| 481 | 16.03 | 0.60 | NAGTATAGO | NAGTATAGO |
| 499 | 16.63 | 1.13 | ANG MAGNANAKAW? | MAGNANAKAW? |
| 535 | 17.83 | 0.23 | KAYA | - |
| 542 | 18.07 | 0.53 | BIBIGYAN MO | - |
| 558 | 18.60 | 0.37 | SIYA NG | - |
| 569 | 18.97 | 0.47 | ILONG | ILONG |
| 583 | 19.43 | 0.23 | NA MAY | - |
| 591 | 19.70 | 0.40 | HANGGANG | - |
| 603 | 20.10 | 1.07 | 300 MILYONG | 300 |
| 635 | 21.17 | 1.07 | PANG-AMOY. | PANG-AMOY. |
| 669 | 22.30 | 0.57 | IKAW, | - |
| 686 | 22.87 | 0.47 | MGA ANIM | ANIM |
| 700 | 23.33 | 0.63 | NA MILYON LANG. | MILYON |
| 719 | 23.97 | 0.90 | NASA LABAS | - |
| 746 | 24.87 | 0.30 | KA PA LANG | - |
| 755 | 25.17 | 0.73 | NG GATE, | GATE, |
| 779 | 25.97 | 0.47 | AMOY NA NIYA | AMOY |
| 793 | 26.43 | 0.43 | ANG DALA MONG | - |
| 806 | 26.87 | 1.17 | LECHON MANOK! | LECHON |
| 843 | 28.10 | 0.70 | KASO, | - |
| 864 | 28.80 | 0.50 | KAPAG BUMUGA | BUMUGA |
| 879 | 29.30 | 0.57 | SIYA, | - |
| 896 | 29.87 | 0.43 | TATANGAYIN | TATANGAYIN |
| 909 | 30.30 | 0.83 | ANG AMOY. | AMOY. |
| 935 | 31.17 | 0.17 | KAYA | - |
| 940 | 31.33 | 0.60 | LALAGYAN MO | - |
| 958 | 31.93 | 0.53 | NG HIWA | HIWA |
| 974 | 32.47 | 0.57 | ANG GILID | GILID |
| 991 | 33.03 | 0.83 | NG ILONG. | ILONG. |
| 1017 | 33.90 | 0.23 | DOON | - |
| 1024 | 34.13 | 0.43 | LALABAS | LALABAS |
| 1037 | 34.57 | 0.63 | ANG HININGA, | HININGA, |
| 1056 | 35.20 | 0.77 | HABANG TULOY | TULOY |
| 1079 | 35.97 | 0.77 | ANG SINGHOT. | SINGHOT. |
| 1112 | 37.07 | 0.60 | KASO, | - |
| 1130 | 37.67 | 0.47 | TANGHALING | TANGHALING |
| 1144 | 38.13 | 0.40 | TAPAT, | TAPAT, |
| 1156 | 38.53 | 0.83 | AT BALOT SIYA | BALOT |
| 1181 | 39.37 | 1.03 | NG BALAHIBO. | BALAHIBO. |
| 1214 | 40.47 | 0.33 | HALOS | - |
| 1224 | 40.80 | 0.63 | TALAMPAKAN | TALAMPAKAN |
| 1243 | 41.43 | 0.33 | LANG NIYA | - |
| 1253 | 41.77 | 0.10 | ANG | - |
| 1256 | 41.87 | 1.03 | PINAGPAPAWISAN! | PINAGPAPAWISAN! |
| 1295 | 43.17 | 0.17 | KAYA | - |
| 1300 | 43.33 | 0.70 | ILALABAS NIYA | - |
| 1321 | 44.03 | 0.60 | ANG DILA, | DILA, |
| 1339 | 44.63 | 0.53 | SAKA | - |
| 1355 | 45.17 | 0.53 | HIHINGAL. | HIHINGAL. |
| 1371 | 45.70 | 0.73 | 'YON ANG | - |
| 1393 | 46.43 | 0.60 | ELECTRIC FAN | ELECTRIC |
| 1411 | 47.03 | 0.67 | NIYA. | - |
| 1433 | 47.77 | 0.60 | KASO, | - |
| 1451 | 48.37 | 0.47 | TIRANG KANIN | TIRANG |
| 1465 | 48.83 | 0.93 | ANG HAPUNAN. | HAPUNAN. |
| 1494 | 49.80 | 1.17 | ANG LOBO, | LOBO, |
| 1529 | 50.97 | 0.20 | HIRAP | - |
| 1535 | 51.17 | 1.00 | TUMUNAW NIYAN. | TUMUNAW |
| 1567 | 52.23 | 0.23 | KAYA | - |
| 1574 | 52.47 | 0.60 | BIBIGYAN MO | - |
| 1592 | 53.07 | 0.40 | SIYA NG | - |
| 1604 | 53.47 | 0.43 | TIYANG | TIYANG |
| 1617 | 53.90 | 0.40 | SANAY | SANAY |
| 1629 | 54.30 | 0.97 | SA KANIN. | KANIN. |
| 1660 | 55.33 | 0.47 | HULI. | HULI. |
| 1681 | 56.03 | 0.30 | NGINATNGAT | NGINATNGAT |
| 1690 | 56.33 | 0.53 | NIYA ANG | - |
| 1706 | 56.87 | 0.87 | TSINELAS MO. | TSINELAS |
| 1734 | 57.80 | 0.70 | GALIT KA! | GALIT |
| 1762 | 58.73 | 0.17 | KAYA | - |
| 1767 | 58.90 | 0.67 | LALAGYAN MO | - |
| 1787 | 59.57 | 0.57 | NG MALIIT | MALIIT |
| 1804 | 60.13 | 0.43 | NA MUSCLE | MUSCLE |
| 1817 | 60.57 | 0.60 | ANG IBABAW | - |
| 1835 | 61.17 | 0.90 | NG MATA NIYA, | MATA |
| 1862 | 62.07 | 0.37 | PANG-ANGAT | - |
| 1873 | 62.43 | 1.00 | NG KILAY. | KILAY. |
| 1904 | 63.47 | 0.63 | AYAN, | - |
| 1923 | 64.10 | 1.17 | NAGPAPAAWA NA. | NAGPAPAAWA |
| 1964 | 65.47 | 0.17 | HINDI | HINDI |
| 1969 | 65.63 | 0.87 | KA NA GALIT. | GALIT. |
| 1996 | 66.53 | 0.50 | NAKAGAWA | - |
| 2011 | 67.03 | 0.33 | KA NA NG | - |
| 2021 | 67.37 | 0.67 | ASO! | ASO! |
| 2056 | 68.53 | 0.53 | HINDI. | HINDI. |
| 2103 | 70.10 | 0.40 | DIOS | DIOS |
| 2115 | 70.50 | 0.30 | ANG MAY | - |
| 2124 | 70.80 | 1.00 | GAWA NITO. | - |

## 10. How this was checked

Two rounds of checks, each by a separate checker who re-measured the real frames. Round 1 found 89 mismatches and round 2 found 119. All were corrected.

- **Confirmed twice:** all 49 cuts, all caption texts, sound levels.
- **Still estimates:** exact light angles, camera pitch, shot size at the borders between sizes, and font names.
- **Weak numbers:** dog close-shot fibre spacing, dog shot 14 zoom (3.5 here, 3.05 to 3.4 by hand), dog shot 19 zoom (1.87 here, about 2.05 by hand), dog shot 11 median speed (50 here, 24 by another method).
- **Not usable:** camera movement in dog shot 5 (almost black) and dog shot 18 (whip move).
