# Crocodile lake: object library

Everything in the approved picture `animal_shorts/croc_lake.png`, split up. One item = one name in three places:

- `characters/` and `objects/`: the C++ file that builds it. Change an item here and every picture that uses it changes.
- `pictures/NAME.png`: the item alone on a clear background, for video editors.
- `models/NAME.glb`: the 3D model, for Blender or three.js. Colours are stored per vertex.

`overview.png` shows all of them.

| Item | C++ file | 3D model |
|---|---|---|
| Crocodile (head and neck only) | `characters/crocodile.hpp` | yes |
| Windmill | `objects/windmill.hpp` | yes |
| Rowing boat | `objects/rowing_boat.hpp` | yes |
| Jetty | `objects/jetty.hpp` | yes |
| Trees: green, yellow, dark | `objects/tree_green.hpp`, `tree_yellow.hpp`, `tree_dark.hpp` | yes |
| Bushes: bright, dark | `objects/bush_bright.hpp`, `bush_dark.hpp` | yes |
| Grass tuft (5 variants) | `objects/grass_tuft.hpp` | yes, 1 variant |
| Reeds (3 variants) | `objects/reeds.hpp` | yes, 1 variant |
| Rock (6 variants) | `objects/rock.hpp` | yes, `rock_light` and `rock_dark` |
| Water droplet | `objects/water_droplet.hpp` | yes |
| Splash | `objects/splash.hpp` | yes |
| Lake water | `objects/lake_water.hpp` | yes, flat tile |
| Shore bank | `objects/shore_bank.hpp` | yes |
| Far hills | `objects/far_hills.hpp` | yes |
| Cloud | `objects/cloud.hpp` | no, 2D |
| Label pill | `objects/label_pill.hpp` | no, 2D |
| Leader line | `objects/leader_line.hpp` | no, 2D |
| Caption | `objects/caption.hpp` | no, 2D |

`core/` holds the shared tools: maths, building shapes, plants, renderer, 2D drawing, model export.

- Redraw the library: `library/build.sh` (one 3D item: `library/build.sh windmill`).
- Redraw the whole picture: `animal_shorts/cpp/croc_lake/build.sh`.

The font is Montserrat (SIL Open Font License). Label and caption words are set in the C++ call, for example `labelPill("BREATHES AIR", 1)`.
