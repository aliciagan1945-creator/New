"""Effects bed timed to episode.js, mixed quietly under the supplied music track."""
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=44100; D=33.5; n=int(D*SR); out=np.zeros((n,2)); rg=np.random.default_rng(5)
T=lambda d: np.arange(int(d*SR))/SR
def put(t,x,g=1,pan=0):
    i=max(0,int(t*SR)); x=x[:max(0,n-i)]; out[i:i+len(x),0]+=x*g*(1-max(pan,0)); out[i:i+len(x),1]+=x*g*(1+min(pan,0))
def bp(x,a,b): return signal.sosfilt(signal.butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
nz=lambda d: rg.standard_normal(int(d*SR))
def pop(f=620): b=T(.09); return np.sin(2*np.pi*(f*b+f*4*b*b))*np.exp(-b*38)
def whoosh(d,a=300,b=4500): x=bp(nz(d),a,b); return x*np.hanning(len(x))**1.4
def thud(f=48): b=T(.5); return np.sin(2*np.pi*np.cumsum(f+70*np.exp(-b*22))/SR)*np.exp(-b*9)
def chime(f,d=1.4): b=T(d); return sum(np.sin(2*np.pi*f*k*b)*np.exp(-b*(3+k*2))/k for k in (1,2.01,3.02))*.4
def crackle(d,rate,amp=1.):   # wood snaps over a soft roar
    x=bp(nz(d),90,520)*.16
    for _ in range(int(d*rate)):
        i=int(rg.random()*max(d-.05,.01)*SR); y=bp(nz(.03),900,7000)*np.exp(-T(.03)*rg.uniform(110,260))*rg.uniform(.3,1.5); x[i:i+len(y)]+=y[:len(x)-i]
    e=np.minimum(1,np.minimum(T(d)/.15,(d-T(d))/.25)); return x[:len(e)]*e*amp
def roar(d,k): t=T(d); return (bp(nz(d),60,420)*1.1+bp(nz(d),420,2400)*.35)*np.exp(-t*k)*np.minimum(1,t/.03)
for a,b,r,g in ((0,5.5,17,.5),(5.4,8.8,12,.38),(8.7,11.5,9,.3),(12.4,17.2,8,.28)): put(a,crackle(b-a,r),g)
put(0,crackle(26,11),.2,-.1); put(28.2,crackle(5.3,26),.55)
for t in (1.93,4.56,7.86): put(t-.22,whoosh(.24,400,3500),.5,-.2); put(t,thud(62),.55); put(t,roar(.9,4),.55); put(t+.02,crackle(.5,60),.6)
put(9.95,whoosh(.55,200,1500),.45,-.4); put(11.12,whoosh(.42,250,3500),.85,-.2); put(11.5,thud(44),1.0); put(11.5,roar(1.5,2.4),1.0); put(11.52,crackle(.9,80),.8)
put(12.35,whoosh(.8,200,2600),.9)
for t in (13.44,14.35,15.5,16.43): put(t-.2,whoosh(.55,500,2600),.6,-.1); put(t+.05,roar(.4,8),.25)
d=4.9; t=T(d); w=bp(nz(d),160,900)*(.65+.35*np.sin(2*np.pi*.5*t))+bp(nz(d),700,1500)*.5*(.5+.5*np.sin(2*np.pi*.31*t+1))+bp(nz(d),2500,7000)*.14; put(17.0,w*np.hanning(len(t))**.35,.95)
d=5; t=T(d); put(21.6,bp(nz(d),180,600)*np.hanning(len(t))**.5,.1)
for t in (0,2.95,5.75,7.15,8.8,11.8,13.15,14.85,16.1,17.6,19.1,20.1,21.85,23.3,31.0,32.1): put(t,pop(),.3)
for t in (5.46,8.66,12.92,17.18,21.44): put(t-.06,whoosh(.8),.55); [put(t+.08+j*.07,pop(430+j*120),.2,-.2+j*.1) for j in range(4)]
for t0,m in ((8.72,4),(13.55,4),(17.35,4),(29.63,4),(29.93,4)): [put(t0+.09+j*.18,pop(300+j*30),.22,-.3) for j in range(m)]
b=T(.75); g=signal.sawtooth(2*np.pi*(74*b+3*np.sin(2*np.pi*3*b)))*(1+.6*np.sin(2*np.pi*27*b)); put(17.45,bp(g,80,900)*np.hanning(len(b))**.6,.55,-.3)   # bear
for j in range(4): put(17.4+j*.33,thud(40),.3,-.3)
for t in np.arange(21.5+.36,25.1,2*np.pi/4.4): put(t-.08,thud(38),.75); put(t+.16,thud(34),.45)                       # the ember's heartbeat
put(25.3,bp(nz(.9),1500,6500)*np.exp(-T(.9)*4.5),.5)                                                               # hiss as it dies
for j in range(4): put(26.2+j*.18,chime(1047*(1,1.122,1.26,1.498)[j],.8),.11,.4-j*.1); put(26.2+j*.18,bp(nz(.12),500,2600)*np.exp(-T(.12)*30),.25,.3)
d=.72; t=T(d); put(27.43,bp(nz(d),500,3200)*np.sin(np.pi*t/d)**.7,.75,.15)                                           # the breath
for _ in range(26): put(27.5+rg.random()*.6,chime(1800+rg.random()*2600,.5),.05,rg.uniform(-.5,.5))
put(28.167,thud(36),1.0); put(28.167,roar(2.6,1.1),1.25); put(28.12,whoosh(1.3,200,6000),.9); put(28.2,crackle(1.2,120),.9)
for _ in range(42): put(28.9+rg.random()*.35,chime(2600+rg.random()*4200,.35),.12,rg.uniform(-.9,.2))                  # ice shatters
put(28.9,bp(nz(.4),2500,9500)*np.exp(-T(.4)*13),.7,-.4)
for _ in range(30): put(29.6+rg.random()*2.8,chime(1500+rg.random()*2400,.7),.05,rg.uniform(-.7,.7))
wavfile.write('audio/sfx.wav',SR,(out/np.abs(out).max()*.9*32767).astype(np.int16)); print('sfx ok')
