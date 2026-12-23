# Cartoon library

Approved picture: `scenes/farm_tornado.png` (2026-12-23). `library_sheet.jpg` shows everything at a glance.

Each character and object has two files with the same name:
- `.png`: the picture on a see-through background (the sky fills the whole frame)
- `.hpp`: the C++ code that draws it

| Folder | Items |
|---|---|
| `characters/` | bandana_boy, flying_cow |
| `objects/` | popcorn_bucket, popcorn_piece, barn, tornado, dust_cloud, storm_cloud, hay_bale, plank, roof_sheet, tree, fence |
| `backgrounds/` | hills, wheat_field, dusk_sky |
| `scenes/` | farm_tornado: the approved picture, built only from the files above |
| `core/` | shared drawing code and the style numbers from `../../style.md` |

**Make a new scene:** copy `scenes/farm_tornado.cpp`, include the items you want and place each one with `item.at({x, y, z}, turn, tilt, size)`.

**Redraw everything:** `./build.sh` (needs g++ and ffmpeg).

**Limits**
- `bandana_boy` is the upper body only, in one pose: right hand raised, left hand gripping. He has no legs yet.
- `tornado` keeps widening upwards, so its picture is cut at the top.
- `popcorn_piece.png` is drawn large; make it small in a scene.

`../style_frame.cpp` is the original one-file version of the approved picture.
