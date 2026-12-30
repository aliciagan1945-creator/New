"""A night carnival, five booths and a paid bill: effects synthesised here and timed to episode.js."""
import numpy as np, os
from scipy import signal
from scipy.io import wavfile
SR=44100; D=54.0; n=int(D*SR); out=np.zeros((n,2)); rg=np.random.default_rng(77)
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

def coins(a,b,g,r=20,pan=.1): [put(a+rg.random()*(b-a),chime(rg.uniform(2300,4600),.35)+.5*clink(rg.uniform(2200,4200)),g*rg.uniform(.35,1),pan+rg.uniform(-.4,.4)) for _ in range(int((b-a)*r))]
def buzz(t0,d,g): t=T(d); put(t0,bp(signal.square(2*np.pi*120*t),200,3800)*env(t,.004,.05)*.5,g)
def sign(t0): put(t0-.18,whoosh(.25,300,2600),.5); put(t0,thud(50),1.0); put(t0,clink(520),.6); put(t0+.02,creak(.4,140),.22); buzz(t0+.06,.05,.2); buzz(t0+.16,.14,.18)
def laugh(t0,f,g,pan=0,k=5): [voice(t0+i*.13,f*(1-.03*i),.11,g,pan,.2) for i in range(k)]
def paper(a,b,g,pan=0): t=a; [put(a+i*.045,bp(nz(.05),1800,7500)*np.hanning(int(.05*SR)),g*rg.uniform(.5,1),pan) for i in range(int((b-a)/.045))]
def bigbell(t0,g): put(t0,chime(620,2.8),.8*g); put(t0,chime(1240,2.2),.5*g); put(t0,clink(900),.7*g); [put(t0+.12*i,clink(1240),.25*g*(1-i*.15)) for i in range(1,6)]
# hook
put(0,whoosh(.35,250,3200),.7); voice(.02,300,.5,.34,.1,.4); put(.1,whoosh(.25,150,1500),.6,-.2); slam(.33,46,1.35,-.1); put(.33,snap(),.8,-.1); [put(.36+rg.random()*.3,knock(rg.uniform(700,1600)),.25,-.2) for _ in range(9)]
steps(.45,1.3,.13,98,.45); put(1.02,whoosh(.25,400,3000),.35,.3); put(1.2,knock(300),.5,.3); [put(q,pop(),.24) for q in (1.3,)]; laugh(2.5,150,.2,.35)
paper(2.15,2.65,.5,.1); put(2.2,snap(),.4); put(2.95,whoosh(.35,300,3500),.4); steps(3.0,4.3,.15,95,.42)
# sloth
put(3.35,creak(.3,180),.3,.2); sign(3.9); put(4.35,whoosh(.4,300,2500),.4); put(4.92,thud(60),.8); put(4.92,bp(nz(.4),150,1200)*np.exp(-T(.4)*9),.7); [put(4.95+k*.09,creak(.14,260-40*k),.25) for k in range(3)]
[bed(q,q+.5,90,520,.34,.2,.25) for q in (5.15,6.0)]; t=5.1; d=.26
while t<6.9: put(t,knock(1500 if int(t*97)%2 else 1150),.22,.3); t+=d; d=max(.05,d*.88)
put(5.2,whoosh(1.7,300,4200),.45,.2); flap(5.4,6.9,.11,.16,.3); slam(7.0,52,1.1,0); [put(q,bp(nz(.12),200,1800)*np.hanning(int(.12*SR)),.8) for q in (7.15,7.32,7.5)]; [put(q,thud(70),.55) for q in (7.18,7.36,7.54)]; grunt(7.2,190,.35,.2)
put(7.68,pop(300),.7); put(7.7,whoosh(1.0,250,3600),.75,.2); fallw(7.75,1.0,500,1300,.09); voice(7.8,280,.7,.26,.1,.4); slam(8.85,60,.85,.1); paper(8.4,8.9,.3)
# greed
sign(9.55); steps(9.3,10.1,.14,95,.42); coins(9.9,12.0,.30,26); [put(q,whoosh(.2,900,6000),.25) for q in (10.3,10.6,10.9)]; laugh(11.05,140,.2,.4,4); bed(11.15,12.0,180,900,.3,.1,.1,lambda t:.6+.4*np.sin(2*np.pi*24*t)); put(11.98,clink(700),1.0); put(11.98,snap(),.6); put(12.0,whoosh(.6,200,2400),.45)
voice(12.05,290,.6,.24,.1,.35); bed(12.95,14.6,160,800,.26,.1,.1,lambda t:.6+.4*np.sin(2*np.pi*18*t)); coins(12.0,14.5,.17,14); [put(q,creak(.4,f),.2) for q,f in ((12.6,190),(13.4,230),(14.1,170))]; put(14.5,bp(nz(.3),900,7000)*np.hanning(int(.3*SR)),.8); coins(14.6,15.6,.32,44); put(14.93,clink(600),.7); fallw(14.95,.45,900,300,.1); slam(15.45,54,.95,.05)
# envy
sign(16.0); steps(16.1,17.0,.26,90,.36); [put(15.0+i*.12,chime(880*2**(i/6),1),.10,-.3+.3*i) for i in range(3)]; put(17.2,whoosh(1.2,300,1500),.25); bed(17.2,20.2,240,700,.15,.6,.1,lambda t:.55+.45*np.sin(2*np.pi*3.3*t)); [laugh(q,f,.15,p,6) for q,f,p in ((18.35,420,-.4),(18.5,350,0),(18.62,480,.4))]
put(18.38,surf(.6,7),.6); put(18.4,whoosh(.35,300,4200),.7); put(18.6,thud(60),.7); [put(q,creak(.3,f),.28) for q,f in ((18.8,150),(19.2,175),(19.6,200),(19.95,240))]; [grunt(q,f,.3,.22) for q,f in ((18.9,190),(19.5,205))]; put(20.2,snap(),1.0); [put(20.2+rg.random()*.6,chime(1700+rg.random()*2800,.6),.09,rg.uniform(-.6,.3)) for _ in range(26)]; put(20.25,whoosh(1.0,250,3600),.75,.2); voice(20.3,300,.65,.24,.2,.35); slam(21.3,54,.95,.2)
# wrath
steps(21.4,22.5,.12,150,.24,.8); voice(21.8,560,.4,.2,-.2,.35); put(22.65,bp(nz(.2),200,2600)*np.exp(-T(.2)*18),1.0); put(22.65,pop(260),.6); sign(21.92); [bed(q,q+.3,2500,9000,.22,.02,.2) for q in (22.95,23.3,23.65,24.0)]; voice(23.02,150,1.1,.42,.1,.25); [put(q,thud(62),.7) for q in (23.1,23.4,23.7)]; voice(23.3,620,.4,.13,-.3,-.2)
steps(24.25,24.6,.12,90,.5); put(24.5,knock(260),.5); put(24.72,whoosh(.3,180,2600),1.0); slam(25.0,40,1.7,0); fallw(25.02,.33,300,2200,.22); put(25.02,whoosh(.36,300,6000),.7); bigbell(25.35,.95); put(25.35,surf(1.2,4),.9); put(25.35,thud(40),1.2); bed(25.35,30.8,140,1300,.22,.2,1.4,lambda t:.7+.3*np.sin(2*np.pi*7*t)*np.sin(2*np.pi*1.7*t)); [put(25.5+rg.random()*4.5,knock(rg.uniform(900,2600)),.16,rg.uniform(0,.6)) for _ in range(34)]
put(25.72,creak(.6,80),.7); put(25.85,whoosh(.6,120,1500),.7,.3); slam(26.35,34,1.75,.35); rattle(26.35,26.9,.3,(500,1700),24,.35); [voice(q,600,.28,.11,-.35,-.25) for q in (27.0,27.7,28.05)]; put(28.15,knock(900),.25,-.3); steps(28.25,30.0,.125,155,.26,.8); voice(28.4,185,.5,.17,.1,-.25)
# pride
steps(29.4,31.2,.225,84,.5); sign(31.2); [put(31.2+i*.12,clink(700),.25) for i in range(4)]; put(31.3,whoosh(.3,300,2500),.4); put(31.95,chime(1568,1.8),.4); put(31.95,clink(1500),.5); [put(31.97+k*.04,chime(1568*2**(j/12),1.4),.13,.2) for k,j in enumerate((4,7,12))]; bed(31.9,34.3,45,240,.6,.2,.3); bed(31.9,34.3,300,1100,.12,.2,.3,lambda t:.6+.4*np.sin(2*np.pi*11*t)); [put(q,whoosh(.4,300,2600),.28) for q in (32.3,32.95,33.6)]; bed(34.2,36.2,250,1100,.16,.5,.3,lambda t:.6+.4*np.sin(2*np.pi*.7*t))
put(35.88,snap(),1.0); [put(35.9+k*.05,knock(rg.uniform(300,900)),.5) for k in range(5)]; slam(36.12,50,.9,0); voice(36.15,330,1.1,.32,0,-.35); put(36.15,whoosh(1.4,250,4200),.8); fallw(36.2,1.25,1500,240,.09); [put(q,whoosh(.18,400,4000),.4) for q in (36.55,36.85,37.1,37.27,37.4)]; slam(37.5,32,1.9,0); put(37.5,surf(1.3,3.5),.6); put(37.48,clink(1500),.5,.4); [put(37.7+.14*k*(1+.0*k),clink(1700),.3*(1-k*.2),.4) for k in range(4)]
# lights out
[buzz(q,.06,.3) for q in (37.6,37.75,37.88)]; put(38.08,thud(58),.9); paper(37.8,39.3,.42); [put(q,thud(36),.8,.3) for q in (37.95,38.3)]; laugh(38.3,95,.32,.3,6); voice(39.8,165,.8,.17,0,-.2); put(40.95,whoosh(.6,150,1200),.4,.3)
[put(q,step(80,.6),.38,-.4+.1*k) for k,q in enumerate((40.65,40.95,41.25,41.55))]; [put(40.7+k*.09,chime(784*2**(j/12),2.0),.10,-.5+k*.1) for k,j in enumerate((0,4,7,12,16))]; paper(41.7,41.95,.5,-.2); put(41.8,snap(),.35,-.2); paper(43.4,44.8,.55); put(43.35,whoosh(1.4,300,4600),.55); [put(43.5+k*.22,whoosh(.25,500,4500),.35,(-1)**k*.4) for k in range(6)]; bed(44.6,45.4,900,6000,.3,.7,.03)
# paid
put(45.4,thud(36),1.4); put(45.4,surf(1.4,3.5),.9); put(45.42,whoosh(1.3,250,7000),.9); fallw(45.45,1.0,260,900,.14,.6); [put(45.45+rg.random()*1.6,chime(1500+rg.random()*2600,.8),.07,rg.uniform(-.7,.7)) for _ in range(40)]; flap(45.6,47.2,.09,.14,.2)
for i,q in enumerate((45.75,46.0,46.25,46.5,46.95)): put(q+.02,whoosh(.22,500,4000),.4); put(q+.2,thud(64),.8); put(q+.2,knock(420),.55); put(q+.2,chime(784*2**((0,2,4,7,12)[i]/12),1.6),.24)
bed(46.5,54,2200,6500,.020,1,.6); [chirp(q,.05,p) for q,p in ((48.0,-.5),(50.9,.6),(53.0,-.6))]; steps(50.0,51.0,.12,150,.3,.8); voice(50.3,620,.45,.15,.1,.4); put(51.05,bp(nz(.4),200,1400)*np.hanning(int(.4*SR)),.6); [put(51.1+k*.08,chime(1046*2**(j/12),1.2),.09,.2) for k,j in enumerate((0,4,7))]
for q in (4.95,7.85,10.3,12.85,16.75,21.75,23.0,26.9,29.7,32.3,34.75,38.3,39.75,42.0,48.3,49.6,51.7): put(q,pop(),.24)
out=np.tanh(out*.9)/.9
wavfile.write('audio/sfx.wav',SR,(out/np.abs(out).max()*.9*32767).astype(np.int16)); print('ok')
