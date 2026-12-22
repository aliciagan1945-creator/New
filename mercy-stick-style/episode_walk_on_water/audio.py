"""Original music + SFX for "WHO CAN WALK ON THE WATER?" (no voiceover). 140 BPM, 28 s, loops.
Usage: python3 audio.py out.wav
Times follow engine2d/episode.js: cards 0/3.2/6.8/10.4/13.4/15.6/18.8/22.4/25.4, Jesus lands 17.4, GRACE 23.0."""
import sys, wave, numpy as np

SR = 44100; DUR = 28.0; N = int(SR * DUR)
rng = np.random.default_rng(14)
L = np.zeros(N); R = np.zeros(N)
B = 60 / 140  # one beat

def t_(d): return np.arange(int(SR * d)) / SR
def noise(d): return rng.standard_normal(int(SR * d))
def filt(x, lo=None, hi=None):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    if hi: X *= 1 / (1 + (f / hi) ** 4)
    if lo: X *= 1 - 1 / (1 + (f / lo) ** 4)
    return np.fft.irfft(X, len(x))
def put(x, t, g=1.0, pan=0.0, wrap=True):
    i = int(t * SR) % N if wrap else int(t * SR)
    if i >= N or i < 0: return
    j = min(N, i + len(x)); L[i:j] += x[:j - i] * g * (1 - pan); R[i:j] += x[:j - i] * g * (1 + pan)
    if wrap and i + len(x) > N:  # tails wrap to the start, so the loop is seamless
        r = x[j - i:][: N]; L[:len(r)] += r * g * (1 - pan); R[:len(r)] += r * g * (1 + pan)
def env(t, a, d): return np.minimum(1, t / max(a, 1e-3)) * np.minimum(1, np.maximum(0, (t[-1] - t) / max(d, 1e-3)))
def hz(n): return 440 * 2 ** ((n - 69) / 12)

# ---------------- instruments
def kick(g=1.0):
    t = t_(0.45); f = 48 + 120 * np.exp(-t * 32)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 7) * g + filt(noise(0.45), lo=2000) * np.exp(-t * 90) * 0.15
def b808(n, d, g=0.6):
    t = t_(d); f = hz(n) * (1 + 0.5 * np.exp(-t * 40))
    s = np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t * 1.2) * env(t, 0.003, 0.05)
    return s * g
def clap(g=0.5):
    t = t_(0.3); n = filt(noise(0.3), lo=900, hi=6000)
    e = sum(np.exp(-np.maximum(0, t - o) * 60) * (t >= o) for o in (0, 0.011, 0.022)) * 0.6 + np.exp(-t * 14) * 0.5
    return n * e * g
def hat(g=0.18, open_=False):
    d = 0.25 if open_ else 0.06; t = t_(d)
    return filt(noise(d), lo=7000) * np.exp(-t * (14 if open_ else 70)) * g
def pluck(n, d=0.5, g=0.16):
    t = t_(d); f = hz(n)
    s = sum(np.sin(2 * np.pi * f * k * t) * a * np.exp(-t * (6 + 3 * k)) for k, a in [(1, 1), (2, .5), (3, .3), (4, .15)])
    return s * np.minimum(1, t * 600) * g
def piano(n, d=2.2, g=0.13):
    t = t_(d); f = hz(n)
    s = sum(np.sin(2 * np.pi * f * k * t) * a * np.exp(-t * (1.8 + k)) for k, a in [(1, 1), (2, .45), (3, .2), (4, .08)])
    return s * np.minimum(1, t * 300) * g
def pad(notes, d, g=0.05, bright=1.0):
    t = t_(d); s = np.zeros(len(t))
    for n in notes:
        for det in (-1, 0, 1):
            f = hz(n) * (1 + det * 0.0045)
            ph = 2 * np.pi * f * t + rng.random() * 6
            s += np.sin(ph) + 0.3 * bright * np.sin(2 * ph) + 0.12 * bright * np.sin(3 * ph)
    return s * env(t, min(0.4, d * 0.3), min(0.5, d * 0.3)) * g
def choir(notes, d, g=0.05):  # vowel-ish "ah": saw-like stack through two formant bands
    t = t_(d); s = np.zeros(len(t))
    for n in notes:
        for det in (-1, 0, 1):
            f = hz(n) * (1 + det * 0.006) * (1 + 0.004 * np.sin(2 * np.pi * 5.2 * t + det))
            ph = 2 * np.pi * np.cumsum(f) / SR
            s += sum(np.sin(k * ph) / k for k in range(1, 9))
    s = filt(s, lo=500, hi=1300) * 1.4 + filt(s, lo=2400, hi=3200) * 0.5
    return s * env(t, d * 0.35, d * 0.3) * g
def riser(d, g=0.25):
    t = t_(d); n = noise(d); out = np.zeros(len(t)); seg = int(SR * 0.05)
    for i in range(0, len(t), seg):
        u = i / len(t); out[i:i + seg] = filt(n[i:i + seg], lo=300 + 5000 * u ** 2, hi=1200 + 9000 * u ** 2)
    return out * (t / d) ** 2 * g
def boom(g=1.0):
    t = t_(2.4); f = 30 + 60 * np.exp(-t * 6)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 1.6) + filt(noise(2.4), hi=500) * np.exp(-t * 3) * 0.5) * g
def shimmer(d=2.5, g=0.05):
    t = t_(d); s = np.zeros(len(t))
    for n in (87, 91, 94, 98, 99, 103):
        s += np.sin(2 * np.pi * hz(n) * t + rng.random() * 6) * (0.5 + 0.5 * np.sin(2 * np.pi * (3 + rng.random() * 4) * t))
    return s * env(t, 0.6, 1.0) * g
def whoosh(d=0.35, g=0.12):
    t = t_(d); u = t / d
    return filt(noise(d), lo=400, hi=3500) * np.sin(np.pi * u) ** 2 * g
def pop(g=0.3, f0=600):
    t = t_(0.12); f = f0 + 900 * np.exp(-t * 40)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 30) * g
def splash(size=1.0):
    d = 0.9 * size + 0.3; t = t_(d)
    body = filt(noise(d), lo=250, hi=5000) * np.exp(-t * (5 / size)) * 0.6
    plop = np.sin(2 * np.pi * np.cumsum(180 + 500 * np.exp(-t * 25)) / SR) * np.exp(-t * 18) * 0.5
    drops = np.zeros(len(t))
    for _ in range(int(14 * size)):
        o = rng.random() * d * 0.8; i = int(o * SR); tt = t_(0.05)
        x = np.sin(2 * np.pi * (1400 + rng.random() * 1800) * tt) * np.exp(-tt * 90); drops[i:i + len(x)] += x[:len(drops) - i] * 0.15
    return (body + plop + drops) * min(1.0, 0.55 + 0.35 * size)
def step_water(g=0.2):
    t = t_(0.18); return (filt(noise(0.18), lo=600, hi=4000) * np.exp(-t * 30) + np.sin(2 * np.pi * np.cumsum(300 + 400 * np.exp(-t * 50)) / SR) * np.exp(-t * 35) * 0.5) * g
def stamp(g=0.9):
    t = t_(0.8); return (np.sin(2 * np.pi * np.cumsum(70 + 160 * np.exp(-t * 30)) / SR) * np.exp(-t * 7) + filt(noise(0.8), lo=1500) * np.exp(-t * 25) * 0.6) * g
def buzz(g=0.12):
    t = t_(0.5); return np.sign(np.sin(2 * np.pi * 110 * t)) * filt(np.ones(len(t)), hi=None) * np.exp(-t * 4) * g

# ---------------- music
# Section A (0-10.4) C minor groove: Cm Ab Eb Bb; B (10.4-13.4) filter-down + riser; C (13.4-15.6) drop: piano + heart pad;
# D (15.6-18.8) choir swell, Eb major; E (18.8-28) full uplifting groove: Eb Bb Cm Ab, lead melody; tail loops back.
chA = [[48, 55, 60, 63], [44, 51, 60, 63], [51, 55, 58, 63], [46, 53, 58, 62]]
chE = [[51, 55, 58, 63], [46, 53, 58, 62], [48, 55, 60, 63], [44, 51, 56, 60]]
bar = 4 * B
def groove(t0, t1, chords, lead=None, energy=1.0):
    bt = t0; k = 0
    while bt < t1 - 1e-6:
        b = int(round((bt - t0) / B)); ch = chords[(b // 4) % 4]
        if b % 4 == 0:
            put(pad(ch, min(bar, t1 - bt) + 0.2, 0.035 * energy), bt, 1, (-0.15, 0.15)[(b // 4) % 2])
            put(b808(ch[0] - 12, min(bar * 0.75, t1 - bt), 0.42), bt)
        if b % 4 == 2.0: pass
        put(kick(0.9), bt) if b % 2 == 0 else None
        if b % 4 in (1, 3): put(clap(0.4 * energy), bt, 1)
        for h in range(4 if energy > 0.8 else 2):
            put(hat(0.11 if h % 2 else 0.15, open_=(h == 3 and b % 4 == 3)), bt + h * B / (4 if energy > 0.8 else 2), 1, 0.3)
        # plucked arpeggio on 8ths
        for e in range(2):
            n = ch[(b * 2 + e) % 4] + 12
            put(pluck(n, 0.45, 0.09 * energy), bt + e * B / 2, 1, -0.3 if e else 0.3)
        bt += B; k += 1
    if lead:
        for (tb, n, d) in lead: put(pluck(n, d * B + 0.3, 0.15), t0 + tb * B, 1, 0.0); put(pluck(n + 12, d * B + 0.2, 0.04), t0 + tb * B, 1, 0.0)

groove(0.0, 10.4, chA, energy=0.85)
leadA = [(0, 72, 1), (1, 75, 1), (2, 74, .5), (2.5, 72, 1.5), (8, 72, 1), (9, 75, 1), (10, 77, .5), (10.5, 75, 1.5)]
for rep in range(3):
    for (tb, n, d) in leadA: put(pluck(n, d * B + 0.3, 0.13), rep * 16 * B + tb * B, 1, 0.1)
# B: sinking - pad + slow kicks, riser into the drop
put(pad([48, 55, 60, 63], 3.2, 0.05), 10.4); put(b808(36, 3.0, 0.5), 10.4)
for i in range(4): put(kick(0.8), 10.4 + i * 2 * B)
put(riser(2.9, 0.22), 10.5)
# C: drop - near silence: soft piano and a heartbeat
for i, n in enumerate([60, 63, 67, 72, 67]): put(piano(n, 2.4, 0.12), 13.45 + i * B, 1, (-0.2, 0.2)[i % 2])
def heart(g=0.6):
    t = t_(0.7); b = lambda tt: np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 18) * (tt >= 0)
    return (b(t) + 0.7 * b(t - 0.22)) * g
for tt in (13.6, 14.5, 15.3): put(heart(0.7), tt)
put(riser(0.8, 0.15), 14.8)
# D: Jesus came down - choir swell + shimmer, landing boom
put(choir([51, 58, 63, 67, 70], 3.4, 0.05), 15.55)
put(pad([39, 51, 58, 63, 67], 3.4, 0.05, 1.3), 15.55)
put(shimmer(3.0, 0.045), 15.7); put(boom(0.9), 15.6); put(boom(1.1), 17.4)
for i, n in enumerate([75, 79, 82, 87]): put(piano(n, 2.0, 0.09), 15.7 + i * B * 0.5, 1, 0.2)
put(riser(1.3, 0.2), 17.5)
# E: grace groove (bars from 18.8)
groove(18.8, 28.0, chE, energy=1.0)
leadE = [(0, 75, 1), (1, 77, 1), (2, 79, 1.5), (4, 82, 1), (5, 79, 1), (6, 77, 1.5), (8, 75, 1), (9, 79, 1), (10, 84, 1.5), (12, 82, 1), (13, 79, 1), (14, 80, 1.5)]
for rep in range(2):
    for (tb, n, d) in leadE:
        t0 = 18.8 + rep * 16 * B + tb * B
        if t0 < 27.9: put(pluck(n, d * B + 0.35, 0.15), t0, 1, 0.05); put(pluck(n + 12, d * B + 0.25, 0.045), t0, 1, -0.1)
put(choir([63, 67, 70, 75], 5.0, 0.03), 23.0)

# ---------------- SFX (times match episode.js)
for tc in (3.2, 6.8, 10.4, 13.4, 15.6, 18.8, 22.4, 25.4): put(whoosh(0.3, 0.1), tc - 0.2, 1, 0)
for tt, x, sz in [(4.35, 174, 0.7), (5.35, 192, 0.8), (6.35, 210, 0.9), (10.5, 210, 0.8), (11.55, 512, 1.4), (20.4, 214, 0.7), (20.85, 214, 1.0), (22.4, 510, 1.0)]:
    put(splash(sz), tt, 0.9, (x - 360) / 500)
for tt in (4.35, 5.35, 6.35): put(pop(0.16, 900), tt + 0.02, 1, -0.4)  # counter ticks
put(buzz(0.07), 8.7, 1, 0.4)                                                # anxious counter shake (stays 0)
for tt in (7.95, 8.5): put(step_water(0.12), tt, 1, 0.3)
put(pop(0.35, 500), 17.5)                                                   # JESUS label pops in
put(pop(0.3, 700), 20.9, 1, -0.3); put(shimmer(1.0, 0.03), 20.9, 1, -0.3)  # LIFTED
put(pop(0.3, 800), 22.3, 1, 0.3); put(shimmer(1.0, 0.03), 22.3, 1, 0.3)    # SAVED
put(stamp(0.9), 23.0)                                                       # GRACE
for k in range(26):  # light water steps while the three walk
    tt = 23.4 + k * 0.43
    if tt < 27.7: put(step_water(0.07), tt, 1, ((k % 3) - 1) * 0.5)

# ---------------- master
mix = np.stack([L, R], 1)
mix = filt(mix[:, 0], lo=28)[:, None] * np.array([1, 0]) + filt(mix[:, 1], lo=28)[:, None] * np.array([0, 1])
mix = np.tanh(mix * 1.6) / np.tanh(1.6)
mix /= np.max(np.abs(mix)) * 1.02
out = (mix * 32767).astype(np.int16)
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(out.tobytes())
print('wrote', sys.argv[1], f'{N / SR:.1f}s')
