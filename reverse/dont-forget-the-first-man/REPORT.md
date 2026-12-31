# Report: the first man, in a hole

The same 16 shots, times, poses and colours as the reference, moved from an outside wall into a deep round stone pit. Same song.

## Checks on the finished film

| Check | Result |
|---|---|
| size, frame rate | 1080x1920, 60 fps |
| length | 2242 frames, 37.37 s (the same as the reference) |
| cuts | all 15 on the same frame as the reference |
| black, frozen or silent stretches | none |
| loudness | -13.9 LUFS, highest peak -1.9 dBFS |
| song | same part of the song, in time with the picture to the end |
| text on screen | none, like the reference (its watermark is left out) |

## Scores, 0 to 10, from the side-by-side video

Scored by eye on the start, middle and end of every shot. The hole itself was asked for, so it is not counted as a fault.

| Shot | Time (s) | Layout | Colour, light | Figures | Motion | Timing | What still differs |
|---|---|---|---|---|---|---|---|
| 1 | 0.02-1.60 | 8 | 8 | 8 | 8 | 9 | the crowd stands closer to the camera, and the jump goes less high |
| 2 | 1.62-3.95 | 8 | 9 | 9 | 8 | 9 | the wall is rougher |
| 3 | 3.97-6.55 | 9 | 9 | 9 | 9 | 9 | the wall is rougher |
| 4 | 6.57-8.30 | 8 | 9 | 8 | 8 | 9 | the ladder of people is seen more from below |
| 5 | 8.32-10.02 | 8 | 8 | 8 | 7 | 9 | the streaks show curved stone rows, and the cape hangs instead of fluttering |
| 6 | 10.03-11.97 | 8 | 8 | 7 | 8 | 9 | the depth of the hole replaces the sky below, the floor is more golden, and the cape folds over itself halfway |
| 7 | 11.98-14.37 | 8 | 9 | 8 | 8 | 9 | the climbers are a little larger |
| 8 | 14.38-16.02 | 8 | 8 | 8 | 8 | 9 | the crowd poses are not the same one by one |
| 9 | 16.03-17.37 | 8 | 8 | 9 | 8 | 9 | the bottom of the hole is visible from the start |
| 10 | 17.38-19.47 | 8 | 8 | 8 | 8 | 9 | the cape folds differ |
| 11 | 19.48-24.42 | 9 | 8 | 9 | 9 | 9 | the light around the hands is weaker |
| 12 | 24.43-27.32 | 8 | 8 | 8 | 8 | 9 | more sky and stone in the rush upward |
| 13 | 27.33-28.92 | 8 | 8 | 7 | 8 | 9 | the people pulling stand in other groups, and the chain has longer gaps |
| 14 | 28.93-31.92 | 8 | 7 | 8 | 8 | 9 | the edge at the top is curved, and the sun behind the people there is weaker |
| 15 | 31.93-33.77 | 8 | 8 | 7 | 8 | 9 | the far side of the hole shows behind them, and his elbows point outward while he is pulled up |
| 16 | 33.78-37.38 | 8 | 9 | 8 | 8 | 9 | the cape is a little wider and lifts higher |

Transitions: 9 (hard cuts and two fast rushes, all on the same frame). Text: nothing to score. Sound: 8 (the same song, the effects made again from measurements).

## What was corrected after scoring

| Round | Shots | Correction |
|---|---|---|
| 1 | 1, 5, 6, 9, 16 | landing of the jump, speed and arrival of the rush up the wall, horizon, end of the zoom, swing of the cape |
| 2 | 13, 15 | camera height, lilac in the sky, warm side light, the raised leg, last stance |
| 3 | 2, 4 | size of the man in front, camera moving in on the first man |

All three rounds are used. Five scores stay at 7: the motion in shot 5, the figures in shots 6, 13 and 15, and the light in shot 14.

## Measured and estimated

Measured: cuts, picture size, frame rate, colours, positions of the figures and horizons, brightness, place of the song, loudness and times of the sound effects.
Estimated: the height of the wall, camera distance and lens, wind on the cape, and what program made the reference. `BLUEPRINT.md` marks every value [M] or [E].

## Good to know

- Everything is drawn in Three.js with Chromium's software renderer. This machine has no graphics card.
- The sound was checked by measuring, not by ear.
- One command builds it again: `cd rebuild && ./make.sh`. The song file is not stored in the repository; `sound.py` says where it must be (`SONG`).
