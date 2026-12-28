# Engine reference

1080×1920, 30 fps. Three layers per frame: a real 3D set (three.js, softly blurred), sharp 3D props, and flat drawn figures on top. Rain and captions are added last. `renderFrame(f)` depends only on `f`, so any frame can be rendered alone, in any order, in any tab.

Contents: [Files](#files) · [Shot](#a-shot) · [Camera](#camera) · [Actors](#actors-act) · [Pose](#pose-o) · [Helpers](#helpers-kitjs) · [Props](#props) · [Sets](#sets) · [New set](#building-a-new-set) · [New character](#new-character-or-outfit) · [Thumbnail](#thumbnail)

## Files
| File | Touch it? | What |
|---|---|---|
| `episode.js` | always | `SH` (shots) and `THUMB`. The story. |
| `sfx.py` | always | effects by frame number |
| `t.json` | generated | from `align.py`: captions, words, line start frames, mouth loudness |
| `sets.js` | often | 3D places. A new story needs new sets. |
| `cast.js` | often | characters, hair (`H`), clothes (`FIT`), people (`WHO`) |
| `props.js` | often | drawn hand-held things |
| `kit.js` `main.js` `render.js` | rarely | helpers and the renderer |

## A shot
`{a:229,b:274,set:'barangay',md:'bagyo',at:[0,0],w:[104,118],yH:[250,250],rain:1.1,act:f=>[...]}`

Shots run back to back: each `b` is the next `a`. In every function, `f` is the frame **inside the shot** (0 at the cut).

| Field | Meaning |
|---|---|
| `a`,`b` | first frame, first frame of the next shot |
| `set`, `md` | place, and light for `barangay` only: `bagyo` `ambon` `ulan` `araw` `hapon` `madaling`. `md:f=>['bagyo','ambon',t]` blends |
| `at` / `atf` | `[x,z]` spot in the set the shot is about; `atf:f=>[x,z]` for a follow shot |
| `w`, `yH`, `cx`/`cxf`, `cy`/`cyf` | camera, below |
| `cam:f=>({p,t,up})` | free camera instead: position and target relative to `at` |
| `act:f=>[...]` | actors and held 3D umbrellas |
| `bl` | background blur in px (default grows with closeness). 1.2 when the set matters, 6–9 for romance |
| `rain`, `rn`, `rl:'b'`, `ra` | speed/strength 0–1.3 (below .3 = slow-motion drops), count, only behind the figures (someone under a roof), opacity |
| `fl:[2,17]` | lightning on these shot frames |
| `sh:f=>px` | camera shake |
| `dark:f=>0..1`, `warm:1` | night overlay; golden memory glow |
| `mid`, `over`, `ins` `(c,f)` | draw in px on the 1080×1920 canvas: behind the figures, above them, full insert (phone screen) |
| `yero`, `jeep` `:f=>[...]` | 3D flying roof sheet `[x,y,z,rx,ry,rz,sx,sy]`, jeepney `[x,z]` |
| `mv:1` | recompute shadows each frame; set it when anyone walks |
| `abs:1`, `yAbs:1`, `yHeld` | world coordinates instead of relative to `at` (long one-take shots) |
| `card:{lines:[[text,y,size,color]]}` | black ending card with a fade |
| `thumb:1` | thumbnail background only, not in the video. Must be last |

## Camera
`w` is the width of a head in units of a 324-wide screen, `[start,end]`; the push-in is automatic and even.

| `w` | shot |
|---|---|
| 46–64 | wide, whole place |
| 78–110 | two people, full body |
| 118–170 | waist up |
| 180–270 | face |

`yH` is the horizon (0 top, 576 bottom). **Smaller lifts everything up.** 250 fits most shots; use 230 when a caption (y≈1372 px of 1920) covers a mouth or the thing being talked about. `cx` pans sideways in head widths. `cy` is camera height (2.34 = eye level); raise it only for windows or roofs.

World units: 1 = one head width. People are about 2.6 tall. +x right, +z towards the camera.

## Actors (`act`)
- Person: `{n:'lalaki',x,y,z,r,o:{pose}}`. `x`,`z` relative to `at`. `y:.26` = standing on the shed floor. `r` tumbles the whole body.
- Drawing at a place: `{d:c=>{...},x,y,z}` in figure units.
- Open 3D umbrella: `{um:'y'|'b',i:0,hx,hy,r,s:1.12,op:0..1}`; held by person number `i` at hand position `hx,hy` (use the same numbers for that person's `R` or `L`).
- `clip:[x0,y0,x1,y1]` world rectangle, for someone inside a window. `anc:[0,0]` pins by the head (top-down bed shot).
- Later in the list = drawn in front. At most 4 people.

Drawn figures always cover 3D props. A jeep or roof sheet can't pass *in front of* a person: move the person clear or cut the shot.

## Pose (`o`)
Figure units: 100 = head width, origin = head centre, y down, feet at 214.

| Key | Values |
|---|---|
| `eyes` | `oval` `half` `wide` `sad` `happy` `shut` `tight` |
| `mouth` | `smile` `small` `sad` `zig` `grin` `teeth` `open` `o` `talk` `chew`; `mo` = opening 0–1. Speaking: `mouth:'talk',mo:tk()` |
| `brow`,`by`,`bl` | angle (positive = sad, negative = angry), height, raise one |
| `look`,`ly` | shift the face −6..6, for gaze |
| `L`,`R` | hand positions `[x,y]`; `Lf:1` draws the arm in front of the body; `Le`,`Re` elbow |
| `tilt`,`lean`,`hx`,`hy` | head tilt, body lean (rad), head offset |
| `walk`,`side`,`sit`,`dy` | walk phase (`f*.42`), stepping direction, seated, lift |
| `sq` | squash: `sq:pop(f,0,24)` pops on those frames |
| `blush` `sweat` `tears` `wet` `tint` `nose` `hat` | `sweat`,`tears`,`wet` take a running phase, e.g. `f/30` |
| `sway`,`flip` | long hair swing |
| `fit` | outfit override |
| `behind` `mid` `front` `top` `face` | `c=>{...}` draw hooks: behind the body, on the shirt, over it, over the hands, on the face |

People (`WHO`): `lalaki` `siya` `karibal` `mama` `nanay` `tatay` `k1` `k2` `ex` `iba` `bida`.
Outfits (`FIT`): `polo jersey bahay a1 a2 a3 siya siya2 karibal duster home beach family hobby gym kain ktv office gabi park kapihan nanay tatay k1 k2 ex iba`.

## Helpers (`kit.js`)
`cl(x,a,b)` clamp · `mix(a,b,t)` · `es(t)` ease · `wave(f,s)` · `key([[f,...values],...],f)` smooth keyframes · `blink(f,'oval',20,60)` · `pop(f,0,24)` · `tk()` voice loudness now · `yakap(f,o)`, `hawak(x,y,r)` poses holding the closed umbrella · overlays `leaf2 debris batya flare bokeh pata` · `ctx.yS(y)` screen y of world height · `ctx.set('barangay')`.

## Props
`sara` closed umbrella · `at` place+rotate · `drops` `wring` `poste` `polo` `bloom` `tsinelas` `bimpo` `termo` `usok` `kumot` `phoneB` `star` · `phoneIn` full-screen phone insert (its text is in `props.js`, change it).

A new hand-held prop: build it from `shape(c,fill,path)` for each part (outline comes with it), a gradient with `lg`/`vg`, 2–3 inner `line`s in a darker tone, one white highlight, one small detail (buckle, label). A single flat colour looks unfinished next to the figures. Anything larger than a person should be real 3D in `sets.js`.

## Sets
| Set | Spots |
|---|---|
| `barangay` | street lamp `[0,0]` · store front near x −10.6 · neighbours' windows `[-17.6,-4.6]` with `cy:3.95` · waiting shed `at:[SHED,-1.9]`, people at `y:.26` · road in front at z 2.4 |
| `kwarto` | bedroom, night | 
| `kama` | bed seen from above, use `cam` |
| `sala` | living room | 
| `tv` | TV corner | 
| `bakuran` | yard with clothesline |
| `batanes` | hills and sea |

## Building a new set
Copy the function closest to it in `sets.js` and rename. `kit({h,g,hi,c,i,p})` gives sky/ground light and sun, then: `k.box k.cyl k.sph k.pl k.floor k.lamp k.bush k.pot k.tree k.frame k.win k.room`. Textures: `plaster tiles planks brick tex`.

What makes a set look finished:
- a texture on every large surface, floor included, plus skirting or trim where wall meets floor
- 8–15 objects that say *whose* place it is (calendar, big fork and spoon, electric fan, Sto. Niño, thermos)
- three depths: something near, the place itself, something behind
- saturated wall colour with dark, never pure-black, shadows; use `emissive` when a yellow or red turns muddy
- nothing bright or busy directly behind a face; no pole through a head

Text on signs is drawn into a texture; keep it narrower than the board, since blur and crop eat the edges. Invent shop names.

## New character or outfit
- Hair: add to `H` with `back(c,h,o)` and `front(c,h,o)`. Every character needs hair with 5–8 strand lines in `h.hi`.
- Outfit: add to `FIT`: `b` base colour, `cut` sleeve length 0–1 (omit = long), `p` list of pattern painters, `l` leg colour or `'skin'`, `short`, `dress`, `s` shoes. Always give `p` a pattern: a plain shirt looks unfinished.
- Person: add to `WHO`: `{hair,fit,f:1 (lashes),lips,sk:'put'|'ita'|'kay',glass,stache,mole,bc}`. Skin is warm brown by default.

## Thumbnail
`THUMB={bolt:1,rain:1,cast:[{n,x,y,s,o}],lines:[[text,y,color]]}` over the shot marked `thumb:1`. `s:5.5` fills the frame; `x,y` = head centre in px. `node thumb.js` writes PNG and JPG.
