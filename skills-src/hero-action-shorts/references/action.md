# Action

Fight poses, time warp and bird's eye cameras. Everything else in `scene-cookbook.md`.

## Fight poses

Use them like any pose: `pose: [[0, "guard"], [0.4, "jab"], [0.8, "guard"]]`.

| Pose | What it is | Pair it with |
|---|---|---|
| `guard` | fists up, feet staggered, bobbing | `mood: "angry"` or `"sly"` |
| `jab` | quick lead (left) punch, straight | the other one's `hit` 0.05 s later |
| `cross` | power (right) punch, body turns, back foot lifts | `hit` or `block` on the other one |
| `uppercut` | rising right fist under the chin | `hit` then `knockout` on the other one |
| `kick` | front kick, leaning back, fists still up | `hit` then `stagger` |
| `block` | both forearms in front of the face | the other one's `cross` |
| `dodge` | ducks and slips to one side | the other one's punch on the same time |
| `hit` | thrown back: head snaps, arms fly out | `mood: "shock"`, camera `shake` |
| `stagger` | wobbles, arms loose | after `hit` |
| `knockout` | flat on the ground | `mood: "asleep"` and `look: "ahead"` (see traps) |
| `victory` | one fist up, the other on the hip, small bounce | `mood: "joy"`, `look: "cam"` |
| also from the engine | `push` `pull` `panic` `flail` `cower` `jump` `floor` `facegrab` | |

### Placing two fighters

- Stand them about 0.95 m apart: `[-0.5, 0]` and `[0.5, 0]`. Closer for the uppercut (0.85).
- Turn them toward each other but also toward the camera: hero `face: 50`, opponent `face: -50`. At 70 or 90 the camera sees profiles and the backs of heads.
- Put the camera **in front of the hero** (on the opponent's side, a little to the front), so the hero's face is in the picture: for hero at `[-0.5, 0]`, `cam: { from: [1.35, 1.3, 2.4], look: [-0.25, 1.3, 0] }`.
- Low camera (y 0.6) makes a hit look big. Use `shake` as a track to make the hit land: `shake: [[0, 0.35], [1.0, 1.4], [1.6, 0.35]]` (times from the start of the shot).

### Timing a hit

The punch pose takes about 0.15 s to arrive. Put the reaction 0.05 to 0.1 s after the punch: `jab` at 1.0, `hit` at 1.05. Back to `guard` or `stagger` 0.4 s later.

```js
{ at: 1.6, set: "street", cam: { from: [1.35, 1.3, 2.4], look: [-0.25, 1.3, 0], to: [1.15, 1.25, 2.05], fov: 42, shake: [[0, 0.35], [1.0, 1.4], [1.6, 0.35]] }, focus: "hero", blur: 0.7,
  actors: [{ who: "hero", at: [-0.5, 0], face: 50, look: "brute", pose: [[0, "guard"], [0.4, "dodge"], [1.0, "jab"], [1.4, "guard"]], mood: [[0, "angry"], [0.4, "worried"], [1.0, "angry"]] },
           { who: "brute", at: [0.5, 0], face: -50, look: "hero", pose: [[0, "guard"], [0.35, "cross"], [1.05, "hit"], [1.5, "stagger"]], mood: [[0, "angry"], [1.05, "shock"]] }] }
```

## Slow motion and fast forward

One line in `episode.js`:
```js
warp: [[2.45, 3.05, 0.25], [5.3, 5.95, 0.3], [7.6, 10, 3]],   // [from, to, speed] in story seconds
```
- `speed` 0.25 = four times slower, 3 = three times faster. `from` and `to` may also be spoken words: `["punch", "punch+0.6", 0.25]`.
- Write every other time (shots, poses, moods) as if there were no warp. The warp stretches the video, not the story.
- Each frame is really drawn at its moment, so slow motion is smooth (no blending of frames). Blinks and breathing slow down too.
- The sound is stretched the same way (lower and slower in slow motion, faster in fast forward) into `assets/warped-voice.wav`. Keep words out of slow-motion parts unless you want the slowed voice.
- `stills.mjs --at` takes story seconds; `render.mjs --start/--end` takes video seconds. `new_film.mjs` and `sync.mjs` print the video length.
- Slow motion is best on one hit: about 0.5 s of story at 0.25 to 0.3.

## Bird's eye

A camera high above, looking straight down, slightly tilted so the picture has a top:
```js
cam: { keys: [[0, [0.3, 4.2, 1.0], [0, 0, 0], 44], [1.6, [-0.2, 3.7, 0.8], [0, 0, 0], 44]] }
```
- Height 3.5 to 4.5 m for two fighters; 6 m and up makes them tiny.
- Keep a small z offset (0.6 to 1.0). Exactly above with no offset gives an unstable picture.
- Faces are not readable from above: use it for the layout of the action (a kick, a chase, a crowd), not for emotions.
- A slow orbit from above: `cam: { orbit: { c: [0, 0, 0], r: [1.2, 0.9], h: [4.2, 3.6], a: [-20, 40] }, fov: 44 }`.

## Hand to object

```js
actors: [{ who: "hero", at: [-0.55, 0.2], face: 60, look: [[0, [-0.05, 0.8, 0.05]], [1.6, "cam"]],
  pose: [[0, "idle"], [1.3, "hold"]], mood: [[0, "calm"], [1.3, "happy"]],
  reach: { R: { at: [-0.05, 0.82, 0.05], k: [[0.3, 0], [1.1, 1], [1.3, 1], [1.7, 0]] } },
  hold: { R: [[0, null], [1.25, "cup"]] } }],
props: [{ prop: "desk", at: [0.55, 0, -0.1], rot: [0, -10, 0] }, { prop: "cup", at: [-0.05, 0.77, 0.05], to: 1.25 }]
```
The eyes go to the object first, the hand arrives (`k` reaches 1), the prop ends (`to`) and the hand holds it on the same frame, then the hand travels with it. The desk top is at y 0.77. The object must be within about 0.6 m of the shoulder.

## Traps (all found while building this)

- **An actor with a moving `at` track disappears.** Move people with `move`. To knock someone back, use `move` with `run` for 0.3 s, or keep them in place and let the pose do it.
- **`mood: "asleep"` with `look` at a person or a point crashes the drawing** (a non-finite gradient error in drawFace). With `asleep`, use `look: "ahead"`.
- A `knockout` lies along the body's direction; frame it wide enough that the head stays in the picture.
- A first load can take more than 45 s on a slow computer; `stills.mjs` waits up to 150 s (`--timeout 200000` for more).
- The edge of the shorts and the sleeves is soft, not a hard line.
