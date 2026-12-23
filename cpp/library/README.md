# Cartoon library

Approved picture: `scenes/farm_tornado.png` (2026-12-23). `library_sheet.jpg` shows everything at a glance.

Each character and object has two files with the same name:
- `.png`: the picture on a see-through background (the sky fills the whole frame)
- `.hpp`: the C++ code that draws it

| Folder | Items |
|---|---|
| `characters/` | bandana_boy, flying_cow, caveman (seed 0 to 3 = four different looks, `chief = true` = the chief), mammoth |
| `objects/` | popcorn_bucket, popcorn_piece, barn, tornado, dust_cloud, storm_cloud, hay_bale, plank, roof_sheet, tree, fence, logs (throne, torch, raft), flame, puffs (smoke, explosion, water), steam, hotdog_fork, bone_crown, rock, hut, lightning, blast, wind (blown breath), club, leaf, tally_wall, cave_mouth |
| `backgrounds/` | hills, wheat_field, dusk_sky, cave, ground, flood, storm_sky |
| `scenes/` | farm_tornado: the approved picture, built only from the files above |
| `core/` | `film.hpp` = fast renderer for moving pictures (free camera, firelight, haze, flash). The rest: shared drawing code and the style numbers from `../../style.md` |
| `core/camera.hpp` | camera movement that never stops. Curves (`peak`, `softPeak`, `longBrake`, `lateStart`, `geo`), `Track` (moves that overlap) and `glide` (arrives on a word, then drifts). Rules from https://paullabs.github.io/historias-em-codigo/movimento.md. Check a film with `episodes/dumbest_man_cavemen/camera_check.py`. |

**Make a new scene:** copy `scenes/farm_tornado.cpp`, include the items you want and place each one with `item.at({x, y, z}, turn, tilt, size)`.

**Bandana boy, separate pieces:** `characters/bandana_boy/`
- `character_sheet.jpg`: front and three-quarter view, 6 expressions. `face_pieces.jpg`: every piece on its own.
- `front/` and `three_quarter/`: `body.png`, `head_empty_face.png`, and a folder for each expression with `eye_left`, `eye_right`, `eyebrow_left`, `eyebrow_right`, `mouth` and `assembled`. Left and right are as you see them in the picture.
- All these pictures are 1500x2300, so pieces of the same view stack in place with no moving: body, head, eyes, eyebrows, mouth.
- Code: `eye.hpp`, `eyebrow.hpp`, `mouth.hpp`, and `expressions.hpp`, which combines them.
- Redraw with `./make_character_sheet.sh`.

**Motion rules:** `characters/bandana_boy/motion.hpp`, stills in `motion_sheet.jpg`
- Blink every 3 to 4 seconds: 3 frames down, 2 closed, 4 up.
- Hearing a sound: the eyes move first, the head follows 6 frames later. Use `react()`.
- Bigger faces for phone screens. Use `forPhone(expression)`.
- Expressions change with a bounce (gather, pop past the pose, settle), never a jump. Use `change()`.
- Stills and timing check: `make_motion_stills.cpp`, laid out by `make_motion_sheet.py`.

**Redraw everything else:** `./build.sh` (needs g++ and ffmpeg).

**Make a film:** see `../../episodes/dumbest_man_cavemen/film.cpp`: 31 scenes, each timed with `cue(word)` to the voiceover.

**Limits**
- `bandana_boy` poses: `popcorn()` (the approved picture, upper body), `standing()`, `walk()`, `sit()`. Move an arm with `reach(hand, point)` and a leg with `leg(foot, point)`. `hand[] = GRIP` holds a stick at `gripPoint()`.
- `tornado` keeps widening upwards, so its picture is cut at the top.
- `popcorn_piece.png` is drawn large; make it small in a scene.

`../style_frame.cpp` is the original one-file version of the approved picture.
