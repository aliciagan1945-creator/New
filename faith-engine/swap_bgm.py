"""Re-score a finished episode with a supplied track, keeping its own effects.
usage: swap_bgm.py TRACK EPISODE_DIR VIDEO OUT LENGTH TURN [MUS SFX OUTDB]
TURN = video time where the track's big entry must land. The track plays from the top, drops back to its quiet
intro just before the turn, enters again on it, and jumps ahead by one phrase so it ends in its own outro."""
import sys, subprocess, numpy as np
from scipy import signal
SR = 48000; ENTRY, PHRASE = 8.69, 11.34            # measured on this track (s)
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','2','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).reshape(-1,2).astype(float)
track, ep, vid, dst, L, turn = sys.argv[1:7]; L, turn = float(L), float(turn); mus, sfx, od = (float(v) for v in (sys.argv[7:] or (-5.2,-6.0,-1.2)))
x = load(track); n = int(L*SR); m = np.zeros((n,2)); S = lambda t: int(round(t*SR))
# exact phrase length: best sample alignment around the measured one
a = x[S(12):S(18)].mean(1); b = x[S(12+PHRASE-.08):S(18+PHRASE+.08)].mean(1); c = signal.fftconvolve(b, a[::-1], 'valid'); k = int(c.argmax()); P = S(PHRASE-.08)+k
print('phrase %.4f s, match %.2f' % (P/SR, c[k]/np.linalg.norm(a)/np.linalg.norm(b[k:k+len(a)])))
def lay(at, frm, to, fi, fo):                      # track[frm:to] laid at video sample `at`
    s = x[frm:to].copy(); t = np.arange(len(s)); g = np.minimum(1, t/max(1,fi))*np.minimum(1, (len(s)-t)/max(1,fo)); s *= (np.sin(np.minimum(g,1)*np.pi/2)**2)[:,None]
    e = min(n, at+len(s)); m[at:e] += s[:e-at]
i0 = S(turn-ENTRY); lay(0, 0, i0, 1, S(.16)); J = S(17.0); X = S(.03)
lay(i0, 0, J+X, 1, 2*X); lay(i0+J-X, J+P-X, len(x), 2*X, 1)
m[-S(.7):] *= np.cos(np.linspace(0,np.pi/2,S(.7)))[:,None]
s = load(ep+'/audio/sfx.wav')[:n]; s = np.pad(s,((0,n-len(s)),(0,0))); db = lambda v: 10**(v/20)
r = lambda q: 20*np.log10(np.sqrt((q**2).mean())+1e-9)
print('music/sfx dB:', ' '.join('%d:%.0f/%.0f' % (t, r(m[S(t):S(t+2)]*db(mus)), r(s[S(t):S(t+2)]*db(sfx))) for t in range(0,int(L),2)))
y = m*db(mus)+s*db(sfx); f = 'alimiter=limit=0.56:level=disabled,volume=%fdB' % od
subprocess.run(['ffmpeg','-v','error','-y','-i',vid,'-f','f32le','-ar',str(SR),'-ac','2','-i','-','-map','0:v','-map','1:a','-c:v','copy','-af',f,'-ar',str(SR),'-c:a','aac','-b:a','256k','-t',str(L),'-movflags','+faststart',dst],input=y.astype(np.float32).tobytes(),check=True)
