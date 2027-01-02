"""Puts the supplied song (cut on its bars) and synthesised sound effects under a rendered film, then measures the result.
python3 mix.py <film> [nocheck]   reads out/<film>/meta.json + silent.mp4, writes out/<film>.mp4
python3 mix.py <film> beats       lists the shots and words with their beats"""
import sys, json, subprocess, re, os
import numpy as np, scipy.io.wavfile as wv
here = os.path.dirname(os.path.abspath(__file__)); cf = os.path.join(here, '../cpp/films'); sys.path.insert(0, cf); import snd
from songcut import BAR, BT, G, Q, INTRO
SR = snd.SR; film = sys.argv[1]; D = f'{here}/out/{film}'; M = json.load(open(D+'/meta.json')); total = M['total']
if 'beats' in sys.argv:
    for i, (b, t, d) in enumerate(M['shots']): print(f'shot {i+1:2d} beat {b:5.1f} bar {b/4:5.2f} t {t:5.2f} len {d:4.2f} ', ' / '.join(c[2] for c in M.get('caps', []) if c[1] == i+1))
    sys.exit()
# film: (beat of the first drop, beat where the music falls quiet, beat of the payoff drop)
CUT = json.load(open(here+'/cuts.json')); d, q, p = CUT[film]
def plan(d, q, p):
    r = []; pre = d/4
    if pre <= 8: r.append((0, G(8-pre), pre))
    else:
        i = min(2, pre-8); rest = pre-8-i; t = i; r.append((0, INTRO+(2-i)*BAR, i))
        while rest > 1e-6: k = min(4, rest); r.append((t, G(4-k), k)); t += k; rest -= k
        r.append((t, G(0), 8))
    r.append((pre, G(8), (q-d)/4)); n = (p-q)/4; t = q/4; j = 0
    while n > 1e-6: k = min(2, n); r.append((t, Q+(2-k)*BAR if n <= 2 and j == 0 else Q, k)); t += k; n -= k; j += 1
    r.append((p/4, G(8), total/BAR-p/4+.4)); return [x for x in r if x[2] > 1e-6]
song = wv.read(cf+'/out/song.wav')[1].astype(float)/32768; N = int(total*SR); mu = np.zeros((N+2*SR, 2)); P = plan(d, q, p)
for i, (b, s, n) in enumerate(P):
    g = 10**((6 if s < 13.5 and s >= 8 else 0)/20); y = song[int(s*SR):int((s+n*BAR+.02)*SR)].copy()*g; a = int((.004 if b else .01)*SR); z = int(.02*SR); y[:a] *= np.linspace(0, 1, a)[:, None]; y[-z:] *= np.linspace(1, 0, z)[:, None]; k = int(b*BAR*SR); y = y[:len(mu)-k]; mu[k:k+len(y)] += y
fx = np.zeros_like(mu); first = ('rainL', 'wind', 'sea', 'crowd', 'bubbles', 'motor', 'jet', 'rotor', 'siren', 'sizzle', 'riser'); dflt = dict(rainL=1.5, wind=1.5, sea=1.5, crowd=1, bubbles=1, motor=1, jet=1, rotor=1, siren=1, sizzle=.6, riser=1)
for t, name, o in M['fx']:
    kw = dict(o); pan = kw.pop('pan', 0); g = kw.pop('g', 1); dd = kw.pop('d', None)
    x = snd.SFX[name](dd or dflt[name], **kw) if name in first else snd.SFX[name](**({**kw, 'd': dd} if dd else kw)); k = int(t*SR)
    if k >= N: continue
    x = g*x[:len(fx)-k]; fx[k:k+len(x), 0] += x*np.cos((pan+1)*np.pi/4)*1.2; fx[k:k+len(x), 1] += x*np.sin((pan+1)*np.pi/4)*1.2
e = np.abs(fx).max(1); w = int(.05*SR)//64; e = np.convolve(e[::64], np.ones(w)/w, 'same'); e = np.repeat(e, 64)[:len(fx)]; e = np.pad(e, (0, len(fx)-len(e))); mu *= (1-.32*np.clip(e*1.6, 0, 1))[:, None]
fade = np.ones(N); k = int(.5*SR); fade[-k:] = np.linspace(1, 0, k)**1.5
for nm, x in (('mu', mu), ('fx', fx)): x = (x[:N]*fade[:, None]).astype(np.float32); wv.write(f'{D}/{nm}.wav', SR, x/max(1, np.abs(x).max()))
def ff(*a): return subprocess.run(['ffmpeg', '-hide_banner', '-nostats', *a], capture_output=True, text=True).stderr
def lufs(f): r = ff('-i', f, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-').split('Integrated loudness:')[1]; return float(r.split('I:')[1].split('LUFS')[0]), float(r.split('Peak:')[1].split('dBFS')[0])
a, b = lufs(D+'/mu.wav')[0], lufs(D+'/fx.wav')[0]; out = f'{here}/out/{film}.mp4'
for lim in (.62, .5, .4):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', D+'/silent.mp4', '-i', D+'/mu.wav', '-i', D+'/fx.wav', '-filter_complex', f'[1]volume={-17-a}dB[m];[2]volume={-20-b}dB,alimiter=limit=0.8[f];[m][f]amix=inputs=2:normalize=0,alimiter=limit={lim}:level=0[a]', '-map', '0:v', '-map', '[a]', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out], check=True)
    if lufs(out)[1] < -1: break
print('music plan', [(round(x*BAR, 2), round(s, 2), round(n, 2)) for x, s, n in P])
if 'nocheck' in sys.argv: sys.exit()
pr = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'stream=codec_name,width,height,nb_frames,r_frame_rate,duration', '-of', 'json', out], capture_output=True, text=True).stdout)['streams']; L, pk = lufs(out)
v = ff('-i', out, '-vf', 'scale=270:-2,freezedetect=n=0.0008:d=0.4,blackdetect=d=0.25:pic_th=0.97', '-af', 'silencedetect=n=-45dB:d=0.35', '-f', 'null', '-')
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', out, '-vf', 'fps=3,scale=54:96,format=gray', '-f', 'rawvideo', '-'], capture_output=True).stdout; y = np.frombuffer(raw, np.uint8).reshape(-1, 96*54)/255
print(film, pr[0]['width'], 'x', pr[0]['height'], pr[0]['nb_frames'], 'frames', pr[0]['duration'], 's, audio', pr[1]['duration'], 's |', round(os.path.getsize(out)/1e6, 1), 'MB | LUFS', L, 'peak', pk, '| brightness', y.mean().round(3), 'dark share', (y < .15).mean().round(2)); print('frozen', re.findall(r'freeze_start: ([\d.]+)', v), 'black', re.findall(r'black_start:([\d.]+)', v), 'silent', re.findall(r'silence_start: ([\d.]+)', v), '| frames expected', M['frames'])
