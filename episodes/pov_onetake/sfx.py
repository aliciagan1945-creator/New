# effects only, no music, no voice. Numbers are video frames (30 fps).
from sfxkit import *
import subprocess,sfxkit
start(10)
# inside: dull rain on the roof; door opens: the full storm
bed([(0,1),(28,1),(46,0),(300,0)],st(150,700),-27)
rain_bed([(0,.12),(28,.15),(46,1),(118,1),(142,.7),(206,.75),(232,1),(262,.7),(300,.5)],-23)
wind_bed([(0,0),(40,.3),(60,1),(300,1)],-28)
def step(w):t=t_(.13);return bp(nz(.13),350,2600 if w else 1500)*np.exp(-t*34)+.8*np.sin(2*np.pi*88*t)*np.exp(-t*38)
def creak():t=t_(.75);f=210+170*t/.75+30*np.sin(2*np.pi*5*t);x=np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))*(.5+.5*np.sin(2*np.pi*np.cumsum(34-20*t)/sr))**3;return fade(bp(x,300,2600),.03,.2)
def rub(d=.5):t=t_(d);n=nz(d)[:len(t)];return fade((bp(n,160,1300)+.35*bp(n,1800,4200))*(.55+.45*np.sin(2*np.pi*17*t))*np.sin(np.pi*t/d)**.6,.02,.06)
def boom():t=t_(1.1);return np.sin(2*np.pi*np.cumsum(95*np.exp(-t*7)+34)/sr)*np.exp(-t*3.4)+.3*bp(nz(1.1),70,900)*np.exp(-t*9)
for f,w in[(6,0),(17,0),(44,0),(54,0),(63,1),(73,1),(83,1),(93,1),(103,1),(113,1),(123,1),(134,1),(144,1)]:add(f,step(w),-15 if w else -18,.25 if f%2 else -.25)
add(23,tick(),-14,.2);add(26,thud(),-20,.2);add(28,creak(),-15,.1)
for f in(118,130,141,150):add(f,whoosh(.12,500,5000),-24,.3)
add(155,poof(),-21,.3)                         # Tatay notices him
add(200,thunder(2.6),-6);add(204,boing(),-24,.2);add(206,boom(),-7)
add(208,whoosh(.8,200,3000),-9)                # he turns round
add(236,whoosh(.35,120,1600),-10);add(246,boom(),-3);add(246,thunder(1.4),-10)
for i,f in enumerate((248,262,278,292)):add(f,rub(.5),-7+i*.7,(-.5,.5)[i%2]);add(f,boom(),-7+i*.6)
sf.write('raw.wav',sfxkit.out,sr,subtype='FLOAT')
subprocess.run('ffmpeg -v error -y -i raw.wav -af alimiter=limit=0.84:level=0:attack=2:release=80,afade=t=out:st=9.8:d=0.2 -ar 48000 mix.wav',shell=True,check=True)
print(f'mix {loud("mix.wav"):.1f} LUFS')
