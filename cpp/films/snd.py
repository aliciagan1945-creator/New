"""Original music and sound effects for the films, synthesised with numpy. No samples, no recordings.
A film's cue sheet (cues_<film>.py) defines BPM, KEY, SECTIONS, CUES; run: python3 snd.py <film>"""
import numpy as np, sys, subprocess, importlib
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100
rng = np.random.default_rng(7)
T = lambda d: np.arange(int(d*SR))/SR
def filt(x, lo=None, hi=None, o=2):
    if lo and hi: s = butter(o, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: s = butter(o, lo, 'high', fs=SR, output='sos')
    else: s = butter(o, hi, 'low', fs=SR, output='sos')
    return sosfilt(s, x)
def env(n, a=.005, r=.05):
    e = np.ones(n); k = min(n, max(1, int(a*SR))); e[:k] = np.linspace(0, 1, k); k = min(n, max(1, int(r*SR))); e[-k:] *= np.linspace(1, 0, k); return e
def noise(d): return rng.standard_normal(int(d*SR))
def tone(f, d, ph=0): return np.sin(2*np.pi*f*T(d)+ph)
def sweep(f0, f1, d, p=1):
    t = T(d); f = f0+(f1-f0)*(t/d)**p; return np.sin(2*np.pi*np.cumsum(f)/SR)
def vnoise(d, f0, f1, q=.5, p=1):  # noise whose band moves from f0 to f1
    n = noise(d); N = 24; out = np.zeros(len(n)); L = len(n)//N+1; w = np.hanning(2*L)
    for i in range(N+1):
        f = f0*(f1/f0)**((i/N)**p); a = max(0, (i-1)*L); b = min(len(n), (i+1)*L)
        if b-a < 32: continue
        s = filt(n[a:b], max(30, f*(1-q)), min(20000, f*(1+q))); k = w[(L if i == 0 else 0):][:b-a]; out[a:a+len(k)] += s[:len(k)]*k
    return out
N2 = lambda m: 440*2**((m-69)/12)
# ---------------- instruments
def piano(m, d, v=1):
    f = N2(m); d = d+1.1; t = T(d); x = sum(a*np.sin(2*np.pi*f*k*(1+.00035*k*k)*t)*np.exp(-t*(1.5+.55*k)*(f/260)**.35) for k, a in ((1, 1), (2, .55), (3, .28), (4, .14), (5, .08), (6, .05), (8, .03))); x += .10*np.exp(-t*60)*filt(noise(d), 400, 3500)[:len(t)]; return v*.34*x*env(len(x), .003, .25)
def pluck(m, d, v=1):
    f = N2(m); t = T(d+.5); x = sum(np.sin(2*np.pi*f*k*t+k)/k**1.3*np.exp(-t*(3+1.6*k)) for k in range(1, 9)); return v*.30*x*env(len(x), .002, .1)
def bell(m, d, v=1):
    f = N2(m); t = T(1.8); x = np.sin(2*np.pi*f*t)*np.exp(-t*3)+.4*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*5)+.2*np.sin(2*np.pi*f*5.4*t)*np.exp(-t*9); return v*.22*x*env(len(x), .001, .2)
def pad(m, d, v=1, br=1500):
    f = N2(m); t = T(d+.7); x = sum(((f*c*t+p) % 1)*2-1 for c, p in ((1, .1), (1.004, .4), (.996, .7), (2.003, .2)))
    x = filt(x, None, br); return v*.075*x*env(len(x), min(.5, d*.4), .7)
def brass(m, d, v=1):
    f = N2(m); t = T(d+.15); vib = 1+.004*np.sin(2*np.pi*5.2*t)*np.clip(t*2, 0, 1); ph = np.cumsum(f*vib)/SR; x = sum(((ph*c) % 1)*2-1 for c in (1, 1.003)); x = filt(x, None, 1900+900*v); return v*.13*x*env(len(x), .035, .15)
def bass(m, d, v=1):
    f = N2(m); t = T(d+.08); x = np.sin(2*np.pi*f*t)+.4*np.sin(4*np.pi*f*t)+.15*np.sin(6*np.pi*f*t); return v*.36*x*env(len(x), .006, .08)*np.exp(-t*.9)
def kick(v=1): t = T(.34); return v*.95*np.sin(2*np.pi*np.cumsum(44+120*np.exp(-t*36))/SR)*np.exp(-t*11)*env(len(t), .001, .05)
def snare(v=1): t = T(.24); return v*(.42*filt(noise(.24), 1100, 9000)*np.exp(-t*19)+.35*np.sin(2*np.pi*190*t)*np.exp(-t*26))
def clap(v=1): t = T(.22); e = sum(np.where(t > a, np.exp(-(t-a)*k), 0) for a, k in ((0, 160), (.012, 160), (.024, 24))); return v*.32*filt(noise(.22), 900, 5200)*e
def hat(v=1, o=False): d = .22 if o else .06; t = T(d); return v*.15*filt(noise(d), 7500)*np.exp(-t*(14 if o else 60))
def tom(f=90, v=1): t = T(.5); return v*.8*np.sin(2*np.pi*np.cumsum(f*(1+.6*np.exp(-t*24)))/SR)*np.exp(-t*7)
def cym(v=1): t = T(2.2); return v*.20*filt(noise(2.2), 4200)*np.exp(-t*2.2)
def riser(d, v=1): t = T(d); return v*.22*vnoise(d, 400, 7000)*(t/d)**2
INST = dict(piano=piano, pluck=pluck, bell=bell, pad=pad, brass=brass, bass=bass)
# ---------------- sound effects
def whoosh(d=.34, v=1): n = vnoise(d, 500, 3800, .6); t = T(d)[:len(n)]; return v*.8*n*np.sin(np.pi*np.clip(t/d, 0, 1))**1.5
def swish(v=1): n = vnoise(.16, 1800, 6000, .5); t = T(.16)[:len(n)]; return v*.6*n*np.sin(np.pi*t/.16)
def pop(v=1, f=420): return v*.6*sweep(f, f*2.3, .075)*np.exp(-T(.075)*22)
def click(v=1): t = T(.03); return v*.6*filt(noise(.03), 1500, 7000)*np.exp(-t*180)
def step(v=1): t = T(.09); return v*(.42*filt(noise(.09), 180, 1500)*np.exp(-t*60)+.3*np.sin(2*np.pi*105*t)*np.exp(-t*50))
def splash_step(v=1): t = T(.2); return v*.35*filt(noise(.2), 700, 6000)*np.exp(-t*22)+np.pad(step(v*.8), (0, len(t)-len(T(.09))))
def impact(v=1): t = T(.9); return v*(1.0*np.sin(2*np.pi*np.cumsum(38+110*np.exp(-t*20))/SR)*np.exp(-t*5)+.5*filt(noise(.9), 90, 2400)*np.exp(-t*12))
def thud(v=1): t = T(.3); return v*(.9*np.sin(2*np.pi*np.cumsum(60+80*np.exp(-t*40))/SR)*np.exp(-t*14)+.3*filt(noise(.3), 100, 900)*np.exp(-t*25))
def boom(v=1): t = T(2.2); return v*(np.sin(2*np.pi*np.cumsum(30+60*np.exp(-t*6))/SR)*np.exp(-t*2)+.45*filt(noise(2.2), 40, 500)*np.exp(-t*2.6))
def thunder(v=1): t = T(3.4); r = filt(noise(3.4), 35, 420); am = np.interp(t, np.linspace(0, 3.4, 40), .4+rng.random(40)); c = filt(noise(.3), 700, 7000)*np.exp(-T(.3)*14); x = 1.6*r*am*np.exp(-t*1.1); x[:len(c)] += .7*c; return v*x*env(len(x), .003, .8)
def rainL(d, v=1): x = filt(noise(d), 1400, 9000)*.10+filt(noise(d), 300, 1400)*.05; dr = np.zeros(int(d*SR)); k = rng.integers(0, max(1, len(dr)-400), int(d*55)); 
def _rain(d, v=1):
    x = filt(noise(d), 1400, 9000)*.10+filt(noise(d), 300, 1400)*.05; n = len(x)
    for i in rng.integers(0, max(1, n-900), int(d*50)): x[i:i+700] += .16*rng.random()*np.sin(2*np.pi*(1200+2600*rng.random())*np.arange(700)/SR)*np.exp(-np.arange(700)/120)
    return v*x*env(n, .25, .25)
rainL = _rain
def wind(d, v=1): t = T(d); x = filt(noise(d), 180, 900); am = .5+.5*np.interp(t, np.linspace(0, d, int(d*2)+2), rng.random(int(d*2)+2)); return v*.34*x*am*env(len(x), .4, .4)
def sea(d, v=1): t = T(d); return v*.30*filt(noise(d), 120, 1500)*(.55+.45*np.sin(2*np.pi*t/2.8))*env(len(t), .3, .3)
def crowd(d, v=1, cheer=True):
    t = T(d); x = np.zeros(len(t))
    for i in range(16):
        f0 = 180+260*rng.random(); vib = 1+.05*np.sin(2*np.pi*(3+3*rng.random())*t+i); s = ((np.cumsum(f0*vib*(1+.15*np.sin(2*np.pi*.4*t+i)))/SR) % 1)*2-1; fm = 650+700*rng.random(); x += filt(s, fm*.7, fm*1.5)*np.clip(np.sin(2*np.pi*(.5+rng.random())*t+i)+.8, 0, 1)
    x = x*.045+filt(noise(d), 500, 3200)*.12; return v*x*env(len(x), .10 if cheer else .4, min(.8, d*.5))
def laugh(v=1, f=230, n=5):
    o = np.zeros(int((n*.15+.3)*SR))
    for i in range(n):
        d = .11; t = T(d); s = ((np.cumsum(f*(1.15-.06*i)*(1-.5*t/d*.4))/SR) % 1)*2-1 if False else ((f*(1.15-.06*i)*t*(1-.8*t)) % 1)*2-1; s = filt(s, 600, 1300)+.5*filt(s, 1300, 2600)+.12*filt(noise(d), 900, 4000)[:len(t)]; k = int(i*.15*SR); o[k:k+len(s)] += s*env(len(s), .012, .05)
    return v*.55*o
def voice(v=1, f=210, n=4, up=0.0):  # cartoon mumble under a speech bubble
    o = np.zeros(int((n*.125+.25)*SR)); F = [(700, 1200), (400, 1900), (500, 900), (620, 1700), (330, 800)]
    for i in range(n):
        d = .10+.03*rng.random(); t = T(d); g = f*(1+.10*(rng.random()-.5)+up*i/n); s = ((g*t*(1+.25*up*t)) % 1)*2-1; a, b = F[rng.integers(5)]; s = 1.2*filt(s, a*.8, a*1.25)+.7*filt(s, b*.85, b*1.2); k = int(i*.125*SR); o[k:k+len(s)] += s*env(len(s), .015, .035)
    return v*.55*o
def yelp(v=1, f=900): d = .13; a = sweep(f, f*1.5, d, .5)+.5*sweep(2*f, 3*f, d, .5); return v*.4*a*np.exp(-T(d)*14)*env(len(a), .004, .03)
def bark(v=1): a = yelp(v, 720); return np.concatenate([a, np.zeros(int(.09*SR)), yelp(v*.9, 800)])
def crack(v=1): t = T(.6); x = filt(noise(.6), 500, 9000)*np.exp(-t*9)*(rng.random(len(t)) > .6); x[:900] += np.linspace(1.4, 0, 900)*rng.standard_normal(900); return v*.7*x+v*.4*np.pad(thud(1), (0, len(t)-len(T(.3))))
def creak(v=1, d=.6): t = T(d); f = 95+45*np.sin(2*np.pi*1.3*t)+20*t; s = (np.cumsum(f)/SR % 1); x = filt((s < .12)*1.0-.12, 300, 2600); return v*.8*x*np.sin(np.pi*t/d)
def bubbles(d, v=1):
    o = np.zeros(int(d*SR)+4000)
    for i in range(int(d*16)): a = rng.integers(0, int(d*SR)); s = pop(.35*rng.random()+.1, 300+700*rng.random()); o[a:a+len(s)] += s
    return v*o
def horn(v=1, d=.5): t = T(d); x = sum(np.sign(np.sin(2*np.pi*f*t))*.3 for f in (233, 294, 349)); return v*.42*filt(x, 180, 2600)*env(len(t), .02, .08)
def bbell(v=1): return v*np.concatenate([bell(88, 0)[:int(.12*SR)], bell(88, 0)])*1.6
def sparkle(v=1):
    o = np.zeros(int(1.6*SR))
    for i, m in enumerate((84, 88, 91, 96, 100)): s = bell(m, 0)[:int(1.2*SR)]; k = int(i*.05*SR); o[k:k+len(s)] += s
    return v*.8*o
def coin(v=1): t = T(.5); return v*.32*(np.sin(2*np.pi*2637*t)*np.exp(-t*16)+.8*np.sin(2*np.pi*3951*t)*np.exp(-t*12)+.4*np.sin(2*np.pi*6100*t)*np.exp(-t*20))
def bounce(v=1): t = T(.16); return v*.75*np.sin(2*np.pi*np.cumsum(120+120*np.exp(-t*50))/SR)*np.exp(-t*24)+v*.2*filt(noise(.16), 300, 1500)*np.exp(-t*50)
def buzzer(v=1, d=.9): t = T(d); return v*.26*filt(np.sign(np.sin(2*np.pi*155*t))+np.sign(np.sin(2*np.pi*157*t)), 100, 3000)*env(len(t), .01, .1)
def skid(v=1, d=1.0): t = T(d); return v*(.30*vnoise(d, 2400, 1100, .3)+.08*np.sin(2*np.pi*np.cumsum(1500-500*t/d+60*np.sin(2*np.pi*30*t))/SR))*env(len(t), .02, .25)
def pencil(v=1, d=.5): t = T(d); return v*.40*filt(noise(d), 1800, 6500)*(np.abs(np.sin(2*np.pi*4.2*t))**.6)*env(len(t), .02, .08)
def paper(v=1, d=.3): t = T(d); return v*.45*filt(noise(d), 1500, 9000)*np.interp(t, np.linspace(0, d, 14), rng.random(14))*env(len(t), .01, .12)
def brush(v=1, d=.5): t = T(d); return v*.30*vnoise(d, 700, 1700, .6)*np.sin(np.pi*t/d)
def hammer(v=1): t = T(.2); return v*.5*(np.sin(2*np.pi*1450*t)*np.exp(-t*32)+.5*np.sin(2*np.pi*2310*t)*np.exp(-t*40))+v*.5*np.pad(step(1), (0, len(t)-len(T(.09))))
def saw(v=1, d=.8): t = T(d); return v*.34*filt(noise(d), 700, 3800)*(np.abs(np.sin(2*np.pi*2.6*t)))*env(len(t), .03, .1)
def tick(v=1): t = T(.05); return v*.35*np.sin(2*np.pi*2100*t)*np.exp(-t*120)
def heartb(v=1): a = thud(.7*v); return np.concatenate([a, np.zeros(int(.02*SR)), .7*a])
def gasp(v=1): d = .32; t = T(d); return v*.34*vnoise(d, 700, 2600, .5)*np.sin(np.pi*t/d)**.7
def sob(v=1, f=250):
    o = []
    for i in range(3): d = .16; t = T(d); s = ((f*(1.1-.2*t/d)*t) % 1)*2-1; o += [filt(s, 380, 900)*np.sin(np.pi*t/d)*.35, np.zeros(int(.09*SR))]
    return v*np.concatenate(o)
def motor(d, v=1, f0=60, f1=60, p=1): t = T(d); f = f0+(f1-f0)*(t/d)**p; ph = np.cumsum(f)/SR; x = ((ph % 1)*2-1)+.7*((ph*2.01 % 1)*2-1)+.5*((ph*.5 % 1)*2-1); return v*.20*filt(x, 60, 1800)*(1+.3*np.sin(2*np.pi*ph*.5))*env(len(t), .08, .15)
def jet(d, v=1, f0=400, f1=2400): t = T(d); return v*(.45*vnoise(d, f0, f1, .6)+.35*filt(noise(d), 60, 420))*env(len(t), .15, .4)
def rotor(d, v=1): t = T(d); x = filt(noise(d), 80, 900); return v*.6*x*(np.clip(np.sin(2*np.pi*11*t), 0, 1)**2+.12)*env(len(t), .2, .3)
def siren(d, v=1): t = T(d); return v*.14*np.sin(2*np.pi*np.cumsum(760+260*np.sin(2*np.pi*.9*t))/SR)*env(len(t), .1, .2)
def sizzle(d, v=1): x = filt(noise(d), 3500, 12000)*.14; return v*x*env(len(x), .1, .2)
def clink(v=1): t = T(.5); return v*.30*sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f, k in ((2093, 14), (3170, 18), (5230, 26)))
def door(v=1): return np.concatenate([creak(.6*v, .5), thud(.7*v)])
def splash(v=1): t = T(1.1); return v*(.8*vnoise(1.1, 2600, 500, .7)*np.exp(-t*3.6)+.5*np.pad(thud(1), (0, len(t)-len(T(.3)))))
def flutter(v=1, d=.7): t = T(d); return v*.4*filt(noise(d), 500, 3000)*np.abs(np.sin(2*np.pi*13*t))*np.sin(np.pi*t/d)
def powerup(v=1): return v*.35*(sweep(180, 1100, .5, 1.6)+.4*sweep(360, 2200, .5, 1.6))*env(int(.5*SR), .05, .1)
def rope(v=1): return creak(v*.7, .35)
def bigfanfare(v=1): return 0
SFX = {k: f for k, f in globals().items() if callable(f)}
# ---------------- music
CH = {'I': (0, 4, 7), 'ii': (2, 5, 9), 'iii': (4, 7, 11), 'IV': (5, 9, 12), 'V': (7, 11, 14), 'vi': (9, 12, 16), 'bVII': (10, 14, 17), 'i': (0, 3, 7), 'iv': (5, 8, 12), 'bVI': (8, 12, 15), 'bIII': (3, 7, 10), 'v': (7, 10, 14), 'V7': (7, 11, 14, 17)}
def song(total, bpm, key, sections):
    b = 60/bpm; bus = np.zeros((int((total+3)*SR), 2))
    def add(x, t, pan=0, g=1):
        k = int(t*SR)
        if k < 0 or k >= len(bus): return
        x = x[:len(bus)-k]; bus[k:k+len(x), 0] += g*x*np.cos((pan+1)*np.pi/4)*1.3; bus[k:k+len(x), 1] += g*x*np.sin((pan+1)*np.pi/4)*1.3
    for t0, t1, mood, chords, g in sections:
        n = max(1, round((t1-t0)/b)); B = (t1-t0)/n; mel = [0, 2, 1, 2, 3, 2, 1, 2]
        for q in range(n):
            t = t0+q*B; bar = (q//4) % len(chords); ch = [key+c for c in CH[chords[bar]]]; nt = ch+[ch[0]+12, ch[1]+12]; first = q % 4 == 0
            if mood == 'sad':
                add(piano(nt[mel[q % 8 if q % 8 < 4 else q % 8]]+12, B, .55), t, -.15, g); 
                if q % 2 == 0: add(piano(ch[0]-12, 2*B, .5), t, -.3, g)
                if first: [add(pad(c, 4*B, .8, 800), t, p, g) for c, p in zip(ch, (-.5, .1, .5))]
                if q % 8 == 6: add(piano(nt[4]+12, B, .4), t+B/2, .3, g)
            elif mood == 'hope':
                for h in range(2): add(pluck(nt[mel[(2*q+h) % 8]]+12, B/2, .65), t+h*B/2, .35*(-1)**h, g)
                add(bass(ch[0]-24, B*.9, .7), t, 0, g) if q % 2 == 0 else None
                if first: [add(pad(c, 4*B, .9, 1300), t, p, g) for c, p in zip(ch, (-.5, .1, .5))]
                add(kick(.5) if q % 2 == 0 else clap(.35), t, 0, g); add(hat(.6), t+B/2, .3, g)
                if q % 8 in (0, 3, 5): add(bell(nt[(q*3) % 5]+24, B, .5), t, .4, g)
            elif mood == 'tense':
                for h in range(4): add(pluck(ch[(h) % 3]-12, B/4, .5 if h else .8), t+h*B/4, .25*(-1)**h, g)
                add(bass(ch[0]-24, B*.95, .8), t, 0, g); add(tom(70, .55), t, 0, g) 
                if q % 2: add(tom(95, .35), t+B/2, .2, g); add(tom(80, .35), t+.75*B, -.2, g)
                if first: [add(pad(c, 4*B, 1.2, 1100), t, p, g) for c, p in zip(ch, (-.5, .1, .5))]
            elif mood in ('epic', 'warm'):
                e = mood == 'epic'
                if first: [add(pad(c+12, 4*B, 1.0, 2400 if e else 1700), t, p, g) for c, p in zip(ch, (-.6, .1, .6))]; 
                if first and e: [add(brass(c, 3.6*B, .8), t, p, g) for c, p in zip(ch, (-.4, 0, .4))]; add(cym(.6 if q % 16 == 0 else .2), t, 0, g)
                for h in range(2): add((pluck if e else piano)(nt[mel[(2*q+h) % 8]]+12, B/2, .6), t+h*B/2, .4*(-1)**h, g)
                line = [4, 3, 2, 3, 4, 4, 3, 1][q % 8]; add((brass if e else bell)(nt[line]+12, B*.9, .75 if e else .6), t, .1, g)
                add(bass(ch[0]-24, B*.9, .9 if e else .6), t, 0, g)
                if e: add(kick(.9), t, 0, g); add(snare(.65) if q % 2 else kick(.3), t+(0 if q % 2 else B*.75), 0, g); add(hat(.8), t+B/2, .3, g); add(hat(.5), t+B/4, .3, g)
                else: add(kick(.45), t, 0, g) if q % 2 == 0 else add(clap(.3), t, 0, g)
    ir = noise(1.6)[:, None]*np.array([1, 1]); ir[:, 1] = noise(1.6); ir *= np.exp(-T(1.6)*4.2)[:, None]; ir /= np.sqrt((ir**2).sum(0)); w = np.stack([fftconvolve(bus[:, c], ir[:, c])[:len(bus)] for c in (0, 1)], 1); return bus+.24*w
def bgm(total, parts, src='out/bgm_user.wav'):  # supplied track cut to the film: (film time, from, to, fade in, fade out, gain dB)
    import scipy.io.wavfile as wv
    r, x = wv.read(src); assert r == SR; x = x.astype(float)/32768; o = np.zeros((int(total*SR)+SR, 2))
    for t, a0, b0, fi, fo, g in parts:
        y = x[int(a0*SR):int(b0*SR)].copy(); n = len(y); i, j = max(1, int(fi*SR)), max(1, int(fo*SR)); y[:i] *= np.sin(np.linspace(0, np.pi/2, i))[:, None]; y[-j:] *= np.cos(np.linspace(0, np.pi/2, j))[:, None]
        k = int(t*SR); n = min(n, len(o)-k); o[k:k+n] += y[:n]*10**(g/20)
    return o
def master(film, total, bpm, key, sections, cues, music_gain=1.0, track=None, ml=-22, src='out/bgm_user.wav', lim=.87, fxl=-17.5):
    mu = sections() if callable(sections) else bgm(total, track, src) if track else song(total, bpm, key, sections); mu = mu[:int(total*SR)+SR]; fx = np.zeros_like(mu)
    for q in cues:
        t, name = q[0], q[1]; kw = dict(q[2]) if len(q) > 2 else {}; pan = kw.pop('pan', 0); g = kw.pop('g', 1); d = kw.pop('d', None); x = SFX[name](d, **kw) if name in ('rainL', 'wind', 'sea', 'crowd', 'bubbles', 'motor', 'jet', 'rotor', 'siren', 'sizzle', 'riser') else SFX[name](**({**kw, 'd': d} if d else kw)); k = int(t*SR)
        if k >= len(fx): continue
        x = g*x[:len(fx)-k]; fx[k:k+len(x), 0] += x*np.cos((pan+1)*np.pi/4)*1.2; fx[k:k+len(x), 1] += x*np.sin((pan+1)*np.pi/4)*1.2
    e = np.abs(fx).max(1); w = int(.05*SR); e = np.convolve(e[::64], np.ones(w//64)/(w//64), 'same'); e = np.repeat(e, 64)[:len(fx)]; e = np.pad(e, (0, len(fx)-len(e))); mu *= (1-.35*np.clip(e*1.6, 0, 1))[:, None]   # the music dips under effects
    n = int(total*SR); fade = np.ones(n); k = int(.6*SR); fade[-k:] = np.linspace(1, 0, k)**1.5
    import scipy.io.wavfile as wv
    for nm, x, L in (('mu', mu, -23), ('fx', fx, -18)):
        x = (x[:n]*fade[:, None]).astype(np.float32); wv.write(f'out/{film}_{nm}.wav', SR, x/max(1, np.abs(x).max()))
    def lufs(f): 
        r = subprocess.run(['ffmpeg', '-hide_banner', '-i', f, '-af', 'ebur128', '-f', 'null', '-'], capture_output=True, text=True).stderr; return float(r.split('Integrated loudness:')[1].split('I:')[1].split('LUFS')[0])
    a, b = lufs(f'out/{film}_mu.wav'), lufs(f'out/{film}_fx.wav')
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'out/{film}_silent.mp4', '-i', f'out/{film}_mu.wav', '-i', f'out/{film}_fx.wav', '-filter_complex', f'[1]volume={ml-a}dB[m];[2]volume={fxl-b}dB,alimiter=limit=0.8[f];[m][f]amix=inputs=2:normalize=0,alimiter=limit={lim}:level=0[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', f'out/{film}.mp4'], check=True)
    print(film, 'music', a, 'fx', b, 'final LUFS', lufs(f'out/{film}.mp4'))
if __name__ == '__main__':
    c = importlib.import_module('cues_'+sys.argv[1]); master(sys.argv[1], c.TOTAL, c.BPM, c.KEY, c.SECTIONS, c.CUES, track=getattr(c, 'TRACK', None), ml=getattr(c, 'MUSIC_LUFS', -22), src=getattr(c, 'TRACK_SRC', 'out/bgm_user.wav'), lim=getattr(c, 'LIMIT', .87), fxl=getattr(c, 'FX_LUFS', -17.5))
