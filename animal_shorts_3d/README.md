# Animal shorts in 3D

Code for two finished vertical shorts (1080x1920, 30 fps), drawn with three.js in headless Chromium. Every frame depends only on its time, so frames can be rendered in any order.

| Folder | Title | Length |
| --- | --- | --- |
| `boogeyman/` | What If You Built A Monster That Lives Under Your Bed!? | 70.2 s |
| `manananggal/` | What If You Built A Woman Who Splits In Half!? | 66.9 s |

## Not in this folder

- The 3D models, textures, lighting and font. `get_assets.py` downloads them.
- The voice recordings (`work/voice.wav`) and the finished videos. Keep your own copies.
- The final assembly script, `finish.py`. It is in the skill file `build_an_animal_shorts.skill`.

## Set up

Needs Node, Playwright with Chromium, Python 3 with `numpy`, `scipy`, `soundfile` and `pillow`, plus ffmpeg and ImageMagick.

```
python3 get_assets.py boogeyman
cd boogeyman/web && npm install
```

## Pictures and render

```
cd boogeyman
./sheet.sh test 420 4 1.0,14.0,23.0,41.0      # stills at those seconds -> check/test.jpg
cd web && node render.cjs 0 1 1080 1 ../frames  # all frames; safe to stop and restart
```

To use three workers, run `render.cjs 0 3 ...`, `1 3 ...` and `2 3 ...` together. The Boogeyman took about 45 minutes that way on 4 cores.

## Sound and video

```
python3 build/audio.py                    # music and effects, all synthesised
python3 <skill>/scripts/finish.py . mix   # needs work/voice.wav
python3 <skill>/scripts/finish.py . video # captions, sound, mp4
```

## Where things are

- `web/src/shots.part.js`: every scene, with its camera, acting and labels
- `web/src/eng_a.js`, `eng_b.js`: renderer, sets, creatures, materials
- `work/script.txt`, `work/caps.json`: script and caption times
- `post.txt`: title, description and credits
- `assets.json`: every asset used, with author and licence

In `boogeyman/`, scenes are written on the times of an earlier voice. `web/data/map.json` moves them to the final recording.

## Credits

The models are CC BY, so the credits in `post.txt` must go in the video description. Poly Haven assets are CC0.
