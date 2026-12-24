---
name: hero-action-shorts
description: Make vertical 3D stickman action shorts starring one fixed main character (white round head, round glasses, tuft of hair, yellow t-shirt, blue shorts) with fight scenes (guard, jab, cross, uppercut, kick, block, dodge, hit, stagger, knockout, victory), slow motion, fast forward and bird's eye cameras, rendered in code with three.js and HyperFrames. Use when the user asks for an action video, fight scene, chase, slow-mo or bird's eye shot with "the hero", "my main character" or "the yellow shirt guy", or for an unlucky-guy / mishap action short with this character.
---

# hero-action-shorts

A film is one data file, `episode.js`. The engine (`template/assets/stick3d.js`) draws the figures, faces, sets, light and lens. The action layer (`template/assets/action.js`) adds fight poses and the time warp. You never edit either for one film.

`SKILL` below = the folder of this file. Needs Node 22+, ffmpeg, Python 3.10+. The first run downloads HyperFrames through `npx`.

## The main character (never change)

```js
hero: { wear: ["shirt", "tuft", "glasses"], color: "#ffc93c", pants: "#2f5fb3", shorts: true, accent: true },
```
Copy this line into `cast` of every film, exactly. `shorts: true` only works with the engine copy in this skill (it is the one change made to it). Other people get their own outfits; only the hero has `accent: true`.

He blinks, breathes and shifts his weight by himself. Emotions change face AND body on the same word: `mood` and `pose` together (`references/scene-cookbook.md`, Moods and Poses).

## Two rules of movement

1. **Hand to object.** A hand never holds a thing that it did not reach first. Put the thing on a surface as a prop, move the hand to it with `reach`, switch it into `hold` on the frame the hand arrives, and end the prop with `to` at that same time. Pattern in `references/action.md`.
2. **Foot to the ground.** People travel only with `move` (`walk`, `run`, `sneak`): the feet stay planted on every step. **Never give an actor a moving `at` track**: the engine does not support it and the actor disappears.

## Steps

1. **Idea and script.** `references/master-prompt.md` parts 1 and 2. Show the script first. Every number needs a source.
2. **Project:** `node SKILL/scripts/new_film.mjs my-film` (vertical 1080x1920; `--landscape` for 16:9). It starts as the fight demo.
3. **Word times:** `python SKILL/scripts/words.py assets/voice.wav --script script.txt`, or without a voice `--script script.txt --even --wpm 150 --tail 1.5`. Set `voice: "assets/voice.wav"`.
4. **Shots** in `episode.js`. Read `references/action.md` for fights, warp and bird's eye, and `references/scene-cookbook.md` for sets, props, cameras.
5. **Stills first, and show them to the user before any render:** `node SKILL/scripts/stills.mjs . --per 2` (or `--at 2.1,2.7`: story seconds). Look at every picture: hero's face visible? the hit lands? nobody missing? feet on the floor?
6. **Fix and look again.** Change only `episode.js`. Expect 3 to 5 rounds.
7. **Render** after approval: `node SKILL/scripts/render.mjs . draft.mp4 --draft`, then `node SKILL/scripts/render.mjs . film.mp4`. Pieces: `--start 4 --end 8` (video seconds).
8. **Check:** `python SKILL/scripts/check_episode.py film.mp4 --episode .`

## Render time

Without a graphics card (cloud containers) a 1080x1920 frame takes about 6 s: 1 s of video in about 3 minutes, 60 s in about 2.5 to 3 hours. Slow motion makes the video longer, so it costs more frames. Render in pieces and use `--draft` for movement checks.

## Files

- `references/hero-face-reference.jpg`: the face the user picked for the hero (circled); `references/demo-fight.jpg`: what the demo looks like
- `references/action.md`: fight poses, combos, hit timing, slow motion, fast forward, bird's eye, known traps
- `references/scene-cookbook.md`: the whole language of `episode.js` (sets, props, cameras, crowds, light)
- `references/styles.md`: seven looks with one word
- `references/master-prompt.md`: ideas, script, sources
- `template/`: the film that `new_film.mjs` copies (three.js MIT, font Bricolage Grotesque OFL included, renders offline)
- `scripts/`: `new_film.mjs`, `words.py`, `stills.mjs`, `render.mjs`, `check_episode.py`, `sync.mjs` (keeps length, stills and sound in step with the warp)

Built on the stickman-3d skill from creator-skills (MIT, see LICENSE).
