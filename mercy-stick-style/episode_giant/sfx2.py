"""SFX bed for "WHO CAN BEAT THE GIANT?" (music comes from the user's own track, mixed separately, low).
Usage: python3 sfx.py out.wav — times follow engine2d/giant2.js (action cut v2)."""
import sys, wave, numpy as np

SR = 44100; DUR = 28.0; N = int(SR * DUR)
rng = np.random.default_rng(22)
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
    j = min(N, i + len(x)); L[i:j] += x[:j - i] * g * (1 - pan); R[i:j] += x[:j - i] * g * (1 + pan)
def sweep(f0, f1, d, k=6): t = t_(d); f = f1 + (f0 - f1) * np.exp(-t * k); return np.sin(2 * np.pi * np.cumsum(f) / SR), t

def roar(d=1.4, g=1.0, pitch=1.0):  # growl: low saw-ish buzz with AM rumble + breathy noise, swelling then fading
    t = t_(d); f = (70 + 25 * np.sin(np.pi * t / d)) * pitch * (1 + 0.04 * np.sin(2 * np.pi * 7 * t))
    ph = 2 * np.pi * np.cumsum(f) / SR
    buzz = sum(np.sin(k * ph) / k for k in range(1, 14)) * (0.6 + 0.4 * np.sin(2 * np.pi * 23 * t))
    breath = filt(noise(d), lo=300, hi=2500)
    e = np.minimum(1, t / 0.12) * np.clip((d - t) / (d * 0.55), 0, 1)
    return np.tanh((filt(buzz, hi=1800) * 0.7 + breath * 0.5) * 1.8) * e * g
def snap(g=0.8): t = t_(0.35); return (filt(noise(0.35), lo=1500) * np.exp(-t * 40) + filt(noise(0.35), lo=200, hi=900) * np.exp(-t * 18) * 0.8) * g
def thud(g=1.0): s, t = sweep(160, 45, 0.6, 18); return (s * np.exp(-t * 7) + filt(noise(0.6), hi=400) * np.exp(-t * 10) * 0.6) * g
def whoosh(d=0.4, g=0.3): t = t_(d); return filt(noise(d), lo=400, hi=3500) * np.sin(np.pi * t / d) ** 2 * g
def scrape(d=0.25, g=0.25): t = t_(d); return filt(noise(d), lo=1800, hi=6000) * (0.5 + 0.5 * np.sin(2 * np.pi * 30 * t)) * np.exp(-t * 6) * g
def boom(g=1.0): s, t = sweep(90, 30, 2.4, 6); return (s * np.exp(-t * 1.6) + filt(noise(2.4), hi=500) * np.exp(-t * 3) * 0.5) * g
def shimmer(d=2.5, g=0.12):
    t = t_(d); s = sum(np.sin(2 * np.pi * 440 * 2 ** ((n - 69) / 12) * t + rng.random() * 6) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + rng.random() * 4) * t)) for n in (87, 91, 94, 98, 99, 103))
    return s * np.minimum(1, t / 0.6) * np.clip((d - t) / 1.0, 0, 1) * g
def pop(g=0.4, f0=600): s, t = sweep(f0 + 900, f0, 0.12, 40); return s * np.exp(-t * 30) * g
def stamp(g=1.0): s, t = sweep(230, 70, 0.8, 30); return (s * np.exp(-t * 7) + filt(noise(0.8), lo=1500) * np.exp(-t * 25) * 0.6) * g
def heart_hit(g=0.4): s, t = sweep(500, 180, 0.25, 12); return np.sign(s) * np.exp(-t * 14) * g * 0.5
def purr(d=3.0, g=0.18): t = t_(d); return filt(noise(d), hi=300) * (0.5 + 0.5 * np.sin(2 * np.pi * 24 * t)) * np.minimum(1, t / 0.5) * np.clip((d - t) / 0.8, 0, 1) * g
def riser(d, g=0.3):
    t = t_(d); n = noise(d); o = np.zeros(len(t)); sg = int(SR * 0.05)
    for i in range(0, len(t), sg): u = i / len(t); o[i:i + sg] = filt(n[i:i + sg], lo=300 + 5000 * u ** 2, hi=1200 + 9000 * u ** 2)
    return o * (t / d) ** 2 * g
def step(g=0.15): t = t_(0.12); return filt(noise(0.12), lo=200, hi=1800) * np.exp(-t * 40) * g
def ding(g=0.25, n=88): t = t_(1.2); f = 440 * 2 ** ((n - 69) / 12); return (np.sin(2 * np.pi * f * t) + 0.4 * np.sin(2 * np.pi * f * 2.76 * t)) * np.exp(-t * 3) * g

def clang(g=0.8):
    t = t_(1.2); s = sum(np.sin(2 * np.pi * f * t) * a * np.exp(-t * d) for f, a, d in [(820, 1, 4), (1370, .6, 5), (2210, .4, 7), (3120, .25, 9)])
    return (s + filt(noise(1.2), lo=3000) * np.exp(-t * 40) * 0.5) * g
def crumble(d=1.0, g=0.7):
    o = filt(noise(d), lo=150, hi=2500) * np.exp(-t_(d) * 4) * 0.6
    for _ in range(18):
        i = int(rng.random() * d * 0.8 * SR); x = thud(0.25 + rng.random() * 0.3)[: int(SR * 0.2)]; o[i:i + len(x)] += x[:len(o) - i]
    return o * g
def laugh(d=2.2, g=0.6):  # deep "HA HA HA": voiced bursts with a formant
    t = t_(d); o = np.zeros(len(t))
    for k in range(int(d / 0.28)):
        i = int(k * 0.28 * SR); tt = t_(0.2); f = 95 - k * 2
        ph = 2 * np.pi * f * tt; v = sum(np.sin(n * ph) / n for n in range(1, 16))
        v = filt(v, lo=300, hi=1100) * 1.5 + filt(v, hi=300)
        o[i:i + len(tt)] += (v * np.minimum(1, tt / 0.02) * np.exp(-tt * 9))[:len(o) - i]
    return np.tanh(o * 1.5) * g
def tink(g=0.5): t = t_(0.8); return (np.sin(2 * np.pi * 2600 * t) + 0.5 * np.sin(2 * np.pi * 4100 * t)) * np.exp(-t * 8) * g

def tink(g=0.3): t = t_(0.4); return sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 14) for f in (2400, 3700)) * g
def splat(g=0.35): t = t_(0.25); return filt(noise(0.25), lo=300, hi=2200) * np.exp(-t * 22) * g
def crack(g=0.7): t = t_(0.5); return (filt(noise(0.5), lo=900) * np.exp(-t * 30) + filt(noise(0.5), lo=80, hi=600) * np.exp(-t * 9)) * g
def ko_hit(g=0.9): s, t = sweep(1400, 300, 0.5, 20); return (np.sin(2 * np.pi * np.cumsum(np.full(len(t), 1)) * 0) + s * np.exp(-t * 6) * 0.6 + clang(0.6)[:len(t)]) * g

EV = [ # (t, kind, gain, pan)  — mirrors window.EVENTS in giant2.js
 (0.25,'stomp',1.0,0),(2.2,'clang',0.9,-.1),(2.75,'hit',0.9,-.2),(3.3,'land',0.7,-.6),(4.55,'shatter',0.7,0),(5.45,'smash',1.0,.4),(6.0,'land',0.6,.6),
 (7.95,'tok',0.3,0),(8.12,'tok',0.3,0),(9.05,'whoosh',0.6,-.4),(9.75,'land',0.8,-.5),(10.75,'quake',1.1,0),(11.35,'land',0.7,0),(12.55,'land',0.6,0),(12.82,'stomp',0.8,.1),
 (13.4,'clang',0.6,0),(13.62,'tink',0.3,0),(13.77,'tink',0.3,0),(13.92,'tink',0.3,0),(14.45,'hit',1.0,0),(14.95,'land',0.6,-.2),(16.35,'block',1.2,0),(17.85,'quake',1.0,-.2),(19.5,'ko',1.0,0),(20.8,'fall',1.3,.3)]
for t0, k, g, pan in EV:
    if k == 'stomp': put(thud(1.0 * g), t0, 1, pan); put(crumble(0.6, 0.3 * g), t0 + 0.02, 1, pan)
    if k == 'clang': put(clang(0.8 * g), t0, 1, pan); put(snap(0.4 * g), t0 + 0.01, 1, pan)
    if k == 'hit': put(thud(0.8 * g), t0, 1, pan); put(splat(0.5 * g), t0 + 0.02, 1, pan); put(whoosh(0.35, 0.3), t0 - 0.2, 1, pan)
    if k == 'land': put(thud(0.5 * g), t0, 1, pan); put(crumble(0.4, 0.2 * g), t0, 1, pan)
    if k == 'shatter': put(crack(0.6 * g), t0, 1, pan); put(crumble(0.6, 0.4 * g), t0 + 0.02, 1, pan)
    if k == 'smash': put(boom(0.7 * g), t0, 1, pan); put(crumble(1.2, 0.8 * g), t0, 1, pan); put(whoosh(0.45, 0.4), t0 - 0.35, 1, pan); put(splat(0.3), t0 + 0.05, 1, pan)
    if k == 'tok': put(thud(0.2 * g)[: int(SR * 0.1)], t0, 1, pan)
    if k == 'whoosh': put(whoosh(0.5, 0.5 * g), t0, 1, pan)
    if k == 'tink': put(tink(g), t0, 1, pan)
    if k == 'quake': put(boom(0.9 * g), t0, 1, pan); put(crack(0.6 * g), t0, 1, pan); put(crumble(1.0, 0.6 * g), t0 + 0.03, 1, pan); put(whoosh(0.45, 0.35), t0 - 0.35, 1, pan)
    if k == 'block': put(crack(1.0 * g), t0, 1, pan); put(boom(0.8 * g), t0, 1, pan); put(crumble(1.4, 0.7 * g), t0 + 0.02, 1, pan)
    if k == 'ko': put(clang(0.9 * g), t0, 1, pan); put(crack(0.5 * g), t0, 1, pan); put(stamp(0.8), t0 + 0.05, 1, 0)
    if k == 'fall': put(boom(1.2 * g), t0, 1, pan); put(crumble(1.8, 0.8 * g), t0 + 0.02, 1, pan)
# voices / sweeteners
put(roar(1.0, 0.8), 0.27); put(roar(0.8, 0.6, 1.1), 4.75); put(laugh(0.6, 0.55), 8.5); put(laugh(0.5, 0.4), 12.4); put(roar(1.2, 0.8, 0.9), 15.15); put(roar(0.7, 0.6, 1.25), 16.42); put(roar(0.6, 0.5, 1.3), 17.75)
for t0 in (1.25, 1.42, 1.59, 1.76, 6.3, 6.45, 6.6, 10.1, 10.3, 10.5, 11.55, 11.7, 14.95, 15.1, 15.25): put(step(0.18), t0)
for t0 in (2.05, 14.35, 16.1, 19.25): put(whoosh(0.3, 0.35), t0)
for i in range(6): put(whoosh(0.12, 0.12), 3.75 + i * 0.09)
put(riser(1.4, 0.3), 14.95); put(shimmer(3.0, 0.14), 15.9); put(shimmer(2.5, 0.12), 20.9)
for t0 in (2.75, 5.45, 9.05, 10.75, 12.5, 13.4, 13.95, 14.45): put(heart_hit(0.4), t0 + 0.02)
put(ding(0.3, 88), 20.85); put(ding(0.22, 95), 20.95)
put(pop(0.35), 25.5); put(pop(0.3, 800), 25.6)
for t0 in [c.t for c in []]: pass
for t0 in (2.3, 3.8, 6.4, 9.9, 12.9, 14.9, 16.3, 18.5, 21.2, 23.2, 25.4): put(pop(0.12, 900), t0)
mx = max(np.abs(L).max(), np.abs(R).max()); st = np.stack([L, R], 1) / mx * 0.89
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((st * 32767).astype('<i2').tobytes())
print('ok', sys.argv[1])
