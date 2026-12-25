"""Section levels of music and effects as mixed (dB RMS)."""
import numpy as np, sys
from scipy.io import wavfile
M,S=(float(v) for v in (sys.argv[1:] or (-6.5,-7.5)))
r,m=wavfile.read('audio/music.wav'); r2,s=wavfile.read('audio/sfx.wav'); m=m/32768; s=s/32768
f=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for a,b in [(0,2),(2.4,4.5),(4.6,5.2),(5.5,8),(8.4,9),(9,12),(12.4,13),(13,16.3),(16.4,18),(18,20),(20,21.5),(21.8,22.6),(23,25),(25.1,26),(26.2,28.1),(28.17,28.9),(28.9,30),(30.5,33.5)]: print(f'{a}s music {f(m[int(a*r):int(b*r)])+M:.1f} sfx {f(s[int(a*r2):int(b*r2)])+S:.1f}')
