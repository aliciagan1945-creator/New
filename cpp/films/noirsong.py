"""Original dark, slowed score: felt piano, choir pad, sub, 808, half-time drums. 120 BPM grid (bar = 2 s)."""
import numpy as np
from scipy.signal import fftconvolve, butter, sosfilt
SR = 44100; rng = np.random.default_rng(11)
T = lambda d: np.arange(int(d*SR))/SR
F = lambda m: 440*2**((m-69)/12)
def filt(x, lo=None, hi=None, o=2):
    s = butter(o, [lo, hi], 'band', fs=SR, output='sos') if lo and hi else butter(o, lo or hi, 'high' if lo else 'low', fs=SR, output='sos'); return sosfilt(s, x)
def env(n, a, r):
    e = np.ones(n); k = min(n, max(1, int(a*SR))); e[:k] = np.linspace(0, 1, k); k = min(n, max(1, int(r*SR))); e[-k:] *= np.linspace(1, 0, k)**1.5; return e
def felt(m, v=1, d=3.2):       # soft hammer, dark, long tail
    f = F(m); t = T(d); x = sum(a*np.sin(2*np.pi*f*k*(1+.0004*k*k)*t+k)*np.exp(-t*(.9+.75*k)*(f/260)**.3) for k, a in ((1, 1), (2, .42), (3, .16), (4, .07), (5, .03))); h = filt(rng.standard_normal(len(t)), 200, 1400)*np.exp(-t*70)*.10; return v*.36*(x+h)*env(len(t), .006, .4)
def lead(m, d, v=1):           # hollow bell-pluck, slightly detuned
    f = F(m); t = T(d+.8); x = np.sin(2*np.pi*f*t+1.6*np.sin(2*np.pi*f*2.0*t)*np.exp(-t*5))+.5*np.sin(2*np.pi*f*1.006*t); return v*.19*filt(x, None, 3400)*np.exp(-t*2.1)*env(len(t), .004, .3)
def choir(m, d, v=1, br=900):
    f = F(m); t = T(d+1.0); x = np.zeros(len(t))
    for c, p in ((.996, .1), (1, .5), (1.004, .8), (.5, .3)): vib = 1+.003*np.sin(2*np.pi*(4.3+p)*t+p*6); ph = np.cumsum(f*c*vib)/SR+p; x += (ph % 1)*2-1
    x = filt(x, None, br, 3)+.5*filt(x, 500, 1100); return v*.075*x*env(len(t), min(.7, d*.35), 1.0)
def b808(m, d, v=1, slide=0):
    f0 = F(m); t = T(d); f = f0*(1+1.8*np.exp(-t*38))*2**(slide/12*np.clip((t-d*.7)/(d*.25), 0, 1)); x = np.sin(2*np.pi*np.cumsum(f)/SR); x = np.tanh(2.6*x*np.exp(-t*1.15)); return v*.44*x*env(len(t), .002, .06)
def sub(m, d, v=1): t = T(d); return v*.34*np.sin(2*np.pi*F(m)*t)*env(len(t), .05, .3)
def kick(v=1): t = T(.38); return v*.85*np.sin(2*np.pi*np.cumsum(44+130*np.exp(-t*42))/SR)*np.exp(-t*9)
def snare(v=1): t = T(.5); n = filt(rng.standard_normal(len(t)), 900, 7500); return v*(.34*n*np.exp(-t*13)+.30*np.sin(2*np.pi*178*t)*np.exp(-t*24))
def hat(v=1, o=0): t = T(.30 if o else .07); return v*.13*filt(rng.standard_normal(len(t)), 7000)*np.exp(-t*(11 if o else 65))
def heart(v=1):
    x = np.zeros(int(.5*SR))
    for a, g in ((0, 1), (.19, .7)): t = T(.28); k = int(a*SR); x[k:k+len(t)] += g*np.sin(2*np.pi*(52+30*np.exp(-t*40))*t)*np.exp(-t*15)
    return v*.75*x
def boom(v=1): t = T(3.0); return v*(.8*np.sin(2*np.pi*np.cumsum(34+70*np.exp(-t*7))/SR)*np.exp(-t*1.5)+.18*filt(rng.standard_normal(len(t)), None, 500)*np.exp(-t*3))
def rise(d, v=1): t = T(d); n = rng.standard_normal(len(t)); return v*(.22*filt(n, 1200, 6000)*(t/d)**3+.10*np.sin(2*np.pi*np.cumsum(110*2**(2*t/d))/SR)*(t/d)**2)
MIN = {'i': (0, 3, 7), 'iv': (5, 8, 12), 'VI': (-4, 0, 3), 'VII': (-2, 2, 5), 'III': (3, 7, 10), 'v': (-5, -2, 2), 'V': (-5, -1, 2), 'I': (0, 4, 7), 'IV': (5, 9, 12), 'vi': (-3, 0, 4)}
def compose(total, key, plan, motif=(12, 15, 19, 17, 15, 12, 14, 10)):
    """plan: (t0, t1, mood, [chords], gain). moods: drift, pulse, black, drop, after, ember"""
    B = 2.0; bus = np.zeros((int((total+4)*SR), 2)); duck = np.ones(len(bus)); dry = np.zeros_like(bus)
    def add(x, t, pan=0, g=1, to=None):
        to = bus if to is None else to; k = int(round(t*SR))
        if k < 0 or k >= len(to): return
        x = x[:len(to)-k]; to[k:k+len(x), 0] += g*x*np.cos((pan+1)*np.pi/4)*1.3; to[k:k+len(x), 1] += g*x*np.sin((pan+1)*np.pi/4)*1.3
    def pump(t):
        k = int(t*SR); n = int(.30*SR); e = duck[k:k+n]; e[:] = np.minimum(e, .35+.65*np.linspace(0, 1, n)[:len(e)]**1.4)
    for t0, t1, mood, ch, g in plan:
        n = max(1, int(np.ceil((t1-t0)/B-1e-6)))
        for b in range(n):
            t = t0+b*B; c = [key+q for q in MIN[ch[b % len(ch)]]]; rt = c[0]; L = min(B, t1-t); ok = lambda q: t+q < t1-1e-6
            if mood in ('drift', 'pulse'):
                for q, m, v in ((0, c[0]+12, .8), (.5, c[1]+12, .5), (1.0, c[2]+12, .62), (1.5, c[1]+24 if b % 2 else c[0]+24, .42)):
                    if ok(q): add(felt(m, v), t+q+.012*rng.random(), -.2+.3*(q > .6), g)
                add(felt(rt-12, .55), t, -.3, g); [add(choir(m, L, .55, 650), t, p, g) for m, p in zip(c, (-.6, .1, .6))]
            if mood == 'pulse':
                add(sub(rt-24 if rt > 45 else rt-12, L*.95, .8), t, 0, g, dry); add(heart(.8), t, 0, g, dry)
                if ok(1): add(heart(.55), t+1, 0, g, dry)
                for q in range(8):
                    if ok(q/4): add(hat(.35+.2*(q % 4 == 2)), t+q/4, .3*(-1)**q, g, dry)
            if mood == 'black':
                add(sub(key-24 if key > 48 else key-12, L, .55), t, 0, g, dry); [add(heart(.9), t+q, 0, g, dry) for q in (0, 1) if ok(q)]
                if b == 0: add(choir(key+24, t1-t0, .35, 1600), t, .2, g)
            if mood in ('drop', 'after'):
                e = mood == 'drop'; [add(choir(m+(12 if e else 0), L, .95 if e else .6, 1700 if e else 900), t, p, g) for m, p in zip(c, (-.7, .1, .7))]
                r = rt-24 if rt > 46 else rt-12
                add(b808(r, min(L, 1.2), 1.0 if e else .7), t, 0, g, dry)
                if ok(1.25): add(b808(r, min(.72, L-1.25), .85 if e else .5, 3 if b % 2 else 0), t+1.25, 0, g, dry)
                for q in ((0, .75, 1.25) if e else (0, 1.25)):
                    if ok(q): add(kick(.95 if q == 0 else .7), t+q, 0, g, dry); pump(t+q)
                if ok(1): add(snare(1.0 if e else .55), t+1, 0, g, dry); add(snare(.30), t+1.012, .4, g)
                for q in np.arange(0, 2, .25):
                    if ok(q): add(hat(.9 if q % .5 else .6, q == 1.75), t+q, .25*(-1)**int(q*4), g*(1 if e else .6), dry)
                if e and b % 2:
                    for q in np.arange(1.5, 1.99, 1/12):
                        if ok(q): add(hat(.6), t+q, .3, g, dry)
                for i in range(4):
                    m = key+motif[(4*b+i) % 8]
                    if m-12 not in range(200): pass
                    if ok(i/2): add(lead(m+12, .5, .95 if e else .6), t+i/2, .15*(-1)**i, g); add(lead(m+12, .5, .30), t+i/2+.375, -.5*(-1)**i, g)
                if e and b == 0: add(boom(1.0), t, 0, g, dry)
            if mood == 'ember':
                [add(choir(m+12, L, .8, 1300), t, p, g) for m, p in zip(c, (-.6, .1, .6))]; add(sub(rt-12, L, .7), t, 0, g, dry); add(kick(.45), t, 0, g, dry)
                for q, m, v in ((0, c[0]+12, .85), (.5, c[2]+12, .6), (1.0, c[1]+24, .75), (1.5, c[2]+12, .5)):
                    if ok(q): add(felt(m, v), t+q, -.2+.3*(q > .6), g)
                for i in (0, 2):
                    if ok(i/2): add(lead(key+motif[(4*b+i) % 8]+12, .9, .38), t+i/2, .3, g)
    n = int(3.2*SR); ir = np.stack([filt(rng.standard_normal(n), None, 3200)*np.exp(-T(3.2)*1.9) for _ in (0, 1)], 1); ir /= np.sqrt((ir**2).sum(0)); wet = np.stack([fftconvolve(bus[:, c], ir[:, c])[:len(bus)] for c in (0, 1)], 1)
    x = (bus+.42*wet)*duck[:, None]+dry
    cr = rng.random(len(x)) > .99985; dust = filt(cr*rng.standard_normal(len(x))*3, 900, 6000)*.05+filt(rng.standard_normal(len(x)), 300, 4000)*.0022; x += dust[:, None]
    return x
