"""Effects bed timed to episode.js, mixed quietly under the supplied music track."""
import numpy as np
from scipy import signal
from scipy.io import wavfile
SR=44100; D=33.5; n=int(D*SR); out=np.zeros((n,2)); rg=np.random.default_rng(8)
T=lambda d: np.arange(int(d*SR))/SR
def put(t,x,g=1,pan=0):
    i=max(0,int(t*SR)); x=x[:max(0,n-i)]; out[i:i+len(x),0]+=x*g*(1-max(pan,0)); out[i:i+len(x),1]+=x*g*(1+min(pan,0))
def bp(x,a,b): return signal.sosfilt(signal.butter(2,[a/(SR/2),b/(SR/2)],'band',output='sos'),x)
nz=lambda d: rg.standard_normal(int(d*SR))
def pop(f=620): b=T(.09); return np.sin(2*np.pi*(f*b+f*4*b*b))*np.exp(-b*38)
def whoosh(d,a=300,b=4500): x=bp(nz(d),a,b); return x*np.hanning(len(x))**1.4
def thud(f=48): b=T(.5); return np.sin(2*np.pi*np.cumsum(f+70*np.exp(-b*22))/SR)*np.exp(-b*9)
def chime(f,d=1.4): b=T(d); return sum(np.sin(2*np.pi*f*k*b)*np.exp(-b*(3+k*2))/k for k in (1,2.01,3.02))*.4
def knock(f=520): b=T(.16); return (np.sin(2*np.pi*f*b)*np.exp(-b*55)+.6*np.sin(2*np.pi*f*2.7*b)*np.exp(-b*90))+bp(nz(.16),1500,6000)*np.exp(-b*130)*.7
def clink(f=1900): b=T(.35); return (np.sin(2*np.pi*f*b)+.6*np.sin(2*np.pi*f*1.52*b))*np.exp(-b*22)*.35+bp(nz(.35),900,5000)*np.exp(-b*90)*.8
def surf(d,k=2.6): t=T(d); return (bp(nz(d),90,700)*.9+bp(nz(d),700,5200)*.75)*np.exp(-t*k)*np.minimum(1,t/.05)
def snap(): b=T(.22); return bp(nz(.22),500,5200)*np.exp(-b*38)*1.6+np.sin(2*np.pi*190*b)*np.exp(-b*30)*.7
def creak(d,f): t=T(d); w=f*(1+.22*np.sin(2*np.pi*1.7*t)+.1*rg.random()); p=np.cumsum(w)/SR; return bp(signal.sawtooth(2*np.pi*p)*(.5+.5*np.sign(np.sin(2*np.pi*p*.37))),300,2600)*np.hanning(len(t))**.6
def thunder(k=1.3): d=2.6; t=T(d); return bp(nz(d),30,190)*3*np.exp(-t*k)*(1+.5*np.sin(2*np.pi*3.1*t))+bp(nz(d),400,4500)*np.exp(-t*16)*1.3
H=[5.46-.71*(7-k) for k in range(7)]
for i,t in enumerate(H): put(t,knock(470+40*(i%3)),.85,-.25); put(t+.005,clink(1500+130*(i%2)),.45,.3)
for i,t in enumerate(np.arange(9.37,12.8,.71)): put(t,knock(560+30*(i%3)),.4,-.2)
for i,t in enumerate(np.arange(9.02,12.8,.71)): put(t,knock(430+30*(i%3)),.4,.2)
# sea and wind beds
t=T(26.1); swell=.55+.45*np.sin(2*np.pi*t/3.1-1); grow=np.interp(t,[0,5,12,17,23,26],[.16,.2,.32,.6,.85,1.1]); put(0,bp(nz(26.1),160,1700)*swell*grow,.42)
d=8.4; t=T(d); w=bp(nz(d),240,900)*(.6+.4*np.sin(2*np.pi*.45*t))+bp(nz(d),900,1700)*.45*(.5+.5*np.sin(2*np.pi*.33*t+1)); put(17.0,w*np.minimum(1,t/.8)*np.minimum(1,(d-t)/.1),.6)
for a,b,g in ((13.0,17,.1),(17,25.3,.22)): x=bp(nz(b-a),2500,9000); put(a,x*np.minimum(1,T(b-a)/.6)[:len(x)],g)
for t,a in ((7.86,.8),(10.08,.9),(11.5,.75),(14.34,.75),(15.76,.75),(18.6,.8),(20.02,.8),(21.44,.8),(22.87,1.)): put(t-.35,whoosh(.45,200,2200),.4*a); put(t,surf(1.2),1.0*a); put(t,thud(52),.6*a)
for t in (10.08,11.52,12.62,14.34,15.76,17.45,18.6,18.72,19.31,19.4,20.02,20.12,21.46,22.87,22.95): put(t+.02,snap(),.6,rg.uniform(-.4,.4))
for t,f in ((11.9,150),(13.05,120),(14.6,105),(16.0,112),(17.4,98),(19.9,92),(22.0,85),(23.3,76)): put(t,creak(1.0,f),.32,-.2)
for j in range(12): put(5.5+j*.045,knock(700+30*j),.22,rg.uniform(-.5,.5))                         # boards fly into place
for j in range(24): put(12.94+j*.03,clink(2100+rg.random()*700),.12,rg.uniform(-.5,.5))              # roof tiles
for t in (6.0,8.1): put(t,thud(60),.45,.2)
for j in range(12): put(9.0+j*.17,pop(900+200*(j%2)),.07,-.5+j*.09)                                  # crab leaves home
for t in (0,2.95,5.75,7.1,8.85,10.3,11.75,13.1,14.45,15.75,17.5,18.95,20.25,21.8,23.75,31.0,32.1): put(t,pop(),.3)
for t in (5.46,8.66,12.92,17.18,21.44): put(t-.06,whoosh(.8),.55); [put(t+.08+j*.07,pop(430+j*120),.18,-.2+j*.1) for j in range(4)]
for t in (17.3,19.31,21.46,22.87,24.2): put(t+.04,thunder(),.6,rg.uniform(-.4,.4))
def gull(f): t=T(.42); return np.sin(2*np.pi*np.cumsum(f*(1-.35*t/.42+.1*np.sin(2*np.pi*9*t)))/SR)*np.hanning(len(t))+.4*np.sin(4*np.pi*np.cumsum(f*(1-.35*t/.42))/SR)*np.hanning(len(t))
for t,g in ((1.5,.05),(3.8,.05),(13.9,.09),(14.4,.07),(29.8,.1),(30.2,.08),(30.6,.06),(32.6,.05)): put(t,gull(1450+rg.random()*250),g,rg.uniform(-.6,.6))
# the wave
d=2.25; t=T(d); put(23.1,(bp(nz(d),35,260)*2.2+bp(nz(d),260,1500)*.8)*(t/d)**1.8,1.15)
put(25.34,thud(34),1.4); put(25.34,surf(1.9,1.5),2.0); put(25.36,thunder(1.8),.8)
for _ in range(26): put(25.34+rg.random()*.5,snap(),.6*rg.random(),rg.uniform(-.8,.8))
# under it: everything goes soft
d=2.1; t=T(d); put(26.1,bp(nz(d),40,210)*np.minimum(1,t/.2)*np.minimum(1,(d-t)/.15),.55)
for _ in range(46): b=T(.12); f=rg.uniform(260,900); put(26.1+rg.random()*1.8,np.sin(2*np.pi*(f*b+f*3.2*b*b))*np.hanning(len(b)),.16*rg.random()+.04,rg.uniform(-.7,.7))
for t in (26.35,26.95,27.5): put(t,thud(36),.6); put(t+.2,thud(33),.35)
d=1.4; t=T(d); put(26.8,sum(np.sin(2*np.pi*f*t+f) for f in (523,659,784,1047))*(t/d)**2*.09,1)      # light arriving
put(26.85,whoosh(.9,150,900),.6,.3); put(27.78,chime(1047,1.0),.35); put(27.78,thud(50),.5)
# above it
put(28.167,thud(38),1.1); put(28.13,whoosh(1.3,200,7000),.9)
for j,f in enumerate((523,659,784,1047,1319)): put(28.17+j*.06,chime(f,2.2),.24,-.3+j*.15)
for _ in range(50): put(28.6+rg.random()*2.4,chime(1500+rg.random()*2600,.7),.05,rg.uniform(-.7,.7))
for t in np.arange(28.4,33.4,.71): put(t,surf(.9,3.2),.24)
put(29.6,whoosh(.6,500,3800),.7,.2); put(29.68,chime(1568,1.6),.3); put(29.8,chime(2093,1.6),.2)
out=np.tanh(out/np.abs(out).max()*3.6)   # keep the small sounds audible beside the crash
wavfile.write('audio/sfx.wav',SR,(out/np.abs(out).max()*.9*32767).astype(np.int16)); print('sfx ok')
