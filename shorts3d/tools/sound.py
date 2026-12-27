"""Makes every sound, the music, and the final mix for the smile detector short.
The horns, chains and locks are real recordings that anyone may use (CC0, see CREDITS.md):
put them in shorts3d/reference/horns/<id>.wav.
Usage: python tools/sound.py   (needs numpy, scipy, soundfile)"""
import json
import numpy as np, soundfile as sf
from scipy.signal import butter, fftconvolve, resample_poly, sosfilt

HERE, OUT = "src/shorts/smile-detector/", "public/smile-detector/"
SR, FPS = 48000, 30
info = json.load(open(HERE + "timing.json"))
T = {i["id"]: i["at"] / FPS for i in info["items"]}
END = info["frames"] / FPS
N = int((END + 0.05) * SR)
rng = np.random.default_rng(7)

def tt(d): return np.arange(int(d * SR)) / SR
def filt(x, kind, f, order=2): return sosfilt(butter(order, f, kind, fs=SR, output="sos"), x)
def noise(d): return rng.normal(0, 1, int(d * SR))
def env(d, a, r):
    t = tt(d); return np.minimum(1, t / a) * np.minimum(1, np.maximum(0, d - t) / r)
def saw(f, t, n=24):
    ph = 2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR
    return sum(np.sin(k * ph) / k for k in range(1, n + 1))
def norm(x, p=1.0): return x / (np.abs(x).max() + 1e-9) * p
def room(x, d=1.2, wet=0.3):
    ir = noise(d) * np.exp(-tt(d) * 5 / d); ir = filt(ir, "lowpass", 3500); ir /= np.sqrt((ir**2).sum())
    y = fftconvolve(x, ir); y[: len(x)] *= wet; y[len(x):] *= wet; y[: len(x)] += x
    return y
def fold(a, b, gap):
    y = np.zeros(int(gap * SR) + len(b)); y[: len(a)] += a[: len(y)]; y[int(gap * SR):] += b; return y

# ---------- Horns ----------
def honk(d, f):
    t = tt(d); fr = f * (1 + 0.05 * np.exp(-t * 40) - 0.05 * np.maximum(0, (t - d + 0.08) / 0.08))
    x = np.tanh(1.6 * saw(fr, t, 30)); x = filt(x, "bandpass", [450, 3600]) + 0.4 * filt(x, "bandpass", [900, 1500])
    return norm(x * env(d, 0.008, 0.04) + 0.03 * filt(noise(d), "highpass", 2500) * env(d, 0.005, 0.05))
def real(name, a=0.0, b=None, speed=1.0, loud=True, fade=0.03):
    """A piece of a recording, played faster or slower, evened out so that it sounds big."""
    x, sr = sf.read(f"reference/horns/{name}.wav"); x = x if x.ndim == 1 else x.mean(1)
    x = x[int(a * sr) : None if b is None else int(b * sr)]
    x = np.interp(np.arange(0, len(x) - 1, speed * sr / SR), np.arange(len(x)), x)
    x = filt(x, "highpass", 45); n = int(fade * SR); x[-n:] *= np.linspace(1, 0, n) ** 0.7; x[:120] *= np.linspace(0, 1, 120)
    x = norm(x); return norm(np.tanh(2.2 * x)) if loud else x
def mixed(*xs):
    y = np.zeros(max(len(x) for x, _ in xs))
    for x, v in xs: y[: len(x)] += x * v
    return norm(y)
# A rubber bulb horn: a squeezed "ah" and then the big "OOOGA" of an air horn, over a goose.
def squeeze(d, f0, f1, f2):
    t = tt(d); k = t / d; f = np.where(k < 0.25, f0 + (f1 - f0) * (k / 0.25), f1 + (f2 - f1) * ((k - 0.25) / 0.75) ** 2)
    x = saw(f, t, 40); a = filt(x, "bandpass", [420, 900]) + 0.9 * filt(x, "bandpass", [1000, 1700]) + 0.35 * filt(x, "bandpass", [2300, 3400])
    return norm(np.tanh(2.5 * norm(a)) * env(d, 0.006, 0.05) + 0.05 * filt(noise(d), "highpass", 2500) * env(d, 0.01, 0.1))
def goose_at(p): return real("233099", 0.62, 0.98, p)
def bike_(p):
    x = mixed((goose_at(p), 1.0), (squeeze(0.36, 380 * p, 503 * p, 430 * p), 0.55)); y = fold(norm(x[: int(0.12 * SR)] * env(0.12, 0.004, 0.03)[: int(0.12 * SR)]), x, 0.15)
    return room(filt(y, "lowpass", 5200, 1), 0.4, 0.16)
bikes = {"h1": bike_(1.12), "h2": bike_(1.0), "h3": bike_(0.92), "h4": bike_(0.8)}
bike = bikes["h2"]
truck = room(mixed((real("68999", 0.36, 1.85, 0.94, fade=0.15), 1.0), (real("68999", 0.36, 1.85, 0.75, fade=0.2), 0.8), (real("349922", 0.0, 0.2, 0.8), 0.5)), 1.0, 0.28)
ship = room(mixed((real("420716", 0.12, 2.5, 0.97, fade=0.6), 1.0), (real("252866", 1.0, 3.2, 0.9, fade=0.7), 0.6), (real("352374", 0.4, 2.5, 0.62, fade=0.8), 0.7)), 2.4, 0.4)
# Chains, locks and metal.
rattle = real("189224", 2.0, 2.85, 1.0, False); chain = real("386173", 0.1, 0.7, 1.0, False); drop = real("386213", 0.0, 0.6, 0.85, False); cuff = real("193058", 0.05, 0.5, 1.0, False)
lock_ = mixed((real("164649", 0.08, 0.5, 0.8, False), 1.0), (real("340534", 0.1, 0.35, 0.8, False), 0.8)); smash = real("104003", 0.2, 2.6, 0.9, True, 0.6); clank = real("147589", 0.28, 0.9, 0.6, False)

# ---------- Small sounds ----------
def whoosh(d=0.32, lo=400, hi=2600):
    t = tt(d); x = noise(d); a, b = filt(x, "bandpass", [lo, lo * 2.5]), filt(x, "bandpass", [hi / 2, hi]); k = t / d
    return norm((a * (1 - k) + b * k) * np.sin(np.pi * k) ** 2)
def hit(f=120, d=0.35): t = tt(d); return norm(np.sin(2 * np.pi * np.cumsum(f * (0.4 + 1.6 * np.exp(-t * 30))) / SR) * np.exp(-t * 11) + 0.5 * filt(noise(d), "lowpass", 1800) * np.exp(-t * 45))
def boom(): d = 1.4; t = tt(d); return norm(np.sin(2 * np.pi * np.cumsum(38 + 70 * np.exp(-t * 14)) / SR) * np.exp(-t * 3.2) + 0.25 * filt(noise(d), "lowpass", 500) * np.exp(-t * 6))
def click(f=1900): d = 0.06; t = tt(d); return norm(np.sin(2 * np.pi * f * t) * np.exp(-t * 130) + 0.6 * filt(noise(d), "highpass", 1500) * np.exp(-t * 220))
def button(): return fold(click(1300), 0.6 * click(2100), 0.07)
def pop(f=420): d = 0.13; t = tt(d); return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + 2.2 * t / d)) / SR) * env(d, 0.004, 0.09))
def beep(f, d=0.12): t = tt(d); return norm((np.sin(2 * np.pi * f * t) + 0.3 * np.sin(4 * np.pi * f * t)) * env(d, 0.005, 0.04))
def alarm(): return fold(beep(980, 0.1), beep(1310, 0.16), 0.11)
def slurp(up=False):
    d = 0.5; t = tt(d) / d; k = t if not up else 1 - t
    return norm(np.sin(2 * np.pi * np.cumsum(260 + 1300 * k**2) / SR) * env(d, 0.03, 0.05) + 0.35 * filt(noise(d), "bandpass", [600, 3000]) * env(d, 0.1, 0.1))
def bell(f, d=0.9, a=5): t = tt(d); return (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 9) + 0.12 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 20)) * np.exp(-t * a) * np.minimum(1, t / 0.003)
def chime(fs, gap=0.07): return norm(sum(np.pad(bell(f), (int(i * gap * SR), int((len(fs) - i) * gap * SR))) for i, f in enumerate(fs)))
def slide(a, b, d=0.7): t = tt(d); f = a + (b - a) * (t / d); return norm(np.sin(2 * np.pi * np.cumsum(f * (1 + 0.012 * np.sin(2 * np.pi * 7 * t))) / SR) * env(d, 0.02, 0.15))
def giggle(n=4, f=230):
    y = np.zeros(int((n * 0.135 + 0.2) * SR))
    for i in range(n):
        d = 0.1; t = tt(d); x = saw(f * (1.1 - 0.05 * i) * (1 - 0.8 * t), t, 20); x = filt(x, "bandpass", [600, 1100]) + 0.5 * filt(x, "bandpass", [1900, 2700]) + 0.25 * filt(noise(d), "bandpass", [900, 3000])
        s = int(i * 0.135 * SR); y[s : s + len(t)] += x * env(d, 0.015, 0.05)
    return norm(y)
def snore(): d = 0.9; t = tt(d); return norm(filt(noise(d), "bandpass", [140, 700]) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 24 * t))) * np.sin(np.pi * t / d) ** 1.5)
def purr(d=1.6): t = tt(d); return norm(filt(noise(d), "bandpass", [60, 420]) * (0.35 + 0.65 * np.maximum(0, np.sin(2 * np.pi * 25 * t))) * np.sin(np.pi * t / d) ** 0.5)
def meow(d=0.5, f=620):
    t = tt(d); k = t / d; fr = f * (1 + 0.35 * np.sin(np.pi * k) - 0.15 * k); x = saw(fr, t, 14)
    a, b = filt(x, "bandpass", [500, 1000]), filt(x, "bandpass", [1200, 2400]); return norm((a * (1 - k) + b * np.sin(np.pi * k)) * env(d, 0.05, 0.16))
def rainy(d): return norm(filt(noise(d), "bandpass", [1800, 7000]) * env(d, 0.2, 0.2))
def babble(d=0.9):
    y = np.zeros(int((d + 0.2) * SR)); s = 0.0
    while s < d:
        dd = 0.09; t = tt(dd); f = rng.uniform(180, 330); x = saw(f, t, 24); c = rng.uniform(500, 1500); i = int(s * SR); y[i : i + len(t)] += filt(x, "bandpass", [c, c * 1.6]) * env(dd, 0.012, 0.03); s += 0.115
    return norm(y)

sfx, horns = np.zeros(N), np.zeros(N)
def put(x, at, vol, bus=None):
    bus = sfx if bus is None else bus
    i = int(at * SR)
    if 0 <= i < N: x = x[: N - i]; bus[i : i + len(x)] += x * vol
f = lambda n: n / FPS
put(meow(0.42, 700), 0.02, 0.2)
put(button(), f(25), 0.7); put(hit(150), f(25), 0.65); put(chime([1318, 1760, 2093]), f(27), 0.22)
g = T["gone"]; put(button(), g + f(9), 0.8); put(slurp(), g + f(26), 0.5); put(pop(300), g + f(38), 0.6)
put(slide(520, 330, 0.35), T["down"] + 0.05, 0.16); put(hit(90), T["down"] + f(38), 0.35)
put(click(900), T["athim"] + f(7), 0.35); put(whoosh(0.3), T["athim"] + f(12), 0.18); put(meow(0.55, 480), T["athim"] + f(36), 0.2)
put(giggle(5), T["cant"] + 0.75, 0.22); put(chime([1568, 2093], 0.05), T["perfect"] + 0.05, 0.25)
c = T["chair"]; put(whoosh(0.2), c - 0.05, 0.4); put(hit(80, 0.5), c + f(5), 1.0); put(smash[: SR], c + f(5), 0.35)
put(cuff, c + f(10), 0.8); put(cuff, c + f(20), 0.85); put(hit(220, 0.15), c + f(12), 0.5); put(hit(240, 0.15), c + f(21), 0.5)
put(chain, c + f(25), 0.9); put(rattle, c + f(27), 0.8); put(lock_, c + f(39), 1.1); put(hit(140, 0.3), c + f(40), 0.9)
r = T["room"]; put(rattle, r, 0.6); put(whoosh(0.25), r, 0.35)
put(chime([2093, 1760, 1318, 988], 0.06), r + f(17), 0.25); put(clank, r + f(28), 0.3); put(whoosh(0.2), r + f(30), 0.35); put(hit(120), r + f(36), 0.9)
put(button(), T["detector"] + f(9), 0.5); put(beep(1700, 0.05), T["detector"] + f(28), 0.2); put(beep(1700, 0.05), T["detector"] + f(31), 0.2); put(beep(1900, 0.05), T["detector"] + f(34), 0.2); put(alarm(), T["detector"] + f(18), 0.35)
put(alarm(), T["every"] + f(28), 0.5); put(whoosh(), T["every"] + f(40), 0.4); put(hit(210, 0.2), T["every"] + f(49), 0.4)
put(rattle, T["regret"] + f(6), 0.5)
put(whoosh(0.2), T["regret"] - 0.05, 0.3); put(boom(), T["regret"] + f(42), 0.8)
for h in ("hour1", "hour17", "day3"):
    for i in range(5): put(click(2400 if i % 2 else 1900), T[h] + 0.2 * i, 0.4)
    put(boom(), T[h], 0.55 if h == "hour1" else 0.8); put(bell(330 if h == "hour1" else 247 if h == "hour17" else 165, 1.6, 2.4), T[h], 0.4)
put(pop(), T["bike"], 0.5); put(0.5 * bike, T["bike"] + f(22), 0.35)
put(giggle(6, 240), T["funny"] + 0.1, 0.3); put(giggle(7, 255), T["funny2"] + 0.2, 0.34); put(giggle(2, 200), T["problem"] + 0.75, 0.3)
put(whoosh(0.4, 250, 1500), T["truck"], 0.5); put(hit(80, 0.5), T["truck"] + f(11), 0.8)
put(whoosh(0.2), T["serious"], 0.25); put(hit(180, 0.2), T["serious"] + f(8), 0.4)
put(pop(), T["soup"] + f(4), 0.5); put(slide(440, 294, 0.8), T["sad"] + 0.05, 0.22)
for n in (3, 8, 55, 60): put(hit(170, 0.12), T["trynot"] + f(n), 0.4)
put(whoosh(0.2), T["trynot"] + f(28), 0.4); put(hit(140), T["trynot"] + f(33), 0.8); put(slide(700, 250, 0.35), T["trynot"] + f(34), 0.25)
for i, n in enumerate((73, 79, 85, 90)): put(pop(330 + 70 * i), T["trynot"] + f(n), 0.55)
put(chime([1046, 1318], 0.09), T["bear"], 0.25); put(click(1500), T["bear"] + 1.0, 0.3); put(click(1500), T["bear"] + 1.15, 0.3)
put(pop(520), T["thinks"] + f(12), 0.5); put(alarm(), T["thinks"] + f(46), 0.45)
put(whoosh(0.4, 150, 900), T["ship"], 0.6); put(boom(), T["ship"] + f(4), 1.0); put(smash, T["ship"] + f(4), 0.9)
put(rattle, T["serious"] + f(22), 0.5); put(rattle, T["nine"] + f(23), 0.35); put(chain, T["funny2"] + f(25), 0.4); put(rattle, T["funny"] + f(15), 0.4)
put(chime([784, 988, 1175, 1568], 0.08), T["nine"] + f(40), 0.32); put(snore(), T["asleep"] + f(28), 0.35)
put(chime([1175, 1480, 1760, 2349], 0.1), T["dream"] + f(2), 0.25); put(giggle(2, 190), T["dream"] + f(24), 0.22); put(alarm(), T["dream"] + f(36), 0.5)
put(smash, T["h6"] + f(35), 1.0); put(chain, T["h6"] + f(60), 0.8); put(rattle, T["hair"] - f(8), 0.8); put(hit(75, 0.5), T["hair"] + f(5), 1.0); put(drop, T["hair"] + f(6), 0.6)
put(slide(700, 220, 0.6), T["hair"] + f(16), 0.3)
for i in range(5): put(rattle[: SR // 7], T["knees"] + f(4 * i), 0.7 - 0.05 * i)
for i in range(4): put(hit(120, 0.2), T["sorry"] + f(31 + 12 * i), 0.7); put(rattle[: SR // 6], T["sorry"] + f(31 + 12 * i), 0.6)
put(smash[: SR], T["h5"] + f(4), 0.5); put(hit(75, 0.5), T["h5"] + f(35), 0.9); put(drop, T["h5"] + f(35), 0.7)
put(hit(70, 0.5), T["h7"] + f(26), 1.0); put(drop, T["h7"] + f(26), 0.8); put(rattle, T["h7"] + f(30), 0.5); put(whoosh(0.25), T["h7"] + f(47), 0.4)
put(button(), T["presses"] + f(16), 0.8); put(slurp(True), T["presses"] + f(31), 0.5); put(whoosh(0.4), T["presses"] + f(44), 0.3); put(pop(300), T["presses"] + f(72), 0.5); put(meow(0.4, 760), T["presses"] + f(76), 0.2)
put(whoosh(0.25), T["sits"] + f(5), 0.3); put(hit(150, 0.2), T["sits"] + f(20), 0.4); put(purr(), T["sits"] + f(28), 0.4)
put(chime([1318, 1568, 2093], 0.07), T["happy"] + f(20), 0.28); put(alarm(), T["silence"] + f(14), 0.35)
put(click(900), T["silence"] + f(36), 0.2)
d = 0.62; x = tt(d) / d; breath = filt(noise(d), "bandpass", [500, 2600]) * x**1.6 * np.minimum(1, (1 - x) / 0.08)
put(norm(breath), T["silence"] + f(39), 0.3)  # Noodle breathes in
put(pop(), T["pick"], 0.4); put(whoosh(0.2), T["a"], 0.35); put(babble(1.5), T["a"] + 0.75, 0.28); put(whoosh(0.2), T["b"], 0.35); put(rainy(2.6), T["b"] + f(44), 0.13)
put(meow(0.3, 560), T["b"] + f(86), 0.2); put(chime([1046, 1568], 0.08), T["comment"], 0.35)
last = info["items"][-1]; put(meow(0.4, 720), last["at"] / FPS + 0.85, 0.22)
for i in info["items"]:
    if i["kind"] == "honk":
        at = i["at"] / FPS
        if i["size"] == "bike": put(bikes[i["id"]], at, {"h1": 0.7, "h2": 0.7, "h3": 0.76, "h4": 0.82}[i["id"]], horns); put(hit(160, 0.2), at, 0.35, horns)
        elif i["size"] == "truck": put(truck, at, 0.88, horns); put(boom(), at, 0.6, horns)
        else: put(ship, at, 1.0, horns); put(boom(), at, 0.8, horns); put(filt(noise(1.8), "bandpass", [200, 1500]) * env(1.8, 0.05, 0.9), at + 0.2, 0.035, horns)

# ---------- Music, 150 BPM ----------
B = 0.4
box, low, drum = np.zeros(N), np.zeros(N), np.zeros(N)
note = lambda m: 440 * 2 ** ((m - 69) / 12)
bars = [(57, 60, 64), (57, 60, 64), (53, 57, 60), (52, 56, 59)]  # Am Am F E
pat = [0, 2, 1, 2, 0, 1, 2, 1]
def level(t):  # (music box, hum, kick, hats)
    if t < T["cant"]: return 0.8, 0, 0, 0.5
    if t < T["chair"]: return 1, 0, 0, 0.7
    if t < T["h1"]: return 0.9, 0.5, 0.8, 0.6
    if t < T["hour1"]: return 0.5, 0.8, 0.8, 0
    if t < T["hour17"]: return 1, 0.4, 0.9, 0.8
    if t < T["trynot"]: return 0.8, 0.7, 0.9, 0.8
    if t < T["day3"]: return 1, 0.8, 1, 1
    if t < T["asleep"]: return 0.7, 1, 1, 1
    if t < T["h6"]: return 0.9, 0.2, 0, 0
    if t < T["presses"]: return 0.45, 0.9, 0, 0
    if t < T["happy"] + f(38): return 1, 0.3, 0.7, 0.6
    if t < T["h7"] + f(44): return 0, 0, 0, 0
    return 1, 0.5, 0.9, 0.8
quiet = [(T["regret"] - 0.05, T["regret"] + 1.4), (T["happy"] + f(38), T["h7"] + f(44))]
kick = hit(58, 0.3); hat = filt(noise(0.05), "highpass", 6000) * np.exp(-tt(0.05) * 90); hat = norm(hat)
b = 0
while b * B < END - 0.3:
    t = b * B; mb, hu, ki, ha = level(t); ch = bars[(b // 4) % 4]
    calm = any(a <= t < z for a, z in quiet)
    for h in (0, 1):
        if mb and not calm: put(bell(note(ch[pat[(b * 2 + h) % 8]] + 24), 0.7, 6), t + h * B / 2, 0.16 * mb * (1 if h == 0 else 0.7), box)
    if ha and not calm: put(hat, t, 0.10 * ha, drum); put(hat, t + B / 2, 0.06 * ha, drum)
    if ki and not calm: put(kick, t, (0.5 if b % 2 == 0 else 0.3) * ki, drum)
    if hu and not calm and b % 4 == 0:
        d = 4 * B; x = tt(d); put(filt(saw(note(ch[0] - 24), x, 10) * env(d, 0.05, 0.1), "lowpass", 260), t, 0.2 * hu, low)
    b += 1
music = room(box, 0.9, 0.3)[:N] + low + drum

# ---------- Mix ----------
voice = np.zeros(N); v, vs = sf.read(OUT + "voice.wav"); v = v if v.ndim == 1 else v.mean(1)
v = resample_poly(v, SR, vs)[:N]; voice[: len(v)] = v
voice = filt(voice, "highpass", 90); voice = voice + 0.25 * filt(voice, "bandpass", [2500, 5500])
def rms(x): a = np.abs(x); return np.sqrt((x[a > 0.02 * a.max()] ** 2).mean())
voice *= 0.14 / rms(voice)
def follow(x, r=0.25):
    e = np.sqrt(filt(x**2, "lowpass", 1 / r, 1).clip(0)); return np.minimum(1, e / 0.08)
duck = 1 - 0.45 * follow(voice)
gone = 1 - 0.85 * follow(horns, 0.35)
music *= 0.14 / 2.7 / rms(music) * duck * gone
sfx *= 0.55 * (1 - 0.3 * follow(voice)); horns *= 0.62
side = np.zeros(N); w = int(0.011 * SR); side[w:] = (box * gone)[:-w] * 0.02
mix = voice + music + sfx + horns
L, R = mix + side, mix - side
out = np.tanh(np.stack([L, R], 1) * 1.15) * 0.93
fade = np.minimum(1, (N - np.arange(N)) / (0.12 * SR)); out *= fade[:, None]
sf.write(OUT + "mix.wav", out, SR, subtype="PCM_16")
db = lambda x: 20 * np.log10(rms(x) + 1e-9)
print("voice %.1f music %.1f sfx %.1f horns %.1f dB, peak %.2f, %.2f s" % (db(voice), db(music), db(sfx), db(horns), np.abs(out).max(), N / SR))
