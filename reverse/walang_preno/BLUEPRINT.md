# BLUEPRINT: one-take bike dodge game (reference 30.40 s)

`[m]` = measured from frames or audio, `[e]` = estimated.

## 1. Snapshot
- 720x1280, 30 fps, 912 frames, 30.40 s, stereo 48 kHz `[m]`
- **One continuous shot, no cuts** `[m]` (no scene-change hits; every frame moves). It loops: the last 0.4 s shows obstacle 1 again.
- Made with: real-time or code 3D (confidence high): seeded house pieces, exact 150 BPM grid, identical dodge curves every time.
- Idea: the viewer is the rider, dodges 20 street obstacles with their own head, and counts the hits.

## 2. Structure and spoken script
| Beat | Time | Job |
|---|---|---|
| Hook + rule | 0.0-1.7 | The danger is already falling at frame 0. Rule in one line, 3 parts: dodge / with your real head / follow the arrow |
| Level 1 | 0-6.5 | 4 obstacles that teach the 4 moves: right, left, duck, jump |
| Level 2 "faster" | 6.5-13.7 | Speed up; first 0.8 s gaps |
| Level 3 "it can change" | 13.7-21.7 | Arrow flips and the obstacle slides across (4 fake-outs) |
| Level 4 "no brakes" | 21.7-27.5 | Fastest; four 0.8 s gaps; cat turns round in panic |
| Pay-off question | 27.5-29.95 | "How many hit you?" = comment bait |
| Loop | 29.95-30.40 | Title and obstacle 1 return |

There is no narrator. The voice is the rider shouting short lines `[m, auto-transcribed]`: 0.6 "brakes failed!", 4.1 "sorry ma'am", 7.3 "excuse me", 14.0 "sir! sir!", 15.6 "uh-oh", 17.5 "sorry sir", 19.4 "sorry", 21.0 "excuse me! brakes failed!", 22.8 "sorry", 24.4 a breath, 28.1 a relieved line (unclear). 11 lines, about 20 words.

**Formula:** `[PROBLEM]!` > `Sorry, [PERSON]!` > `Excuse me!` > `[PERSON]! [PERSON]!` > `Uh-oh!` > `Sorry [PERSON]!` x2 > `Move! [PROBLEM]!` > `Sorry!` > breath > `[RELIEF LINE + QUESTION]`.

## 3. Camera `[m]`
- First person, eye height 1.35 m `[e]`, vertical FOV 71 deg, pitched down 3.3 deg, horizon at 46% of frame height
- Speed about 13 m/s, then 15, then 17 `[e from ring growth]`
- Idle bob 2.05 Hz, about 9 px; idle roll +/-0.2 deg
- **Side dodge** (seconds from counter tick; mirrored for left):

| t | -0.5 | -0.4 | -0.3 | -0.2 | -0.1 | 0 | +0.1 | +0.2 | +0.3 | +0.4 | +0.5 |
|---|---|---|---|---|---|---|---|---|---|---|---|
| camera roll deg | 0 | 9.3 | **12** | 10 | 7 | 6.2 | 1 | -2.6 | **-3.8** | -1.5 | 0 |

  All 12 side dodges peak between 11.4 and 12.7 deg. Handlebar tilts to about 33 deg at -0.3 and overshoots to -14 deg at +0.25.
- **Duck**: bike rises 285 px in frame (head drops) from -0.45, holds -0.2 to 0, back by +0.4; no roll
- **Jump**: bike sits 190 px low from -1.2 to -0.5 (wind-up), leap at -0.45, landing squash at 0, settled by +0.3
- Lens stays constant; zoom pulses are 2% or less except in jumps
- Strong motion blur, stretched towards frame edges; white speed lines on dodges and all of Level 4

## 4. Obstacles
Counter ticks `[m]`: 1.7 3.3 4.9 6.5 8.1 8.9 9.7 11.3 12.9 13.7 15.3 16.9 18.5 20.1 21.7 23.3 24.1 24.9 25.7 27.5 (gaps of 1.6 s = 4 beats or 0.8 s = 2 beats). The body of the obstacle passes about 0.45 s before the tick; the ring bursts on the tick.

| # | Move | Reference | This version |
|---|---|---|---|
| 1 | right | wardrobe | aparador |
| 2 | left | vegetable cart | rebulto ng MVP (painted basketball statue on a plinth; replaced the kariton ng gulay on request) |
| 3 | duck | hung cloths | sampayan: kumot, banig, tuwalya |
| 4 | jump | logs | mga troso |
| 5 | left | food stall | karinderya LUTONG BAHAY |
| 6 | right | blue sacks | sako ng BIGAS |
| 7 | duck | red community banner | tarpaulin LINIS BARANGAY |
| 8 | jump | road works | MAG-INGAT MAY HUKAY |
| 9 | left | speaker stack | videoke |
| 10 | duck | ladder | hagdang kawayan |
| 11 | left > right | man with bicycle | lolo sa bisikleta |
| 12 | right > left | delivery scooter | delivery rider |
| 13 | duck | gate + guard | harang ng TANOD |
| 14 | left > right | water gallons | kariton ng tubig |
| 15 | right > left | goat | mga kambing |
| 16 | right | melon stall | tindahan ng pakwan |
| 17 | duck | bird cages | mga parol |
| 18 | left | metal sheets | yero |
| 19 | right | hay bales | dayami |
| 20 | jump | bamboo | mga kawayan |

Fake-outs: arrow spins 180 deg and the obstacle slides across 1.15-1.35 s before the tick, in about 0.2 s `[m]`.

## 5. Style
Sampled colours `[m]`: sky top #466a9e, cloud #faf7e6, haze #ece2cb, far volcano #a3c2d5, road shade #666677, road sun #d5b68e, bike red #9d010c, glove #f6e9d4, grip #976129, cat orange #cb8b3b, cat brown #6f503b.
- Warm sun from upper left, cool sky fill, thick cream haze: detail fades within about 40 m
- Painted plaster, tile roofs, awnings, flags every few metres
- White round heads, small faces, dark ink outline on characters, cat and gloves only
- **Changed on request:** arrows, rings, road chevrons and burst pieces are red (reference: green #8fe493)
- **Added on request:** only one arrow and one obstacle are visible at a time (the next pair appears after the dodge); chickens flush across the street 22 times and drop feathers.
- **Cast added on request:** four supplied cartoon heads as cut-out cards on 3D bodies: obstacle 1 (orange hair, MVP jersey), 9 (videoke singer), 11 (glasses, bicycle), 16 (melon stall).
- **Counter:** "1 / 20" pill and 20 dots at the top, placed and timed as in the reference; the current dot pops on each tick; hidden during the ending. Use hud = 1 for all stills and the video.
- **Removed on request:** all titles and captions.

## 6. Sound
-14.1 LUFS, peak -0.7 dBFS, loudness range 1.8 LU `[m]`; no silences; tempo grid 150 BPM `[m]`. Bell-like cues at about 0, 12.6-13.0, 13.9-14.5 and 29.9 s, bright shaker-like bursts at about 6.9, 11.7, 19.0 and 27.7 s `[m from spectrogram, source estimated]`. Whoosh on each dodge.

## 7. What makes it work (keep these)
1. The danger is on screen at frame 0
2. The head really has to move: big 12 deg bank with overshoot
3. Every pass lands on the music grid
4. The fake-outs in Level 3
5. The cat, which reacts for the viewer, and an ending that asks for a comment

## 8. Unknowns
Exact speed and eye height (scale is inferred), the music itself, and the words of the last shouted line.
