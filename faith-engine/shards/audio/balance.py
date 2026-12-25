"""Section levels of score and effects as mixed (dB RMS)."""
import numpy as np
from scipy.io import wavfile
r,m=wavfile.read('audio/music.wav'); r2,s=wavfile.read('audio/sfx.wav'); m=m/32768; s=s/32768
f=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for a,b in [(0,5),(5.2,8),(8.1,12),(12.2,13),(13,15.4),(15.5,19.4),(19.5,21.5),(22,24.6),(24.7,28.5),(28.6,31),(31,33),(33.1,37.2),(37.4,39.3),(39.4,41),(41,44),(44.2,47.3)]: print(f'{a}s music {f(m[int(a*r):int(b*r)])-3.9:.1f} sfx {f(s[int(a*r2):int(b*r2)])-5.5:.1f}')
