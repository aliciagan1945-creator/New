"""Effects for the night road, all synthesised here and timed to episode.js."""
import numpy as np, os
from scipy import signal
from scipy.io import wavfile
SR=44100; D=48.0; n=int(D*SR); out=np.zeros((n,2)); rg=np.random.default_rng(12)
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

def porcelain(g=1): # a piece of him goes: hard crack, then splinters ringing on stone
    d=1.0; x=np.zeros(int(d*SR)); add=lambda t,y,a:x.__setitem__(slice(int(t*SR),int(t*SR)+len(y[:len(x)-int(t*SR)])),x[int(t*SR):int(t*SR)+len(y)]+a*y[:len(x)-int(t*SR)])
    add(0,snap(),1.0); add(.004,bp(nz(.12),2500,9000)*np.exp(-T(.12)*45),1.2)
    for k in range(13): f=rg.uniform(2100,5200); b=T(.16); add(.02+.75*rg.random()**1.6,(np.sin(2*np.pi*f*b)+.5*np.sin(2*np.pi*f*1.63*b))*np.exp(-b*rg.uniform(35,80)),.30*rg.uniform(.3,1))
    return x*g
def step(f=95,hard=1): b=T(.09); return np.sin(2*np.pi*f*b)*np.exp(-b*48)*.7+bp(nz(.09),900,4200)*np.exp(-b*75)*.55*hard
def voice(t0,f,d,g,pan=0,up=.35): t=T(d); w=f*(1+up*np.sin(np.pi*t/d))*(1+.03*np.sin(2*np.pi*7*t)); s=signal.sawtooth(2*np.pi*np.cumsum(w)/SR); put(t0,(bp(s,550,1000)+.7*bp(s,1100,1700))*env(t,.04,d*.35),g,pan)
def steps(a,b,dt,f,g,hard=1):
    t=a; k=0
    while t<b: put(t,step(f*(1+.06*(k%2)),hard),g*rg.uniform(.85,1.1),.1*(-1)**k); t+=dt; k+=1
bed(0,8.3,300,1100,.05,.1,.5); bed(8.0,24,200,900,.10,.8,1.2,lambda t:.6+.4*np.sin(2*np.pi*.35*t))       # night air
BRK=[0,5.2,13.0,19.5]
for i,b in enumerate(BRK): put(b,porcelain(),[1.1,1.2,1.2,1.4][i],.05); put(b,thud([58,52,40,34][i]),[.7,.8,1.3,1.6][i])
put(24.7,porcelain(.6),.55,.1); put(24.72,chime(1760,1.8),.18)                                          # the last piece just slips off
steps(.2,1.95,.166,110,.34); steps(2.65,3.42,.166,110,.34); steps(4.02,5.15,.166,110,.34); steps(5.95,8.0,.235,105,.30)
for t0 in (2.3,3.72): put(t0-.45,whoosh(.65,350,3800),.75,.1)                                             # two insults that miss
put(5.2-.45,whoosh(.45,300,3500),.6,.3); put(3.42,whoosh(.4,500,2500),.25); put(3.98,step(80),.5); put(2.85,clink(420),.28,-.5); put(4.2,clink(380),.3,-.5)
voice(.02,340,.55,.22,-.1); voice(5.22,380,.3,.24); 
for t0 in (6.1,6.4): put(t0,bp(nz(.16),1500,7500)*np.linspace(.3,1,int(.16*SR)),.4,.1)                    # tape
t=8.15; k=0
while t<12.05: put(t,knock(230+40*(k%3)),.30,.1*(-1)**k); t+=.155; k+=1                                   # planks underfoot
for k in range(24): tt=8.75+k*.137; put(tt,creak(.14,rg.uniform(180,320)),.20,-.4); put(tt+.05,snap(),.20*rg.uniform(.6,1.2),-.5); put(tt+.12,clink(rg.uniform(260,480)),.14,rg.uniform(-.7,0))
for k in range(4): put(8.2+k*.95,creak(.5,rg.uniform(110,170)),.38,-.2)
for k in range(9): put(11.5+.045*k,snap(),.35,.4); put(11.55+.06*k,clink(300+30*k),.22,.4)
voice(12.2,420,.75,.26,0,.2); put(12.15,whoosh(.85,250,2600),.7)
steps(13.75,15.2,.5,88,.36,.6); [put(13.95+.5*k,bp(nz(.18),500,2400)*np.hanning(int(.18*SR)),.22) for k in range(3)]      # one good foot, one dragging
d=5.1; t=T(d); amp=np.interp(t,[0,.7,3.9,4.1,4.6,5.1],[0,.35,1,1,.55,0]); put(15.5,bp(nz(d),35,240)*(.7+.3*np.sin(2*np.pi*np.cumsum(2+1.1*t)/SR))*amp*2.4,.95,-.3); put(15.5,bp(nz(d),300,1500)*amp*.4,.5,-.3)
for k in range(8): put(16.55+.42*k,thud(44),.45,-.3)
steps(16.0,17.9,.13,105,.27,.6); steps(18.5,19.45,.125,105,.27,.6); voice(16.5,360,.4,.20); voice(19.53,470,.6,.26,.1,.15)
put(19.55,whoosh(.8,250,2600),.6,.2); put(20.35,thud(50),1.0,.1); put(20.36,bp(nz(1.1),250,1900)*np.exp(-T(1.1)*3.2),.55,.2)
bed(21.7,33.7,1600,8500,.24,1.6,.6); bed(22.4,33.7,250,900,.12,1.6,.6)                                    # rain
def boom(t0,g): put(t0,thunder(1.1),g,.2); put(t0,snap(),g*.7,.3)
boom(23.05,.35); boom(25.92,.6); boom(27.34,1.0); boom(28.64,.55)
def sob(t0,f=430,g=.13,p=0): t=T(.24); w=f*(1+.16*np.sin(np.pi*t/.24)); put(t0,(np.sin(2*np.pi*np.cumsum(w)/SR)+.3*np.sin(4*np.pi*np.cumsum(w)/SR))*np.hanning(len(t)),g,p)
for t0 in (24.0,24.3,28.95,29.25,30.0): sob(t0)
steps(25.9,28.3,.52,82,.32,.7); [put(26.1+.52*k,bp(nz(.14),700,3200)*np.hanning(int(.14*SR)),.22) for k in range(4)]
put(28.6,thud(55),.75); put(28.62,surf(.4,7),.35)
steps(29.75,30.75,.33,76,.26,.5); [put(29.9+.33*k,chime(2600,.5),.05,-.3) for k in range(3)]                # sandals and a swinging lantern
put(31.0,chime(784,2.),.22); put(31.05,chime(1175,2.),.14); put(32.9,whoosh(.7,250,5200),.5)
for k in range(16): put(33.15+.085*k,chime(1047*2**([0,2,4,7,9][k%5]/12+k//5*.5/1.5),1.1),.085,-.5+k/16)                   # lights running up the road
def crowd(a,b,g,lo=140,hi=330):
    for _ in range(int((b-a)*16)): f=rg.uniform(lo,hi); d=rg.uniform(.14,.34); t=T(d); s=signal.sawtooth(2*np.pi*np.cumsum(f*(1+.18*np.sin(2*np.pi*3*t)))/SR); put(a+rg.random()*(b-a-d),bp(s,450,1700)*np.hanning(len(t)),g*rg.random(),rg.uniform(-.8,.8))
for k in range(70): u=rg.random(); put(33.8+3.4*u,step(rg.uniform(85,125),.7),.06+.14*u,rg.uniform(-.7,.5))
crowd(34.2,37.7,.10); crowd(37.8,39.4,.06)
for i in range(5): h=39.4+.29*i; put(h-.5,whoosh(.55,700,6500),.30,(-1)**i*.4); put(h,clink(1400+180*i),.55); put(h,chime(1175*2**([0,3,5,7,12][i]/12),1.6),.24,(i-2)*.2)
d=1.5; t=T(d); put(39.5,bp(nz(d),300,5000)*(t/d)**2*env(t,.05,.02),.6)
put(41.0,thud(36),1.5); put(41.0,surf(1.7,2.2),1.0); [put(41.05+.05*k,chime(f,1.8),.13,-.3+.2*k) for k,f in enumerate((1175,1480,1760,2349))]
crowd(41.05,43.0,.26,200,430); [put(41.15+1.6*rg.random(),bp(nz(.03),900,4200)*np.exp(-T(.03)*90),.30*rg.random(),rg.uniform(-.8,.8)) for _ in range(150)]     # cheering, clapping
for t0,f in ((42.4,2900),(43.3,3300),(44.0,2700),(45.6,3100),(46.7,2900)):                                 # morning birds
    for k in range(4): t=T(.09); put(t0+.13*k,np.sin(2*np.pi*np.cumsum(f*(1+.25*np.sin(np.pi*t/.09)*(-1)**k))/SR)*np.hanning(len(t)),.07,.6)
for k in range(12): put(41.1+.09*k,pop(500+45*k),.09,rg.uniform(-.7,.7))                                   # flowers
steps(43.4,44.5,.26,130,.13,.6); [sob(t0,600,.13,.3) for t0 in (44.55,44.85,45.35)]; put(45.4,step(70),.3)
d=.62; t=T(d); put(47.38,bp(nz(d),250,3800)*(t/d)**2.4*env(t,.05,.005),1.1,.1)                              # the next stone
for b in (0,5.9,9.0,13.7,16.5,22.9,28.9,31.7,37.7,41.5,44.7,46.0): put(b,pop(),.24)
tt=np.arange(n)/SR; out*=10**(np.interp(tt,[0,8,12.9,13.4,15.4,19.4,20.6,21.6,28.4,31,33.0,33.3,39.3,41,43,43.4,48],[2,3,1,2,0,0,1,1,-2,-3,-1,4,6,0,2,8,8])/20)[:,None]
out=np.tanh(out/np.abs(out).max()*6.5)
wavfile.write(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sfx.wav'),SR,(out/np.abs(out).max()*.9*32767).astype(np.int16)); print('sfx ok')
