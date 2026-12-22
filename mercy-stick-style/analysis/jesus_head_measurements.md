# Jesus head — pixel measurements (reference V2, t = 18.00 s, 720×1280 frame)

Measured on the decoded video frame, using zooms of 8–16× on a coordinate grid, colour quantisation,
and row and column pixel scans. All coordinates are reference pixels. The design space is 720 wide,
so the numbers go straight into `engine2d/jesus_head.js`.

**Watch for the 1 px pale ring.** The reference video is sharpened. Every dark edge has a 1 px
over-bright ring next to it: the robe reads `#ffffff` against a fill of `#fcf8ec`, and there is a
pale ring around each eye. This is an encoding artefact, not part of the drawing. Do NOT draw white
rims around the eyes or the face.

## Placement
| item | value |
|---|---|
| anchor A (eye line, face centre) | (390, 690) → rig F + (3, 1), F = (4, −238) |
| feet / floor | y ≈ 934 → eye line is 244 px above the feet |
| robe hem centre | x ≈ 372 → the face centre is 18 px right of the body centre (3/4 view) |
| halo centre | (378.5, 632) = A − (11.5, 58) |

## Hair (one big silhouette that frames everything)
| feature | measured |
|---|---|
| crown top | y 653.2 at x 368–388; peak slightly left of the face (skull back) |
| width | 342 → 415 at y 680–694 (73 px); left flow reaches x 329 at y 733 (tip) |
| centre part | straight ink line from the V-notch (392.5, 655.8) to the face top (392.5, 668) |
| right section | top edge (393,656) → (400,658.5) → (409,667) → max x 413.9 at y 678–688 |
| right notch | narrows to x 408.6 at y 705, then the **front lock** flares to 413.4 (y 717) → tip (406.4, 736.6) |
| left side | near-vertical at x 343.2 from y 680 to 694, step at (345, 704), wave notch at (339, 722.3) |
| lower-left flow | split into locks by ink lines LB1 (x 345→340→345→342.6, y 705–736) and LB2 (x 352→347→351, y 708–735) |
| strands (left) | from the part, sweeping down-left: **A** dark ink (390,656)→(355,680)→(353,730); **H1** highlight (380,660)→(356,686); **C** soft dark; **B** dark ink (390,662)→(365,678)→(355,703) |
| strands (right) | **D3** soft dark hugging the face, **H3** highlight (400,664)→(409,685), **D4** soft dark |
| layering | the mass is BEHIND the near shoulder (the sleeve hides the ends); the right lock is IN FRONT of the robe and sash |
| colours | base `#7d502d`, lower flow `#6e462b`, ink strands `#2c0e02`, soft strands `#5a3216`, highlight `#c4936a` / core `#dcaa82`, lock (shadowed) `#5d3c28` |

## Face window (small, set inside the hair)
| feature | measured |
|---|---|
| outline box | x 372 → 405.5 (≈33 px), top 668.4 (peak at x 392, under the part) → bottom at the beard line ≈ 702–706 |
| shape | domed top, temple bulge at the left (371.6, 682), straight right cheek at x 405.5 |
| skin | `#f8cb9e` flat, with no cel shade on the face |
| blush | near cheek only, centre (380.5, 698), ≈ 11×8 px, `#e2b08a` |
| nose | soft line with no ink, (395, 688) → (397, 698.3), `#bc9064`, ~1.5 px |

## Ear
Pale C shape, `#f6e0ca`. Outline goes from (372.4, 684.4) out to x 364.6 at y 694, with its bottom at
y 698.4. The inner C line runs (371, 689) → (369.6, 694) → (371.2, 696.3).

## Eyes and brows
| feature | measured |
|---|---|
| near eye | solid dark oval, centre (384.6, 690.1), 6.0 × 9.2 px, `#2a0b00`; no white, no glint |
| far eye | centre (400.7, 691.3), 4.2 × 8.6 px, nearly touching the right cheek outline |
| near brow | thin ink arch (380.8, 681.5) → top (386, 679.1) → (389.9, 680.6), ~1.7 px |
| far brow | short stroke (398.6, 681.2) → (403.6, 681.1), merging into the face outline |

## Beard, moustache and mouth
| feature | measured |
|---|---|
| top edge | W-shaped: dips to 706.1 under the near cheek (x 382), rises to 701.9 under the nose (x 394.5), dips to 704.3 at x 402 |
| extent | x 360.6 (separator line against the hair) → 407 (right edge); chin bottom 724–726.6 |
| colour | uniform `#653f27`; moustache band slightly lighter `#77503a` at (394, 704); one ink strand at (366, 711–715) |
| mouth | crescent smile, corners (388.5, 709.3) and (401.2, 709.4); top line dips to 712 (ink); pale pink `#f3c5ae` crescent; bottom line `#3a1406` at 715 |

## Halo
Outer ellipse is 61 × 23 px (outline `#341c00`). The ring is gold `#fff36e`, brightest next to the
hole. The inner hole is 51 × 7.6 px, filled with muted grey-gold `#b7a57c → #8b8a77 → #b39b74` and
a pale streak right of centre. A darker gold `#a37b05` line sits inside both outlines. The ring's
bottom edge is 9 px above the crown.
