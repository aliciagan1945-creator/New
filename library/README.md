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

## Added for "What If You Actually Built A Dragon?"

These have C++ files only (no clear-background picture or 3D model file yet). The film that uses them: `animal_shorts/cpp/dragon/`.

| Item | C++ file |
|---|---|
| Komodo dragon (moves: face, walk, fly; clean or sooty) | `characters/komodo_dragon.hpp` |
| Real dragon (horns, back blades, belly plates; clean or sooty) | `characters/real_dragon.hpp` |
| Bombardier beetle | `characters/bombardier_beetle.hpp` |
| Electric eel | `characters/electric_eel.hpp` |
| Quetzalcoatlus | `characters/quetzalcoatlus.hpp` |
| Fire bird (brown, silver, fire, old and bare coats) | `characters/fire_bird.hpp` |
| Saharan silver ant | `characters/silver_ant.hpp` |
| Elephant seal | `characters/elephant_seal.hpp` |
| King penguin (new coat, or losing the old one) | `characters/penguin.hpp` |
| Wood frog (normal or frozen) and a beating heart | `characters/wood_frog.hpp` |
| Immortal jellyfish and its young stage | `characters/tiny_jellyfish.hpp` |
| Real skeletons of the bird and the frog, for x-ray scenes | `characters/skeletons.hpp` |
| Hunter with bow and arrow | `characters/hunter.hpp` |
| Giraffe | `characters/giraffe.hpp` |
| T-rex | `characters/tyrannosaurus.hpp` |
| Chicken wings and giant skin wings | `characters/dragon_wings.hpp` |
| Classroom and blackboard, school desk, floor lamp, shoes | `objects/classroom.hpp`, `school_desk.hpp`, `floor_lamp.hpp`, `shoes.hpp` |
| Fishbone, coconut, candle, nest, palm, volcano | `objects/fishbone.hpp`, `coconut.hpp`, `candle.hpp`, `nest.hpp`, `palm.hpp`, `volcano.hpp` |
| Fridge, car, ruler | `objects/fridge.hpp`, `car.hpp`, `ruler.hpp` |
| Beach, sea, plain, cliff | `objects/land.hpp` |
| Burnt tree and burnt sticks | `objects/burnt_tree.hpp` |
| Old stone cottage with a thatched roof and lit windows | `objects/cottage.hpp` |

New shared tools: `core/sculpt.hpp` (sculpt a creature and give it joints), `core/solids.hpp` (smooth building pieces), `core/film.hpp` (moving pictures: camera, x-ray look, fire, smoke).

`core/` holds the shared tools: maths, building shapes, plants, renderer, 2D drawing, model export.

- Redraw the library: `library/build.sh` (one 3D item: `library/build.sh windmill`).
- Redraw the whole picture: `animal_shorts/cpp/croc_lake/build.sh`.

The font is Montserrat (SIL Open Font License). Label and caption words are set in the C++ call, for example `labelPill("BREATHES AIR", 1)`.
