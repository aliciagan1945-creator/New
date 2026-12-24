"""Effects for the elevator, all synthesised here and timed to episode.js."""
import numpy as np, os
from scipy import signal
from scipy.io import wavfile
SR=44100; D=46.0; n=int(D*SR); out=np.zeros((n,2)); rg=np.random.default_rng(8)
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
AR=[4.0,9.25,14.25,19.25,24.25,28.1]; DP=[2.5,8.25,13.25,18.25,23.25,27.3]
OPEN=[4.5,9.5,14.5,19.5,24.5,28.35,41.7,43.85]; SHUT=[1.45,7.65,12.65,17.65,22.65,26.85,39.2,42.95]
env=lambda t,a,b: np.minimum(1,t/a)*np.minimum(1,(t[-1]-t+1e-4)/b)
def ding(f,g=1): return (chime(f,1.5)+.5*chime(f*1.5,1.5))*g
def doors(d): t=T(d); return bp(nz(d),350,1600)*(.6+.4*np.sin(2*np.pi*31*t))*np.hanning(len(t))**.5*.8+np.sin(2*np.pi*np.cumsum(92+22*t/d)/SR)*np.hanning(len(t))*.35
def twang(f=150): t=T(1.1); return np.sin(2*np.pi*np.cumsum(f*(1+.5*np.exp(-t*9)))/SR+2.2*np.sin(2*np.pi*f*2.76*t)*np.exp(-t*6))*np.exp(-t*4.5)
def bed(a,b,lo,hi,g,fa=.4,fb=.4,am=None):
    t=T(b-a); x=bp(nz(b-a),lo,hi)*env(t,fa,fb); put(a,x*(am(t) if am else 1),g)
bed(0,46,45,150,.22,.1,.1)                                                             # the motor hum of the building
for a in OPEN: put(a-.14,ding(880),.32,-.1); put(a,doors(.5),.42)
for a in SHUT: put(a,doors(.5),.36); put(a+.48,thud(62),.35); put(a+.48,knock(210),.25)
for t in (.12,.44,.76,1.02): put(t,knock(240),.17,-.2)                                 # steps on marble
put(1.75,whoosh(.25),.2); put(2.12,clink(1250),.5,-.5); put(2.13,pop(760),.5,-.5); put(2.22,ding(1320),.16,-.4)
put(2.42,creak(.12,420),.5); put(2.5,snap(),1.2,.1); put(2.5,twang(),.8,.1); put(2.56,snap(),.7,-.3)
for i,(a,b) in enumerate(zip(DP,AR)):
    d=b-a; t=T(d); put(a,(bp(nz(d),130,900)*.9+bp(nz(d),900,3600)*.4)*(.2+.8*(t/d)**1.2)*env(t,.08,.03),.75)
    put(a,signal.sawtooth(2*np.pi*np.cumsum(330+520*(t/d)**2)/SR)*bp(nz(d),2000,5200)*.9*(t/d)**1.5,.32,.5)   # rails screaming
    put(b,thud(40),1.25); put(b,clink(320),.8,-.3); put(b,snap(),.7,.3); put(b-.04,creak(.75,92+7*i),.55,.55) # the rope takes the weight
    for k in range(5): put(b+.12+.09*k+.05*rg.random(),clink(1500+900*rg.random()),.12*(1-k/6),rg.uniform(-.6,.6))
    if i: put(a,creak(.3,150),.3,.5)
def scream(t0,f,d,g): t=T(d); w=f*(1+.35*np.sin(np.pi*t/d))*(1+.03*np.sin(2*np.pi*7*t)); s=signal.sawtooth(2*np.pi*np.cumsum(w)/SR); put(t0,(bp(s,550,1000)+.7*bp(s,1100,1700))*env(t,.05,.2),g,-.2)
scream(2.68,330,1.1,.32)
# 9 party
def murmur(a,b,g):
    for _ in range(int((b-a)*11)): f=rg.uniform(140,330); d=rg.uniform(.12,.3); t=T(d); s=signal.sawtooth(2*np.pi*np.cumsum(f*(1+.15*np.sin(2*np.pi*3*t)))/SR); put(a+rg.random()*(b-a-d),bp(s,450,1600)*np.hanning(len(t)),g*rg.random(),rg.uniform(-.7,.7))
murmur(4.6,8.0,.22); t=T(.55); put(4.75,signal.square(2*np.pi*np.cumsum(430+60*np.sin(np.pi*t/.55)+12*np.sin(2*np.pi*28*t))/SR)*env(t,.03,.06),.10,.4)
put(4.63,snap(),.4); put(5.98,whoosh(.25),.5,.2); put(6.02,clink(2300),.5,.2); put(6.05,chime(1760),.25,.2)
# 7 office: wind and paper
bed(9.6,13.0,260,1500,.55,.3,.4,lambda t:.6+.4*np.sin(2*np.pi*.9*t))
for _ in range(70): put(9.7+3.1*rg.random(),bp(nz(.06),1800,8000)*np.hanning(int(.06*SR)),.35*rg.random(),rg.uniform(-.8,.8))
for t in (10.4,10.7,11.0): put(t,creak(.25,230),.3,.1)
put(11.28,snap(),.6); put(11.3,whoosh(.8,250,3500),.9,.1)
# 5 home: rain, the key
bed(14.55,18.1,1800,9000,.30,.3,.4); bed(14.55,18.1,300,900,.15,.3,.4); put(15.1,thunder(),.45,.3)
put(14.75,clink(2900),.25); put(16.0,clink(3100),.4); put(16.4,clink(2700),.9); put(16.41,chime(2350,.8),.45)
for k,tt in enumerate((16.62,16.8,16.95,17.08,17.19)): put(tt,clink(2500-160*k),.42*.72**k,.1)
for k in range(8): put(16.92+.17*k,pop(300-12*k),.10,.3)                                # the windows go dark
# 3 station: steam, whistle, leaving
bed(19.55,23.1,500,2600,.14,.3,.4); t=T(.9)
put(20.95,sum(np.sin(2*np.pi*f*t) for f in (466,587,698))*env(t,.06,.25)*.33+bp(nz(.9),900,3000)*env(t,.06,.25)*.25,.22,.3)
put(21.14,pop(820),.4); put(21.2,whoosh(.7,400,2500),.3)
tt=22.45; g=.5
for k in range(9):
    if tt<23.2: put(tt,bp(nz(.16),200,1300)*np.exp(-T(.16)*18),.8,.2+.08*k); put(tt,thud(70),.25)
    tt+=max(.075,.23-.03*k)
for k in range(5): put(21.4+.32*k,bp(nz(.09),900,3500)*np.hanning(int(.09*SR)),.3,.2)    # snow under her shoes
# 1: alarm, fists on brick
for k in range(3):
    t=T(.55); put(24.42+k*1.21,signal.square(2*np.pi*np.cumsum(np.where(t<.27,520,410))/SR)*env(t,.02,.05),.06)
put(24.3,snap(),.5); put(24.32,bp(nz(.5),60,240)*np.exp(-T(.5)*6),.5)
for k in range(9): put(24.95+k*.2094,thud(74),.75,.1); put(24.95+k*.2094,knock(190),.55,.1)
# B: the dark pulls
bed(28.5,31.0,160,900,.62,.9,.03,lambda t:(.25+.75*(t/2.5)**1.5)*(1+.25*np.sin(2*np.pi*1.7*t))); put(30.3,creak(.7,70),.5); put(30.72,whoosh(.32,300,5000),.7,.3)
out[int(30.97*SR):int(31.0*SR)]*=0
put(31.0,snap(),.9); put(31.0,thud(50),1.0); put(31.02,chime(1047,2.2),.35); put(31.05,chime(1568,2.),.22)
# rewind: everything we heard, dragged backwards
a,b=int(3.0*SR),int(31.0*SR); m=int(4.5*SR); u=np.linspace(0,1,m); pos=(b-1)-(b-a-2)*(.25*u+.75*(.5-.5*np.cos(np.pi*u))); step=np.abs(np.gradient(pos)).mean()
lo=np.stack([bp(out[a:b,c],60,2800) for c in (0,1)],1); rv=np.stack([np.interp(pos-a,np.arange(b-a),lo[:,c]) for c in (0,1)],1)
w=np.minimum(1,np.arange(m)/(.1*SR))*np.minimum(1,np.arange(m)[::-1]/(.1*SR)); s0=int(31.75*SR); out[s0:s0+m]+=rv*w[:,None]*.42
t=T(4.5); put(31.75,bp(nz(4.5),700,3800)*(.5+.5*signal.sawtooth(2*np.pi*13*t))*env(t,.1,.1),.16)
for k,tt in enumerate((32.15,33.0,33.75,34.5,35.2,35.85)): put(tt,ding(660*2**(k*2/12)),.24,.4)
# slow motion: the snap, the leap, the grip
put(36.51,snap(),1.0); t=T(1.0); put(36.51,np.sin(2*np.pi*np.cumsum(85+30*np.exp(-t*3))/SR+2*np.sin(2*np.pi*170*t)*np.exp(-t*3))*np.exp(-t*3),.7)
put(36.6,whoosh(.6,120,1200),.6,.4); put(36.86,thud(46),1.1,.3); put(36.87,creak(.55,80),.7,.4); put(36.87,chime(784,1.6),.3)
put(37.5,thud(38),1.0); put(37.48,whoosh(.9,300,7000),.6)
for k,f in enumerate((784,988,1175,1568)): put(37.5+.05*k,chime(f,2.),.17,-.3+.2*k)
put(37.62,whoosh(.4,500,3000),.3,.5)
# up
put(39.75,thud(44),1.0); put(39.8,creak(.4,130),.4,.4); d=1.5; t=T(d); put(39.75,bp(nz(d),180,3200)*(t/d)**1.3*env(t,.05,.03),.9); put(39.75,np.sin(2*np.pi*np.cumsum(110*2**(t/d*2))/SR)*env(t,.1,.03),.22)
for k in range(10): put(39.85+1.4*(1-.78**k)/(1-.78**10),ding(700+75*k),.13,-.3)
put(41.25,thud(34),1.4); put(41.25,surf(1.6,2.2),1.2); [put(41.25+rg.random()*.7,clink(300+700*rg.random()),.45*rg.random(),rg.uniform(-.8,.8)) for _ in range(22)]
bed(41.4,43.3,300,1700,.22,.3,.6)
for k in range(5): put(41.6+.3*k,chime(2093+300*rg.random(),.9),.06,rg.uniform(-.6,.6))
bed(42.6,43.8,150,700,.35,.3,.2); put(43.22,pop(520),.3,.2)
for k in range(6): put(44.05+.26*k,knock(330),.13,-.4)
def sob(t0): t=T(.22); w=560*(1+.18*np.sin(np.pi*t/.22)); put(t0,(np.sin(2*np.pi*np.cumsum(w)/SR)+.3*np.sin(4*np.pi*np.cumsum(w)/SR))*np.hanning(len(t)),.12,-.4)
for t0 in (44.1,44.36,44.6): sob(t0)
for b in (0,2.75,5.35,6.65,10,11.5,14.95,16.25,20.1,21.7,25.25,29,38.05,40.05,44.5): put(b,pop(),.26)
tt=np.arange(n)/SR; out*=10**(np.interp(tt,[0,2.3,2.45,4.4,4.6,8.1,8.25,19.4,19.6,23.1,23.25,28.3,28.5,30.2,30.7,31.7,31.8,36.2,36.4,43.4,43.8,46],[6,6,0,0,5,5,0,0,3,3,0,0,5,5,1,1,5,5,1,1,8,8])/20)[:,None]
out=np.tanh(out/np.abs(out).max()*3.4)
wavfile.write(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sfx.wav'),SR,(out/np.abs(out).max()*.9*32767).astype(np.int16)); print('sfx ok')
