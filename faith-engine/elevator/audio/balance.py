"""Section levels of score and effects as mixed (dB RMS)."""
import numpy as np
from scipy.io import wavfile
r,m=wavfile.read('audio/music.wav'); r2,s=wavfile.read('audio/sfx.wav'); m=m/32768; s=s/32768
f=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for a,b in [(0,2.4),(2.5,4),(4.6,8),(9.6,13),(14.6,18),(19.6,23),(24.5,27),(28.5,30.9),(31,31.7),(31.8,36.2),(36.4,37.4),(37.5,39.6),(39.75,41.2),(41.25,43),(43.9,46)]: print(f'{a}s music {f(m[int(a*r):int(b*r)])-5:.1f} sfx {f(s[int(a*r2):int(b*r2)])-9.5:.1f}')
