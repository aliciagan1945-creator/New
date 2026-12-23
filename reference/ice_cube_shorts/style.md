# STYLE: ice-cube health shorts, in numbers

Two reference videos, both 360x640 at 30 fps. All 1,753 frames were measured. The same data is in `style.json`.

- **A:** Toe and ice cube ("An ice cube right between..."), 821 frames, 27.37 s
- **B:** Ice cube on the neck ("Place an ice cube on the back of your neck..."), 932 frames, 31.07 s

**How to read it**
- Frames start at 0. Time = frame / 30, so cut times are exact to 1 frame (0.033 s). In a blended transition, the listed time is the frame where the new scene takes over (about +/-2 frames).
- Pixel sizes are at 360 wide. Multiply by 3 for 1080x1920.
- **Measured by script:** cut strength, colours, brightness, line widths, zoom and pan. **By eye:** shot size, camera pitch, light direction, and where a blended transition swaps. Columns by eye are marked `~`. Pitch is good to about +/-10 deg (-90 = straight down, 0 = eye level).
- The files are small and compressed, so colours are good to about +/-5 per channel and line widths to about +/-0.3 px.

## 1. Cut timing

|  | A | B |
|---|---|---|
| Scenes | 9 | 13 |
| Average scene (s) | 3.04 | 2.39 |
| Median scene (s) | 3.13 | 2.17 |
| Shortest (s) | 1.133 | 0.667 |
| Longest (s) | 4.9 | 4.667 |
| Scene changes per minute | 17.5 | 23.2 |
| Camera reframes inside scenes | 10 | 9 |
| Average time between any cut or reframe (s) | 1.52 | 1.48 |
| Words spoken | 108 | 112 |
| Words per minute | 237 | 216 |

### Video A

| # | Start s | End s | Length s | Frame | Transition in | Blend frames | Size ~ | Pitch ~ | What is shown |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 4.233 | 4.233 | 0 | start | - | ECU | -90 | Foot from above, ice cube lowered between the toes |
| 2 | 4.233 | 8.233 | 4.000 | 127 | whip vertical | 123-129 (7) | CU to WS | -90 | Doctor's desk; pulls back to empty chair |
| 3 | 8.233 | 13.133 | 4.900 | 247 | hard | - | CU to MS | -90 | Foot, push to toes, tilt up to old meridian charts |
| 4 | 13.133 | 15.433 | 2.300 | 394 | dissolve | 393-396 (4) | CU | -90 | Foot on parchment, skin opens to nerves |
| 5 | 15.433 | 17.667 | 2.233 | 463 | zoom out blur dissolve | 456-468 (13) | MS | 0 | See-through pelvis and spine with hand |
| 6 | 17.667 | 18.933 | 1.267 | 530 | hard | - | CU | -35 | Pill pack lifted beside bowl of ice |
| 7 | 18.933 | 20.067 | 1.133 | 568 | whip vertical dissolve | 565-570 (6) | MS | 0 | Bookshelf, counter runs 1 to 20 |
| 8 | 20.067 | 23.200 | 3.133 | 602 | tilt down through one set | 597-606 (10) | MS | -20 | Foot on treatment table, hands place ice |
| 9 | 23.200 | 27.367 | 4.167 | 696 | dissolve | 695-697 (3) | CU | -90 | Ice tray over foot, ends on foot with ice |

### Video B

| # | Start s | End s | Length s | Frame | Transition in | Blend frames | Size ~ | Pitch ~ | What is shown |
|---|---|---|---|---|---|---|---|---|---|
| 1 | 0.000 | 3.500 | 3.500 | 0 | start | - | ECU | 0 | Back of neck, fingers hold ice at hairline |
| 2 | 3.500 | 8.167 | 4.667 | 105 | whip dissolve | 102-106 (5) | CU to MS | 0 | Neck; pulls back to head and shoulders, turns see-through |
| 3 | 8.167 | 9.800 | 1.633 | 245 | inset zoom through | 236-249 (14) | Macro | 0 | Skin cut-away: layers and nerve lines |
| 4 | 9.800 | 11.967 | 2.167 | 294 | inset zoom back xray | 287-300 (14) | CU to MS | 0 | See-through head and spine, pulls back |
| 5 | 11.967 | 15.733 | 3.767 | 359 | hard | - | Macro | 0 | Membrane with glowing vessels |
| 6 | 15.733 | 17.233 | 1.500 | 472 | match dissolve | 470-473 (4) | Macro to CU | 0 | Purple slide under microscope |
| 7 | 17.233 | 18.433 | 1.200 | 517 | hard | - | CU | -90 | Printed study on wood desk |
| 8 | 18.433 | 21.200 | 2.767 | 553 | whip vertical | 544-560 (17) | CU | 0 | Woman in profile, blue neck wrap |
| 9 | 21.200 | 24.200 | 3.000 | 636 | whip vertical | 633-639 (7) | CU | -90 | Pain chart, 30 min, -31.8% |
| 10 | 24.200 | 27.433 | 3.233 | 726 | whip vertical | 722-730 (9) | MS | -5 | Woman at table, hand on forehead |
| 11 | 27.433 | 28.233 | 0.800 | 823 | dissolve | 821-825 (5) | CU | 0 | Back of neck again |
| 12 | 28.233 | 30.400 | 2.167 | 847 | inset zoom through | 843-850 (8) | Macro | 0 | Skin cut-away with pulse graph |
| 13 | 30.400 | 31.067 | 0.667 | 912 | inset zoom back | 909-916 (8) | CU | 0 | Back of neck, ends still |

- Only **4 of 20** scene changes are hard cuts. The other 16 are whips, dissolves or zooms through the subject, 3 to 17 frames long.
- In B, **6 of 12** scene changes land inside a pause in the voice (pauses are 0.21 to 0.53 s long). A has no pause that quiet until the last 0.17 s, so this could not be tested there.

## 2. Camera moves inside scenes

| Video | Start s | Frames | Move | Total zoom | Pan x px | Pan y px | Peak zoom per frame |
|---|---|---|---|---|---|---|---|
| A | 6.23 | 187-200 (14) | pull back | x0.47 | 18 | 126 | -10.0% |
| A | 8.77 | 263-272 (10) | pan | x1.0 | 34 | -68 | -0.4% |
| A | 9.20 | 276-289 (14) | push in + pan | x1.45 | 65 | 83 | 7.5% |
| A | 10.33 | 310-315 (6) | whip tilt up, motion blur | x0.79 | -43 | 121 | -9.7% |
| A | 10.90 | 327-371 (45) | tilt up along the chart, then settle | x1.79 | 12 | 295 | 8.4% |
| A | 14.27 | 428-437 (10) | push in | x1.47 | -33 | -83 | 7.3% |
| A | 21.33 | 640-645 (6) | push in | x1.39 | -5 | -6 | 13.4% |
| A | 21.80 | 654-659 (6) | pull back | x0.7 | 0 | 7 | -10.7% |
| A | 24.83 | 745-748 (4) | small pull back | x0.86 | 38 | 43 | -4.3% |
| A | 26.43 | 793-799 (7) | push in | x1.29 | 49 | 101 | 4.5% |
| B | 3.80 | 114-125 (12) | pull back | x0.5 | -53 | -23 | -8.5% |
| B | 4.67 | 140-153 (14) | pull back + pan | x0.67 | 155 | -147 | -5.2% |
| B | 5.50 | 165-176 (12) | pan back | x0.97 | -100 | 203 | -0.4% |
| B | 8.80 | 264-292 (29) | tilt down through the skin | x0.8 | -12 | -172 | -5.6% |
| B | 9.93 | 298-326 (29) | pull back + tilt up | x0.96 | 43 | 259 | 5.1% |
| B | 11.23 | 337-347 (11) | pull back | x0.38 | 11 | -108 | -14.7% |
| B | 12.80 | 384-394 (11) | push in | x2.02 | -4 | 114 | 17.8% |
| B | 14.10 | 423-439 (17) | pull back | x0.47 | 6 | -136 | -8.6% |
| B | 15.90 | 477-487 (11) | pull back to microscope (seen by eye, tracker could not follow it) | n/a | n/a | n/a | n/a |

Pan values follow the picture: +x means the picture moves right, +y means it moves down. They include the shift caused by the zoom.

**Easing:** moves start slow, peak in the middle, end slow. Zoom factor for each frame:

- pull back A f187-200: 0.99, 0.977, 0.967, 0.951, 0.938, 0.919, 0.901, 0.9, 0.92, 0.937, 0.952, 0.965, 0.978, 0.986
- push in A f428-437: 1.021, 1.033, 1.051, 1.073, 1.071, 1.055, 1.039, 1.026, 1.015, 1.01
- pull back B f337-347: 0.971, 0.943, 0.916, 0.889, 0.863, 0.853, 0.879, 0.903, 0.929, 0.957, 0.986
- push in B f384-394: 1.022, 1.046, 1.074, 1.104, 1.151, 1.178, 1.126, 1.086, 1.055, 1.032, 1.016

**Between moves** the camera keeps drifting slowly. Median drift per scene, in px per second at 360:

- A: 1: 3.5, 2: 10.9, 3: 57.9, 4: 31.6, 5: 4.2, 6: 11.1, 7: 3.2, 8: 2.5, 9: 22.4
- B: 1: 5.2, 2: 3.1, 3: 188.7, 4: 108.8, 5: 4.9, 6: 3.1, 7: 0.1, 8: 0.9, 9: 0.3, 10: 2.6, 11: 3.1, 12: 0.5, 13: 0.3

High values are scenes made mostly of moves (A3, B3, B4).

## 3. Colour

- **A overall:** `#120d07` 27.1%, `#2b1e16` 9.9%, `#44301f` 9.0%, `#aa856a` 8.2%, `#d3ba9b` 8.1%, `#c09e7d` 8.0%, `#5c432f` 7.7%, `#74583f` 7.0%, `#8f6f57` 6.6%, `#f1d396` 3.1%, `#eea584` 3.0%, `#ddd3cb` 2.3%
- **B overall:** `#120d0a` 28.5%, `#221812` 14.2%, `#312620` 10.0%, `#4a372a` 7.3%, `#5c4a3e` 7.2%, `#cdb7a3` 6.9%, `#9f6d52` 4.9%, `#80543e` 4.8%, `#e5d6c1` 4.6%, `#cd967a` 4.6%, `#9f897c` 4.0%, `#726862` 3.1%

### Video A, per scene

| # | Mean luma | Dark 5% | Bright 95% | Saturation | Lab a | Lab b | Main colours (share %) |
|---|---|---|---|---|---|---|---|
| 1 | 0.446 | 0.107 | 0.78 | 0.424 | 12.4 | 18.5 | `#292018` 22, `#aa7d61` 19.9, `#da9679` 17.6, `#f7b997` 15.2, `#815f49` 14.1, `#5a4233` 11.3 |
| 2 | 0.183 | 0.039 | 0.645 | 0.477 | 3.8 | 8.9 | `#120d0a` 51, `#775639` 15.4, `#302319` 14.8, `#533d2c` 11, `#ae9577` 4, `#d8c4a3` 3.9 |
| 3 | 0.343 | 0.046 | 0.863 | 0.457 | 2.8 | 14.7 | `#100e0a` 42.7, `#cfb991` 14.1, `#f2d898` 12, `#af8b68` 11.1, `#44301c` 10.4, `#6f5337` 9.7 |
| 4 | 0.45 | 0.039 | 0.776 | 0.442 | 6.0 | 17.9 | `#caaf89` 24.7, `#140d07` 20, `#ad9574` 18.8, `#502e19` 17, `#e2c5a3` 11.2, `#885f42` 8.3 |
| 5 | 0.316 | 0.039 | 0.751 | 0.437 | 5.5 | 11.3 | `#120b08` 23.3, `#543929` 19.9, `#2f2017` 18.1, `#8e7560` 15.1, `#b49c82` 13.4, `#d6c1a7` 10.2 |
| 6 | 0.233 | 0.054 | 0.635 | 0.581 | 6.7 | 12.9 | `#1e1108` 30.4, `#362213` 26.6, `#573d27` 19, `#7d6045` 11.6, `#a08a75` 8, `#cec0ae` 4.4 |
| 7 | 0.205 | 0.035 | 0.535 | 0.531 | 4.9 | 11.6 | `#47331f` 32.4, `#150d06` 26.1, `#302216` 21, `#685441` 9, `#8f745d` 6.9, `#bc9b83` 4.5 |
| 8 | 0.308 | 0.041 | 0.707 | 0.369 | 5.0 | 11.2 | `#17110d` 30.8, `#362b20` 17.3, `#5c4a39` 15.9, `#8d735d` 13.3, `#bc9477` 13.3, `#d6b498` 9.3 |
| 9 | 0.442 | 0.041 | 0.804 | 0.405 | 4.9 | 13.1 | `#140e06` 24.2, `#d9c5b4` 19.4, `#9f8269` 18.4, `#c6a487` 16, `#7b6148` 12.4, `#513d2a` 9.7 |

### Video B, per scene

| # | Mean luma | Dark 5% | Bright 95% | Saturation | Lab a | Lab b | Main colours (share %) |
|---|---|---|---|---|---|---|---|
| 1 | 0.277 | 0.062 | 0.728 | 0.4 | 9.2 | 9.9 | `#191412` 25.6, `#312624` 22.2, `#865742` 18.5, `#603d30` 16, `#aa775d` 10.2, `#d6c4bc` 7.5 |
| 2 | 0.18 | 0.046 | 0.496 | 0.357 | 4.6 | 6.9 | `#191410` 50.9, `#322a26` 21.8, `#573e2b` 12.6, `#875944` 8.3, `#af8068` 4.7, `#dbcbc3` 1.7 |
| 3 | 0.389 | 0.049 | 0.831 | 0.399 | 9.1 | 14.7 | `#1a140e` 31.6, `#e29e8c` 25.7, `#3f2f21` 14.9, `#ebce93` 12.9, `#714e40` 8.7, `#967f65` 6.1 |
| 4 | 0.197 | 0.044 | 0.753 | 0.36 | 2.7 | 6.5 | `#130f0c` 41.8, `#251c14` 19.3, `#5b493a` 16.5, `#3d3026` 10.2, `#dcccb6` 6.6, `#8a7665` 5.6 |
| 5 | 0.334 | 0.04 | 0.792 | 0.271 | 2.0 | 6.1 | `#100c08` 44.4, `#cfc3b0` 22.3, `#b1a18e` 9.4, `#8c796c` 8.7, `#5e5247` 8, `#332e26` 7.2 |
| 6 | 0.19 | 0.04 | 0.85 | 0.246 | 1.3 | 1.2 | `#0f0c0d` 72.4, `#e2d8d6` 8.9, `#b5ada1` 5.8, `#2d2a28` 5.3, `#87807c` 3.9, `#57504e` 3.7 |
| 7 | 0.44 | 0.046 | 0.861 | 0.332 | 3.5 | 12.3 | `#16140f` 30.9, `#d3b89c` 22, `#ebd5b6` 14, `#4d3a2c` 11.7, `#a99177` 11.4, `#826a56` 9.9 |
| 8 | 0.347 | 0.048 | 0.716 | 0.438 | 9.9 | 13.1 | `#16120d` 34.4, `#d7a592` 20.4, `#b78264` 19.5, `#8e5d47` 12.9, `#442e1f` 11, `#3b69a3` 1.8 |
| 9 | 0.283 | 0.054 | 0.874 | 0.519 | 4.2 | 10.5 | `#1e130b` 41.6, `#382515` 24.8, `#e9d9c3` 12.4, `#c5ae93` 7.5, `#594f42` 7.5, `#857666` 6.1 |
| 10 | 0.259 | 0.044 | 0.661 | 0.375 | 4.3 | 8.7 | `#2b231e` 23.9, `#17110d` 23.8, `#6b5847` 19.6, `#4a3c2f` 15, `#997a67` 9.6, `#ceaa94` 8.1 |
| 11 | 0.26 | 0.032 | 0.618 | 0.431 | 7.5 | 8.5 | `#140d07` 33.8, `#4d4648` 19.9, `#7b5241` 16.7, `#9d6f58` 13.9, `#3d2a25` 8.4, `#cfa38d` 7.3 |
| 12 | 0.291 | 0.029 | 0.739 | 0.374 | 6.2 | 6.7 | `#110a06` 36.6, `#554742` 19.9, `#b28e83` 14, `#916c61` 10.7, `#d3bba3` 10.5, `#331e19` 8.2 |
| 13 | 0.26 | 0.032 | 0.615 | 0.434 | 7.6 | 8.6 | `#140d07` 33.9, `#524949` 19.7, `#7f5542` 17.7, `#a2745d` 12.4, `#3e2d29` 10.3, `#d5a992` 5.9 |

Luma and saturation run 0 to 1. Lab a: + is red. Lab b: + is yellow. The caption band is left out.

### Material colours

| Sample (video, frame, material) | Hex | Luma |
|---|---|---|
| A15 skin lit | `#ffc193` | 0.796 |
| A15 skin mid | `#cb8568` | 0.572 |
| A15 skin shadow side | `#4d2f2e` | 0.209 |
| A110 nail | `#ffb894` | 0.771 |
| A110 blush skin | `#f1a691` | 0.708 |
| A110 table hot spot | `#d9b488` | 0.724 |
| A110 table far | `#715f41` | 0.379 |
| A110 ice core | `#eeece8` | 0.926 |
| A110 ice body | `#9c9399` | 0.586 |
| A165 desk wood | `#7f5735` | 0.365 |
| A165 desk wood 2 | `#754c2d` | 0.323 |
| A165 case black | `#413b36` | 0.235 |
| A165 paper | `#e3cea3` | 0.813 |
| A165 coat sleeve | `#e1e3e8` | 0.89 |
| A270 skin lit | `#dab18e` | 0.718 |
| A270 mat | `#9e8d73` | 0.56 |
| A270 wood | `#765634` | 0.354 |
| A448 parchment | `#a99875` | 0.6 |
| A448 nerve coral | `#e0766a` | 0.548 |
| A448 tendon | `#dbcbbe` | 0.806 |
| A448 vein blue | `#6f6e73` | 0.434 |
| A520 bone | `#b29f84` | 0.632 |
| A520 bg | `#513c28` | 0.247 |
| A520 muscle | `#573425` | 0.229 |
| A520 femur glow | `#f1dea2` | 0.869 |
| A620 lamp | `#f0e3c6` | 0.893 |
| A620 wall | `#1a130b` | 0.078 |
| A620 skin foot | `#c4987a` | 0.624 |
| A620 skin hand | `#ca9778` | 0.626 |
| A620 sleeve green | `#2e352e` | 0.2 |
| A725 tray | `#dad4db` | 0.838 |
| A725 ice | `#dfdee1` | 0.872 |
| A725 table | `#614a2d` | 0.301 |
| A815 table lit | `#c19867` | 0.616 |
| A815 table shadow | `#7e6048` | 0.395 |
| A815 skin lit | `#cca88b` | 0.681 |
| A815 skin foot | `#d7b493` | 0.726 |
| A815 cast shadow on skin | `#967c68` | 0.502 |
| A815 towel | `#8c826a` | 0.511 |
| B60 skin lit | `#9a6149` | 0.421 |
| B60 skin shadow | `#624035` | 0.276 |
| B60 ice | `#ebe9e7` | 0.915 |
| B60 hair | `#2d211c` | 0.138 |
| B60 signal gold | `#e3aa70` | 0.698 |
| B160 shirt | `#333237` | 0.198 |
| B160 skin neck | `#7e503c` | 0.346 |
| B160 bg glow | `#5f4b2d` | 0.302 |
| B160 bg dark | `#211812` | 0.1 |
| B260 epidermis lilac | `#daa7d4` | 0.71 |
| B260 dermis | `#e38f7b` | 0.625 |
| B260 fat | `#bda977` | 0.665 |
| B260 artery | `#9d3739` | 0.301 |
| B260 vein | `#7e4159` | 0.313 |
| B345 xray bone | `#eadec4` | 0.873 |
| B425 membrane | `#d5cab7` | 0.796 |
| B425 artery | `#d9b3a5` | 0.73 |
| B425 signal orange | `#fc9160` | 0.644 |
| B600 skin lit | `#dda793` | 0.694 |
| B600 skin shadow | `#b77c66` | 0.529 |
| B600 lips | `#bd2f56` | 0.314 |
| B600 wrap blue | `#1e6eb3` | 0.384 |
| B600 hair | `#c68d5d` | 0.587 |
| B710 wood | `#352212` | 0.145 |
| B710 orange number | `#ff781a` | 0.557 |
| B710 card | `#c3af94` | 0.695 |
| B780 skin lit | `#dfb395` | 0.73 |
| B780 skin shadow | `#825442` | 0.363 |
| B780 shirt | `#545046` | 0.314 |
| B780 wall warm | `#8b6a43` | 0.432 |
| B780 cool light | `#c7ced9` | 0.805 |
| B780 timer red | `#7b2a25` | 0.231 |
| B780 table | `#281d15` | 0.121 |

## 4. Lines and strokes

There is no uniform black outline. Skin edges are soft brown lines, darker than the skin next to them. Ice, bones and nerves use light lines on dark.

| Line | Samples | Width at 360 px | Median | Median at 1080 px | Colour at line centre |
|---|---|---|---|---|---|
| Skin outline | 4 | 2.3 to 4.2 | 2.8 | 8.2 | `#8c5838`, `#835a4a`, `#806d5d`, `#7e5845` |
| Finger side line | 1 | 2.2 | 2.2 | 6.6 | `#9b8775` |
| Line between toes | 1 | 1.8 | 1.8 | 5.4 | `#7e5234` |
| Nail edge | 2 | 1.5 to 2.0 | 1.8 | 5.2 | `#b48976`, `#be917a` |
| Tendon line on foot (soft) | 1 | 3.5 | 3.5 | 10.5 | `#bf9f81` |
| Marker ring | 1 | 2.1 | 2.1 | 6.3 | `#b19069` |
| Mouth | 1 | 2.3 | 2.3 | 6.9 | `#7a3a29` |
| Closed eyelid | 1 | 2.1 | 2.1 | 6.3 | `#632e20` |
| Ear edge | 1 | 1.0 | 1.0 | 3.0 | `#b17560` |
| Ice cube edge (light) | 2 | 1.3 to 1.6 | 1.5 | 4.4 | `#fbf9ff`, `#ecdbc1` |
| See-through body outline (light) | 2 | 1.2 to 1.6 | 1.4 | 4.2 | `#ad8678`, `#ac9380` |
| Nerve (light) | 2 | 2.8 to 3.2 | 3.0 | 9.0 | `#f2d0b2`, `#ffe0c2` |
| Chart face circle | 1 | 2.3 | 2.3 | 6.9 | `#322510` |
| Chart axis (light) | 1 | 1.2 | 1.2 | 3.6 | `#c4b1a1` |

Median of all 11 skin and face lines: **2.2 px at 360 = 6.6 px at 1080**. Width is measured at half the line's depth.

## 5. Light

| Material | Lit | Shadow | Light ratio (linear) | Stops |
|---|---|---|---|---|
| Toe skin (lit side, gap between toes) | `#ffc193` | `#4d2f2e` | 0.06 | -4.0 |
| Table (lamp hot spot, far) | `#d9b488` | `#715f41` | 0.25 | -2.0 |
| Table (lit, cast shadow) | `#c19867` | `#7e6048` | 0.38 | -1.4 |
| Skin (lit, cast shadow from ice) | `#d7b493` | `#967c68` | 0.45 | -1.2 |
| Neck skin (lit side, far side) | `#9a6149` | `#624035` | 0.41 | -1.3 |
| Profile face (cheek, jaw) | `#dda793` | `#b77c66` | 0.56 | -0.8 |
| Woman face (forehead, cheek edge) | `#dfb395` | `#825442` | 0.23 | -2.1 |

**Dark bands at top and bottom.** Average luma from top to bottom of the frame:

| Height from top | A | B |
|---|---|---|
| 0-6% | 0.063 | 0.099 |
| 6-12% | 0.073 | 0.114 |
| 12-19% | 0.101 | 0.145 |
| 19-25% | 0.148 | 0.191 |
| 25-31% | 0.283 | 0.23 |
| 31-38% | 0.453 | 0.358 |
| 38-44% | 0.502 | 0.41 |
| 44-50% | 0.505 | 0.444 |
| 50-56% | 0.528 | 0.473 |
| 56-62% | 0.541 | 0.451 |
| 62-69% | 0.526 | 0.408 |
| 69-75% | 0.478 | 0.324 |
| 75-81% | 0.358 | 0.233 |
| 81-88% | 0.244 | 0.164 |
| 88-94% | 0.186 | 0.111 |
| 94-100% | 0.154 | 0.091 |

The top is kept near black for the captions, the subject is brightest from about 31% to 69%, and the bottom fades out. These values include the scenery.

**Direction (~ by eye)**

| Scene | Key light ~ | Notes |
|---|---|---|
| A1 | Upper left, 30-45 deg above the table | Warm pool of lamp light behind the toes |
| A9 end | Upper left | Soft cast shadow falls right and down; blurred edge about 20 px wide at 360 |
| A8 | Lamp at left, in the picture | Warm lamp `#f0e3c6` against wall `#1a130b` |
| B1 | Left side | Right side of neck about 1.3 stops darker |
| B10 | Warm from left, cool window strip at right | Warm wall `#8b6a43`, cool strip `#c7ced9` |
| A5, B4 | No clear key | Bones and nerves glow on dark |

## 6. Captions and numbers

| Item | Value at 360 | At 1080 |
|---|---|---|
| Centre x | 180 px (50%) | 540 px |
| Letter top / baseline, line 1 | 111 / 127 px (17% / 20% of height) | 333 / 381 px |
| Baseline, line 2 | 155 px (24%) | 465 px |
| Digit and tall-letter height | 17 px | 51 px |
| Line spacing | 28 px | 84 px |
| Current word | `#ffffff`, bold | - |
| Past words | `#787370`, thin | - |
| Keyword box | 28 px high, 1 px line about `#406296`, fill about `#001130` | 84 px, 3 px |
| Box handles | 2 dots (top left, bottom right), 7 px, `#3776fa` with pale ring | 21 px |
| Orange result number | 34 px high, `#ff781a` | 102 px |
| White time label ("30 min") | 25 px high | 75 px |

**Word animation:** each word comes in on the voice: blurred for 1 frame, sharp by frame 2, box handles at about frame 3, full box by about frame 5. At most 2 lines, then the page clears. Font is a rounded geometric sans, close to Figtree (~).

## 7. Sound levels

|  | A | B |
|---|---|---|
| Loudness (LUFS) | -20.4 | -21.0 |
| Loudness range (LU) | 2.3 | 2.2 |
| Peak (dBFS) | -3.4 | -3.9 |

## 8. Scripts, read from the captions

**A:** An ice cube right between your big toe and your second for just 3 seconds. Your doctor probably won't ever teach you because a healed patient is a lost customer. This pressure point is called liver 1, and it runs from the sole of your foot all the way up towards your head. That cold sensation disrupts pain signals and can knock out lower back pain almost instantly. No pills needed. In over 20 years of working in wellness, this is one little trick I always teach folks. If you want more wellness tricks like this, make sure you're following me so you don't miss a single one.

**B:** Place an ice cube on the back of your neck precisely below your hairline, and lift and place it repeatedly for 3 minutes until your migraine headache fades away. Cold numbs the nerves under your skin, so they send fewer pain signals to your brain. The cold shock may also calm the signals around your brain's blood vessels. That part researchers are still testing. In one study, migraine patients wore a frozen wrap on the front of their neck. After 30 minutes, their pain dropped by about a third. So for some people, migraine pain can ease within minutes. That ice cube isn't just cold. It's turning down the volume on pain.
