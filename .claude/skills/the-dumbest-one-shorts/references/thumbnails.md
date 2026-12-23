# Thumbnails

The user's references are vertical cartoon thumbnails with 90 thousand to 17 million views. What they share:

- **Words:** 2 to 5, in the top quarter. Two lines, one yellow and one white, in fat rounded capitals with a thick black outline and a 3D side. Either line can be the yellow one.
- **Hero:** the calm character in the middle front, about 35 to 60% of the width, half-shut eyes, tiny smile, holding his everyday thing (ours: the hot dog on its fork). He looks at us and not at the danger.
- **Danger:** one huge thing right behind him that everybody knows at once (a T. rex mouth, a sinking ship, a volcano), leaning or falling diagonally, plus fire, debris, flares or splashes flying in from the corners.
- **Colour:** a dark blue or burning orange background, with the hero lit clearly in front of it.

## Word patterns

| Pattern | Examples for our boy |
|---|---|
| number or IQ against the danger | 0 IQ / VS CAVEMEN, 1 IDIOT / VS EVERY SHARK |
| disaster. He's fine. | VILLAGE BURNS. / HE'S HUNGRY. |
| everything failed | ALL MISSED. |
| short verdict | ZERO / CLUE |

They must be true for the episode. Write new ones; do not repeat another channel's title.

## Layouts to rotate, so the channel page does not look the same each time

1. Waist up, the monster's mouth open right behind his head, smaller creatures at both sides.
2. Behind a table or counter with food on it, the attacker raising a weapon behind him.
3. Small in the exact middle of the only safe spot, everything around him destroyed, seen down a street.
4. Leaning back in a boat or chair, the disaster large at the top right.
5. Sitting cross-legged on a small patch of untouched ground, explosions behind.

## How to make it

1. Copy `thumbnail.cpp` from `episodes/dumbest_man_cavemen/` and `thumbnail.html`, `make_thumbnail.sh`, `title_font.woff2` and `title_font_LICENSE.txt` from this skill's `assets/` into the episode folder.
2. In `thumbnail.cpp`, build one scene with the film helpers. Small preview: `draw out.ppm 960 1` (about a second).
3. In `thumbnail.html`, set the two lines (LINE ONE, LINE TWO). Long words shrink to fit by themselves; if the first line gets small, use fewer words.
4. `./make_thumbnail.sh` draws the full 1080x1920 picture.
5. Look at it full size, then very small (100 pixels wide). Can you still read the words, see his face, and name the danger?

Check these: nothing grows out of his head (a tusk behind it looked like a horn), no debris over the monster's face, the danger touches no important letter, the bottom 100 pixels hold nothing important because the view count sits there, and the top right corner stays free of small details because of the menu dots.

Use only our own characters and places. The references are for layout and energy, not for copying a character, a drawing or a logo.
