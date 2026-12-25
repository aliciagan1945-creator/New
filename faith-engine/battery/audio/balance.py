"""Section levels of score and effects as mixed (dB RMS)."""
import numpy as np
from scipy.io import wavfile
r,m=wavfile.read('audio/music.wav'); r2,s=wavfile.read('audio/sfx.wav'); m=m/32768; s=s/32768
f=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
for a,b in [(0,1.3),(1.35,4.2),(4.2,7.3),(7.4,9.4),(9.5,12),(12.8,14.4),(14.4,16.6),(16.7,17.3),(18.8,20.4),(20.5,22.4),(22.5,23.2),(23.2,26),(26,28.5),(28.9,31),(31,35),(35,37.6),(37.6,40.7),(40.7,43.5),(43.5,46),(46,49.4),(49.4,50)]: print(f'{a}s music {f(m[int(a*r):int(b*r)])-3.9:.1f} sfx {f(s[int(a*r2):int(b*r2)])-6.0:.1f}')
