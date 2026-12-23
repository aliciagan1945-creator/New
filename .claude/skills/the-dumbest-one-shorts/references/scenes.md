# Scenes in C++

## The film file

`film_template.cpp` holds the helpers; the caveman `film.cpp` shows all of them in use.

| Helper | What it does |
|---|---|
| `t`, `D`, `T`, `N` | seconds in the scene, scene length, seconds in the film, scene number |
| `cue(w)` | when word `w` of this scene is spoken (0 = first word) |
| `ease(a,b)` | 0 to 1 between two moments |
| `boy(pos,yaw,expression)`, `emote(b,from,to,when)`, `look(face,x,y)`, `b.reach(hand,point)`, `b.leg(...)`, `b.sit()`, `b.walk(phase)` | acting. Hands: 0 = left in the picture, 1 = right |
| `fork_(b,hand,cooked,tilt)`, `HOLD` | the hot dog, held low so his face stays free |
| `man(seed,...)`, `chief(...)`, `torch(...)`, `aim(...)`, `c.run(phase)` | cavemen |
| `outside(burning)`, `inCave(light)`, `storm()` | places: ground, sky and light together |
| `fire`, `smokeAt`, `hut`, `burst`, `Puffs`, `lumpy`, `Blast`, `Steam`, `Wind`, `Flood`, `Bolt` | effects |
| `shot(eye0,look0,eye1,look1,share,width)`, `glide(arrive,begin,drift)`, `shake(size,when,length)` | camera |

Positive turn = faces left in the picture, negative = faces right. He is about 2 units from the ground to his chest point, so place him at y = 2.

## Acting

- He blinks every 3 to 4 s, but never on a punch word and never as the first picture of a scene.
- When he hears something, his eyes move first and the head follows 6 frames later: `react()`.
- Faces are bigger than life, for phone screens: `forPhone(expression)`.
- Expressions bounce into each other, never jump: `change()` or `emote()`.
- Change the face before or together with the hands, never after.

## Camera (rules from https://paullabs.github.io/historias-em-codigo/movimento.md)

- Never constant speed. Never fully still, not even at the end of a scene.
- The camera arrives on the word: `glide(cue(w)+.2f)`. After that it keeps drifting.
- The next move starts before the last one ends. Two scenes that are one thought can be one move.
- Pulling far back in a closed place can go through a wall; use a wider lens instead.

## Framing

- One joke per picture, big, away from the edges. He, the thing and the result are in the same frame when the word is said.
- Nothing crosses his face. Runners stay in the outer quarters.
- Show the place in the word: "village" needs several huts, "river" needs water in view before the word.
- Less empty floor. Come closer or tilt.
- In a lean or a jump, show the feet.

## Mistakes already made, so you can skip them

| Looked wrong | What fixed it |
|---|---|
| Explosions, splashes and breath made of round balls look like balloons | a jagged `Blast`, spiky water with small `lumpy` foam, thin `Wind` lines |
| Debris as balls | tumbling logs, straw and poles |
| An object hanging in the air, touching nothing | put a hand under it, or let it fall on a word |
| A hand sinking into a rock | put the palm in front of the visible surface |
| The fork read as a toothbrush | turn it flat to the camera, points between the teeth |
| Flames as one lump | separate flames left, right and in front, each with its yellow core |
| A trunk or fist beside a stick, not holding it | curl round it (`m.grip`) or use `gripPoint()` |
| Two people standing side by side with tangled elbows | give every second one another pose |
| The camera stood outside a closed room and drew plain brown | keep it inside, or push the near wall back (`back` in `bunker()`) |
| Fingers poking through a page or a potato as dots | move the thing 1 to 2 hundredths forward or back and zoom in |
| He jumped and the fork stayed behind | place the hot dog after the last change of his body |
| Tanks turned round but looked the same from behind | red tail lights and a grille, and let them really drive away |
| Hero walked in front of the joke | the joke in the middle and higher, he at the side |
| A thing right behind his head at the same height | move it until there is clear background between them |
| A build failed and the old pictures were judged as new | `film.sh build` stops on errors; read its answer |

## Speed

- Give every item a tight `frame()` and `ball()`: rays that miss it are skipped.
- After changing a shared library file, draw one picture of an older episode before and after and compare them: the approved look must not move.
- Stills take about 0.4 s each and a final picture 1.6 s, so solve everything in stills.
