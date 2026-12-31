# Rebuild
1. `node render.mjs fr 12 1 K 4` for K = 0..3 (t = 0 to 30.4 s), and `node render.mjs fi 12 1 K 4 0 72 72` (opening)
2. Join fi (0-71) and fr (from 72) in one folder, then `python3 captions.py joined done K 4 72`
3. `python3 sfx.py shout48k.wav audio`
4. ffmpeg: done/f%04d.png at 30 fps + audio/mix_no_music.wav, 972 frames
