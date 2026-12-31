# Rebuild
1. `python3 timing.py` (writes times.json: video frame to game time)
2. `node render.mjs frames 12 1 K 4` for K = 0..3
3. `python3 captions.py frames done K 4` for K = 0..3
4. `python3 sfx.py shout48k.wav rice48k.wav cyclist48k.wav audio`
5. ffmpeg: done/f%04d.png at 30 fps + audio/mix_no_music.wav
