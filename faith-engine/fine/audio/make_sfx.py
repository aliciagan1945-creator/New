"""Effects for one long rope, all synthesised here and timed to episode.js."""
import numpy as np, os
from scipy import signal
from scipy.io import wavfile
SR=44100; D=33.5; n=int(D*SR); out=np.zeros((n,2)); rg=np.random.default_rng(71)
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
env=lambda t,a,b: np.minimum(1,t/a)*np.minimum(1,(t[-1]-t+1e-4)/b)
def ding(f,g=1): return (chime(f,1.5)+.5*chime(f*1.5,1.5))*g
def doors(d): t=T(d); return bp(nz(d),350,1600)*(.6+.4*np.sin(2*np.pi*31*t))*np.hanning(len(t))**.5*.8+np.sin(2*np.pi*np.cumsum(92+22*t/d)/SR)*np.hanning(len(t))*.35
def twang(f=150): t=T(1.1); return np.sin(2*np.pi*np.cumsum(f*(1+.5*np.exp(-t*9)))/SR+2.2*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6))*np.exp(-t*4.5)
def bed(a,b,lo,hi,g,fa=.4,fb=.4,am=None):
    t=T(b-a); x=bp(nz(b-a),lo,hi)*env(t,fa,fb); put(a,x*(am(t) if am else 1),g)

def step(f=95,hard=1): b=T(.09); return np.sin(2*np.pi*f*b)*np.exp(-b*48)*.7+bp(nz(.09),900,4200)*np.exp(-b*75)*.55*hard
def voice(t0,f,d,g,pan=0,up=.35): t=T(d); w=f*(1+up*np.sin(np.pi*t/d))*(1+.03*np.sin(2*np.pi*7*t)); s=signal.sawtooth(2*np.pi*np.cumsum(w)/SR); put(t0,(bp(s,550,1000)+.7*bp(s,1100,1700))*env(t,.04,d*.35),g,pan)
def steps(a,b,dt,f,g,hard=1):
    t=a; k=0
    while t<b: put(t,step(f*(1+.06*(k%2)),hard),g*rg.uniform(.85,1.1),.1*(-1)**k); t+=dt; k+=1
def alarm(a,b,g,pan=-.2):
    t=a
    while t<b:
        for f in (0,.11,.22): d=.075; u=T(d); put(t+f,(np.sign(np.sin(2*np.pi*1980*u))*.35+np.sin(2*np.pi*1980*u)+.4*np.sin(2*np.pi*3960*u))*env(u,.004,.012),g,pan)
        t+=.46
def rattle(a,b,g,f=(1500,3600),r=22,pan=0):
    for _ in range(int((b-a)*r)): put(a+rg.random()*(b-a),clink(rg.uniform(*f)),g*rg.uniform(.3,1),pan+rg.uniform(-.2,.2))

def flap(a,b,dt,g,pan=0):
    t=a
    while t<b: x=bp(nz(.13),250,2600)*np.hanning(int(.13*SR)); put(t,x,g*rg.uniform(.7,1),pan); t+=dt
def fallw(t0,d,f0,f1,g,pan=0): t=T(d); put(t0,np.sin(2*np.pi*np.cumsum(f0*(f1/f0)**(t/d)*(1+.012*np.sin(2*np.pi*6*t)))/SR)*env(t,.05,.12),g,pan)
def strand(t0,g=1,f=150): put(t0,snap(),.75*g,.15); put(t0+.005,twang(f),.42*g,.1); put(t0+.03,whoosh(.35,700,7000),.45*g,.35); put(t0,knock(900),.35*g,.15); put(t0+.12,creak(.5,130),.22*g)
def horn(t0,d,g,f=(392,494)): u=T(d); put(t0,sum(np.tanh(2*signal.sawtooth(2*np.pi*q*u)) for q in f)*env(u,.01,.05)*.4,g,-.1)
def bark(t0,g,pan=0): d=.13; t=T(d); s=signal.sawtooth(2*np.pi*np.cumsum(520*np.exp(-t*5))/SR); put(t0,(bp(s,500,2200)+bp(nz(d),700,2600)*.5)*env(t,.008,.07),g,pan)
def chirp(t0,g,pan): t=T(.09); [put(t0+k*.11,np.sin(2*np.pi*np.cumsum(3100+900*np.sin(np.pi*t/.09)+k*180)/SR)*np.hanning(len(t)),g,pan) for k in range(3)]
def rope(a,b,dt,g):
    t=a; k=0
    while t<b: put(t,step(74+6*(k%2),.35),g,.1); (k%2==0) and put(t+.02,creak(.22,rg.uniform(170,230)),g*.42,.1); t+=dt; k+=1
# ---- dawn: one rope over the clouds ----
put(0,whoosh(.7,250,3200),.5,-.4); rope(.12,1.9,.33,.75); voice(.04,640,.75,.26,-.2,.3); voice(1.3,205,.55,.34,.15,.3); strand(2.0,1.1,165)
bed(0,9.6,180,900,.10,.4,.5); bed(2.05,5.0,250,1500,.20,.3,.5,lambda t:.6+.4*np.sin(2*np.pi*.8*t)); [put(q,creak(.5,f),.30) for q,f in ((2.45,150),(3.05,190),(3.65,140),(4.25,175),(4.75,150))]; fallw(2.35,2.15,1350,300,.075,.3); put(4.55,whoosh(.4,200,1500),.45,.3); put(3.2,clink(1500),.12,-.3); voice(2.1,720,.3,.13,-.3); voice(2.15,520,.32,.12,-.4)
rope(5.05,9.5,.34,.72); flap(5.1,7.4,.27,.55,.1); [put(5.95+q,bp(signal.sawtooth(2*np.pi*np.cumsum(780-900*T(.13))/SR),700,3000)*env(T(.13),.01,.05),.24,.1) for q in (0,.2,.36)]
put(6.2,whoosh(.36,300,3000),.5); put(6.55,thud(52),1.0); put(6.55,bp(nz(.3),200,2200)*np.exp(-T(.3)*17),.9); [put(6.6+k*.05,bp(nz(.06),1800,8000)*np.exp(-T(.06)*60),.35,.2) for k in range(5)]; put(6.62,creak(.45,125),.35)
voice(7.38,200,.6,.34,.15,.25); strand(8.1,.95,150); put(9.12,whoosh(.95,200,2600),.6)
# ---- snow ----
bed(9.4,14.3,350,1900,.20,.5,.4,lambda t:.65+.35*np.sin(2*np.pi*.55*t)); rope(9.8,14.0,.35,.72); [put(q,bp(nz(d),120,1600)*np.hanning(int(d*SR))**.5,.42,.4) for q,d in ((9.9,.5),(12.0,.7))]
voice(10.45,175,.95,.28,.4,.25); put(10.8,whoosh(.7,250,2600),.5,.2); put(11.54,thud(46),1.1); put(11.54,snap(),.4); [put(11.55+k*.045,knock(rg.uniform(280,620)),.42*(1-k*.13),-.1) for k in range(6)]; rattle(11.55,12.1,.3); put(11.6,creak(.5,110),.4)
voice(12.33,190,.6,.34,.15,.2); strand(13.05,.95,138); put(13.85,whoosh(.9,90,1200),.75)
# ---- the city ----
bed(14.1,19.2,90,480,.16,.3,.4)
d=3.3; t=T(d); put(14.3,(bp(nz(d),90,700)*(np.maximum(0,np.sin(2*np.pi*12.5*t))**3)*1.6+bp(signal.sawtooth(2*np.pi*92*t),80,500)*.3)*np.interp(t,[0,.7,1.4,2.0,3.3],[.2,.9,1,.6,0]),.62,-.1)
rope(14.5,18.9,.36,.72); voice(14.98,150,.75,.26,-.1,.2); put(15.45,whoosh(.35,200,2400),.5); put(15.78,thud(38),1.35); put(15.78,surf(.6,8),.9); [put(15.79+k*.04,clink(rg.uniform(500,1400)),.55*(1-k*.1),rg.uniform(-.4,.4)) for k in range(8)]; horn(15.88,.16,.13); horn(16.1,.34,.13); put(15.9,creak(.6,95),.45); flap(15.05,15.9,.055,.22,.4); flap(18.2,18.8,.055,.20,.4)
voice(16.58,185,.35,.32,.15,.1); voice(17.02,180,.6,.34,.15,.35); strand(17.25,1.0,126); put(18.5,whoosh(1.0,80,1500),.8)
# ---- the storm ----
bed(18.8,24.0,900,8000,.22,.5,.7); bed(23.4,28.2,700,5200,.10,.7,.1); bed(18.9,27.9,60,420,.34,.6,.4,lambda t:.6+.4*np.sin(2*np.pi*.42*t)); rope(19.2,23.4,.4,.7)
for h,g in ((19.45,1.0),(21.22,1.15),(23.1,.9),(24.0,.45)): put(h+.03,thunder(),.62*g,rg.uniform(-.4,.4))
voice(20.02,470,.7,.27,-.3,.35); voice(21.32,215,.75,.42,.15,.3); [put(q,creak(.6,f),.36) for q,f in ((19.8,120),(20.9,100),(22.2,128),(23.0,96))]; [put(q,surf(1.2,3),.35,p) for q,p in ((20.4,-.5),(22.6,.5))]
put(23.9,thud(48),.95); put(23.92,creak(.7,88),.45); put(24.12,clink(1700),.24,-.1); voice(24.28,540,1.1,.24,-.1,.12)
for q in np.arange(24.55,27.1,.66): put(q,thud(44)[:9000],.42); put(q+.17,thud(40)[:9000],.28)
voice(25.88,150,.5,.30,.1,-.12); voice(26.45,142,.6,.30,.1,-.2); [put(q,pop(900),.07,.2) for q in (26.2,26.75)]; put(26.7,creak(.42,170),.34)
strand(27.15,1.5,110); put(27.2,whoosh(.95,200,5200),1.0); voice(27.25,600,.65,.18,-.3,-.2); voice(27.3,240,.65,.24,.1,-.25); fallw(27.25,.9,900,240,.10); put(27.93,surf(1.1,4),1.25)
# ---- carried ----
put(28.21,thud(34),1.5); put(28.21,surf(1.4,3.4),.55); [put(28.23+k*.05,chime(523*2**(k/12*1.0),2.0),.13,rg.uniform(-.6,.6)) for k in (0,4,7,12,16,19)]
for q,f in ((28.75,46),(29.28,48),(29.99,50)): put(q,thud(f),1.0); put(q,step(110,1.2),.7); put(q-.3,whoosh(.32,300,3600),.45); put(q+.02,chime(784,1.2),.12)
put(28.78,snap(),.3,-.4); fallw(28.95,.95,700,220,.05,-.6); put(29.3,clink(900),.35,-.4); fallw(29.45,.8,820,260,.05,-.6); put(30.02,bp(nz(.4),1500,7000)*np.exp(-T(.4)*9),.35,-.4)
put(29.88,whoosh(.5,150,2600),.8,.2); put(30.34,thud(36),1.5); put(30.34,knock(260),.6,.3); rattle(30.35,30.8,.26,(1500,3000),24,.3); put(30.36,creak(.4,150),.25,.4)
bed(28.4,33.5,2200,6500,.022,.6,.5); [chirp(q,.05,p) for q,p in ((30.55,-.5),(31.75,.6),(32.6,-.6),(33.0,.4))]
put(30.52,creak(.2,300),.25,.4); steps(30.56,31.4,.11,170,.26,.6); put(30.76,step(95,.8),.55); [bark(q,.20,.3) for q in (30.72,30.9,31.3,31.5)]; put(31.06,pop(520),.42); put(31.06,bp(nz(.12),500,2600)*np.exp(-T(.12)*40),.4)
voice(30.66,170,.55,.27,-.4,.08); voice(31.28,162,.6,.27,-.4,.1); put(31.5,whoosh(.35,200,1400),.5); put(31.55,step(80,.4),.6); voice(31.5,500,.35,.13,.4); voice(31.4,690,.4,.15,.3); [put(31.5+k*.27,chime(1046+k*130,1.0),.06,.2) for k in range(6)]
voice(32.08,640,.95,.27,.2,.3); put(33.1,whoosh(.4,250,3200),.45,.4)
out*=np.clip(1.15-.0*np.abs(out),0,1.15); out=np.tanh(out*.9)/.9
wavfile.write('audio/sfx.wav',SR,(out/np.abs(out).max()*.9*32767).astype(np.int16)); print('ok')
