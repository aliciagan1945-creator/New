# Kasya Pa 'Yan (maling payo, jeepney)

54.6 s vertical comedy short, 1080x1920, 30 fps, 33 shots cut to the voice.

- `film/head.js` + `film/shots_body.js` are joined into `film.js` (`cat head.js shots_body.js > film.js`). Each entry of `SH` is one shot: start time and a function that poses everything for time `t`.
- `film/creep.js` holds the face expressions. Eyes only open wide in `shock()`.
- `film/models.py` downloads the Microsoft Rocketbox avatars and motion (MIT), `film/ward.py` recolours the clothes. The models are not stored here.
- `node render.cjs hd 1080 1920 30 4` renders the frames, `python3 sfx.py` makes `mix.wav` from the voice, `python3 finish.py out.mp4` adds colour, captions and the FOLLOW button.
- `film/env.json` is the loudness of the voice per frame (mouth movement), expected at `au/env.json`; `voice.mp3` at `au/vo.mp3`.
- Sky texture: Poly Haven (CC0).
