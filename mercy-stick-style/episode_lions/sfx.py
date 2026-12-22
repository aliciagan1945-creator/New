"""SFX bed for "WHO CAN SURVIVE THE LIONS?" (music comes from the user's own track, mixed separately, low).
Usage: python3 sfx.py out.wav — times follow engine2d/lions.js."""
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

# hook
put(roar(1.6, 1.0), 0.05); put(thud(0.6), 0.12)
# BOASTFUL charges, thrust, pounce, snap, pinned
for i in range(4): put(step(0.15), 3.45 + i * 0.2, 1, -0.4)
put(whoosh(0.35, 0.35), 4.3, 1, -0.3); put(roar(0.9, 0.9, 1.15), 4.45, 1, -0.2); put(whoosh(0.4, 0.4), 4.5, 1, -0.2)
put(snap(0.9), 4.75, 1, -0.3); put(thud(1.0), 4.85, 1, -0.3); put(heart_hit(0.35), 4.8, 1, -0.5); put(heart_hit(0.35), 5.3, 1, -0.5)
put(scrape(0.2, 0.2), 5.35, 1, 0.0); put(roar(1.2, 0.7, 1.05), 5.1, 1, -0.3)
# SCARED climbs, slips, falls
for i in range(9): put(scrape(0.12, 0.16), 7.75 + i * 0.12, 1, 0.5)
put(scrape(0.4, 0.35), 8.85, 1, 0.5); put(whoosh(0.3, 0.3), 8.85, 1, 0.5); put(thud(0.95), 9.15, 1, 0.5); put(heart_hit(0.35), 9.15, 1, 0.5)
# lions close in
put(roar(1.2, 0.8, 0.95), 10.6, 1, -0.3)
for i in range(6): put(step(0.12), 10.4 + i * 0.25, 1, 0.2)
put(roar(1.3, 1.0, 0.9), 11.95, 1, 0.3); put(heart_hit(0.3), 12.05, 1, 0.5)
# slow-mo pounce: low growl + riser
put(roar(2.4, 0.6, 0.6), 14.8); put(riser(2.6, 0.35), 14.9)
# Jesus came down
put(shimmer(3.0, 0.14), 15.7); put(whoosh(1.4, 0.25), 16.0); put(boom(1.1), 17.4); put(pop(0.4, 500), 17.5)
put(whoosh(0.5, 0.3), 17.45, 1, -0.5); put(whoosh(0.5, 0.3), 17.45, 1, 0.5)
# mouths shut, lions lie down, purr
put(ding(0.3, 86), 19.0); put(ding(0.2, 93), 19.15); put(purr(6.5, 0.2), 19.6, 1, 0)
for i in range(4): put(step(0.12), 19.85 + i * 0.12, 1, -0.2)
put(whoosh(0.4, 0.25), 20.4, 1, -0.3); put(pop(0.35, 700), 20.9, 1, -0.3); put(shimmer(1.0, 0.07), 20.9, 1, -0.3)
put(scrape(0.12, 0.2), 21.15, 1, -0.2)
put(whoosh(0.4, 0.25), 21.8, 1, 0.3); put(pop(0.35, 800), 22.2, 1, 0.3); put(shimmer(1.0, 0.07), 22.2, 1, 0.3)
put(stamp(1.0), 23.0)
# card swaps + CTA
for tc in (3.2, 6.8, 10.4, 13.4, 15.6, 18.8, 22.4, 25.4): put(whoosh(0.3, 0.15), tc - 0.2)
put(pop(0.5, 900), 25.5); put(ding(0.25, 84), 25.55); put(ding(0.2, 91), 25.7)
for i in range(6): put(pop(0.12, 1200), 25.9 + i * 0.26, 1, 0.4)

mix = np.stack([L, R], 1); mix = np.tanh(mix * 1.3) / np.tanh(1.3); mix /= np.max(np.abs(mix)) * 1.05
with wave.open(sys.argv[1], 'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype(np.int16).tobytes())
print('wrote', sys.argv[1])
