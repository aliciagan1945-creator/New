"""Synthesize SFX + a light comedic music bed for 'The Luckiest Deliveryman Alive', timed to film.js,
then write mix_bed.wav (music + SFX). The VO is mixed on top with ffmpeg.
Usage: python3 audio_mix.py <out.wav> <duration>"""
import sys, numpy as np

SR = 48000
OUT, DUR = sys.argv[1], float(sys.argv[2])
N = int(SR * DUR) + SR
rng = np.random.default_rng(7)
mus = np.zeros(N); sfx = np.zeros(N)

def t_(d): return np.arange(int(SR * d)) / SR
def env(d, a=0.005, r=None):
    n = int(SR * d); e = np.ones(n); na = max(1, int(SR * a)); e[:na] = np.linspace(0, 1, na)
    if r: e *= np.exp(-np.arange(n) / SR / r)
    return e
def lp(x, k):  # one-pole low-pass, k in (0,1]
    y = np.empty_like(x); acc = 0.0
    for i, v in enumerate(x): acc += k * (v - acc); y[i] = acc
    return y
def lp_fast(x, cutoff):
    # FFT brick-ish low-pass (fast, fine for SFX)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x))
def bp_fast(x, lo, hi):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); X *= (1 / (1 + (f / hi) ** 4)) * (1 - 1 / (1 + (f / lo) ** 4)); return np.fft.irfft(X, len(x))
def put(buf, t, x, g=1.0):
    i = int(t * SR)
    if i >= len(buf): return
    j = min(len(buf), i + len(x)); buf[i:j] += x[:j - i] * g
def noise(d): return rng.standard_normal(int(SR * d))

# ---------------- SFX ----------------
def whoosh(d=0.45, lo=300, hi=3000):
    n = noise(d); e = np.sin(np.linspace(0, np.pi, len(n))) ** 2
    return bp_fast(n, lo, hi) * e * 0.5
def boom(d=1.2, f0=60):
    t = t_(d); s = np.sin(2 * np.pi * (f0 * t + 30 * (1 - np.exp(-t * 6)) / 6)) * np.exp(-t * 3.5)
    return s * 0.9 + lp_fast(noise(d), 900) * np.exp(-t * 4) * 0.8
def crash(d=1.0):
    t = t_(d); return bp_fast(noise(d), 800, 9000) * np.exp(-t * 4.5) * 0.7 + boom(d, 70) * 0.5
def thud(d=0.3, f=90):
    t = t_(d); return np.sin(2 * np.pi * f * t * (1 - t)) * np.exp(-t * 18) + lp_fast(noise(d), 500) * np.exp(-t * 30) * 0.5
def bonk(f=520):
    t = t_(0.35); return (np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.7 * t)) * np.exp(-t * 14) * 0.6 + thud(0.35, 140) * 0.6
def pop(f=900, d=0.12):
    t = t_(d); return np.sin(2 * np.pi * (f * t + 1200 * t * t)) * np.exp(-t * 35)
def beep(f=1320, d=0.22):
    t = t_(d); e = np.minimum(1, t * 200) * np.minimum(1, (d - t) * 60); return (np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t)) * e * 0.5
def ding(f=1760, d=0.6):
    t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t) + 0.2 * np.sin(2 * np.pi * f * 5.4 * t)) * np.exp(-t * 6) * 0.45
def clang(d=0.8):
    t = t_(d); s = sum(np.sin(2 * np.pi * f * t) * a for f, a in [(310, 1), (517, 0.6), (842, 0.5), (1290, 0.3)]); return s * np.exp(-t * 5) * 0.4 + thud(d, 110) * 0.4
def splash(d=0.7):
    t = t_(d); return bp_fast(noise(d), 600, 7000) * np.exp(-t * 5) * (1 - np.exp(-t * 60)) * 0.6
def tap(): t = t_(0.08); return bp_fast(noise(0.08), 200, 2500) * np.exp(-t * 60) * 0.6
def buzz(d, f=210):
    t = t_(d); s = np.sign(np.sin(2 * np.pi * f * t)) * 0.3 + np.sin(2 * np.pi * f * 2.02 * t) * 0.3
    return lp_fast(s, 2500) * env(d, 0.05) * np.minimum(1, (d - t) * 8)
def zap():
    t = t_(0.35); return (bp_fast(noise(0.35), 2000, 9000) * 0.6 + np.sign(np.sin(2 * np.pi * 95 * t)) * 0.2) * np.exp(-t * 10)
def hiss(d):
    t = t_(d); return bp_fast(noise(d), 2500, 10000) * np.minimum(1, t * 10) * np.minimum(1, (d - t) * 6) * 0.35
def hum(d, f=120):
    t = t_(d); s = np.sin(2 * np.pi * f * t) * 0.4 + np.sin(2 * np.pi * f * 3 * t) * 0.15 + lp_fast(noise(d), 1500) * 0.15
    return s * np.minimum(1, t * 5) * np.minimum(1, (d - t) * 5) * 0.6
def flap():
    t = t_(0.09); return lp_fast(noise(0.09), 1800) * np.sin(np.pi * t / 0.09) * 0.7
def scrape(d):
    t = t_(d); return bp_fast(noise(d), 300, 2500) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t)) * np.exp(-t * 1.2) * np.minimum(1, (d - t) * 10) * 0.45
def creak(d=0.5):
    t = t_(d); f = 180 + 60 * np.sin(2 * np.pi * 3 * t); ph = 2 * np.pi * np.cumsum(f) / SR
    return lp_fast(np.sign(np.sin(ph)) * 0.25, 1600) * np.sin(np.pi * t / d)
def siren(d):
    t = t_(d); f = np.where((t % 1.0) < 0.5, 740, 980); ph = 2 * np.pi * np.cumsum(f) / SR
    return lp_fast(np.sin(ph) + 0.3 * np.sign(np.sin(ph)), 3000) * 0.18 * np.minimum(1, t * 2) * np.minimum(1, (d - t) * 2)
def rattle(d):
    t = t_(d); clicks = (rng.random(len(t)) < 0.004).astype(float); return bp_fast(clicks, 400, 5000) * 2.5 * np.minimum(1, t * 6)
def rip(d=0.35):
    t = t_(d); return bp_fast(noise(d) * (rng.random(len(t)) < 0.5), 800, 6000) * np.exp(-t * 6) * 0.8
def sting():
    t = t_(0.5); return sum(np.sin(2 * np.pi * f * t) for f in [523, 659, 784]) * np.exp(-t * 5) * 0.25

S = [  # (time, sound, gain)
    (0.05, whoosh(1.2, 200, 1800), 0.9), (0.80, bonk(480), 0.9),
    (4.75, whoosh(0.6, 400, 2500), 0.6), (5.30, whoosh(0.9, 150, 1500), 0.9), (6.15, crash(1.1), 0.9),
    (8.35, buzz(0.9), 0.35), (8.6, whoosh(1.2, 100, 900), 0.5), (9.18, zap(), 0.8), (9.80, boom(1.4, 55), 1.0), (9.82, crash(0.9), 0.6),
    (10.72, whoosh(0.3), 0.6), (10.9, whoosh(1.4, 600, 4000), 0.45), (12.75, beep(), 0.9),
    *[(14.0 + i * 0.294, tap(), 0.7) for i in range(7)],
    (15.92, whoosh(0.3), 0.6), (17.95, clang(), 0.8), (18.0, splash(), 0.8), (18.5, whoosh(1.0, 300, 2500), 0.6),
    (19.55, whoosh(0.4), 0.6), (19.7, scrape(1.9), 0.5),
    (21.75, whoosh(0.8, 300, 2500), 0.5), (22.95, thud(0.3, 70), 0.8), (22.4, creak(0.4), 0.4), (22.9, crash(1.0), 0.85),
    *[(22.95 + i * 0.07, pop(1500 + 300 * i, 0.08), 0.35) for i in range(6)],
    (24.55, whoosh(0.35), 0.55), (24.6, whoosh(1.2, 500, 3500), 0.35),
    (28.33, whoosh(0.3), 0.55), *[(29.75 + i * 0.1, flap(), 0.6) for i in range(5)], (30.58, tap(), 0.9), (30.6, pop(2200, 0.05), 0.4),
    (31.22, pop(400, 0.15), 0.6), (31.25, hiss(1.5), 0.7), (31.95, thud(0.25, 120), 0.9),
    (32.85, hum(1.8), 0.45), (34.95, whoosh(0.9, 200, 1600), 0.6), (35.0, creak(0.45), 0.6), (35.45, thud(0.3, 80), 0.6),
    (36.75, whoosh(0.3, 600, 3000), 0.4), (37.05, thud(0.3, 100), 0.9), (37.1, scrape(1.1), 0.5),
    *[(38.85 + i * 0.09, ding(1568 * 2 ** (i / 6), 0.6), 0.45) for i in range(5)],
    (40.17, whoosh(0.3), 0.55), *[(40.05 + i * 0.31, tap(), 0.65) for i in range(5)], (40.2, siren(5.4), 0.8),
    (41.85, whoosh(1.4, 150, 1400), 0.9), (42.02, rip(), 0.8), (43.53, sting(), 0.6),
    (45.6, rattle(0.85), 0.7), (45.61, siren(3.6), 0.6), (46.4, bonk(360), 1.0), (46.42, crash(0.6), 0.4), (46.5, whoosh(1.3, 200, 2200), 0.8),
    (46.75, whoosh(0.3), 0.55), (49.28, whoosh(0.35, 300, 2500), 0.6), (49.58, thud(0.35, 70), 1.0),
]
for t, x, g in S: put(sfx, t, x, g)

# ---------------- music: bouncy pizzicato + bass + shaker, 104 bpm ----------------
BPM = 104; beat = 60 / BPM
def pluck(f, d=0.5):
    n = int(SR * d); p = int(SR / f); buf = rng.uniform(-1, 1, p); out = np.empty(n)
    for i in range(n):
        out[i] = buf[i % p]; buf[i % p] = 0.5 * (buf[i % p] + buf[(i + 1) % p]) * 0.996
    return out * env(d, 0.002) * 0.5
def bass(f, d):
    t = t_(d); return (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t)) * np.exp(-t * 3) * np.minimum(1, t * 300) * 0.5
def mtof(m): return 440 * 2 ** ((m - 69) / 12)
chords = [(60, [60, 64, 67]), (57, [57, 60, 64]), (53, [53, 57, 60]), (55, [55, 59, 62])]   # C Am F G
cache = {}
def pl(m, d=0.5):
    if (m, d) not in cache: cache[(m, d)] = pluck(mtof(m), d)
    return cache[(m, d)]
bar = 0; t = 0.0
patt = [0, 2, 1, 2, 0, 2, 1, 2]                     # arpeggio indexes, eighth notes
mel = [None, 76, None, 74, 72, None, 74, None]       # sparse "tiptoe" lead
while t < DUR + 2:
    root, tri = chords[bar % 4]
    for k in range(8):
        tt = t + k * beat / 2
        put(mus, tt, pl(tri[patt[k]] + 12, 0.45), 0.55 if k % 2 == 0 else 0.4)
        if bar % 2 == 1 and mel[k]: put(mus, tt, pl(mel[k] + (0 if bar % 4 == 1 else -3), 0.6), 0.35)
        sh = bp_fast(noise(0.05), 5000, 12000) * np.exp(-t_(0.05) * 80); put(mus, tt + beat / 4, sh, 0.12)
    put(mus, t, bass(mtof(root - 24), beat * 1.8), 0.9); put(mus, t + beat * 2, bass(mtof(root - 24 + 7), beat * 1.8), 0.7)
    t += beat * 4; bar += 1
# music: duck slightly under impacts? keep steady, fade in/out
mus *= np.minimum(1, np.arange(N) / (SR * 0.3)) * np.clip((DUR + 0.3 - np.arange(N) / SR) / 0.6, 0, 1)
mus = mus / (np.sqrt(np.mean(mus[:int(SR * DUR)] ** 2)) + 1e-9) * 0.045    # quiet bed
sfx = sfx / (np.max(np.abs(sfx)) + 1e-9) * 0.42                             # SFX peaks ≈ half the voice
mix = (mus + sfx)[:int(SR * DUR)]
import wave
with wave.open(OUT, 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix, -1, 1) * 32767).astype(np.int16).tobytes())
print('ok', OUT, round(DUR, 2))
