"""Section levels of music and effects as mixed (dB RMS)."""
import numpy as np, sys
from scipy.io import wavfile
M,S=(float(v) for v in (sys.argv[1:] or (-6.5,-7.5)))
r,m=wavfile.read('audio/music.wav'); r2,s=wavfile.read('audio/sfx.wav'); m=m/32768; s=s/32768
f=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for a,b in [(0,2),(2,2.4),(2.4,5),(5,6.5),(6.5,7),(7.3,8),(8,8.6),(9,10),(10,11.5),(11.5,12),(13,13.5),(14.3,15.7),(15.7,16.3),(17.2,17.7),(19,20),(20,22),(22,24),(24,27.1),(27.1,28.2),(28.2,28.7),(28.7,30.3),(30.3,31),(31,32),(32,33.5)]: print(f'{a}s music {f(m[int(a*r):int(b*r)])+M:.1f} sfx {f(s[int(a*r2):int(b*r2)])+S:.1f}')
