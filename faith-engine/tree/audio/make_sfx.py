"""Light effects bed timed to episode.js, mixed quietly under the supplied music track."""
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=44100; D=33.5; n=int(D*SR); out=np.zeros((n,2)); rg=np.random.default_rng(3)
T=lambda d: np.arange(int(d*SR))/SR
def put(t,x,g=1,pan=0):
    i=int(t*SR); x=x[:max(0,n-i)]; out[i:i+len(x),0]+=x*g*(1-max(pan,0)); out[i:i+len(x),1]+=x*g*(1+min(pan,0))
def bp(x,a,b): s=signal.butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'); return signal.sosfilt(s,x)
nz=lambda d: rg.standard_normal(int(d*SR))
def water(d):
    t=T(d); x=bp(nz(d),700,5200)*.25
    for _ in range(int(d*26)):
        s=rg.random()*max(d-.08,.01); b=T(.06); f=500+rg.random()*1100; y=np.sin(2*np.pi*(f*b+f*5*b*b))*np.exp(-b*55)*.5; i=int(s*SR); x[i:i+len(y)]+=y[:len(x)-i]
    return x[:len(t)]*np.minimum(1,np.minimum(t/.08,(d-t)/.12))
def pop(f=620): b=T(.09); return np.sin(2*np.pi*(f*b+f*4*b*b))*np.exp(-b*38)
def whoosh(d,a=300,b=4500): x=bp(nz(d),a,b); return x*np.hanning(len(x))**1.4
def thud(): b=T(.5); return np.sin(2*np.pi*np.cumsum(48+70*np.exp(-b*22))/SR)*np.exp(-b*9)
def chime(f,d=1.4): b=T(d); return sum(np.sin(2*np.pi*f*k*b)*np.exp(-b*(3+k*2))/k for k in (1,2.01,3.02))*.4
for k in range(3): put(k*2.83-.1+.1 if k else 0,water(.72),.5*(1,.9,.7)[k],.3)          # bucket pours (top)
for t in (12.25,14.35): put(t,water(.5),.22,.3)
k=0
while k*3.2<25.8: put(k*3.2+.3,water(1.95),.3,-.1); k+=1                                 # the jug never runs out
for t in (0,4.6,6.1,7.5,8.6,10,12.6,14.5,15.5,16.6,18.8,20.5,22.7,24.5,31.0,32.15): put(t,pop(),.32)
for t in (4.6,8.4,12.4,16.4,21.8):
    put(t-.05,whoosh(.85),.75)
    for j in range(5): put(t+.1+j*.075,pop(420+j*130),.3,-.2+j*.1)                          # growth spurt
d=2.9; t=T(d); buzz=signal.sawtooth(2*np.pi*(168*t+3*np.sin(2*np.pi*5*t)))*.3+signal.sawtooth(2*np.pi*223*t)*.25+nz(d)*.35
put(9.0,bp(buzz,350,3800)*np.hanning(len(t))**.6*(1+.4*np.sin(2*np.pi*23*t)),.5,.1)       # locusts
for j in range(5): put(9.35+j*.52,whoosh(.2,500,3000),.6,.3)
d=5.9; t=T(d); w=bp(nz(d),180,1100)*(.65+.35*np.sin(2*np.pi*.42*t))+bp(nz(d),2500,7000)*.16; put(16.2,w*np.hanning(len(t))**.35,.85)
put(17.3,whoosh(.7,500,5000),.8,.4)                                                       # hat torn off
put(23.4,chime(988,.9),.12); put(25.3,thud(),.9); put(25.95,whoosh(.6,150,1800),.8)
for j,f in enumerate((1318,1568,1760,2093)): put(26.68+j*.17,chime(f,.8),.13,-.4+j*.15)    # footstep flowers
put(27.55,chime(2637,1.0),.3)
b=T(.14); put(28.1,np.sin(2*np.pi*(700*b+5200*b*b))*np.exp(-b*22),.8)                      # drop lands
for _ in range(46): put(28.2+rg.random()*1.7,chime(1500+rg.random()*2600,.6),.07,rg.uniform(-.7,.7))
put(28.17,whoosh(1.2,250,6000),1.0)
for _ in range(60): put(28.25+rg.random()*.7,bp(nz(.05),900,6000)*np.exp(-T(.05)*70),.6,rg.uniform(-.6,.6))   # wood and leaves crackle
put(30.33,pop(300),.5,.3)
for j in range(7): put(29.6+j*.055,pop(520+j*90),.28,rg.uniform(-.6,.6))                  # fruit pops out
for _ in range(16): put(30.6+rg.random()*2.3,chime(1700+rg.random()*2200,.7),.045,rg.uniform(-.7,.7))
wavfile.write('audio/sfx.wav',SR,(out/np.abs(out).max()*.9*32767).astype(np.int16)); print('ok')
