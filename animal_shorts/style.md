# STYLE: the two animal shorts, in numbers

Sources: **Dino** = "Never Put A Dinosaur In A Lake" (67.07 s, 2,012 frames). **Horse** = "What If You Built A Horse With A Horn" (67.67 s, 2,030 frames). Both 480x854. All 4,042 frames were extracted and measured. Same data, machine-readable: `style.json`. Pictures of every shot: `frames/`.

**How to read it**
- Frames start at 0. Time = frame / 30. A cut time is the first frame of the new shot.
- "px 1080" = measured on the 480-wide source, times 2.25.
- **Measured by script:** cuts, colours, brightness, line widths, camera motion, caption and label times.
- **By eye, marked `~`:** shot size, subject height (about +/-5 points), camera pitch (about +/-10 deg), font name.
- The sources are small and compressed: hex is good to about +/-5 per channel, line widths to about +/-0.5 px at 480 (1 px at 1080).

## 1. The main findings

|  | Dino | Horse |
|---|---|---|
| Editing | 47 hard cuts, 48 shots | **0 cuts, one unbroken camera take** |
| Average time per picture | 1.40 s per shot (median 1.45) | 0.82 s hold + 1.21 s move |
| Shortest / longest | 0.63 / 2.33 s | hold 0.20 / 2.00 s; move 0.23 / 2.50 s |
| Real animation rate | **24 fps** inside a 30 fps file (every 5th frame is a repeat) | 30 fps |
| Outlines on characters | none | none |
| Camera moving fast | 20% of frames | 59% of frames |
| Speech | 263 words, 235 per minute | 262 words, 232 per minute |
| Captions | 106, median 0.63 s | 102, median 0.63 s |
| Loudness | -14.0 LUFS | -13.1 LUFS |

## 2. Timing of each cut

### Dino: all 47 cuts

Every cut is a hard cut (0 frames long). "Caption" = how many frames after the cut the nearest caption starts (minus = before).

| Cut | Frame | Time (s) | Shot before lasted (s) | Caption |
|---|---|---|---|---|
| 1 | 43 | 1.433 | 1.433 | +6 |
| 2 | 82 | 2.733 | 1.300 | +1 |
| 3 | 107 | 3.567 | 0.833 | +1 |
| 4 | 147 | 4.900 | 1.333 | 0 |
| 5 | 202 | 6.733 | 1.833 | +1 |
| 6 | 237 | 7.900 | 1.167 | -2 |
| 7 | 285 | 9.500 | 1.600 | 0 |
| 8 | 334 | 11.133 | 1.633 | +1 |
| 9 | 367 | 12.233 | 1.100 | +1 |
| 10 | 417 | 13.900 | 1.667 | 0 |
| 11 | 445 | 14.833 | 0.933 | +2 |
| 12 | 515 | 17.167 | 2.333 | 0 |
| 13 | 559 | 18.633 | 1.467 | -1 |
| 14 | 599 | 19.967 | 1.333 | -1 |
| 15 | 654 | 21.800 | 1.833 | -1 |
| 16 | 717 | 23.900 | 2.100 | +1 |
| 17 | 764 | 25.467 | 1.567 | -1 |
| 18 | 830 | 27.667 | 2.200 | 0 |
| 19 | 860 | 28.667 | 1.000 | -2 |
| 20 | 907 | 30.233 | 1.567 | -2 |
| 21 | 959 | 31.967 | 1.733 | 0 |
| 22 | 988 | 32.933 | 0.967 | 0 |
| 23 | 1027 | 34.233 | 1.300 | -2 |
| 24 | 1084 | 36.133 | 1.900 | 0 |
| 25 | 1133 | 37.767 | 1.633 | +1 |
| 26 | 1167 | 38.900 | 1.133 | +3 |
| 27 | 1194 | 39.800 | 0.900 | -9 |
| 28 | 1227 | 40.900 | 1.100 | 0 |
| 29 | 1255 | 41.833 | 0.933 | 0 |
| 30 | 1300 | 43.333 | 1.500 | +2 |
| 31 | 1324 | 44.133 | 0.800 | +1 |
| 32 | 1343 | 44.767 | 0.633 | 0 |
| 33 | 1388 | 46.267 | 1.500 | -1 |
| 34 | 1420 | 47.333 | 1.067 | +4 |
| 35 | 1448 | 48.267 | 0.933 | 0 |
| 36 | 1490 | 49.667 | 1.400 | +3 |
| 37 | 1523 | 50.767 | 1.100 | +1 |
| 38 | 1573 | 52.433 | 1.667 | 0 |
| 39 | 1618 | 53.933 | 1.500 | +1 |
| 40 | 1645 | 54.833 | 0.900 | 0 |
| 41 | 1698 | 56.600 | 1.767 | 0 |
| 42 | 1742 | 58.067 | 1.467 | +1 |
| 43 | 1773 | 59.100 | 1.033 | 0 |
| 44 | 1823 | 60.767 | 1.667 | 0 |
| 45 | 1872 | 62.400 | 1.633 | -2 |
| 46 | 1918 | 63.933 | 1.533 | 0 |
| 47 | 1952 | 65.067 | 1.133 | 0 |

- **42 of 47 cuts** land within 2 frames (0.07 s) of a new caption. The words drive the cuts.
- Shot lengths: 9 under 1.0 s, 17 1.0 to 1.5 s, 18 1.5 to 2.0 s, 4 2.0 s or more.
- 42 cuts per minute.
- Sound is stronger than usual at the cuts (2.2 against 1.4 expected by chance), but a new spoken phrase starts there too, so this does not prove a separate sound effect.

### Horse: the 33 camera moves that replace cuts

Zoom x2 = things look twice as large at the end. Pan and tilt: how far the picture slides, in % of frame width / height. In very fast moves the tracker follows whatever is visible, so treat large pan and zoom values as approximate.

| # | Frames | Start (s) | Length (s) | Zoom | Pan % | Tilt % | Roll deg | Peak speed (% width/s) |
|---|---|---|---|---|---|---|---|---|
| 1 | 9-23 | 0.30 | 0.50 | x1.54 | -6 | -5 | -2 | 83 |
| 2 | 41-63 | 1.37 | 0.77 | x1.12 | -14 | -39 | -10 | 168 |
| 3 | 74-98 | 2.47 | 0.83 | x2.38 | -26 | -43 | -2 | 263 |
| 4 | 107-150 | 3.57 | 1.47 | x0.76 | +112 | +65 | -4 | 239 |
| 5 | 211-247 | 7.03 | 1.23 | x0.26 | -19 | +8 | -1 | 118 |
| 6 | 295-333 | 9.83 | 1.30 | x2.32 | +82 | -11 | -4 | 213 |
| 7 | 382-388 | 12.73 | 0.23 | x1.06 | +0 | +6 | +0 | 60 |
| 8 | 413-461 | 13.77 | 1.63 | x2.14 | +187 | +5 | +32 | 288 |
| 9 | 471-530 | 15.70 | 2.00 | x0.40 | -324 | +20 | -34 | 544 |
| 10 | 543-573 | 18.10 | 1.03 | x0.91 | +58 | -15 | +22 | 123 |
| 11 | 596-637 | 19.87 | 1.40 | x0.43 | +121 | -37 | +33 | 210 |
| 12 | 663-703 | 22.10 | 1.37 | x1.68 | -38 | +29 | -13 | 131 |
| 13 | 735-750 | 24.50 | 0.53 | x1.26 | -38 | +3 | -12 | 127 |
| 14 | 793-853 | 26.43 | 2.03 | x17.76 | -10 | +41 | +5 | 290 |
| 15 | 906-923 | 30.20 | 0.60 | x0.74 | -38 | +6 | +0 | 124 |
| 16 | 974-1048 | 32.47 | 2.50 | x0.06 | -152 | -66 | -5 | 268 |
| 17 | 1069-1114 | 35.63 | 1.53 | x4.54 | -119 | -20 | +6 | 204 |
| 18 | 1124-1154 | 37.47 | 1.03 | x1.18 | +54 | +35 | +13 | 186 |
| 19 | 1180-1231 | 39.33 | 1.73 | x0.60 | -5 | -64 | -36 | 226 |
| 20 | 1250-1264 | 41.67 | 0.50 | x1.36 | +7 | -10 | -5 | 79 |
| 21 | 1303-1314 | 43.43 | 0.40 | x1.27 | -19 | +4 | +6 | 108 |
| 22 | 1325-1342 | 44.17 | 0.60 | x1.01 | -15 | +55 | +9 | 251 |
| 23 | 1351-1368 | 45.03 | 0.60 | x1.06 | +23 | -15 | -1 | 80 |
| 24 | 1380-1420 | 46.00 | 1.37 | x0.40 | -96 | -6 | -6 | 222 |
| 25 | 1432-1488 | 47.73 | 1.90 | x10.30 | +122 | +26 | +13 | 212 |
| 26 | 1506-1573 | 50.20 | 2.27 | x4.48 | -62 | +48 | +17 | 242 |
| 27 | 1626-1643 | 54.20 | 0.60 | x0.87 | +22 | -20 | +2 | 105 |
| 28 | 1667-1695 | 55.57 | 0.97 | x1.91 | -42 | -60 | +1 | 271 |
| 29 | 1705-1741 | 56.83 | 1.23 | x7.90 | +115 | +8 | -1 | 346 |
| 30 | 1783-1816 | 59.43 | 1.13 | x1.20 | -79 | -47 | +20 | 160 |
| 31 | 1826-1868 | 60.87 | 1.43 | x0.13 | -230 | +81 | -12 | 449 |
| 32 | 1875-1923 | 62.50 | 1.63 | x0.14 | +4 | +142 | -2 | 448 |
| 33 | 1971-2015 | 65.70 | 1.50 | x7.58 | +17 | +111 | -2 | 407 |

### Transitions inside a shot (not cuts)

| Video | Frames | Time (s) | Length (frames) | What happens |
|---|---|---|---|---|
| horse | 178-188 | 5.93 | 11 | x-ray on: skin fades to skeleton, world fades to navy, light band wipes down at 187-190 |
| horse | 217-226 | 7.23 | 10 | x-ray off |
| horse | 806-846 | 26.87 | 41 | world to world: glide over the lake, forest to Arctic |
| horse | 974-1048 | 32.47 | 75 | world to world: pull back, Arctic to green pond |
| horse | 1207-1222 | 40.23 | 16 | tint shifts green to teal, camera sinks under water (surface crossed at 1218-1220) |
| horse | 1325-1341 | 44.17 | 17 | camera rises out of the water (surface crossed at 1340-1341) |
| horse | 1631-1640 | 54.37 | 10 | x-ray on |
| horse | 1806-1818 | 60.20 | 13 | x-ray off, skin and hoof return |
| dino | 1000-1008 | 33.33 | 9 | push through skin to stomach, inside shot 23 |
| dino | 1928-1940 | 64.27 | 13 | colour drains to black and white, inside shot 47 |
| dino | 1953-1968 | 65.10 | 16 | colour returns, inside shot 48 |

## 3. Colours

### Whole video (captions and top labels excluded)

- **Dino:** `#176679` 20.5%, `#0289b4` 14.7%, `#515550` 12.3%, `#13b8ea` 11%, `#0b2e45` 7.6%, `#026196` 7.5%, `#a28358` 6.1%, `#8ba5ad` 5.1%, `#d26c20` 4.9%, `#814f38` 4.1%, `#427449` 3.7%, `#629cf9` 2.4%
- **Horse:** `#394d1a` 11.8%, `#625d55` 11%, `#8faab6` 10.9%, `#969188` 10.8%, `#6d7858` 9.8%, `#848a40` 9.4%, `#33332a` 9.2%, `#001a2b` 6.8%, `#4e819f` 6.7%, `#acbe75` 6.7%, `#d4d2d0` 6%, `#902430` 1.1%

### Materials

Shadow, middle and light tone of the same surface. Stops = brightness gap between the light and shadow tones.

| Video | Frame | Material | Shadow | Middle | Light | Stops |
|---|---|---|---|---|---|---|
| dino | 20 | sky, daylight | `#679dfd` | `#69a0fd` | `#6aa1fe` | 0.06 |
| dino | 20 | cloud | `#a2c4fd` | `#afcefd` | `#c2e1ff` | 0.42 |
| dino | 20 | tree foliage | `#47613c` | `#53683d` | `#688471` | 1.07 |
| dino | 275 | lake surface | `#307475` | `#498176` | `#568978` | 0.56 |
| dino | 275 | castle stone | `#42464b` | `#484a4f` | `#4c4f53` | 0.39 |
| dino | 275 | moss bank | `#675d32` | `#89813a` | `#938a44` | 1.22 |
| dino | 275 | dino face orange, over water | `#4d281e` | `#813616` | `#c2551c` | 2.69 |
| dino | 300 | open water, shallow | `#008ebb` | `#0093c1` | `#0097c6` | 0.18 |
| dino | 1680 | open water, x-ray/deep blue | `#016399` | `#036fa3` | `#017cad` | 0.64 |
| dino | 1090 | open water, night-dark | `#012045` | `#002446` | `#002646` | 0.4 |
| dino | 360 | dino hide, underwater | `#3f3c3a` | `#77503e` | `#a76b4b` | 2.19 |
| dino | 360 | tongue | `#674557` | `#684f65` | `#658fb2` | 1.78 |
| dino | 890 | camel hide | `#71401b` | `#a76426` | `#cba986` | 2.64 |
| dino | 890 | desert sand | `#886340` | `#ae8a5e` | `#cdb293` | 1.71 |
| dino | 890 | desert sky | `#164692` | `#184a95` | `#1c4d99` | 0.24 |
| dino | 1410 | jacket yellow | `#613c0e` | `#8e5a03` | `#e59115` | 2.76 |
| dino | 1410 | jacket red | `#5f0d14` | `#a01316` | `#aa2124` | 1.9 |
| dino | 1410 | boat seat coral | `#f66e5a` | `#fa735f` | `#fd7c68` | 0.2 |
| dino | 1600 | x-ray body fill (swan) | `#1e96b7` | `#249fc4` | `#27a4c9` | 0.28 |
| dino | 750 | seagrass | `#0b5359` | `#1d6472` | `#217e8b` | 1.34 |
| dino | 1950 | black-and-white beat, water | `#656361` | `#767473` | `#7e7c7a` | 0.72 |
| dino | 20 | dino hide orange, daylight | `#67230f` | `#862d0f` | `#aa3f0c` | 1.66 |
| dino | 20 | dino throat/belly tan, daylight | `#724119` | `#915d31` | `#d6904f` | 2.3 |
| dino | 590 | fridge red | `#b93b49` | `#e74b50` | `#fc7472` | 1.33 |
| dino | 1110 | dino hide orange, in the dark | `#42231a` | `#61331c` | `#834514` | 2.11 |
| horse | 160 | horse coat, face | `#99958e` | `#a09c96` | `#a19e97` | 0.18 |
| horse | 160 | horse coat, neck in shade | `#5b5d52` | `#5b6056` | `#6d6c61` | 0.51 |
| horse | 160 | horn | `#646145` | `#777756` | `#959577` | 1.34 |
| horse | 12 | forest | `#3d412e` | `#575d42` | `#707657` | 1.9 |
| horse | 205 | x-ray backdrop navy | `#001b2d` | `#001b2d` | `#001b2d` | 0.0 |
| horse | 205 | x-ray body fill teal | `#3fa7af` | `#4db0b9` | `#7ed0d5` | 0.77 |
| horse | 470 | rhino hide | `#6a6554` | `#7f7c6c` | `#85a892` | 1.45 |
| horse | 870 | arctic water | `#447ca0` | `#477fa2` | `#4b80a4` | 0.12 |
| horse | 870 | narwhal body | `#9297a4` | `#9ea5b0` | `#bcbfc7` | 0.74 |
| horse | 960 | ice in sun | `#f0f1f4` | `#f0f1f4` | `#f0f1f4` | 0.0 |
| horse | 960 | parka red | `#6c2b21` | `#8f372d` | `#9d4a3c` | 1.38 |
| horse | 1180 | poison water green | `#a5c864` | `#b3ce6c` | `#c5d575` | 0.27 |
| horse | 1300 | murky water, catfish | `#113c34` | `#518c73` | `#559078` | 2.89 |
| horse | 1550 | cliff rock | `#453b3a` | `#766a65` | `#9f918a` | 2.78 |
| horse | 1870 | goat wool | `#646468` | `#9c9da1` | `#c6c6cb` | 2.17 |
| horse | 2020 | sky, final | `#5f78a7` | `#637ca9` | `#98a1b8` | 0.94 |
| horse | 2020 | grass hill, final | `#5d5b1f` | `#817e3e` | `#a4a05e` | 1.83 |
| horse | 205 | x-ray bone | `#bfc0b3` | `#c9cabd` | `#cccdc1` | 0.21 |
| horse | 1490 | robe purple | `#0b0027` | `#150232` | `#5f3185` | 5.5 |
| horse | 1165 | taste buds pink | `#6a283d` | `#b6667f` | `#e693ad` | 3.17 |
| horse | 1490 | royal cloth red | `#831026` | `#93132c` | `#95152e` | 0.43 |
| horse | 280 | grass, midground | `#010e00` | `#2c3e0d` | `#7a8c55` | n/a (near-black gaps between blades) |

### Meaning of the graphic colours

| Colour | Hex | Used for |
|---|---|---|
| Teal | `#76d7e1` dino, `#7aefcd` horse | neutral name labels, leader lines, rulers |
| Yellow | `#f4d871` ring, `#fccb48` title line, `#f0ca4d` ruler | "look here" rings, key numbers, bones that matter |
| Red | `#e04b5d` dino, `#f3433b` horse | X labels, failure, danger rings |
| Green | `#73c67a` border, `#66f2cc` done icons | check marks, finished upgrades |
| Navy | `#051527` / `#0f1b24` | fill of every label |

## 4. Strokes

**Characters have no ink outline in either video.** Edges come from light, texture and background contrast. Strokes exist only in the graphics:

| Video | Item | Frame | px 480 | px 1080 | Colour at line centre |
|---|---|---|---|---|---|
| dino | pill border teal | 228 | 1.9 | 4.3 | `#76d7e1` |
| dino | pill border yellow | 820 | 1.5 | 3.4 | `#c6cca5` |
| dino | stat card border yellow | 1600 | 1.7 | 3.8 | `#c6bd91` |
| dino | leader line core | 820 | 1.4 | 3.1 | `#c1b896` |
| dino | leader line core | 275 | 1.8 | 4.0 | `#a7cbc1` |
| dino | marker ellipse yellow | 820 | 2.7 | 6.1 | `#f4d871` |
| dino | marker ellipse red | 1380 | 2.5 | 5.6 | `#e04b5d` |
| dino | title underline | 2000 | 4.3 | 9.7 | `#fccb48` |
| dino | active icon dark ring | 228 | 2.4 | 5.4 | `#000023` |
| dino | stat card border red | 480 | 1.5 | 3.4 | `#9d5475` |
| dino | xray edge glow neck | 1680 | 2.3 | 5.2 | `#3dc9ff` |
| horse | pill border teal | 870 | 2.7 | 6.1 | `#85ddd6` |
| horse | pill border red | 204 | 2.4 | 5.4 | `#dd4943` |
| horse | pill border green | 1390 | 1.4 | 3.1 | `#73c67a` |
| horse | pill border yellow | 1755 | 2.8 | 6.3 | `#e6c25d` |
| horse | marker ring red | 205 | 4.3 | 9.7 | `#f3433b` |
| horse | marker ring teal | 470 | 4.1 | 9.2 | `#7aefcd` |
| horse | marker ring yellow | 1755 | 3.2 | 7.2 | `#d9d27a` |
| horse | ruler teal | 960 | 3.7 | 8.3 | `#76e0d9` |
| horse | ruler yellow | 960 | 4.0 | 9.0 | `#f0ca4d` |
| horse | leader line | 470 | 2.5 | 5.6 | `#b3c1bb` |
| horse | xray edge glow ear | 205 | 4.5 | 10.1 | `#3fb7c3` |

Thin lines blend with their surroundings at this size, so their true colour is a little purer than the hex shown.

| Caption | Dino | Horse |
|---|---|---|
| Letter fill | `#fffeff` | `#fcfdff` |
| Black ring around letters | 2.3 px = **5.3 px at 1080** | 1.6 px = **3.6 px at 1080** |
| Drop shadow (below only) | about 7 px past the ring at 1080 | about 4 px at 1080 |
| Capital letter height | 22 px = 50 px at 1080 (2.6% of frame height) | same |
| Letter stem | 5 px = 11 px at 1080 | same |
| Position | centre 50% across, 77.6% down | same |
| Widest caption | 63% of frame width | 78% |
| Words per caption | 2.48 | 2.57 |
| Pop-in, width by frame | 92, 99.5, 103, 103, 102, 101, 100% | none, appears at full size |

- **Label pill:** 74 px high at 1080, capitals 35 px, full round ends. Horse: always centred, 15.6% down. Dino: follows the subject, 12 to 22% down, with a leader line and dot.
- **Label pop-in:** fades and grows over 4 to 5 frames. Dino labels leave on the cut; horse labels cross-fade.
- **Dino progress icons:** 5 circles at 10.9% down, 125 px apart at 1080. Active 110 px, done 78 px, waiting 51 px. Order: flippers, lungs, humps, whiskers, neck.
- **Dino title card:** two lines, capitals about 95 px at 1080, yellow underline 9.7 px thick and 65% of the width.
- **Font (~):** looks like Montserrat ExtraBold.

## 5. Lighting

|  | Dino | Horse |
|---|---|---|
| Average brightness (0-1) | 0.396 | 0.444 |
| Black level (5th percentile) | 0.222 | 0.149 |
| Median | 0.374 | 0.438 |
| White level (95th percentile) | 0.643 | 0.754 |
| Contrast (standard deviation) | 0.132 | 0.191 |
| Saturation (0-1) | 0.687 | 0.392 |
| Lab a (green - / red +) | -6.1 | -6.2 |
| Lab b (blue - / yellow +) | -10.7 | 9.7 |
| Pure white pixels % | 0.0 | 0.3 |
| Pure black pixels % | 0.1 | 1.8 |
| Top / middle / bottom third | 0.453 / 0.405 / 0.35 | 0.447 / 0.473 / 0.398 |
| Centre to corner (centre = 1) | 1.00 0.97 0.96 0.94 0.93 0.90 0.90 0.90 0.92 0.92 | 1.00 0.98 0.96 0.93 0.89 0.85 0.84 0.81 0.77 0.77 |

### Light presets

| Video | Preset | Shots / framings | Brightness | p5 | p95 | Saturation | Lab a | Lab b |
|---|---|---|---|---|---|---|---|---|
| dino | Lake surface, day | 1, 7, 33, 34, 35, 36, 37, 39, 43, 45, 46 | 0.41 | 0.21 | 0.7 | 0.58 | -5 | -4 |
| dino | Shallow turquoise water | 2, 3, 6, 8, 11, 12, 19, 30, 31, 32, 42, 44 | 0.43 | 0.26 | 0.65 | 0.81 | -15 | -20 |
| dino | Cold blue deep | 13, 15, 17, 38, 41 | 0.37 | 0.22 | 0.64 | 0.84 | -10 | -26 |
| dino | Night deep | 24, 25, 28, 29 | 0.22 | 0.12 | 0.41 | 0.76 | -1 | -18 |
| dino | Desert | 20, 21, 22, 40 | 0.47 | 0.25 | 0.69 | 0.65 | +16 | +25 |
| dino | Black and white beat | f1940-1952 | 0.44 | 0.26 | 0.68 | 0.04 | +0 | +1 |
| horse | Forest meadow | 1, 2, 3, 6, 7, 8, 9, 10, 11, 12, 13, 14 | 0.42 | 0.09 | 0.71 | 0.42 | -8 | +17 |
| horse | X-ray navy | 28, 29, 30 | 0.26 | 0.07 | 0.78 | 0.71 | -7 | -1 |
| horse | Arctic | 15, 16 | 0.63 | 0.36 | 0.95 | 0.27 | -3 | -12 |
| horse | Poison pond | 17, 18, 19 | 0.63 | 0.29 | 0.86 | 0.33 | -12 | +22 |
| horse | Under water, murky | 20, 21, 22 | 0.43 | 0.02 | 0.75 | 0.34 | -12 | +7 |
| horse | Clean river and king | 23, 24, 25, 26 | 0.45 | 0.16 | 0.78 | 0.43 | +1 | +9 |
| horse | Cliff | 27, 32, 33 | 0.35 | 0.11 | 0.63 | 0.18 | +3 | +4 |
| horse | Summit reveal | 34 | 0.59 | 0.32 | 0.82 | 0.27 | -1 | -2 |

- **Dino underwater:** light comes from the upper left. The clearest light shafts run down to the right at about 53 deg from horizontal (frames 600, 720 and 1646).
- **Dino story lighting:** the water gets darker as the problem gets worse, from turquoise to blue to night, then returns to turquoise for the success part.
- **Horse:** soft daylight, low saturation, lit from above. White coat and dark forest give the contrast. X-ray scenes swap the world for navy `#001b2d`.
- **Motion blur:** neither video shows clear blur streaks in the whip moves that were checked frame by frame (for example horse f434-438).

## 6. Camera

| Size ~ | Meaning | Dino opening | Horse framings |
|---|---|---|---|
| ECU | detail fills the frame | 1 | 3 |
| CU | head or one body part | 9 | 7 |
| MCU | head and neck | 4 | 7 |
| MS | about half the body | 15 | 5 |
| FS | whole animal | 9 | 6 |
| WS | animal small in the scene | 9 | 5 |
| EWS | tiny in the scene | 1 | 1 |

| Camera angle ~ | Dino | Horse |
|---|---|---|
| Low, looking up 8 deg or more | 1 | 2 |
| Eye level | 47 | 22 |
| High, looking down 8 deg or more | 0 | 10 |

- **Dino zoom inside shots:** 35 push in, 10 pull out, 3 hold. Median push: x1.38. Every shot keeps moving.
- **Dino drift:** median 11% of frame width per second.
- **Horse rhythm:** stop for 0.63 s (median), then move for 1.23 s. Typical peak speed 212% of frame width per second.

## 7. Every shot: camera

### Dino, 48 shots

| # | Frames | Start (s) | Length (s) | Size ~ | Subject height % ~ | Pitch ~ | View ~ | Zoom | Pan / tilt % | Roll | Speed median / 95th | Picture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0-42 | 0.00 | 1.43 | CU to WS | 30 to 9 | +10 | 3/4 front | x0.56 | -23 / -17 | +52 | 31 / 54 | T-rex rears up on the shore, then drops into the lake |
| 2 | 43-81 | 1.43 | 1.30 | MS | 40 to 50 | +5 | side | x1.24 | +4 / -5 | -8 | 11 / 18 | bubble cloud clears, T-rex flails underwater |
| 3 | 82-106 | 2.73 | 0.83 | FS to MS | 45 to 60 | 0 | side | x1.70 | -17 / -12 | +11 | 32 / 42 | T-rex stands on rocks, push toward its legs |
| 4 | 107-146 | 3.57 | 1.33 | ECU | 60 to 60 | 0 | 3/4 | x1.36 | -5 / -1 | +5 | 11 / 25 | clawed foot sinks into mud, mud cloud fills frame |
| 5 | 147-201 | 4.90 | 1.83 | CU | 75 to 50 | 0 | side | x0.73 | +23 / +10 | +44 | 20 / 50 | leg turns to skeleton, then regrows as a flipper |
| 6 | 202-236 | 6.73 | 1.17 | MS | 30 to 30 | 0 | side | x1.13 | +2 / -1 | -8 | 4 / 8 | sea turtle swims |
| 7 | 237-284 | 7.90 | 1.60 | WS to CU | 15 to 25 | 0 | side | x1.30 | -0 / +4 | -9 | 2 / 22 | head bursts out of the lake, castle behind |
| 8 | 285-333 | 9.50 | 1.63 | FS to MS | 28 to 38 | 0 | side | x1.73 | +14 / -4 | -3 | 11 / 14 | small dinosaur dives |
| 9 | 334-366 | 11.13 | 1.10 | MCU to CU | 30 to 55 | +5 | 3/4 front | x1.69 | +2 / +6 | +16 | 17 / 28 | face, then roar as air runs out |
| 10 | 367-416 | 12.23 | 1.67 | CU | 45 to 75 | 0 | side | x1.38 | -4 / -1 | +2 | 3 / 4 | see-through chest, lungs inflate |
| 11 | 417-444 | 13.90 | 0.93 | MS | 20 to 35 | +5 | side | x1.23 | -5 / +5 | -5 | 12 / 16 | humpback whale passes |
| 12 | 445-514 | 14.83 | 2.33 | FS | 50 to 75 | 0 | side | x1.18 | +1 / -6 | -26 | 6 / 11 | beaked whale hangs vertical, clock counts up |
| 13 | 515-558 | 17.17 | 1.47 | FS to MS | 34 to 38 | 0 | side | x1.85 | -1 / -2 | +37 | 3 / 16 | dinosaur dives, depth counter runs, water darkens |
| 14 | 559-598 | 18.63 | 1.33 | FS | 50 to 63 | 0 | 3/4 | x1.30 | +22 / +3 | +10 | 8 / 51 | red fridge on the lake bed opens |
| 15 | 599-653 | 19.97 | 1.83 | MS to MCU | 32 to 40 | 0 | side | x2.33 | +21 / +2 | -23 | 13 / 19 | dinosaur swims slower, speed bar drains |
| 16 | 654-716 | 21.80 | 2.10 | MS to CU | 25 to 50 | -5 | 3/4 to front | x1.84 | +5 / +0 | -18 | 2 / 9 | stuck behind a rock, head sags to lens |
| 17 | 717-763 | 23.90 | 1.57 | MS | 32 to 45 | 0 | side | x1.70 | -25 / +3 | +13 | 18 / 21 | swims past a wreck, camera trucks along body |
| 18 | 764-829 | 25.47 | 2.20 | CU | 60 to 65 | 0 | side | x0.89 | +7 / +12 | -6 | 6 / 29 | back skin swells into two humps |
| 19 | 830-859 | 27.67 | 1.00 | MS | 60 to 50 | 0 | side | x0.66 | +8 / +1 | +6 | 9 / 11 | pull back to show the humps |
| 20 | 860-906 | 28.67 | 1.57 | WS to FS | 28 to 50 | 0 | 3/4 to side | x1.19 | +32 / +3 | +5 | 19 / 31 | camel in the desert |
| 21 | 907-958 | 30.23 | 1.73 | MS to CU | 50 to 75 | 0 | side | x2.44 | -30 / +3 | +5 | 20 / 26 | push to the hump, cutaway opens |
| 22 | 959-987 | 31.97 | 0.97 | CU | 70 to 70 | 0 | side | x1.32 | -0 / +0 | -6 | 6 / 13 | cutaway full of yellow fat |
| 23 | 988-1026 | 32.93 | 1.30 | MS to ECU | 38 to 35 | 0 | side | x2.64 | -58 / -12 | -17 | 54 / 123 | fast push through the skin to the empty stomach |
| 24 | 1027-1083 | 34.23 | 1.90 | FS to MS | 38 to 38 | 0 | side | x1.46 | -4 / -4 | +44 | 5 / 6 | dives to the wreck, picture goes to night |
| 25 | 1084-1132 | 36.13 | 1.63 | MCU to CU | 38 to 55 | 0 | 3/4 | x1.52 | -4 / +0 | -13 | 3 / 5 | cannot see the fish crossing its face |
| 26 | 1133-1166 | 37.77 | 1.13 | CU to MCU | 55 to 45 | 0 | front | x0.56 | +1 / +0 | -4 | 1 / 4 | pull back as whiskers grow |
| 27 | 1167-1193 | 38.90 | 0.90 | MS to CU | 37 to 60 | 0 | 3/4 front | x1.55 | -2 / +1 | -12 | 3 / 8 | seal turns to lens |
| 28 | 1194-1226 | 39.80 | 1.10 | WS | 18 to 20 | -5 | side | x0.90 | +12 / +2 | +3 | 14 / 19 | wreck, fish swims by, wake rings |
| 29 | 1227-1254 | 40.90 | 0.93 | CU | 35 to 45 | 0 | 3/4 front | x1.23 | +1 / -0 | -3 | 4 / 15 | rings reach the whiskers, face turns to lens |
| 30 | 1255-1299 | 41.83 | 1.50 | WS to MS | 25 to 45 | 0 | front to side | x1.41 | -3 / +6 | -34 | 12 / 35 | rises from the distance and banks |
| 31 | 1300-1323 | 43.33 | 0.80 | CU to MS | 70 to 50 | 0 | side | x0.76 | +1 / -1 | -10 | 3 / 4 | humps, camera slides along |
| 32 | 1324-1342 | 44.13 | 0.63 | MCU to CU | 25 to 42 | 0 | side | x1.60 | -1 / +1 | +18 | 15 / 32 | whiskered head snaps at prey |
| 33 | 1343-1387 | 44.77 | 1.50 | WS to MS | 4 to 17 | 0 | POV | x1.05 | +72 / -4 | +1 | 48 / 68 | binocular view, humps break the surface |
| 34 | 1388-1419 | 46.27 | 1.07 | MS to MCU | 40 to 58 | -5 | 3/4 front | x1.23 | -25 / -0 | +8 | 14 / 80 | two hunters in a boat, one lifts binoculars |
| 35 | 1420-1447 | 47.33 | 0.93 | EWS to WS | 9 to 17 | -5 | side | x0.94 | +48 / +4 | -6 | 48 / 78 | boats speed across the lake |
| 36 | 1448-1489 | 48.27 | 1.40 | WS to MCU | 8 to 16 | 0 | side | x1.02 | +25 / -1 | +0 | 27 / 83 | splash, head comes up to breathe |
| 37 | 1490-1522 | 49.67 | 1.10 | WS | 14 to 8 | 0 | side | x1.06 | +39 / -14 | -9 | 54 / 102 | boat chases, dinosaur dives away |
| 38 | 1523-1572 | 50.77 | 1.67 | MS | 45 to 45 | 0 | front to side | x1.37 | +5 / -1 | +57 | 4 / 18 | dives in bubbles, body turns to skeleton |
| 39 | 1573-1617 | 52.43 | 1.50 | MS | 45 to 55 | 0 | side | x1.35 | +45 / -1 | +2 | 25 / 64 | swan turns see-through, neck bones light up |
| 40 | 1618-1644 | 53.93 | 0.90 | FS to MS | 55 to 62 | +5 | 3/4 | x1.20 | +14 / +6 | +5 | 22 / 28 | giraffe, neck bones light up |
| 41 | 1645-1697 | 54.83 | 1.77 | MCU to FS | 40 to 62 | 0 | side | x0.83 | -5 / +24 | -2 | 16 / 60 | skeleton neck grows long |
| 42 | 1698-1741 | 56.60 | 1.47 | FS to CU | 50 to 60 | 0 | side to 3/4 | x3.03 | +33 / +34 | +5 | 55 / 69 | skin returns, push up the neck to the head |
| 43 | 1742-1772 | 58.07 | 1.03 | WS | 2 to 12 | -5 | side | x1.08 | -3 / +5 | -1 | 6 / 32 | small head breaks the calm surface |
| 44 | 1773-1822 | 59.10 | 1.67 | FS | 48 to 60 | +5 | side | x1.02 | -2 / -1 | +11 | 1 / 5 | long-neck body below, boats pass overhead |
| 45 | 1823-1871 | 60.77 | 1.63 | MS to MCU | 36 to 60 | -5 | front | x1.61 | -28 / -0 | +2 | 8 / 60 | hunters lower binoculars, give up |
| 46 | 1872-1917 | 62.40 | 1.53 | WS to CU | 8 to 30 | 0 | side | x1.62 | -5 / +1 | +0 | 2 / 12 | small head rises, fast push in |
| 47 | 1918-1951 | 63.93 | 1.13 | CU to MS | 28 to 40 | 0 | side | x0.42 | -34 / -25 | -2 | 55 / 76 | pull back to full neck, colour drains to black and white |
| 48 | 1952-2011 | 65.07 | 2.00 | MS | 40 to 42 | +5 | side | x1.17 | +12 / +1 | +0 | 1 / 26 | Loch Ness Monster reveal, colour returns, title card |

### Horse, 34 framings (the stops between moves)

| # | Frames | Start (s) | Length (s) | Size ~ | Subject height % ~ | Pitch ~ | View ~ | Zoom | Pan / tilt % | Roll | Speed median / 95th | Picture |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | 0-8 | 0.00 | 0.30 | MS | 48 | 0 | side | x1.08 | -2 / -1 | -1 | 6 / 13 | white horse by a forest lake |
| 2 | 24-40 | 0.80 | 0.57 | MCU | 45 | 0 | side | x1.09 | -6 / -3 | -1 | 13 / 35 | horn starts growing on the nose |
| 3 | 64-73 | 2.13 | 0.33 | CU | 55 | 0 | side | x1.04 | -2 / -3 | -1 | 17 / 33 | head goes down, horn in the way |
| 4 | 99-106 | 3.30 | 0.27 | ECU | 40 | -5 | side | x1.03 | -1 / +0 | +0 | 16 / 32 | muzzle and horn tip hit the grass |
| 5 | 151-210 | 5.03 | 2.00 | CU | 60 | +5 | side | x0.91 | +12 / +7 | +3 | 7 / 21 | horn moves to the forehead, then x-ray skull |
| 6 | 248-294 | 8.27 | 1.57 | WS | 22 | 0 | side | x0.93 | +5 / +0 | +3 | 1 / 21 | two horses rear up and fight |
| 7 | 334-381 | 11.13 | 1.60 | MCU | 55 | 0 | 3/4 front | x1.24 | +0 / +4 | -2 | 4 / 30 | horn of white hair grows |
| 8 | 389-412 | 12.97 | 0.80 | CU | 55 | 0 | 3/4 front | x0.98 | +1 / +1 | -0 | 2 / 28 | horn and round magnifier inset |
| 9 | 462-470 | 15.40 | 0.30 | CU | 50 | 0 | 3/4 front | x1.01 | -2 / +0 | +1 | 16 / 32 | rhino head |
| 10 | 531-542 | 17.70 | 0.40 | MCU | 45 | +5 | side | x1.00 | -0 / -1 | -0 | 16 / 38 | horn has grown long, ruler |
| 11 | 574-595 | 19.13 | 0.73 | MCU | 50 | 0 | side | x1.00 | +9 / -2 | +3 | 6 / 35 | horn curls, banana drops beside it |
| 12 | 638-662 | 21.27 | 0.83 | FS | 45 | 0 | 3/4 front | x0.97 | -1 / +1 | -0 | 4 / 23 | horse and archery target |
| 13 | 704-734 | 23.47 | 1.03 | MCU | 50 | 0 | side | x1.13 | -9 / +1 | -3 | 6 / 33 | curved horn measured with a ruler |
| 14 | 751-792 | 25.03 | 1.40 | CU | 60 | 0 | side | x1.04 | -4 / +2 | -1 | 2 / 31 | giant screw beside the horn, horn twists |
| 15 | 854-905 | 28.47 | 1.73 | MS | 18 | -10 | side | x1.13 | -2 / +0 | +2 | 1 / 11 | narwhal in arctic water |
| 16 | 924-973 | 30.80 | 1.67 | WS | 28 | -10 | side | x0.86 | -2 / +0 | -2 | 1 / 6 | narwhal tusk against a man on ice |
| 17 | 1049-1068 | 34.97 | 0.67 | FS | 30 | -15 | side | x0.98 | -6 / +2 | -0 | 9 / 32 | horse at a poisoned green pond |
| 18 | 1115-1123 | 37.17 | 0.30 | CU | 50 | -15 | side | x1.02 | -0 / +1 | +1 | 23 / 38 | muzzle touches the water |
| 19 | 1155-1179 | 38.50 | 0.83 | CU | 60 | -10 | side | x1.01 | +5 / +1 | +0 | 2 / 38 | pink taste buds on the horn |
| 20 | 1232-1249 | 41.07 | 0.60 | WS | 10 | 0 | side | x1.01 | +1 / -3 | -5 | 9 / 34 | underwater, catfish in the distance |
| 21 | 1265-1302 | 42.17 | 1.27 | MS | 25 | 0 | 3/4 | x1.14 | -7 / -1 | -4 | 4 / 18 | catfish with whiskers |
| 22 | 1315-1324 | 43.83 | 0.33 | MCU | 30 | 0 | 3/4 | x1.04 | -2 / +3 | +2 | 18 / 34 | catfish turns to lens |
| 23 | 1343-1350 | 44.77 | 0.27 | WS | 15 | -10 | landscape | x1.01 | +8 / -0 | +0 | 32 / 39 | river, cliff and striped tent |
| 24 | 1369-1379 | 45.63 | 0.37 | MS | 15 | -25 | detail | x1.01 | -1 / -2 | -0 | 20 / 36 | horn tip touches the river |
| 25 | 1421-1431 | 47.37 | 0.37 | WS | 12 | -20 | side | x1.00 | -0 / +0 | -1 | 19 / 34 | forest animals drink |
| 26 | 1489-1505 | 49.63 | 0.57 | MCU | 45 | -10 | front | x1.18 | -2 / +2 | +6 | 5 / 21 | king at his table |
| 27 | 1574-1625 | 52.47 | 1.73 | MS | 42 | +5 | side | x0.99 | +9 / -2 | +2 | 2 / 34 | horse stopped by the cliff |
| 28 | 1644-1666 | 54.80 | 0.77 | FS | 45 | 0 | side | x1.02 | +1 / -4 | -0 | 4 / 32 | x-ray skeleton of the horse |
| 29 | 1696-1704 | 56.53 | 0.30 | FS | 38 | -5 | side | x1.02 | +1 / +0 | -1 | 18 / 32 | modern and ancient skeleton together |
| 30 | 1742-1782 | 58.07 | 1.37 | ECU | 85 | 0 | front 3/4 | x1.12 | +2 / -6 | +2 | 1 / 37 | leg bones, two hidden toe bones in yellow |
| 31 | 1817-1825 | 60.57 | 0.30 | ECU | 45 | -10 | 3/4 | x0.98 | -3 / -1 | +3 | 18 / 32 | hoof splits in two |
| 32 | 1869-1874 | 62.30 | 0.20 | FS | 65 | +5 | side | x0.97 | -2 / +2 | -0 | 20 / 30 | mountain goat on a rock |
| 33 | 1924-1970 | 64.13 | 1.57 | EWS | 7 | +10 | wide | x0.96 | +0 / +2 | +0 | 0 / 17 | horse climbs the cliff, hunters below |
| 34 | 2016-2029 | 67.20 | 0.47 | FS | 65 | +10 | side | x1.08 | -0 / -0 | -0 | 0 / 4 | the unicorn rears on the summit |

## 8. Every shot: colour and light

### Dino

| # | Brightness | p5 | p95 | Saturation | Lab a / b | Main colours |
|---|---|---|---|---|---|---|
| 1 | 0.46 | 0.22 | 0.78 | 0.54 | +0 / -7 | `#4c4e42` 21.7%, `#679ffd` 21.6%, `#147e92` 17.5%, `#96542e` 15%, `#9ccaf0` 12.7% |
| 2 | 0.53 | 0.30 | 0.72 | 0.70 | -17 / -22 | `#1fc9f6` 39.3%, `#0597bd` 18.8%, `#226d78` 18.7%, `#82ceef` 10.5%, `#71817f` 8.8% |
| 3 | 0.40 | 0.21 | 0.64 | 0.57 | -14 / -10 | `#276a76` 25.4%, `#1d859a` 21.7%, `#344542` 21.4%, `#628380` 14.3%, `#21caf7` 12.4% |
| 4 | 0.41 | 0.24 | 0.67 | 0.41 | -8 / +0 | `#355658` 25.4%, `#5a5545` 24.1%, `#507f80` 19.6%, `#867755` 16.4%, `#3fb1d8` 13.6% |
| 5 | 0.43 | 0.23 | 0.80 | 0.48 | -11 / -6 | `#325659` 40.5%, `#3c7f8a` 18.9%, `#6b6c5a` 15.5%, `#24b0d6` 11.9%, `#aadcd0` 7.5% |
| 6 | 0.44 | 0.23 | 0.77 | 0.65 | -18 / -3 | `#01a9d7` 29.4%, `#335e56` 27.3%, `#31858a` 12.4%, `#838367` 11.7%, `#408443` 11.5% |
| 7 | 0.41 | 0.22 | 0.70 | 0.55 | -5 / -5 | `#1a7b8f` 34.3%, `#494d49` 26.1%, `#6e7b41` 12.9%, `#9d5a35` 10.1%, `#5b97fb` 8.7% |
| 8 | 0.40 | 0.27 | 0.57 | 0.92 | -15 / -27 | `#04647e` 27.8%, `#008ebb` 27.1%, `#027a9d` 19.7%, `#03b4e6` 19.4%, `#597382` 4.3% |
| 9 | 0.37 | 0.22 | 0.59 | 0.73 | -10 / -17 | `#125f73` 33.8%, `#0182af` 23.3%, `#505255` 16.9%, `#10b9ec` 14.1%, `#927156` 7% |
| 10 | 0.38 | 0.20 | 0.62 | 0.84 | -7 / -26 | `#0d4b65` 27.3%, `#017ab3` 24.6%, `#0da3d9` 18.2%, `#0f799e` 17.8%, `#7c7c8c` 7.5% |
| 11 | 0.43 | 0.28 | 0.63 | 0.92 | -18 / -28 | `#0189b3` 21.3%, `#067792` 18.6%, `#019ecb` 17%, `#08b6e7` 16.1%, `#0c6375` 15.3% |
| 12 | 0.41 | 0.26 | 0.61 | 0.89 | -14 / -28 | `#007aa9` 26.5%, `#0096c8` 21.3%, `#0f6b88` 19.7%, `#13bff2` 17.4%, `#125768` 12.1% |
| 13 | 0.39 | 0.26 | 0.59 | 0.86 | -13 / -26 | `#075b7b` 24.9%, `#077a9c` 24.6%, `#11b5ee` 19.5%, `#0180b9` 16.3%, `#176d66` 9.3% |
| 14 | 0.39 | 0.23 | 0.66 | 0.66 | -2 / -10 | `#255668` 33.7%, `#157499` 24.5%, `#9b3444` 17.2%, `#6cb7d9` 12.6%, `#207058` 8.5% |
| 15 | 0.35 | 0.21 | 0.55 | 0.84 | -8 / -26 | `#0370a3` 29.3%, `#054f73` 23.2%, `#05a0e4` 16.9%, `#176981` 16.2%, `#117063` 7.3% |
| 16 | 0.34 | 0.19 | 0.54 | 0.65 | -12 / -10 | `#155168` 33.2%, `#365752` 23.6%, `#048fbc` 17.1%, `#367a79` 13.7%, `#297c47` 7% |
| 17 | 0.35 | 0.22 | 0.55 | 0.77 | -10 / -20 | `#0375a6` 25.6%, `#225e65` 23.6%, `#155977` 22.9%, `#08a4e8` 13.5%, `#826c6c` 7.3% |
| 18 | 0.41 | 0.23 | 0.60 | 0.68 | +6 / +2 | `#0d6e89` 22.2%, `#365359` 19.8%, `#d06737` 16.9%, `#ab6142` 15.8%, `#03a5db` 15.2% |
| 19 | 0.42 | 0.21 | 0.65 | 0.74 | -10 / -13 | `#165b6c` 34.2%, `#0194c8` 20.2%, `#16c7f6` 17.5%, `#816e69` 11.4%, `#c6765a` 10.4% |
| 20 | 0.48 | 0.24 | 0.69 | 0.54 | +10 / +16 | `#af895a` 42%, `#766a4d` 20.9%, `#c26e27` 11%, `#5377b0` 10.2%, `#154592` 10.1% |
| 21 | 0.46 | 0.27 | 0.63 | 0.74 | +21 / +37 | `#dc6f14` 36.2%, `#735b2d` 20.4%, `#b17e44` 17.7%, `#8e4409` 12.4%, `#446ba2` 8.4% |
| 22 | 0.49 | 0.25 | 0.75 | 0.80 | +25 / +44 | `#db7117` 45.2%, `#8c4009` 20.4%, `#e99f45` 13.9%, `#6081b8` 9.9%, `#675f26` 7.8% |
| 23 | 0.40 | 0.17 | 0.66 | 0.69 | -7 / -15 | `#296371` 20.7%, `#0abae9` 20.6%, `#1f3c48` 20.4%, `#0387b0` 19.9%, `#82746b` 9.4% |
| 24 | 0.24 | 0.13 | 0.40 | 0.82 | -5 / -20 | `#105167` 28.7%, `#0a2439` 27.3%, `#016d9a` 14.9%, `#013558` 14.5%, `#02acd7` 8.7% |
| 25 | 0.15 | 0.08 | 0.32 | 0.69 | +4 / -12 | `#0b2438` 41.4%, `#002052` 22.5%, `#282327` 18%, `#483a2c` 11.6%, `#673f18` 5% |
| 26 | 0.33 | 0.21 | 0.55 | 0.69 | -8 / -17 | `#1a5069` 35.2%, `#0b6288` 23%, `#4b4f53` 12.9%, `#31707a` 12.3%, `#05a7e0` 10.2% |
| 27 | 0.46 | 0.26 | 0.80 | 0.63 | -16 / -15 | `#0b809b` 29%, `#2a5f65` 23.2%, `#10bff0` 16.3%, `#6a8e98` 15.3%, `#9fbec7` 11.6% |
| 28 | 0.28 | 0.14 | 0.49 | 0.79 | -5 / -23 | `#153447` 24.6%, `#0f5072` 24.1%, `#01639e` 23.7%, `#3a5760` 11.4%, `#0191c6` 11.4% |
| 29 | 0.25 | 0.14 | 0.53 | 0.71 | +4 / -20 | `#003c7a` 33.5%, `#1c314d` 21.5%, `#4e494b` 17.2%, `#01547d` 15.5%, `#826647` 8.2% |
| 30 | 0.41 | 0.27 | 0.64 | 0.82 | -17 / -20 | `#0b6880` 36.8%, `#11c4f2` 23.2%, `#0385a6` 20%, `#146b5e` 8.4%, `#59777a` 8.4% |
| 31 | 0.43 | 0.24 | 0.59 | 0.72 | -1 / -4 | `#01a6d9` 31.6%, `#115a60` 16.9%, `#d66e43` 16.5%, `#a46a53` 14.4%, `#6f5e5a` 12% |
| 32 | 0.41 | 0.24 | 0.61 | 0.79 | -16 / -18 | `#02ade0` 28.3%, `#0d6071` 26.5%, `#087991` 21.2%, `#2d7a80` 10.6%, `#656c69` 8.8% |
| 33 | 0.26 | 0.04 | 0.51 | 0.69 | -6 / -5 | `#020e1c` 35.5%, `#0f697d` 23.1%, `#524b43` 16.9%, `#80783e` 10.3%, `#1687b1` 7.8% |
| 34 | 0.42 | 0.18 | 0.76 | 0.47 | +6 / +15 | `#484b42` 40.7%, `#b67112` 14.6%, `#4d6d31` 14.5%, `#df5942` 11.1%, `#a8a2a0` 10.3% |
| 35 | 0.47 | 0.27 | 0.79 | 0.60 | -10 / -14 | `#1094bf` 43%, `#506157` 20%, `#7bc5e0` 13.3%, `#9a6a54` 8.4%, `#507442` 7.9% |
| 36 | 0.45 | 0.26 | 0.77 | 0.60 | -10 / -10 | `#088db2` 38.7%, `#4b574b` 21.9%, `#7cc7df` 12.5%, `#57743d` 11.8%, `#639dfc` 7.8% |
| 37 | 0.43 | 0.26 | 0.71 | 0.65 | -10 / -13 | `#0195c5` 33.9%, `#1a778a` 23.1%, `#4a504a` 16.6%, `#68793e` 11%, `#89c4e8` 7.9% |
| 38 | 0.41 | 0.22 | 0.75 | 0.82 | -10 / -27 | `#01649a` 26.5%, `#0790ba` 20.6%, `#58bfec` 17.4%, `#146a7e` 13.6%, `#074864` 13.4% |
| 39 | 0.44 | 0.24 | 0.76 | 0.61 | -12 / -11 | `#249dbe` 35.8%, `#236e77` 21.3%, `#454c3e` 19.7%, `#4c6a35` 8.7%, `#cbc9c0` 8.1% |
| 40 | 0.49 | 0.23 | 0.75 | 0.51 | +7 / -2 | `#8d7856` 19.9%, `#b58956` 19.6%, `#1d4792` 18.9%, `#8195b4` 16.2%, `#3e6aae` 13.6% |
| 41 | 0.36 | 0.21 | 0.74 | 0.89 | -8 / -30 | `#01629a` 31.8%, `#084e6b` 25.1%, `#017bb1` 17.5%, `#049fd2` 15%, `#a4d3cf` 6.2% |
| 42 | 0.47 | 0.32 | 0.68 | 0.87 | -17 / -26 | `#0089b4` 29.9%, `#02adde` 24.1%, `#21cef9` 20.5%, `#0d6e82` 17%, `#727c76` 4.9% |
| 43 | 0.40 | 0.28 | 0.64 | 0.65 | -10 / -9 | `#067388` 39.3%, `#4e554e` 19.1%, `#058db8` 15.9%, `#6a7e41` 11.1%, `#659efa` 7.8% |
| 44 | 0.42 | 0.24 | 0.68 | 0.84 | -14 / -24 | `#0e5c6f` 29.8%, `#0181ad` 22.6%, `#02a8d9` 21.5%, `#23d3fa` 16.8%, `#686669` 5.5% |
| 45 | 0.43 | 0.18 | 0.75 | 0.47 | +4 / +11 | `#444f48` 39.4%, `#b9781c` 15.5%, `#4f6a36` 13.4%, `#a9a69f` 12.6%, `#649ef9` 10.1% |
| 46 | 0.39 | 0.25 | 0.61 | 0.56 | -7 / +1 | `#0b7087` 35.6%, `#484c50` 17.2%, `#54897e` 16.3%, `#735d44` 12.2%, `#837e40` 12.1% |
| 47 | 0.43 | 0.26 | 0.69 | 0.18 | -0 / +1 | `#706f6d` 32.8%, `#4e4e4e` 28.3%, `#476e78` 14.8%, `#9a9b98` 12.6%, `#9a6c49` 7.7% |
| 48 | 0.41 | 0.24 | 0.69 | 0.44 | -1 / -3 | `#56524e` 34.1%, `#256976` 25.5%, `#698cd0` 14.1%, `#766137` 11.2%, `#9fa6b2` 10.2% |

### Horse

| # | Brightness | p5 | p95 | Saturation | Lab a / b | Main colours |
|---|---|---|---|---|---|---|
| 1 | 0.43 | 0.04 | 0.72 | 0.36 | -8 / +13 | `#676f55` 28%, `#2e3a1f` 24.9%, `#9e9b90` 15.7%, `#9fb2c4` 13.5%, `#44611a` 10.7% |
| 2 | 0.41 | 0.07 | 0.70 | 0.43 | -10 / +18 | `#656b4b` 20.8%, `#9c9c94` 20.6%, `#3c5715` 19.5%, `#273814` 17.1%, `#979f5b` 11.4% |
| 3 | 0.39 | 0.03 | 0.72 | 0.47 | -10 / +19 | `#6d7154` 21%, `#212e15` 19.4%, `#a09d94` 17.3%, `#3b501f` 15.4%, `#597724` 15.3% |
| 4 | 0.31 | 0.01 | 0.67 | 0.60 | -11 / +20 | `#2e4016` 24.5%, `#101b08` 23.3%, `#667938` 19.9%, `#87a240` 11.9%, `#5f5a43` 10.4% |
| 5 | 0.37 | 0.06 | 0.76 | 0.52 | -7 / +1 | `#001b2d` 30%, `#a2a7a7` 27.6%, `#64695c` 17%, `#2d4510` 12.9%, `#3d9ca4` 7.3% |
| 6 | 0.40 | 0.04 | 0.76 | 0.42 | -8 / +15 | `#6c7358` 33%, `#35451d` 22%, `#a8aab2` 16.7%, `#536a2b` 12.3%, `#8e9560` 8.4% |
| 7 | 0.45 | 0.12 | 0.67 | 0.31 | -5 / +14 | `#9c9993` 30.2%, `#747955` 19.3%, `#6b655d` 17.9%, `#334b14` 13.2%, `#8c9155` 13.2% |
| 8 | 0.46 | 0.11 | 0.80 | 0.34 | -4 / +16 | `#84815a` 25.8%, `#9f9b95` 24%, `#656152` 17.7%, `#324714` 12.5%, `#8c9049` 11.7% |
| 9 | 0.37 | 0.02 | 0.74 | 0.41 | -5 / +18 | `#26291b` 23.1%, `#595548` 18%, `#46502f` 17.5%, `#868271` 17.3%, `#988f3b` 14.4% |
| 10 | 0.52 | 0.14 | 0.75 | 0.36 | -8 / +12 | `#a2b3bb` 33.1%, `#8c8f47` 17.8%, `#304710` 17.3%, `#676b54` 16.7%, `#96948c` 10% |
| 11 | 0.38 | 0.10 | 0.62 | 0.54 | -11 / +24 | `#8a8e45` 23.9%, `#354914` 23.8%, `#797e57` 17.5%, `#24360b` 16%, `#5d5d46` 9.4% |
| 12 | 0.39 | 0.04 | 0.75 | 0.46 | -5 / +20 | `#3a371f` 30.9%, `#686b4e` 23.6%, `#b1aa6a` 13%, `#7e6b2b` 12.9%, `#969185` 11.9% |
| 13 | 0.40 | 0.11 | 0.68 | 0.50 | -11 / +22 | `#344b13` 35%, `#939751` 19.2%, `#777d57` 15.7%, `#6b6c58` 13.8%, `#98a39f` 10% |
| 14 | 0.45 | 0.11 | 0.70 | 0.43 | -9 / +14 | `#334a13` 27%, `#9fafb9` 24.7%, `#899047` 18.8%, `#8f8e87` 14.3%, `#313017` 7.9% |
| 15 | 0.60 | 0.40 | 0.95 | 0.30 | -4 / -14 | `#8da1b6` 28.8%, `#437ca0` 24.8%, `#6a8fab` 18.9%, `#f0f1f3` 11.2%, `#bcc3cc` 11.2% |
| 16 | 0.66 | 0.33 | 0.95 | 0.23 | -1 / -9 | `#879fb4` 33.8%, `#eff0f3` 27.2%, `#5080a3` 16.4%, `#a7b2be` 12.3%, `#6c7783` 7.2% |
| 17 | 0.56 | 0.20 | 0.80 | 0.42 | -14 / +25 | `#788139` 29.8%, `#afc770` 27.8%, `#4b4f33` 13%, `#6692a3` 12.2%, `#95b48e` 10.3% |
| 18 | 0.62 | 0.34 | 0.83 | 0.26 | -10 / +19 | `#a3c281` 21.6%, `#97b58d` 20.1%, `#cdc4bb` 20.1%, `#7b864b` 19%, `#8a867b` 12.3% |
| 19 | 0.69 | 0.34 | 0.92 | 0.28 | -11 / +21 | `#b9d073` 31.3%, `#e5e2d9` 26%, `#b2a79b` 13.6%, `#686c4b` 12.4%, `#81ad4d` 8.7% |
| 20 | 0.44 | 0.03 | 0.73 | 0.37 | -15 / +4 | `#76b5ae` 29.8%, `#5e6954` 26.2%, `#568876` 19%, `#2b4933` 9.7%, `#0b1309` 9.1% |
| 21 | 0.41 | 0.01 | 0.77 | 0.32 | -11 / +8 | `#515e49` 24.4%, `#5d846a` 24.3%, `#303b2a` 14.3%, `#83b8b4` 14.1%, `#b4b79f` 13.1% |
| 22 | 0.43 | 0.06 | 0.74 | 0.34 | -11 / +9 | `#4a503d` 23.4%, `#577f63` 23.3%, `#7c7960` 17.6%, `#7bb3ae` 17%, `#172114` 10% |
| 23 | 0.47 | 0.26 | 0.67 | 0.31 | -5 / +2 | `#4e7f96` 31.9%, `#81827b` 23%, `#808b53` 19.8%, `#585657` 19.1%, `#e6ddd6` 3.4% |
| 24 | 0.51 | 0.29 | 0.71 | 0.35 | -9 / +8 | `#5b8c9c` 27.4%, `#9ca464` 18.9%, `#84a196` 15.9%, `#837872` 14.7%, `#777f3a` 14.6% |
| 25 | 0.52 | 0.18 | 0.81 | 0.46 | -10 / +8 | `#358099` 29.1%, `#bbbb78` 22.5%, `#83864a` 16.9%, `#858c71` 15.8%, `#1a4b5f` 8.8% |
| 26 | 0.35 | 0.03 | 0.86 | 0.54 | +18 / +13 | `#8e1d2e` 29.2%, `#6c584c` 23.6%, `#251312` 19.4%, `#beb2a6` 15.2%, `#a6844f` 10.7% |
| 27 | 0.38 | 0.13 | 0.65 | 0.20 | +2 / +7 | `#6d615a` 24.3%, `#90857e` 21.6%, `#4e4541` 21.2%, `#302b29` 20.4%, `#7d7e3a` 8.4% |
| 28 | 0.16 | 0.06 | 0.75 | 0.89 | -4 / -13 | `#001a2c` 78.1%, `#758884` 5.3%, `#246775` 4.9%, `#a4b8af` 4.6%, `#589da2` 4.3% |
| 29 | 0.33 | 0.07 | 0.77 | 0.56 | -10 / +10 | `#4d592a` 27.6%, `#031c2d` 23.6%, `#616e2e` 15%, `#9bb4a8` 11.5%, `#31422e` 11.4% |
| 30 | 0.29 | 0.07 | 0.81 | 0.64 | -8 / +3 | `#001b2c` 38%, `#4b562c` 25.4%, `#2c3e2e` 13%, `#589497` 11.1%, `#b9bba8` 8.9% |
| 31 | 0.33 | 0.05 | 0.60 | 0.54 | -11 / +23 | `#57632a` 29.6%, `#707c35` 21%, `#454f1f` 18.9%, `#6c7062` 15.4%, `#34342f` 7.9% |
| 32 | 0.41 | 0.10 | 0.79 | 0.14 | +2 / +2 | `#635a54` 22.5%, `#9c9a9d` 22%, `#463e3c` 20.2%, `#827a75` 19.4%, `#231e20` 11.7% |
| 33 | 0.31 | 0.09 | 0.59 | 0.16 | +3 / +2 | `#484040` 29.6%, `#6a5f5b` 28.8%, `#282426` 23.5%, `#8e8078` 16.7%, `#354b84` 0.9% |
| 34 | 0.59 | 0.32 | 0.82 | 0.27 | -1 / -2 | `#b2c6d3` 39.6%, `#647ba8` 16.7%, `#8e8c48` 15.2%, `#938e87` 12.8%, `#3f5790` 9.3% |

## 9. Labels: when they appear

X and OK stand for the red cross and green check icon. Label times are good to about 2 frames.

| Video | Label | In (frame) | Settled | Out | On screen (s) |
|---|---|---|---|---|---|
| dino | X CAN'T SWIM | 53 | 57 | 81 | 0.97 |
| dino | SINKING | 113 | 114 | 146 | 1.13 |
| dino | THE LEGS | 150 | 153 | 172 | 0.77 |
| dino | FLIPPERS | 174 | 177 | 201 | 0.93 |
| dino | SEA TURTLE | 205 | 208 | 236 | 1.07 |
| dino | BREATHES AIR | 253 | 253 | 284 | 1.07 |
| dino | OUT OF AIR + meter | 339 | 339 | 366 | 0.93 |
| dino | HOLD IT + meter | 373 | 375 | 416 | 1.47 |
| dino | CUVIER'S BEAKED WHALE + clock | 448 | 452 | 473 | 0.87 |
| dino | X 10 HOURS? / RECORD 3 H 42 MIN | 475 | 479 | 514 | 1.33 |
| dino | LAKE DEPTH + counter | 519 | 523 | 558 | 1.33 |
| dino | 5.6C AT 200 M | 560 | 562 | 598 | 1.30 |
| dino | SPEED + meter | 605 | 607 | 653 | 1.63 |
| dino | X STUCK | 688 | 689 | 716 | 0.97 |
| dino | FAT HUMPS | 798 | 802 | 829 | 1.07 |
| dino | OK INSULATION | 834 | 834 | 859 | 0.87 |
| dino | DROMEDARY | 877 | 877 | 906 | 1.00 |
| dino | X WATER | 922 | 923 | 958 | 1.23 |
| dino | OK FAT | 963 | 964 | 987 | 0.83 |
| dino | EMPTY + meter | 1008 | 1009 | 1026 | 0.63 |
| dino | WHISKERS | 1147 | 1148 | 1166 | 0.67 |
| dino | THE WAKE | 1204 | 1205 | 1226 | 0.77 |
| dino | THE SKELETON | 1542 | 1545 | 1572 | 1.03 |
| dino | SWAN 24+ NECK BONES | 1579 | 1579 | 1617 | 1.30 |
| dino | GIRAFFE 7 NECK BONES | 1620 | 1624 | 1644 | 0.83 |
| dino | LONGER NECK | 1658 | 1658 | 1697 | 1.33 |
| dino | LOCH NESS / MONSTER (title card) | 1973 | 1992 | 2011 | 1.30 |
| horse | X CAN'T EAT | 52 | 56 | 118 | 2.23 |
| horse | MOVE IT UP | 124 | 128 | 180 | 1.90 |
| horse | X NO HORN BONE | 185 | 189 | 225 | 1.37 |
| horse | RIPPED OFF | 263 | 267 | 316 | 1.80 |
| horse | GROWN FROM HAIR | 341 | 345 | 398 | 1.93 |
| horse | THOUSANDS OF HAIRS | 398 | 402 | 458 | 2.03 |
| horse | RHINO HORN: HAIR TOO | 450 | 450 | 494 | 1.50 |
| horse | NEVER STOPS GROWING | 504 | 508 | 555 | 1.73 |
| horse | CURLS LIKE A BANANA | 558 | 562 | 619 | 2.07 |
| horse | X CAN'T STAB STRAIGHT | 643 | 647 | 697 | 1.83 |
| horse | KEEP IT LONG | 706 | 707 | 737 | 1.07 |
| horse | TWIST IT LIKE A SCREW | 741 | 745 | 806 | 2.20 |
| horse | NARWHAL | 845 | 849 | 920 | 2.53 |
| horse | TUSK 2.7 M | 931 | 931 | 988 | 1.93 |
| horse | MAN 1.8 M | 943 | 943 | 988 | 1.53 |
| horse | POISONED? | 1004 | 1008 | 1063 | 2.00 |
| horse | ONE SIP = ITS LAST | 1077 | 1081 | 1129 | 1.77 |
| horse | TASTE BUDS | 1143 | 1147 | 1200 | 1.93 |
| horse | CATFISH | 1209 | 1209 | 1294 | 2.87 |
| horse | A SWIMMING TONGUE | 1302 | 1306 | 1350 | 1.63 |
| horse | OK SAFE TO DRINK | 1370 | 1374 | 1457 | 2.93 |
| horse | ROYAL POISON TESTER | 1468 | 1472 | 1525 | 1.93 |
| horse | X HOOVES CAN'T CLIMB | 1578 | 1582 | 1637 | 2.00 |
| horse | ANCIENT HORSE: TOES | 1676 | 1680 | 1736 | 2.03 |
| horse | 2 HIDDEN TOE BONES | 1732 | 1736 | 1808 | 2.57 |
| horse | OK SPLIT HOOF | 1809 | 1813 | 1863 | 1.83 |
| horse | MOUNTAIN GOAT | 1866 | 1870 | 1919 | 1.80 |
| horse | THE UNICORN | 1995 | 1999 | 2029 | 1.17 |

## 10. Captions: full text and timing

### Dino

| # | Frame | Time (s) | Length (s) | Text |
|---|---|---|---|---|
| 1 | 0 | 0.00 | 0.43 | If you put |
| 2 | 13 | 0.43 | 0.53 | a dinosaur |
| 3 | 29 | 0.97 | 0.67 | in a lake, |
| 4 | 49 | 1.63 | 0.50 | it can’t even |
| 5 | 64 | 2.13 | 0.63 | swim. |
| 6 | 83 | 2.77 | 0.83 | Its giant legs |
| 7 | 108 | 3.60 | 0.50 | just sink |
| 8 | 123 | 4.10 | 0.80 | into the mud. |
| 9 | 147 | 4.90 | 0.70 | So, you turn |
| 10 | 168 | 5.60 | 0.57 | its legs into |
| 11 | 185 | 6.17 | 0.60 | flippers, |
| 12 | 203 | 6.77 | 0.40 | just like a |
| 13 | 215 | 7.17 | 0.67 | sea turtle. |
| 14 | 235 | 7.83 | 0.77 | But dinosaurs |
| 15 | 258 | 8.60 | 0.90 | breathe air. |
| 16 | 285 | 9.50 | 0.67 | So, on its |
| 17 | 305 | 10.17 | 1.00 | first deep dive, |
| 18 | 335 | 11.17 | 0.43 | it runs out |
| 19 | 348 | 11.60 | 0.67 | of breath. |
| 20 | 368 | 12.27 | 0.80 | So, you let it |
| 21 | 392 | 13.07 | 0.83 | hold its breath, |
| 22 | 417 | 13.90 | 0.33 | just like |
| 23 | 427 | 14.23 | 0.67 | a whale. |
| 24 | 447 | 14.90 | 0.50 | Some whales |
| 25 | 462 | 15.40 | 0.40 | stay under |
| 26 | 474 | 15.80 | 0.43 | for over |
| 27 | 487 | 16.23 | 0.93 | ten hours. |
| 28 | 515 | 17.17 | 0.90 | But deep down, |
| 29 | 542 | 18.07 | 0.53 | the lake is |
| 30 | 558 | 18.60 | 0.63 | as cold as |
| 31 | 577 | 19.23 | 0.70 | a fridge, |
| 32 | 598 | 19.93 | 0.80 | and cold makes |
| 33 | 622 | 20.73 | 0.60 | your dinosaur |
| 34 | 640 | 21.33 | 0.43 | slow. |
| 35 | 653 | 21.77 | 0.37 | You built |
| 36 | 664 | 22.13 | 0.53 | a dinosaur |
| 37 | 680 | 22.67 | 0.40 | that can’t |
| 38 | 692 | 23.07 | 0.87 | even move. |
| 39 | 718 | 23.93 | 0.83 | So, you keep it |
| 40 | 743 | 24.77 | 0.67 | in the cold. |
| 41 | 763 | 25.43 | 0.63 | But this time, |
| 42 | 782 | 26.07 | 0.40 | you give it |
| 43 | 794 | 26.47 | 0.77 | humps of fat |
| 44 | 817 | 27.23 | 0.43 | on its back |
| 45 | 830 | 27.67 | 0.93 | to stay warm. |
| 46 | 858 | 28.60 | 0.53 | And this |
| 47 | 874 | 29.13 | 1.03 | actually happens. |
| 48 | 905 | 30.17 | 0.77 | A camel’s hump |
| 49 | 928 | 30.93 | 0.47 | isn’t full |
| 50 | 942 | 31.40 | 0.57 | of water. |
| 51 | 959 | 31.97 | 0.37 | It’s full |
| 52 | 970 | 32.33 | 0.60 | of fat. |
| 53 | 988 | 32.93 | 0.37 | But what if |
| 54 | 999 | 33.30 | 0.87 | it gets hungry? |
| 55 | 1025 | 34.17 | 0.67 | Down there, |
| 56 | 1045 | 34.83 | 0.63 | it’s as dark |
| 57 | 1064 | 35.47 | 0.67 | as night, |
| 58 | 1084 | 36.13 | 0.47 | so it can’t |
| 59 | 1098 | 36.60 | 0.33 | see a |
| 60 | 1108 | 36.93 | 0.87 | single fish. |
| 61 | 1134 | 37.80 | 0.60 | So, you give it |
| 62 | 1152 | 38.40 | 0.60 | whiskers like |
| 63 | 1170 | 39.00 | 0.50 | a seal, |
| 64 | 1185 | 39.50 | 0.63 | which can feel |
| 65 | 1204 | 40.13 | 0.77 | a fish moving |
| 66 | 1227 | 40.90 | 0.27 | even in |
| 67 | 1235 | 41.17 | 0.67 | the dark. |
| 68 | 1255 | 41.83 | 0.33 | Now your |
| 69 | 1265 | 42.17 | 0.67 | dinosaur can |
| 70 | 1285 | 42.83 | 0.57 | swim, |
| 71 | 1302 | 43.40 | 0.77 | stay warm, |
| 72 | 1325 | 44.17 | 0.60 | and hunt. |
| 73 | 1343 | 44.77 | 0.50 | But people |
| 74 | 1358 | 45.27 | 0.97 | spot its humps, |
| 75 | 1387 | 46.23 | 0.73 | and boats full |
| 76 | 1409 | 46.97 | 0.50 | of hunters |
| 77 | 1424 | 47.47 | 0.80 | come looking. |
| 78 | 1448 | 48.27 | 0.47 | Every time |
| 79 | 1462 | 48.73 | 0.43 | it comes up |
| 80 | 1475 | 49.17 | 0.60 | to breathe, |
| 81 | 1493 | 49.77 | 0.33 | they try |
| 82 | 1503 | 50.10 | 0.70 | to hunt it. |
| 83 | 1524 | 50.80 | 0.67 | So you go back |
| 84 | 1544 | 51.47 | 0.97 | to the skeleton. |
| 85 | 1573 | 52.43 | 0.80 | A swan has |
| 86 | 1597 | 53.23 | 0.73 | more neck bones |
| 87 | 1619 | 53.97 | 0.87 | than a giraffe. |
| 88 | 1645 | 54.83 | 0.50 | So you give it |
| 89 | 1660 | 55.33 | 0.57 | a long |
| 90 | 1677 | 55.90 | 0.70 | swan neck, |
| 91 | 1698 | 56.60 | 0.53 | and now |
| 92 | 1714 | 57.13 | 0.47 | only its |
| 93 | 1728 | 57.60 | 0.50 | little head |
| 94 | 1743 | 58.10 | 0.37 | comes up |
| 95 | 1754 | 58.47 | 0.63 | to breathe. |
| 96 | 1773 | 59.10 | 0.57 | Now the boats |
| 97 | 1790 | 59.67 | 0.63 | float right |
| 98 | 1809 | 60.30 | 0.47 | over it, |
| 99 | 1823 | 60.77 | 0.73 | and the hunters |
| 100 | 1845 | 61.50 | 0.83 | never catch it. |
| 101 | 1870 | 62.33 | 0.60 | All they see |
| 102 | 1888 | 62.93 | 1.00 | is a small head |
| 103 | 1918 | 63.93 | 1.13 | on a long neck. |
| 104 | 1952 | 65.07 | 0.70 | This is the |
| 105 | 1973 | 65.77 | 0.53 | Loch Ness |
| 106 | 1989 | 66.30 | 0.77 | Monster. |

### Horse

| # | Frame | Time (s) | Length (s) | Text |
|---|---|---|---|---|
| 1 | 0 | 0.00 | 0.40 | If you give |
| 2 | 12 | 0.40 | 0.40 | a horse a |
| 3 | 24 | 0.80 | 0.43 | horn, |
| 4 | 37 | 1.23 | 0.60 | it can't even |
| 5 | 55 | 1.83 | 0.47 | eat. |
| 6 | 69 | 2.30 | 0.60 | The horn hits |
| 7 | 87 | 2.90 | 0.90 | the ground first. |
| 8 | 114 | 3.80 | 0.70 | So you move |
| 9 | 135 | 4.50 | 0.30 | it up to |
| 10 | 144 | 4.80 | 0.77 | its forehead. |
| 11 | 167 | 5.57 | 0.70 | But horses have |
| 12 | 188 | 6.27 | 1.10 | no horn bone, |
| 13 | 221 | 7.37 | 0.63 | so the first |
| 14 | 240 | 8.00 | 0.90 | big fight rips |
| 15 | 267 | 8.90 | 0.63 | the horn right |
| 16 | 286 | 9.53 | 0.47 | off. |
| 17 | 300 | 10.00 | 0.83 | So you skip |
| 18 | 325 | 10.83 | 0.53 | the bone and |
| 19 | 341 | 11.37 | 0.63 | grow the horn |
| 20 | 360 | 12.00 | 0.67 | out of hair. |
| 21 | 380 | 12.67 | 0.87 | It packs thousands |
| 22 | 406 | 13.53 | 0.73 | of hairs into |
| 23 | 428 | 14.27 | 1.00 | one hard spike, |
| 24 | 458 | 15.27 | 0.33 | just like a |
| 25 | 468 | 15.60 | 0.63 | rhino. |
| 26 | 487 | 16.23 | 0.63 | But now it |
| 27 | 506 | 16.87 | 1.20 | never stops growing |
| 28 | 542 | 18.07 | 0.63 | and curls to |
| 29 | 561 | 18.70 | 0.53 | the side like |
| 30 | 577 | 19.23 | 0.70 | a banana. |
| 31 | 598 | 19.93 | 0.50 | You built a |
| 32 | 613 | 20.43 | 0.87 | horned horse that |
| 33 | 639 | 21.30 | 0.80 | can't even stab |
| 34 | 663 | 22.10 | 0.57 | straight. |
| 35 | 680 | 22.67 | 0.43 | So |
| 36 | 693 | 23.10 | 0.47 | you keep it |
| 37 | 707 | 23.57 | 0.40 | long, |
| 38 | 719 | 23.97 | 0.53 | but this time |
| 39 | 735 | 24.50 | 0.60 | you twist it |
| 40 | 753 | 25.10 | 0.77 | like a screw |
| 41 | 776 | 25.87 | 0.57 | so it can't |
| 42 | 793 | 26.43 | 0.43 | curl. |
| 43 | 806 | 26.87 | 0.80 | And this actually |
| 44 | 830 | 27.67 | 0.57 | happens. |
| 45 | 847 | 28.23 | 0.90 | The narwhal in |
| 46 | 874 | 29.13 | 0.63 | the Arctic has |
| 47 | 893 | 29.77 | 1.03 | a twisted tusk |
| 48 | 924 | 30.80 | 0.57 | longer than a |
| 49 | 941 | 31.37 | 0.80 | man and it's |
| 50 | 965 | 32.17 | 0.83 | dead straight. |
| 51 | 990 | 33.00 | 0.43 | But what if |
| 52 | 1003 | 33.43 | 0.50 | the river is |
| 53 | 1018 | 33.93 | 0.67 | poisoned? |
| 54 | 1038 | 34.60 | 0.63 | A horse can't |
| 55 | 1057 | 35.23 | 0.37 | tell, |
| 56 | 1068 | 35.60 | 0.87 | so one sip |
| 57 | 1094 | 36.47 | 0.53 | could be its |
| 58 | 1110 | 37.00 | 0.53 | last. |
| 59 | 1126 | 37.53 | 0.47 | So you cover |
| 60 | 1140 | 38.00 | 0.57 | the horn in |
| 61 | 1157 | 38.57 | 0.73 | taste buds, |
| 62 | 1179 | 39.30 | 0.83 | just like catfish |
| 63 | 1204 | 40.13 | 0.33 | do. |
| 64 | 1214 | 40.47 | 0.77 | A catfish has |
| 65 | 1237 | 41.23 | 0.83 | taste buds all |
| 66 | 1262 | 42.07 | 0.90 | over its body. |
| 67 | 1289 | 42.97 | 0.77 | It's basically a |
| 68 | 1312 | 43.73 | 0.90 | swimming tongue. |
| 69 | 1339 | 44.63 | 0.63 | Now your horse |
| 70 | 1358 | 45.27 | 0.80 | tastes the river |
| 71 | 1382 | 46.07 | 0.63 | first and the |
| 72 | 1401 | 46.70 | 1.13 | whole forest drinks |
| 73 | 1435 | 47.83 | 0.50 | after it. |
| 74 | 1450 | 48.33 | 0.67 | Kings want that |
| 75 | 1470 | 49.00 | 0.73 | horn to test |
| 76 | 1492 | 49.73 | 0.60 | their food, |
| 77 | 1510 | 50.33 | 0.90 | so hunters chase |
| 78 | 1537 | 51.23 | 0.33 | it to the |
| 79 | 1547 | 51.57 | 0.47 | bottom of a |
| 80 | 1561 | 52.03 | 0.50 | cliff, |
| 81 | 1576 | 52.53 | 0.83 | but hooves can't |
| 82 | 1601 | 53.37 | 0.53 | climb. |
| 83 | 1617 | 53.90 | 0.50 | So you go |
| 84 | 1632 | 54.40 | 0.40 | back to the |
| 85 | 1644 | 54.80 | 0.70 | skeleton. |
| 86 | 1665 | 55.50 | 0.67 | Horses used to |
| 87 | 1685 | 56.17 | 0.87 | have toes and |
| 88 | 1711 | 57.03 | 0.67 | they still have |
| 89 | 1731 | 57.70 | 0.87 | two tiny toe |
| 90 | 1757 | 58.57 | 0.63 | bones hidden in |
| 91 | 1776 | 59.20 | 0.67 | their legs. |
| 92 | 1796 | 59.87 | 0.60 | So you grow |
| 93 | 1814 | 60.47 | 0.57 | them back and |
| 94 | 1831 | 61.03 | 0.97 | split each hoof |
| 95 | 1860 | 62.00 | 0.47 | like a mountain |
| 96 | 1874 | 62.47 | 0.60 | goat's. |
| 97 | 1892 | 63.07 | 0.60 | Now it runs |
| 98 | 1910 | 63.67 | 0.60 | straight up the |
| 99 | 1928 | 64.27 | 0.60 | cliff and the |
| 100 | 1946 | 64.87 | 1.20 | hunters can't follow. |
| 101 | 1982 | 66.07 | 0.77 | This is the |
| 102 | 2005 | 66.83 | 0.83 | unicorn. |
