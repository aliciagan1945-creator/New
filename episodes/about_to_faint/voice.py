# Makes the voiceover with the free Kokoro voice (pip install kokoro-onnx soundfile; model files k.onnx and v.bin from the kokoro-onnx releases page).
# usage: python3 voice.py af_heart 1.05 voice.wav
import sys,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
k=Kokoro('k.onnx','v.bin'); L=[l.strip() for l in open('script.txt')]
v,sp=sys.argv[1],float(sys.argv[2]); gap=[.16,.26,.10,.06,.24,.16,.24,.20,.24,.26,.12,0]
G=[' '.join(L[2:5]) if i==2 else l for i,l in enumerate(L) if i not in(3,4)]; g=[.18,.26,.26,.16,.26,.22,.16,.28,.28,.14,0]
out=[np.zeros(1200,'f4')]
for l,q in zip(G,g):
    a,sr=k.create(l,voice=v,speed=sp,lang='en-us'); n=np.where(np.abs(a)>.012)[0]; a=a[max(0,n[0]-480):n[-1]+1400]; a[-600:]*=np.linspace(1,0,600); out+=[a,np.zeros(int(q*sr),'f4')]
a=np.concatenate(out); sf.write(sys.argv[3],a/np.abs(a).max()*.89,sr); print(v,round(len(a)/sr,2),'s')
