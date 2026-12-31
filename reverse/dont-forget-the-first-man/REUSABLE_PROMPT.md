# Reusable prompt

Replace `[TOPIC]` and paste everything below.

---

Make a vertical short (1080x1920, 60 fps, 35-40 s) about **[TOPIC]**, without speech and without text, in this style. Build it in Three.js only, draw every frame from its time with one function `renderAt(t)`, render it in headless Chrome in parts and join them with ffmpeg.

**People.** Faceless figures with one shared body, 4.9 heads tall: ball head, tube body and limbs, hands with four fingers and a thumb, ball feet. Black outline on every figure, about .3 % of the picture height close up. Everybody is grey (#6f82bb lit, #363f55 in shade), except the **giver**, who is white with one blue belt (#1151ff, loose ends that swing), and the **leader**, who is grey with one red cape (#e60815, yellow hem). Belt and cape are simulated cloth and lag behind the body. Emotion comes from neck and spine only.

**World.** One huge obstacle made of big stone blocks (#4b5670 / #3a4560) with dark soft joints and vertical streaks. Low places are cold blue and shady, high places are warm: low sun behind the people, sky #475da4 > #9488b7 > #eec4c6 > #fdfde4, long shadows towards the camera, glow around the sun. Slight vignette, strong contrast, no grain.

**Story, seven parts (share of the time).** 1) 0-4 %: a group faces the obstacle, one tries and fails. 2) 4-18 %: the giver lowers himself and offers his body as the step; show clearly with a gesture what he offers. 3) 18-32 %: the group rises on him, one worm's-eye shot, one whip up to the leader at the top. 4) 32-52 %: they leave him with one hand raised, celebrate, look down, turn away. 5) 52-60 %: alone, it gets darker, almost no music. 6) 60-86 %: a hand comes back exactly when the music returns, then show the whole chain of people behind that hand. 7) 86-100 %: the leader gives his mark of honour to the giver, the group kneels, hold until the end.

**Shots.** 14-18 shots of 1.4-5 s. The longest one is part 5. Hard cuts only, plus two whip pans that repeat the same move with opposite meaning. The camera never stands still: slow push in during holds. Subject between 35 and 65 % of the width, lower 15 % empty.

**Motion.** Full 60 pictures a second. Every action: wind-up .10-.20 s, move .15-.35 s, settle .15-.25 s with 5-10 % overshoot. Nobody ever freezes: 1-3 px of breathing. In group moves each person starts up to .35 s apart. Motion blur of .5-.65 of a frame, more in the whips.

**Sound.** One emotional song that empties out in part 5 and drops back in at the start of part 6; cut the picture to it. Under it, at about a quarter of its level, soft sounds on contacts and whips. In low places they echo. Total -14 LUFS, peak below -1.5 dBFS.

**Check before you finish.** Look at one picture of the start, middle and end of every shot. Hands touch what they hold, knees and feet stay on the ground, cloth does not go through heads, no black or frozen frames, the drop of the song hits the clasp of the hands. Fix, render again, then deliver.
