#!/usr/bin/env python3
"""Sound for the rebuild: the same song as the original, at the same point, plus our own quiet effects.
   python3 sound.py  -> out/mix.wav (37.367 s). Every effect time is the picture time of the action in shots.js."""
import sys, os, subprocess, numpy as np
from scipy.io import wavfile
HERE = os.path.dirname(os.path.abspath(__file__)); FILMS = os.path.join(HERE, '../../../cpp/films'); sys.path.insert(0, FILMS)
import snd; from snd import *
SR = snd.SR; END = 2242/60; F0 = 1/60          # frame 0 shows picture time 1/60 s (as in the original file)
SONG, OFFSET = os.path.join(FILMS, 'out/song.wav'), 14.239  # the original's sound track starts this far into the song (matched by correlation)
N = int(round(END*SR)); fx = np.zeros((N, 2)); echo = np.zeros((N, 2))
def put(t, x, v=1, pan=0, wet=0):
    i = int((t-F0)*SR); x = np.asarray(x, float)*v
    if i < 0: x = x[-i:]; i = 0
    x = x[:max(0, N-i)]; g = np.array([np.sqrt((1-pan)/2), np.sqrt((1+pan)/2)])*1.414; y = x[:, None]*g; fx[i:i+len(x)] += y; echo[i:i+len(x)] += y*wet
PIT = .55   # how much a sound rings in the hole
# 1 the jump that is too short
put(.10, swish(.7), .8, .3, PIT); put(.17, step(1), .6, .3, PIT); put(.94, thud(.8), .8, .3, PIT); put(1.16, thud(.7), .6, .25, PIT)
# 2 he walks to the wall, kneels, hands on the wall, pats his shoulder
for t in (1.50, 1.86): put(t, step(1), .55, .1, PIT)
put(2.23, thud(.9), .9, .1, PIT); put(2.31, click(1), .5, .2, PIT); put(3.20, pop(.5, 210), .35, .1, .3); put(3.46, pop(.5, 210), .40, .1, .3); put(3.86, pop(.5, 210), .3, .1, .3)
# 3 the first one climbs on his shoulders
for t, v in ((4.12, .4), (4.66, .5), (5.22, .55), (5.42, .7)): put(t, step(1), v, 0, PIT)
put(5.48, thud(.6), .55, 0, PIT)
# 4 the others run in and jump on
for t0 in (6.56, 6.93, 7.47, 8.0):
    for k in (.02, .10): put(t0+k, step(1), .45, -.4, PIT)
    put(t0+.16, swish(.8), .55, -.2, PIT); put(t0+.33, thud(.5), .45, 0, PIT)
# 5 up the wall
put(8.30, whoosh(.95, 1), .85, 0, .3); put(9.02, impact(.35), .45, 0, .3)
for t in (9.16, 9.32, 9.48): put(t, step(1), .35, 0, .4)
# 6 the hands reach the edge
put(10.92, swish(.7), .5, .1, .2); put(10.98, thud(.9), .8, 0, .3); put(10.98, bell(76, .6, .35), .45, 0, .5); put(11.50, thud(.9), .85, -.1, .3); put(11.50, bell(81, .6, .35), .45, 0, .5); put(11.72, whoosh(.3, .6), .5)
# 7 they leave
put(12.15, step(1), .4, 0, PIT); put(12.45, swish(.5), .35, 0, PIT)
# 8 the crowd on top
c = crowd(1.9, 1); put(14.39, c*np.interp(np.arange(len(c))/SR, [0, .05, .75, 1.35, 1.9], [.0, 1, .8, .12, 0]), .55, 0, .25)
for t in (14.62, 14.99): put(t, step(1), .4, .1)
# 9 the drop
put(16.22, whoosh(.75, 1), .95, 0, .4); put(16.80, boom(.5), .35, 0, .5)
# 10 they turn away
for t in (18.45, 18.82, 19.20): put(t, step(1), .35, .1)
put(18.30, whoosh(.4, .4), .4)
# 11 nobody left; pebbles; the hand
put(20.12, whoosh(.4, .3), .3, .1, PIT); put(20.70, thud(.6), .55, .1, .8)
for i in range(6): put(20.35+i*.13+.64, click(1), .20+.05*(i % 3), .25, .9)
put(21.35, riser(2.2, .5), .5, 0, .4); put(23.18, whoosh(.36, .9), .7, .1, .4); put(23.62, impact(.7), .8, .1, .6); put(23.64, bell(76, .8, .5), .55, 0, .7); put(23.64, bell(83, .8, .35), .4, 0, .7)
# 12 up the chain
put(25.40, whoosh(1.25, 1), .95, 0, .4); put(26.62, impact(.35), .45, 0, .2)
# 12/13 heave!
for t in (26.86, 27.40, 27.88, 28.35, 28.82): put(t, thud(.7), .5, .2, .15); put(t+.02, creak(.35, .3), .3, -.2, .15)
# 14 he leaves the ground
put(29.24, creak(.4, .4), .35, 0, PIT); put(29.42, whoosh(.4, .5), .5, 0, PIT); put(30.28, whoosh(1.0, 1), .85, 0, .4); put(31.30, impact(.3), .35)
# 15 over the edge
for t, v in ((32.16, .55), (32.66, .9), (33.04, .8)): put(t, thud(.9), v, 0, .2)
put(32.52, whoosh(.24, .6), .5); put(33.34, step(1), .6, -.1); put(33.44, step(1), .6, .1)
# 16 the cape
put(34.12, swish(.9), .6, -.3); put(34.58, whoosh(.5, .9), .75, -.1); put(35.02, thud(.7), .6)
for i in range(9): put(35.30+i*.035, thud(.35), .30, -.8+.2*i, .2)
put(35.52, whoosh(.45, .9), .7, .2); put(35.10, crowd(1.4, 1)*.0, 0); w = wind(1.9, 1); put(35.45, w, .35, .3); put(35.62, bell(76, 1.0, .4), .4, 0, .6)
# the hole's echo: three soft repeats
from scipy.signal import fftconvolve
ir = np.zeros(int(.9*SR)); rg = np.random.default_rng(4); t = np.arange(len(ir))/SR; ir += rg.standard_normal(len(ir))*np.exp(-t*7)*.035; [ir.__setitem__(int(d*SR), a) for d, a in ((.075, .34), (.155, .22), (.250, .13))]; ir = filt(ir, 160, 3600)
wetx = np.stack([fftconvolve(echo[:, k], ir)[:N] for k in (0, 1)], 1); fx += wetx
sr, s = wavfile.read(SONG); s = s.astype(float)/(32768 if s.dtype == np.int16 else 2147483648 if s.dtype == np.int32 else 1); s = s if s.ndim == 2 else np.stack([s, s], 1)
if sr != SR: from scipy.signal import resample_poly; from math import gcd; g = gcd(sr, SR); s = resample_poly(s, SR//g, sr//g, axis=0)
i = int(round((OFFSET+F0)*SR)); m = s[i:i+N].copy(); assert len(m) == N, 'song too short'
rms = lambda x: np.sqrt((x**2).mean()); fx *= .30*rms(m)/rms(fx[np.abs(fx).max(1) > 1e-3])*.98    # effects stay under the music
n = int(.012*SR); m[:n] *= np.linspace(0, 1, n)[:, None]; e = int(.10*SR); mix = m+fx; mix[-e:] *= np.linspace(1, 0, e)[:, None]**.7
os.makedirs(HERE+'/out', exist_ok=True); raw = HERE+'/out/mix_raw.wav'; wavfile.write(raw, SR, (np.clip(mix/max(1, np.abs(mix).max()/.98), -1, 1)*32767).astype(np.int16)); wavfile.write(HERE+'/out/fx.wav', SR, (np.clip(fx, -1, 1)*32767).astype(np.int16))
import json, re
r = subprocess.run(['ffmpeg', '-hide_banner', '-i', raw, '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11:print_format=json', '-f', 'null', '-'], capture_output=True, text=True).stderr; j = json.loads(re.search(r'\{[^{}]*\}\s*$', r.strip()).group(0))
gain = -14-float(j['input_i']); subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', f'volume={gain+.15:.2f}dB,alimiter=limit=0.80:attack=4:release=60:level=disabled', '-ar', '48000', HERE+'/out/mix.wav'], check=True); print('song', j['input_i'], 'LUFS, peak', j['input_tp'], '-> gain', round(gain, 2), 'dB')
