"""Rolling rock, rain and light: effects synthesised here and timed to episode.js."""
import numpy as np, os
from scipy import signal
from scipy.io import wavfile
SR=44100; D=33.5; n=int(D*SR); out=np.zeros((n,2)); rg=np.random.default_rng(29)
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

def roll(a,b,g,f=60,pan=0,rate=.75,fa=.3,fb=.3): # a boulder grinding over asphalt: low rumble in heaves, knuckles of rock knocking
    t=T(b-a); am=.45+.55*(.5+.5*np.sin(2*np.pi*rate*t+a*2*np.pi*rate))**1.5; put(a,(bp(nz(b-a),f,f*4.5)*1.5+bp(nz(b-a),500,1900)*.22)*am*env(t,fa,fb),g,pan)
    q=a
    while q<b-.1: put(q,knock(rg.uniform(110,240))*.8+0,g*rg.uniform(.25,.7),pan); q+=rg.uniform(.13,.3)
def slam(t0,f,g,pan=.15): put(t0,thud(f),1.1*g,pan); put(t0,surf(.55,9),.75*g,pan); put(t0,knock(170),.8*g,pan); [put(t0+.02+k*.05,knock(rg.uniform(240,700)),.36*g*(1-k*.13),pan+rg.uniform(-.3,.3)) for k in range(6)]
def grunt(t0,f,d,g): voice(t0,f,d,g,.1,.18)
# the climb: one rock, then two, then a whole hill of them
roll(0,4.7,.34,85,.1); roll(4.6,8.5,.42,72,.1); roll(8.4,12.5,.48,64,.1); roll(12.4,16.5,.54,56,.1); roll(16.4,21.9,.55,50,.1); roll(21.85,25.0,.26,44,.1,1.2)
steps(.15,4.4,.59,92,.4); steps(4.7,16.2,.6,86,.34); steps(16.6,21.6,.42,80,.36)
for q in (0,0.02,1.9,5.7,7.05,9.3,11.0,13.1,14.75,16.9,18.5,20.0,22.9,24.2,31.0,32.15): put(q,pop(),.26)
put(2.35,whoosh(.45,300,3000),.3); [grunt(q,f,.4,.2) for q,f in ((3.3,190),(6.4,185),(10.6,178),(13.9,170),(17.9,160),(19.2,152),(21.0,150))]
for q in (4.6,8.4,12.4,16.4,21.8): put(q-.05,whoosh(.8),.42)
roll(3.75,4.68,.75,80,.5,2.2,.5,.03); slam(4.65,60,.8,.25)
fallw(7.88,.55,1500,420,.09,.2); put(8.05,whoosh(.42,250,3000),.5,.2); slam(8.43,52,1.0,.2)
roll(11.5,12.48,.85,66,.5,2.2,.5,.03); slam(12.45,48,1.05,.3)
# storm
bed(16.3,20.8,1100,8500,.30,.4,.9); bed(20.8,28.3,1100,7500,.17,.9,.12); bed(16.4,25.8,70,420,.26,.6,.8,lambda t:.6+.4*np.sin(2*np.pi*.4*t))
for q,g in ((16.66,.95),(18.39,.9),(20.74,.75)): put(q,thunder(),.6*g,rg.uniform(-.4,.4))
voice(18.55,470,.6,.2,-.35,.3); put(20.0,whoosh(.9,200,5200),.55,-.2); [put(20.15+k*.07,chime(784*2**(j/12),1.6),.11,-.3+k*.1) for k,j in enumerate((0,4,7,12,16))]; flap(20.3,21.7,.075,.18,.2)
# the last and biggest one
fallw(21.15,.68,1150,190,.13,.2); put(21.2,whoosh(.65,120,2200),.8,.2); slam(21.83,34,1.75,.2); put(21.85,surf(1.5,3),.5); put(21.9,creak(.7,82),.4); grunt(22.0,140,.6,.3); [put(q,creak(.5,f),.26) for q,f in ((22.6,100),(23.4,92),(24.2,86))]; grunt(23.0,136,.8,.24); voice(24.35,150,.6,.24,.1,-.25)
put(25.2,thud(44),1.1); put(25.22,bp(nz(.35),150,1500)*np.exp(-T(.35)*14),.7); voice(25.3,132,.6,.24,.1,-.2)
for k,q in enumerate((26.3,26.52,26.74,26.95)): put(q,step(96,.7),.5,-.3); put(q+.02,chime((1318,1568,1760,2093)[k],.8),.10,-.4+k*.1)
put(27.0,bp(nz(.4),300,1600)*np.hanning(int(.4*SR)),.35,-.2); put(27.35,chime(988,1.4),.2,-.1)
# lifted
put(28.0,whoosh(.5,300,6000),.7); put(28.17,thud(40),.9); [put(28.17+k*.03,chime(523*2**(j/12),2.0),.15,rg.uniform(-.5,.5)) for k,j in enumerate((0,4,7,12,16))]; u=T(.75); put(28.17,np.sin(2*np.pi*np.cumsum(180*2**(u*2.1))/SR)*env(u,.1,.05),.12); put(28.2,bp(nz(.72),60,320)*env(T(.72),.1,.05)*1.4,.5,.2); rattle(28.25,28.9,.2,(1500,3600),26,.3)
put(28.9,thud(36),1.35); put(28.9,surf(1.2,4),.8); [put(28.9+rg.random()*.45,knock(rg.uniform(300,1300)),.4*rg.uniform(.4,1),rg.uniform(-.5,.7)) for _ in range(22)]; [put(28.95+rg.random()*1.7,chime(1500+rg.random()*2600,.7),.06,rg.uniform(-.7,.7)) for _ in range(40)]; put(28.92,whoosh(1.2,250,6500),.8); flap(29.05,30.6,.07,.18,.4)
bed(29.0,33.5,2200,6500,.022,.6,.5); [chirp(q,.055,p) for q,p in ((29.9,-.5),(31.6,.6),(32.7,-.6))]; [put(29.45+k*.5,step(100,.7),.3,.1) for k in range(3)]; voice(29.5,520,.5,.15,.1,.3); put(30.45,whoosh(.45,200,2600),.4); [put(30.6+rg.random()*2.4,chime(1700+rg.random()*2200,.8),.035,rg.uniform(-.7,.7)) for _ in range(12)]
out=np.tanh(out*.9)/.9
wavfile.write('audio/sfx.wav',SR,(out/np.abs(out).max()*.9*32767).astype(np.int16)); print('ok')
