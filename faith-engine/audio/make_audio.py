"""Synthesize the music bed + SFX for an episode, locked to the format's music landmarks.
Landmarks: loud intro 0-1.2, quiet 2.0-5.3, DROP 5.4, breakdown 24.0-25.2, re-entry 25.2,
silent gap + riser 27.0-27.8, BIGGEST HIT 28.0 (miracle), accents 28.6/29.2/29.8/30.2.
Usage: python3 make_audio.py ../episode.js out_dir
"""
import re, sys, os
import numpy as np
from scipy import signal
from scipy.io import wavfile

SR = 44100
ep_src = open(sys.argv[1]).read()
OUT = sys.argv[2]; os.makedirs(OUT, exist_ok=True)
DUR = float(re.search(r'duration:\s*([\d.]+)', ep_src).group(1))
MIRACLE = float(re.search(r'miracle:\s*([\d.]+)', ep_src).group(1))
COLLAPSE = float(re.search(r'collapse:\s*([\d.]+)', ep_src).group(1))
TAKEOVER = float(re.search(r'takeover:\s*([\d.]+)', ep_src).group(1))
WAVE = float(re.search(r'wave:\s*([\d.]+)', ep_src).group(1))
BUBBLES = [(float(m.group(1)), m.group(3)) for m in re.finditer(r"\{ t: ([\d.]+), panel: '(\w+)', who: '\w+', text: [\"'](.+?)[\"']", ep_src)]
PILLS = [float(m) for m in re.findall(r"\[([\d.]+), '", ep_src.split('pills:')[1].split(']],')[0] + ']]')]

n = int(DUR * SR) + SR
music = np.zeros((n, 2)); sfx = np.zeros((n, 2))
rng = np.random.default_rng(7)
mtof = lambda m: 440.0 * 2 ** ((m - 69) / 12)

def put(buf, t0, x, gain=1.0, pan=0.0):
    i = int(t0 * SR)
    if i >= n: return
    x = x[: n - i]
    l, r = np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)
    buf[i:i + len(x), 0] += x * gain * l * 1.414
    buf[i:i + len(x), 1] += x * gain * r * 1.414

def env_adsr(length, a=0.01, r=0.2):
    e = np.ones(length); na, nr = min(int(a * SR), length // 2), min(int(r * SR), length // 2)
    if na: e[:na] = np.linspace(0, 1, na)
    if nr: e[-nr:] *= np.linspace(1, 0, nr)
    return e

def lp(x, fc, order=2):
    b, a = signal.butter(order, min(fc / (SR / 2), 0.99), 'low'); return signal.lfilter(b, a, x)
def hp(x, fc, order=2):
    b, a = signal.butter(order, fc / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def bp(x, lo, hi):
    b, a = signal.butter(2, [lo / (SR / 2), hi / (SR / 2)], 'band'); return signal.lfilter(b, a, x)

def pad(notes, dur, bright=1800, a=0.35, r=0.6):
    t = np.arange(int(dur * SR)) / SR; x = np.zeros_like(t)
    for m in notes:
        for det in (-0.004, 0.0, 0.004):
            f = mtof(m) * (1 + det)
            for h in range(1, 9): x += np.sin(2 * np.pi * f * h * t + rng.random() * 6.28) / h * (0.97 ** h)
    x = lp(x, bright) * env_adsr(len(t), a, r)
    vib = 1 + 0.04 * np.sin(2 * np.pi * 5.2 * t)
    return x * vib / (len(notes) * 6)

def pluck(m, dur=0.6, bright=1.0):
    t = np.arange(int(dur * SR)) / SR; f = mtof(m)
    x = sum(np.sin(2 * np.pi * f * h * t) * np.exp(-t * (5 + 3 * h)) / h ** (1.3 / bright) for h in range(1, 7))
    return x * env_adsr(len(t), 0.002, 0.05) * 0.5

def kick():
    t = np.arange(int(0.45 * SR)) / SR
    f = 45 + 95 * np.exp(-t * 28); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 7) + 0.25 * np.exp(-t * 90) * rng.standard_normal(len(t)) * 0.3
def snare():
    t = np.arange(int(0.3 * SR)) / SR
    return bp(rng.standard_normal(len(t)), 1200, 7000) * np.exp(-t * 16) * 0.6 + np.sin(2 * np.pi * 185 * t) * np.exp(-t * 25) * 0.5
def hat(open_=False):
    t = np.arange(int((0.25 if open_ else 0.06) * SR)) / SR
    return hp(rng.standard_normal(len(t)), 7000) * np.exp(-t * (12 if open_ else 70)) * 0.35
def crash(d=2.2):
    t = np.arange(int(d * SR)) / SR
    return hp(rng.standard_normal(len(t)), 4500) * np.exp(-t * 2.2) * 0.5
def boom(d=2.0):
    t = np.arange(int(d * SR)) / SR
    f = 38 + 60 * np.exp(-t * 8); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * np.exp(-t * 2.2) + lp(rng.standard_normal(len(t)), 900) * np.exp(-t * 5) * 0.5
def riser(d):
    t = np.arange(int(d * SR)) / SR; x = rng.standard_normal(len(t)); y = np.zeros_like(x)
    chunks = 24
    for k in range(chunks):
        a, b = k * len(t) // chunks, (k + 1) * len(t) // chunks
        fc = 400 * (12000 / 400) ** (k / chunks)
        y[a:b] = bp(x, fc * 0.7, min(fc * 1.4, 20000))[a:b]
    return y * (t / d) ** 2 * 0.6
def sub(m, dur):
    t = np.arange(int(dur * SR)) / SR
    return np.sin(2 * np.pi * mtof(m) * t) * env_adsr(len(t), 0.01, 0.08) * 0.9

# ---------------- music ----------------
BPM = 91; beat = 60 / BPM; eighth = beat / 2; bar = beat * 4
prog = [[50, 54, 57], [45, 49, 52], [47, 50, 54], [43, 47, 50]]  # D A Bm G
roots = [38, 33, 35, 31]
arp_pat = [0, 1, 2, 1, 2, 1, 0, 2]

def chord_at(t): return int(t // bar) % 4

# intro: loud swell chord + arp (0-1.2), decays to 2.0
put(music, 0.0, pad([62, 66, 69, 74], 2.2, 2600, 0.04, 1.0), 1.0)
put(music, 0.0, boom(1.6), 0.35)
for i in range(6): put(music, i * eighth, pluck(74 + [0, 4, 7, 12, 7, 4][i]), 0.35, 0.3)
# quiet filtered intro 2.0-5.3
for k in range(int((5.3 - 2.0) / eighth)):
    t0 = 2.0 + k * eighth; c = prog[chord_at(t0)]
    put(music, t0, pluck(c[arp_pat[k % 8] % 3] + 24, 0.5, 0.6), 0.12, (-0.3 if k % 2 else 0.3))
put(music, 2.0, lp(pad([62, 66, 69], 3.4, 900, 0.8, 0.4), 700), 0.35)

def groove(t_a, t_b, level=1.0, half=True):
    k = 0; t0 = t_a
    while t0 < t_b - 1e-6:
        c = chord_at(t0); notes = prog[c]
        put(music, t0, pluck(notes[arp_pat[k % 8] % 3] + 24 + (12 if k % 8 in (3, 7) else 0), 0.45), 0.2 * level, (-0.35 if k % 2 else 0.35))
        put(music, t0, hat(k % 4 == 3), 0.22 * level, 0.2)
        if k % 8 == 0: put(music, t0, kick(), 0.95 * level)
        if half and k % 8 == 4: put(music, t0, snare(), 0.55 * level)
        if not half and k % 2 == 0: put(music, t0, kick(), 0.8 * level)
        if k % 8 == 6: put(music, t0, kick(), 0.55 * level)
        k += 1; t0 = t_a + k * eighth
    # pads + sub, sidechain-pumped per beat
    t0 = t_a
    while t0 < t_b - 1e-6:
        c = chord_at(t0); d = min(bar - (t0 % bar), t_b - t0)
        if d < 0.02: t0 += max(d, 0.001); continue
        p = pad([m + 12 for m in prog[c]], d + 0.3, 2200, 0.05, 0.3)
        tt = np.arange(len(p)) / SR; pump = 0.45 + 0.55 * np.clip(((tt + (t0 % beat)) % beat) / (beat * 0.6), 0, 1)
        put(music, t0, p * pump, 0.75 * level)
        put(music, t0, sub(roots[c], d), 0.55 * level)
        t0 += d

groove(5.4, 24.0, 1.0)
put(music, 5.4, crash(), 0.5); put(music, 5.4, boom(1.2), 0.5)
# breakdown 24.0-25.2: soft pad only
put(music, 24.0, lp(pad([59, 62, 66], 1.4, 1200, 0.2, 0.5), 900), 0.55)
# re-entry 25.2-27.0: build with 16th toms
put(music, 25.2, boom(1.0), 0.55); put(music, 25.2, crash(1.5), 0.3)
groove(25.2, 27.0, 0.7)
for k in range(int(1.8 / (eighth / 2))):
    t0 = 25.2 + k * eighth / 2; put(music, t0, sub(45 + (k // 4) % 2 * 2, 0.08), 0.25 + 0.3 * k / 20)
# gap 27.0-27.8 + riser into the hit
put(music, 27.0, riser(MIRACLE - 27.0 + 0.05), 0.8)
put(music, 27.0, lp(pad([62, 66, 69], 0.9, 700, 0.1, 0.4), 600), 0.2)
# biggest hit at the miracle + triumphant ending
put(music, MIRACLE, boom(2.4), 1.0); put(music, MIRACLE, crash(2.6), 0.75); put(music, MIRACLE, kick(), 1.0)
put(music, MIRACLE, pad([62, 66, 69, 74, 78], DUR - MIRACLE + 0.3, 3200, 0.02, 0.4), 1.25)
put(music, MIRACLE, sub(38, DUR - MIRACLE), 0.6)
groove(MIRACLE + 0.07, DUR, 0.9)
for ta in (28.6, 29.2, 29.8, 30.2):
    put(music, ta, kick(), 0.8); put(music, ta, crash(0.8), 0.3); put(music, ta, pluck(86, 0.8), 0.25)

# ---------------- SFX ----------------
for (t0, text) in BUBBLES:
    # pop "bloop" + typing blips (~20/s while typing)
    tt = np.arange(int(0.1 * SR)) / SR; f = 1600 * (0.7 / 1.6) ** (tt / 0.1)
    put(sfx, t0, np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 25) * 0.5, 0.55)
    nblips = max(2, int(len(text) / 45 * 20))
    for k in range(nblips):
        tb = np.arange(int(0.014 * SR)) / SR
        put(sfx, t0 + 0.04 + k / 20, np.sin(2 * np.pi * (2300 if k % 2 else 2120) * tb) * np.hanning(len(tb)), 0.12)
for tp in PILLS[1:]:  # soft whoosh on time-skips
    put(sfx, tp - 0.05, bp(rng.standard_normal(int(0.35 * SR)), 600, 4000) * np.hanning(int(0.35 * SR)) * 0.4, 0.35)
# wave beat: splash/swash
tw = np.arange(int(1.2 * SR)) / SR
put(sfx, WAVE + 0.1, lp(rng.standard_normal(len(tw)), 2500) * np.exp(-tw * 3) * np.minimum(1, tw * 8) * 0.8, 0.7)
# net hauls: tiny water drips (quiet, alternating panels)
for k in range(int(21.8 / 1.2)):
    td = np.arange(int(0.08 * SR)) / SR
    put(sfx, k * 1.2 + 0.85, np.sin(2 * np.pi * (900 + 600 * np.exp(-td * 60)) * td) * np.exp(-td * 50) * 0.3, 0.18, 0.4)
# collapse thud + takeover whoosh
put(sfx, COLLAPSE + 0.35, boom(0.8), 0.6)
put(sfx, TAKEOVER, bp(rng.standard_normal(int(0.5 * SR)), 300, 3000) * np.hanning(int(0.5 * SR)) * 0.6, 0.5)
# miracle: water burst + shimmer + counter ticks
tm = np.arange(int(1.5 * SR)) / SR
put(sfx, MIRACLE, lp(rng.standard_normal(len(tm)), 3500) * np.exp(-tm * 2.5) * 0.7, 0.6)
for k in range(40):
    ts = np.arange(int(0.5 * SR)) / SR
    put(sfx, MIRACLE + 0.05 + rng.random() * 1.6, np.sin(2 * np.pi * (2500 + rng.random() * 3500) * ts) * np.exp(-ts * 9) * 0.25, 0.25, rng.uniform(-0.7, 0.7))
for k in range(16):
    tk = np.arange(int(0.02 * SR)) / SR
    put(sfx, MIRACLE + 0.05 * k * (1 + k / 16), np.sin(2 * np.pi * 3200 * tk) * np.hanning(len(tk)), 0.1)

music = music[: int(DUR * SR)]; sfx = sfx[: int(DUR * SR)]
fade = int(0.08 * SR); music[-fade:] *= np.linspace(1, 0.6, fade)[:, None]
for name, x in (('music', music), ('sfx', sfx)):
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.9
    wavfile.write(os.path.join(OUT, f'{name}.wav'), SR, (x * 32767).astype(np.int16))
print('ok', DUR, len(BUBBLES), 'bubbles', PILLS)
