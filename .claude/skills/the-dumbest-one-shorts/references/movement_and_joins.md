# Keep him moving, hide the joins

Studied from the Titanic reference (75 s, 30 shots) after the caveman draft, because the user saw that our boy only stood in some scenes and that our scene changes were too obvious. Read this before writing the scene plan.

## How the reference keeps the hero alive

It is one journey: deck, stairs, corridor, kitchen, soup pot, up four floors, wave, chimney, sinking bow, lifeboat. The world pushes him from place to place.

He is always doing one of these:

1. **Travelling (about 30 of 75 s):** walking down stairs, walking to the camera, stepping into the pot, floating, being lifted, thrown by a wave.
2. **Using his prop:** raises the mug, drinks with closed eyes, lowers it, tilts the empty cup to us, holds it out to be filled. One such action each time he stands.
3. **Standing still as the joke:** a short hold, and then the world around him moves (water rises, crowd runs, floor counter counts, bow sinks). He still blinks, sways, steams.

He is never in the same place, at the same size, in the same pose for two scenes in a row.

## How the reference hides the joins (29 of them)

| Situation | What it does |
|---|---|
| **New place** | The change is covered: the camera goes into the dark cup and comes out of darkness (14.3 s), he walks down into the dark and out of it (18.6), zoom into his eye and out from his face (27.8), foam fills the picture (6.0, 41.2), camera dives into the wave (43.0), the pipe swallows the camera (49.8), a wave falls on the lens (69.6), foam back to the first picture (74.6) |
| **Same place** | A plain cut in the middle of an action: he walks, cut to his feet walking, cut to him walking to us. The movement goes on in the same direction |
| **No cut at all** | One long camera move: ship from high above down to his face (52 to 57 s), from close up to above the pot and down again in the next room (37 to 38 s) |

Covers last 8 to 23 pictures (0.3 to 0.8 s). The swap happens while the picture is full of one colour or one thing.

## Measured

| | Reference | Caveman draft |
|---|---|---|
| part of the picture that moves, camera taken away | 55% | 20% |
| quiet time (almost nothing moves) | 5% | 26% |

`film.sh <episode> check` gives these numbers for a new film and names the scenes under 15%.

## Rules for our films

- Scene plan gets two more columns: **what his body does** and **how it joins the next scene**.
- In every scene he walks, climbs, sits down, is carried, or uses the hot dog. "Stands and holds the hot dog" is allowed only as a joke, for under a second and a half, with the world moving around him.
- Start the action before the cut and finish it after the cut.
- A new place is never a bare cut. Cover it with something from the story: smoke, flame, water, darkness, his hot dog, a running body, the camera going into an eye or a mouth.
- Same place: change the angle clearly, keep his direction and his movement.
- Prefer one long scene over two short ones when the thought is the same.
- Change the covers; the same one at most twice in a film.

## How to build it

- Walking: `b.walk(T*7.4f)` with his place moving forward, and the camera going with him. Use `T` (film time) so the steps go on over a cut.
- Carried, floating, riding: move him and the thing together, add a slow tilt and a bob; his feet or seat stay in contact.
- Hot dog business: sniff it, blow on it, warm it at a fire, shake the ice off, offer it to someone, look for ketchup.
- Cover: the last 5 to 8 pictures of a scene fill the lens with one thing (smoke, flame, water, a body, a dark mouth), and the next scene starts inside the same thing and it clears in 5 to 8 pictures. Use the same colour on both sides of the cut.
- One long move: write the two lines as one shared `case`, as scenes 14 and 15 of the caveman film do.

- Ready-made in `episodes/dumbest_man_ww2/film.cpp`: `onLens()` puts any object on the lens (page, lunch box, card, flying papers), `cover()` fills the picture with its colour for two or three pictures, `dustOnLens()` does it with a dirt or smoke cloud, and `whip()` is a quick turn of the camera for two scenes in the same room.
- A quick turn shows the side walls. Look at them: a harmless poster there once looked like a flag.

## Measured on the World War Two film

51% of the picture moves half of the time, 0% quiet, no scene under 15%. It took about ten object covers, four quick turns and a gesture on a word in every scene.

## Example: what the caveman film should have done

| Scene | Was | Better |
|---|---|---|
| opening | stands | strolls through the cave while cavemen run past |
| meets the mammoth | stands beside it | walks up and pets it |
| everything on fire | stands in the middle | strolls through, looking for ketchup |
| they make him king | stands on a stone | cavemen lift and carry him |
| hot dog still cold | stands sad | walks off, shaking the frozen hot dog |
| cave to outside | bare cut | smoke of the blown-out torch fills the picture, then we are outside |
| storm to the wrong cave | bare cut | camera into his open mouth, out of the dark cave |
