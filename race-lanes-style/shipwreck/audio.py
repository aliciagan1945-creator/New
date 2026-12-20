"""Music + SFX for the frozen shipwreck short (no voiceover).
Usage: python3 audio.py out.wav
Times follow T in ship.js: hook 0, day1 4.2, day3 12.4, day7 21.2, rescue 30.4, end 37.2, total 40 s."""
import sys, wave, numpy as np

SR = 44100; DUR = 40.0; N = int(SR * (DUR + 0.5))
rng = np.random.default_rng(7)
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
    if i >= N: return
    if i < 0: x = x[-i:]; i = 0
    j = min(N, i + len(x)); L[i:j] += x[:j - i] * g * (1 - pan); R[i:j] += x[:j - i] * g * (1 + pan)
def env(t, a, d): return np.minimum(1, t / max(a, 1e-3)) * np.minimum(1, np.maximum(0, (t[-1] - t) / max(d, 1e-3)))
def hz(n): return 440 * 2 ** ((n - 69) / 12)

# ---------------- music
def pad(notes, d, g=0.06):
    t = t_(d); s = np.zeros(len(t))
    for n in notes:
        for det in (-0.12, 0.0, 0.13):
            f = hz(n + det * 0.1) * (1 + det * 0.004)
            s += np.sin(2 * np.pi * f * t + rng.random() * 6) + 0.25 * np.sin(4 * np.pi * f * t)
    return s * env(t, d * 0.35, d * 0.35) * g
def piano(n, d=2.5, g=0.16):
    t = t_(d); f = hz(n)
    s = sum(np.sin(2 * np.pi * f * k * t) * a * np.exp(-t * (2.2 + k)) for k, a in [(1, 1), (2, .45), (3, .2), (4, .08)])
    return s * np.minimum(1, t * 300) * g
def bell(n, d=3.0, g=0.08):
    t = t_(d); f = hz(n)
    return sum(np.sin(2 * np.pi * f * k * t) * a for k, a in [(1, 1), (2.76, .4), (5.4, .2)]) * np.exp(-t * 1.6) * np.minimum(1, t * 400) * g
def heartbeat():
    t = t_(0.7); b = lambda tt: np.sin(2 * np.pi * 52 * tt) * np.exp(-tt * 18) * (tt >= 0)
    return (b(t) + 0.7 * b(t - 0.22)) * 0.9

# cold bed: D minor -> Bb -> Gm -> A, slow, under the whole film until the rescue
prog = [[50, 57, 62, 65], [46, 53, 62, 65], [43, 55, 58, 62], [45, 52, 61, 64]]
ct = 0.0; k = 0
while ct < 30.4:
    d = 4.4; put(pad(prog[k % 4], d + 1.2, 0.05 if ct < 21.2 else 0.04), ct, 1.0, (-0.2, 0.2)[k % 2]); ct += d; k += 1
# sparse piano motif (music-box feel), thins out as the cold sets in
motif = [74, 72, 69, 72, 70, 69, 65, 69]
for i, tt in enumerate(np.arange(1.0, 21.0, 1.1)):
    if 4.0 < tt < 4.6 or 12.2 < tt < 12.9: continue
    if tt > 12.4 and i % 2: continue
    put(piano(motif[i % len(motif)], 2.4, 0.13), tt, 1.0, 0.25 if i % 2 else -0.25)
# day 7: low drone + heartbeat
t = t_(9.4); drone = (np.sin(2 * np.pi * 36.7 * t) + 0.5 * np.sin(2 * np.pi * 73.4 * t * 1.003)) * env(t, 2.0, 1.0) * 0.12
put(drone, 21.2)
tt = 21.6; per = 1.05
while tt < 29.2:
    put(heartbeat(), tt, 0.55 if 24.0 < tt < 28.0 else 0.35); per = 0.62 if 24.0 < tt < 28.0 else 0.9; tt += per
# rescue: hopeful swell, D major lift, rising bells
for tt, ch in [(30.4, [50, 57, 62, 66, 69]), (32.8, [55, 62, 67, 71, 74]), (34.8, [50, 57, 62, 66, 69, 74]), (36.8, [55, 59, 62, 67, 71, 74])]:
    put(pad(ch, 3.6 if tt < 36 else 3.4, 0.06), tt - 0.2)
for i, n in enumerate([69, 71, 74, 78, 81, 78, 74, 81]):
    put(bell(n, 2.6, 0.09), 34.8 + i * 0.3, 1.0, (-0.3, 0.3)[i % 2])
put(pad([38, 50, 57, 62, 66], 3.4, 0.07), 37.0)

# ---------------- sfx
def wind(d, g):
    n = noise(d); x = filt(n, 200, 900) + 0.6 * filt(n, 900, 2600)
    t = t_(d); gust = 0.55 + 0.45 * np.sin(t * 0.9 + 1) * np.sin(t * 0.37)
    return x * gust * env(t, 1.5, 1.5) * g
def whoosh(d=0.5): n = noise(d); return filt(n, 300, 3000) * np.sin(np.linspace(0, np.pi, len(n))) ** 2 * 0.6
def boom(d=1.6, f=48):
    t = t_(d); return np.sin(2 * np.pi * f * t * (1 - t * .25)) * np.exp(-t * 3) * 0.9 + filt(noise(d), None, 300) * np.exp(-t * 6) * 0.4
def creak(d=1.1, f0=180):
    t = t_(d); f = f0 + 40 * np.sin(t * 5) + 20 * np.sin(t * 13)
    s = np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * (rng.random(len(t)) < 0.35)
    return filt(s.astype(float), 150, 1400) * env(t, 0.1, 0.3) * 0.25
def crackle(d, g=0.3):
    out = np.zeros(int(SR * d)); n = int(d * 22)
    for i in rng.integers(0, len(out) - 800, n):
        x = filt(noise(0.015), 1200, 7000) * np.exp(-t_(0.015) * 300) * rng.uniform(0.3, 1.2); out[i:i + len(x)] += x
    hiss = filt(noise(d), 200, 1200) * 0.12
    return (out + hiss) * env(t_(d), 0.5, 0.5) * g
def roar_low(d=2.2):
    t = t_(d); f = 70 + 18 * np.sin(t * 6) + 10 * np.sin(t * 17)
    saw = 2 * ((np.cumsum(f) / SR) % 1) - 1
    return filt(saw + 0.8 * filt(noise(d), 100, 900), 50, 900) * env(t, 0.4, 0.8) * 0.5
def crunch():
    t = t_(0.25); return filt(noise(0.25), 800, 6000) * np.exp(-t * 22) * 0.35
def sting():
    t = t_(1.8); return sum(np.sin(2 * np.pi * hz(n) * t) for n in (62, 63, 68)) * np.exp(-t * 2) * np.minimum(1, t * 200) * 0.09 + boom(1.8, 40) * 0.6
def chop(d, g, f0=11.0, rise=0.0):
    t = t_(d); rate = f0 + rise * t / d
    ph = np.cumsum(rate) / SR; pulse = np.exp(-((ph % 1) * 9))
    return filt(noise(d), 60, 900) * pulse * g
def hiss_rise(d=1.2):
    t = t_(d); n = noise(d); return filt(n, 1500, 9000) * np.minimum(1, t * 4) * np.exp(-t * 0.8) * 0.35
def pop():
    t = t_(0.9); return filt(noise(0.9), 300, 6000) * np.exp(-t * 9) * 0.7 + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 12) * 0.6
def chime():
    t = t_(2.2); return sum(np.sin(2 * np.pi * hz(n) * t) * a for n, a in [(81, 1), (88, .5), (93, .3)]) * np.exp(-t * 2) * 0.12

put(wind(30.6, 0.11), 0.0)                       # wind through everything until the rescue
put(wind(9.6, 0.07), 30.4)
put(boom(2.0, 45), 0.05, 0.8); put(whoosh(0.7), 0.0, 0.5)   # title hit
for i in range(6): put(crunch(), 0.6 + i * 0.5, 0.25, -0.1)  # tiny footsteps in snow
for tt in (4.2, 12.4, 21.2): put(whoosh(0.6), tt - 0.35, 0.55); put(boom(1.6, 50), tt, 0.75); put(chime(), tt + 0.05, 0.8)
put(creak(1.4, 160), 4.2 + 2.5, 1.0, -0.3); put(creak(1.2, 210), 8.6, 1.0, 0.35)  # hull creaks, he looks back
for i in range(5): put(crunch(), 4.6 + i * 0.42, 0.18, 0.1)
put(crackle(8.8, 0.35), 12.4)                                                     # day 3 fire
put(whoosh(0.4), 16.6, 0.4); put(boom(0.6, 110), 17.0, 0.35); put(crackle(1.4, 0.6), 17.0)  # plank in, fire flares
put(creak(1.5, 140), 19.3, 1.0, 0.3)
put(creak(1.8, 120), 22.5, 1.0, -0.3)
for i in range(7): put(crunch(), 24.2 + i * 0.48, 0.4, -0.4 + i * 0.12)         # bear steps outside
put(roar_low(2.2), 24.8, 0.9, 0.1); put(sting(), 24.6, 0.9)
put(chop(2.2, 0.0001 + 0.05, 10, 0), 28.2)                                       # distant helicopter
put(whoosh(0.9), 30.0, 0.8); put(boom(1.8, 46), 30.4, 0.5)                       # white whoosh into rescue
for i in range(6): put(crunch(), 30.45 + i * 0.2, 0.3)
put(pop(), 31.8, 0.7); put(hiss_rise(1.2), 31.8, 1.0); put(pop(), 32.8, 0.9); put(boom(1.4, 60), 32.8, 0.5)
t = t_(9.6); put(chop(9.6, 0.32, 11, 3) * np.minimum(1, 0.25 + t / 4.4), 30.4)    # helicopter approaches
put(chime(), 34.8, 1.0)
put(whoosh(0.6), 37.0, 0.5); put(boom(2.2, 42), 37.4, 0.9); put(chime(), 37.4, 0.8)

mix = np.stack([L, R], 1)
fade = np.ones(N); k = int(0.8 * SR); fade[int(DUR * SR) - k:int(DUR * SR)] = np.linspace(1, 0, k); fade[int(DUR * SR):] = 0
mix *= fade[:, None]; mix /= np.abs(mix).max() * 1.12
mix = mix[:int(DUR * SR)]
with wave.open(sys.argv[1], 'wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype('<i2').tobytes())
print('ok', mix.shape)
