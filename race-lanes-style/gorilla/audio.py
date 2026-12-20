"""Synthesize the music bed + SFX for the ogre race short from events.json.
Usage: python3 audio.py events.json out.wav"""
import sys, json, numpy as np

SR = 44100
spec = json.load(open(sys.argv[1])); DUR = spec['duration']; N = int(SR * (DUR + 1))
rng = np.random.default_rng(3)
L = np.zeros(N); R = np.zeros(N)

def t_(d): return np.arange(int(SR * d)) / SR
def noise(d): return rng.standard_normal(int(SR * d))
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))
def put(x, t, g=1.0, pan=0.0):
    i = int(t * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(x)); L[i:j] += x[:j - i] * g * (1 - pan) ; R[i:j] += x[:j - i] * g * (1 + pan)

# ---------------- SFX
def whoosh(d=0.4): n = noise(d); return filt(n, 400, 3500) * np.sin(np.linspace(0, np.pi, len(n))) ** 2 * 0.6
def thud(d=0.45, f=70):
    t = t_(d); return np.sin(2 * np.pi * f * t * (1 - t * .8)) * np.exp(-t * 9) + filt(noise(d), None, 600) * np.exp(-t * 20) * 0.6
def smash():
    t = t_(1.4); return thud(1.4, 55) * 1.1 + filt(noise(1.4), 700, 8000) * np.exp(-t * 5) * 0.6
def roar(d=1.0):
    t = t_(d); f = 95 + 20 * np.sin(t * 9)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    g = filt(saw + 0.6 * filt(noise(d), 200, 1500), 80, 1400)
    return g * np.minimum(1, t * 12) * np.minimum(1, (d - t) * 5) * 0.7
def tick(): t = t_(0.06); return np.sin(2 * np.pi * 1500 * t) * np.exp(-t * 80) * 0.5
def pop(): t = t_(0.15); return np.sin(2 * np.pi * (600 * t + 2500 * t * t)) * np.exp(-t * 30)
def bonk():
    t = t_(0.4); return (np.sin(2 * np.pi * 420 * t) + .5 * np.sin(2 * np.pi * 1130 * t)) * np.exp(-t * 14) * .6 + thud(0.4, 110) * .6
def boing():
    t = t_(0.6); return np.sin(2 * np.pi * (180 * t + 400 * np.sin(t * 12) * 0.05 + 300 * t * t)) * np.exp(-t * 4) * 0.5
def power():
    t = t_(1.2); f = 200 * 2 ** (t * 2.5)
    s = sum(np.sin(2 * np.pi * np.cumsum(f * k) / SR) / k for k in (1, 2, 3)) * np.minimum(1, t * 3) * 0.35
    s[-int(.25 * SR):] *= np.linspace(1, 0, int(.25 * SR))
    return s + np.pad(thud(0.8, 50), (int(0.6 * SR), 0))[:len(s)] * 0.9
def ice():
    t = t_(0.9); return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(1760, 1), (2637, .6), (3520, .4)]) * np.exp(-t * 5) * .3 + filt(noise(0.9), 3000, 12000) * np.exp(-t * 9) * .3
def crash():
    t = t_(0.7); return filt(noise(0.7), 300, 5000) * np.exp(-t * 7) * 0.6 + thud(0.7, 120) * 0.4
def ding():
    t = t_(1.2); return sum(np.sin(2 * np.pi * f * t) * a for f, a in [(1318, 1), (1976, .5), (2637, .3)]) * np.exp(-t * 3) * 0.35
def typing():
    out = np.zeros(int(SR * 0.6))
    for k in range(6): i = int(k * 0.09 * SR); x = tick(); out[i:i + len(x)] += x
    return out
def finale():
    t = t_(2.0); chord = sum(np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t) for f in (220, 277.2, 329.6, 440))
    return thud(2.0, 45) * 1.2 + chord * np.exp(-t * 1.2) * 0.12 * np.minimum(1, t * 30)
def thunder():
    t = t_(2.5); return filt(noise(2.5), 30, 700) * (np.exp(-t * 2.2) + 0.6 * np.exp(-((t - 0.25) ** 2) * 40)) * 1.3 + filt(noise(2.5), 1500, 7000) * np.exp(-t * 14) * 0.4
def pound():
    out = np.zeros(int(SR * 1.0))
    for k in range(8): i = int(k * 0.11 * SR); x = thud(0.25, 85 + (k % 2) * 15); out[i:i + len(x)] += x[:len(out) - i] * 0.9
    return out
def heartbeat():
    out = np.zeros(int(SR * 0.8)); a = thud(0.3, 48); out[:len(a)] += a; i = int(0.22 * SR); out[i:i + len(a)] += a[:len(out) - i] * 0.7; return out
FX = dict(thunder=thunder, pound=pound, heartbeat=heartbeat, whoosh=whoosh, thud=thud, smash=smash, roar=roar, tick=tick, pop=pop, bonk=bonk, boing=boing, power=power, ice=ice, crash=crash, ding=ding, type=typing, finale=finale)

# ---------------- music bed: dark 96 BPM pulse - low drone, heartbeat, tribal toms, tense minor stabs
BPM = 96; beat = 60 / BPM
mtof = lambda m: 440 * 2 ** ((m - 69) / 12)
mus = np.zeros(N)
def addm(x, t, g):
    i = int(t * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(x)); mus[i:j] += x[:j - i] * g
tt = np.arange(N) / SR
drone = (np.sin(2 * np.pi * mtof(38) * tt) + 0.5 * np.sin(2 * np.pi * mtof(38) * 1.5 * tt + np.sin(tt * 0.7))) * (0.5 + 0.5 * np.sin(tt * 0.4))
mus += filt(drone, None, 300) * 0.35 + filt(noise(N / SR), 60, 400) * 0.06
def tom(f): t = t_(0.4); return np.sin(2 * np.pi * f * t * (1 - t * .5)) * np.exp(-t * 10)
def stab(m): t = t_(0.9); return sum(np.sin(2 * np.pi * mtof(n) * t) for n in (m, m + 3, m + 6)) * np.exp(-t * 4) * 0.12
start = 1.8; nb = int((DUR - start) / beat) + 1
addm(filt(noise(1.8), 80, 600) * np.linspace(0, 1, int(1.8 * SR)) * 0.4, 0, 1)
roots = [50, 50, 46, 49]
for b in range(nb):
    t = start + b * beat
    if t > DUR - 0.3: break
    bar = b // 4
    if b % 4 == 0: addm(heartbeat(), t, 0.9)
    if b % 2 == 1: addm(tom(110), t, 0.6); addm(tom(80), t + beat / 2, 0.5)
    if bar >= 2 and b % 4 == 3: addm(tom(140), t + beat * 0.75, 0.45)
    if b % 8 == 0: addm(stab(roots[(b // 8) % 4] + 12), t, 1.0)
fo = int((DUR - 0.4) * SR); mus[fo:] *= np.linspace(1, 0, N - fo) if N - fo > 0 else 1

for e in spec['events']:
    name, t, g = e[0], e[1], e[2]; pan = e[3] if len(e) > 3 else 0.0
    put(FX[name](), t, g * 0.55, pan * 0.6)
L += mus * 0.32; R += mus * 0.32
mix = np.stack([L, R], 1)[: int(SR * DUR)]
mix /= max(1e-9, np.abs(mix).max()) / 0.85
import wave
with wave.open(sys.argv[2], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote', sys.argv[2], f'{DUR}s')
