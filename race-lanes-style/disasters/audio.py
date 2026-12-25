"""Synthesize music bed + ambience + SFX for a disaster race short.  python3 audio.py events.json out.wav
flavor: volcano | tornado | tsunami | tower | temple (changes the ambience bed, music key and tempo)."""
import sys, json, wave, numpy as np
SR = 44100
spec = json.load(open(sys.argv[1])); DUR = spec['duration']; FL = spec.get('flavor', 'volcano'); N = int(SR * (DUR + 1))
rng = np.random.default_rng(7)
L = np.zeros(N); R = np.zeros(N)
def t_(d): return np.arange(int(SR * d)) / SR
def noise(d): return rng.standard_normal(int(SR * d))
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))
def env(n, a=0.01, r=0.3):
    t = np.arange(n) / SR; d = n / SR; return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, (d - t) / r))
def put(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(x)); L[i:j] += x[:j - i] * g * (1 - pan); R[i:j] += x[:j - i] * g * (1 + pan)
# ---------------- SFX library
def whoosh(d=0.4): n = noise(d); return filt(n, 400, 3500) * np.sin(np.linspace(0, np.pi, len(n))) ** 2 * 0.6
def swish(): n = noise(0.5); return filt(n, 800, 6000) * np.sin(np.linspace(0, np.pi, len(n))) ** 3 * 0.35
def thud(d=0.45, f=70): t = t_(d); return np.sin(2 * np.pi * f * t * (1 - t * .8)) * np.exp(-t * 9) + filt(noise(d), None, 600) * np.exp(-t * 20) * 0.6
def boom(d=1.6): t = t_(d); return thud(d, 45) * 1.2 + filt(noise(d), 40, 900) * np.exp(-t * 3) * 0.9
def smash(): t = t_(1.4); return thud(1.4, 55) * 1.1 + filt(noise(1.4), 700, 8000) * np.exp(-t * 5) * 0.6
def tick(): t = t_(0.06); return np.sin(2 * np.pi * 1500 * t) * np.exp(-t * 80) * 0.5
def pop(): t = t_(0.15); return np.sin(2 * np.pi * (600 * t + 2500 * t * t)) * np.exp(-t * 30)
def bonk(): t = t_(0.4); return (np.sin(2 * np.pi * 420 * t) + .5 * np.sin(2 * np.pi * 1130 * t)) * np.exp(-t * 14) * .6 + thud(0.4, 110) * .6
def boing(): t = t_(0.6); return np.sin(2 * np.pi * (180 * t + 300 * t * t + 2 * np.sin(t * 40))) * np.exp(-t * 4) * 0.5
def power():
    t = t_(1.2); f = 200 * 2 ** (t * 2.5)
    s = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in (1, 2, 3)) * np.minimum(1, t * 3) * 0.35
    s[-int(.25 * SR):] *= np.linspace(1, 0, int(.25 * SR)); return s + np.pad(thud(0.8, 50), (int(0.6 * SR), 0))[:len(s)] * 0.9
def crash(): t = t_(0.7); return filt(noise(0.7), 300, 5000) * np.exp(-t * 7) * 0.6 + thud(0.7, 120) * 0.4
def metal(): t = t_(0.9); return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(523, 1), (1187, .6), (2093, .4), (3150, .25)]) * np.exp(-t * 6) * 0.35 + np.pad(crash(), (0, len(t)))[:len(t)] * 0.6
def ding(): t = t_(1.2); return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(1318, 1), (1976, .5), (2637, .3)]) * np.exp(-t * 3) * 0.35
def typing():
    out = np.zeros(int(SR * 0.6))
    for k in range(6): i = int(k * 0.09 * SR); x = tick(); out[i:i + len(x)] += x
    return out
def finale():
    t = t_(2.0); chord = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) for f in (220, 277.2, 329.6, 440))
    return thud(2.0, 45) * 1.2 + chord * np.exp(-t * 1.2) * 0.12 * np.minimum(1, t * 30)
def thunder(): t = t_(2.5); return filt(noise(2.5), 30, 700) * (np.exp(-t * 2.2) + 0.6 * np.exp(-((t - 0.25) ** 2) * 40)) * 1.3 + filt(noise(2.5), 1500, 7000) * np.exp(-t * 14) * 0.4
def rumble(d=2.2): t = t_(d); return filt(noise(d), 20, 160) * env(len(t), 0.3, 0.8) * 1.6
def sizzle(d=0.9): t = t_(d); n = filt(noise(d), 2500, 11000); return n * (0.6 + 0.4 * (rng.random(len(n)) > 0.97)) * np.exp(-t * 3) * 0.5
def splat(): return np.pad(thud(0.4, 90), (0, int(0.4 * SR)))[:int(0.8 * SR)] * 0.6 + sizzle(0.8) * 0.8
def eruption(): t = t_(2.0); return boom(2.0) + filt(noise(2.0), 200, 2500) * np.exp(-t * 1.5) * 0.5
def wind(d=2.2):
    t = t_(d); f = 300 + 250 * np.sin(t * 2.2); n = noise(d); y = np.zeros_like(n)
    # resonant howl: band-passed noise swept by f
    for k in range(0, len(n), 2205):
        seg = n[k:k + 2205]; fc = f[k]; y[k:k + len(seg)] = filt(seg, fc * 0.7, fc * 1.4)
    return y * env(len(y), 0.4, 0.8) * 1.4
def scream(): t = t_(0.9); f = 700 + 300 * np.sin(t * 6) - 200 * t; return np.sin(2 * np.pi * np.cumsum(f) / SR) * (0.5 + 0.5 * np.sin(t * 40)) * env(len(t), 0.05, 0.3) * 0.18
def splash(d=1.2): t = t_(d); return filt(noise(d), 300, 7000) * (np.exp(-t * 4) + 0.3 * np.exp(-t * 1.2)) * 0.7 + thud(d, 60) * 0.5
def wave_(d=2.4): t = t_(d); return filt(noise(d), 60, 2500) * env(len(t), 0.6, 1.0) * 1.0
def crumble(d=1.4):
    t = t_(d); out = filt(noise(d), 150, 3000) * np.exp(-t * 2) * 0.6
    for k in range(10):
        x = thud(0.3, 60 + rng.random() * 80); i = int(rng.random() * (d - 0.3) * SR); out[i:i + len(x)] += x * 0.4
    return out
def glass(): t = t_(0.8); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * (6 + k)) for k, f in enumerate([2400, 3300, 4100, 5200, 6100])) * 0.12 + filt(noise(0.8), 4000, 12000) * np.exp(-t * 9) * 0.4
def roll(d=2.0): t = t_(d); return (filt(noise(d), 25, 180) * 1.3 + np.sin(2 * np.pi * 38 * t) * 0.3 * (0.6 + 0.4 * np.sin(t * 9))) * env(len(t), 0.3, 0.6)
def dart(): t = t_(0.25); return filt(noise(0.25), 2000, 9000) * np.exp(-t * 16) * 0.4 + np.sin(2 * np.pi * 900 * t) * np.exp(-t * 40) * 0.3
def gong(): t = t_(2.2); return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(110, 1), (164, .6), (233, .4), (311, .25)]) * np.exp(-t * 1.6) * 0.4
def heli(d=1.6): t = t_(d); return filt(noise(d), 60, 900) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 11 * t))) * 0.6 * env(len(t), 0.2, 0.4)
FX = dict(whoosh=whoosh, swish=swish, thud=thud, boom=boom, smash=smash, tick=tick, pop=pop, bonk=bonk, boing=boing, power=power, crash=crash, metal=metal, ding=ding,
          type=typing, finale=finale, thunder=thunder, rumble=rumble, sizzle=sizzle, splat=splat, eruption=eruption, wind=wind, scream=scream, splash=splash, wave=wave_,
          crumble=crumble, glass=glass, roll=roll, dart=dart, gong=gong, heli=heli)
# ---------------- ambience bed per flavor
tt = np.arange(N) / SR
def lfo(r, ph=0): return 0.5 + 0.5 * np.sin(tt * r + ph)
if FL == 'volcano': amb = filt(noise(N / SR), 20, 140) * 0.5 * lfo(0.5) + filt(noise(N / SR), 3000, 9000) * 0.05 * (rng.random(N) > 0.995) * 6
elif FL == 'tornado': amb = filt(noise(N / SR), 200, 900) * 0.35 * lfo(0.9) + filt(noise(N / SR), 50, 300) * 0.3 * lfo(0.4, 1)
elif FL == 'tsunami': amb = filt(noise(N / SR), 80, 1500) * 0.35 * lfo(0.35) + filt(noise(N / SR), 30, 120) * 0.25
elif FL == 'tower': amb = filt(noise(N / SR), 25, 120) * 0.35 * lfo(0.6) + filt(noise(N / SR), 1500, 5000) * 0.04
else: amb = filt(noise(N / SR), 25, 200) * 0.3 * lfo(0.7) + filt(noise(N / SR), 600, 2400) * 0.05 * lfo(2.1)
amb[: int(1.8 * SR)] *= 0.5
# ---------------- music bed (per flavor: tempo, root, scale)
BPM, root = dict(volcano=(92, 38), tornado=(104, 40), tsunami=(98, 41), tower=(110, 37), temple=(100, 39))[FL] if FL in ('volcano', 'tornado', 'tsunami', 'tower', 'temple') else (96, 38)
beat = 60 / BPM; mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
mus = np.zeros(N)
def addm(x, t, g):
    i = int(t * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(x)); mus[i:j] += x[:j - i] * g
drone = (np.sin(2 * np.pi * mtof(root) * tt) + 0.5 * np.sin(2 * np.pi * mtof(root) * 1.5 * tt + np.sin(tt * 0.7))) * lfo(0.4)
mus += filt(drone, None, 320) * 0.32
def tom(f): t = t_(0.4); return np.sin(2 * np.pi * f * t * (1 - t * .5)) * np.exp(-t * 10)
def hat(): t = t_(0.05); return filt(noise(0.05), 6000, 14000) * np.exp(-t * 90) * 0.25
def stab(m): t = t_(0.9); return sum(np.sin(2 * np.pi * mtof(n) * t) for n in (m, m + 3, m + 7)) * np.exp(-t * 4) * 0.12
def pluck(m): t = t_(0.35); return (np.sin(2 * np.pi * mtof(m) * t) + 0.4 * np.sin(4 * np.pi * mtof(m) * t)) * np.exp(-t * 9) * 0.16
riff = dict(volcano=[0, 3, 7, 3, 10, 7, 3, 0], tornado=[0, 7, 3, 7, 0, 8, 7, 3], tsunami=[0, 5, 7, 10, 7, 5, 3, 0], tower=[0, 1, 5, 1, 7, 6, 5, 1], temple=[0, 3, 5, 6, 7, 6, 5, 3]).get(FL, [0, 3, 7, 3, 10, 7, 3, 0])
start = 1.8; nb = int((DUR - start) / beat) + 1
addm(filt(noise(1.8), 80, 600) * np.linspace(0, 1, int(1.8 * SR)) * 0.4, 0, 1)
roots = [0, 0, -4, -1]
for b in range(nb):
    t = start + b * beat
    if t > DUR - 1.2: break
    bar = b // 4
    if b % 4 == 0: addm(thud(0.35, 52), t, 0.9)
    if b % 4 == 2: addm(thud(0.3, 60), t, 0.6)
    if b % 2 == 1: addm(tom(120), t, 0.5); addm(tom(85), t + beat / 2, 0.45)
    if bar >= 2: addm(hat(), t + beat / 2, 1.0)
    if bar >= 4 and b % 4 == 3: addm(tom(150), t + beat * 0.75, 0.4)
    if b % 8 == 0: addm(stab(root + 12 + roots[(b // 8) % 4]), t, 1.0)
    if bar >= 2: addm(pluck(root + 24 + roots[(b // 8) % 4] + riff[b % 8]), t, 1.0); addm(pluck(root + 24 + roots[(b // 8) % 4] + riff[(b + 3) % 8]), t + beat / 2, 0.6)
fo = int((DUR - 1.2) * SR); mus[fo:] *= np.linspace(1, 0, N - fo)
for e in spec['events']:
    name, t, g = e[0], e[1], e[2]; pan = e[3] if len(e) > 3 else 0.0
    put(FX[name](), t, g * 0.55, pan * 0.6)
amb[fo:] *= np.linspace(1, 0.3, N - fo)
L += mus * 0.30 + amb * 0.22; R += mus * 0.30 + amb * 0.22
mix = np.stack([L, R], 1)[: int(SR * DUR)]
mix /= max(1e-9, np.abs(mix).max()) / 0.89
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote', sys.argv[2], f'{DUR}s', FL)
