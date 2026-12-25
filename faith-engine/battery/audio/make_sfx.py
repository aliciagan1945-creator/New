"""Effects for one long day, all synthesised here and timed to episode.js."""
import numpy as np, os
from scipy import signal
from scipy.io import wavfile
SR=44100; D=50.0; n=int(D*SR); out=np.zeros((n,2)); rg=np.random.default_rng(44)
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
def crowd(a,b,g,lo=140,hi=330):
    for _ in range(int((b-a)*16)): f=rg.uniform(lo,hi); d=rg.uniform(.14,.34); t=T(d); s=signal.sawtooth(2*np.pi*np.cumsum(f*(1+.18*np.sin(2*np.pi*3*t)))/SR); put(a+rg.random()*(b-a-d),bp(s,450,1700)*np.hanning(len(t)),g*rg.random(),rg.uniform(-.8,.8))
def plug(t0,g=1,pan=-.15): # prongs in, then the charge going out of her
    put(t0-.28,whoosh(.3,500,5000),.35*g,pan); put(t0,snap(),.55*g,pan); put(t0+.012,knock(700),.45*g,pan); put(t0,thud(60),.6*g)
    d=.55; t=T(d); put(t0+.04,(signal.sawtooth(2*np.pi*np.cumsum(120+30*rg.standard_normal(len(t)).cumsum()/np.sqrt(SR))/SR)*.4+bp(nz(d),1500,8000))*np.exp(-t*7)*(np.sin(2*np.pi*33*t)>-.2),.22*g,pan)
    d=.6; t=T(d); put(t0+.1,np.sin(2*np.pi*np.cumsum(880*np.exp(-t*2.6))/SR)*env(t,.01,.2),.22*g)
def unplug(t0,k):
    put(t0-.03,pop(430+60*k),.55,-.2); put(t0,bp(nz(.1),1200,7000)*np.exp(-T(.1)*50),.45,-.2); put(t0+.03,whoosh(.3,600,6000),.30,.1); put(t0+.3,knock(420+40*k),.40,.25); put(t0+.3,chime(660*2**(k*2/12),1.2),.14,.25)
def lowbeep(t0,g=.16): u=T(.11); [put(t0+q,np.sin(2*np.pi*fr*u)*env(u,.005,.02),g) for q,fr in ((0,1320),(.15,990))]
def rattle(a,b,g,f=(1500,3600),r=22,pan=0):
    for _ in range(int((b-a)*r)): put(a+rg.random()*(b-a),clink(rg.uniform(*f)),g*rg.uniform(.3,1),pan+rg.uniform(-.2,.2))
# ---- morning ----
alarm(0,1.15,.24); put(0,whoosh(.55,250,3200),.6); put(.42,thud(62),.7); put(.42,creak(.18,240),.25,-.3); put(.2,whoosh(.7,200,1600),.4,-.5); voice(.02,360,.45,.18); voice(.5,380,.4,.16)
steps(.55,2.6,.2,112,.28); steps(0.1,1.3,.13,150,.13,.7); steps(2.65,7.35,.235,118,.26,1.2)
voice(1.3,560,.45,.24,-.4,.25); voice(4.05,690,.95,.24,-.4,.2); voice(6.3,250,.7,.20,-.4,.2)
bed(2.6,7.2,2400,9000,.10,.4,.6,lambda t:.7+.3*np.sin(2*np.pi*9*t)); put(2.8,clink(900),.35,.2); put(3.42,whoosh(.45,400,4200),.5,.1); put(3.42,clink(760),.25,.1); put(4.12,step(90,.4),.5,-.3); put(4.12,bp(nz(.12),300,1500)*np.exp(-T(.12)*40),.5,-.3)
put(5.95,whoosh(.5,300,3600),.42,-.1); put(6.5,knock(360),.45,-.5)
for t0 in (1.35,4.2,6.4): plug(t0)
# ---- street and bus ----
bed(7.3,13.4,120,900,.22,.5,.6); steps(7.4,9.15,.2,96,.30,.9); voice(8.32,400,.4,.26); voice(8.75,430,.55,.28); put(7.9,bp(nz(.5),2500,9000)*np.exp(-T(.5)*6),.35,.4)
d=4.3; t=T(d); w=np.interp(t,[0,1.2,3.0,3.9,4.3],[44,78,96,58,40]); put(8.3,(bp(signal.sawtooth(2*np.pi*np.cumsum(w)/SR),50,420)*.9+bp(nz(d),200,1300)*.4)*env(t,.35,.5),.50,.25)
put(9.4,snap(),.45); put(9.42,clink(620),.45,.1); put(9.15,whoosh(.4,300,3500),.5); bed(9.5,12.0,700,3600,.26,.3,.4,lambda t:.7+.3*np.sin(2*np.pi*1.4*t)); [put(8.05+q,signal.sawtooth(2*np.pi*f*T(.2))*env(T(.2),.01,.04),.10,.4) for q in (0,.24) for f in (311,392)]
put(11.85,bp(nz(.55),2600,8000)*np.hanning(int(.55*SR)),.30,.3); put(12.42,thud(60),.7); steps(12.5,13.4,.19,98,.28)
# ---- diner ----
crowd(13.3,18.5,.085); put(13.4,ding(1568),.20,-.3); steps(13.5,16.6,.23,128,.22,1.2); rattle(13.5,16.6,.13); voice(14.32,170,.8,.30,-.4,.15); plug(14.4); rattle(14.4,15.1,.30)
put(16.7,whoosh(.5,300,3800),.5); [put(16.74+.05*k,clink(1500+170*k),.22,-.3+.06*k) for k in range(5)]; [put(17.2+.028*k,clink(2700-130*k),.42,-.3+.06*k) for k in range(11)]; put(17.22,thud(58),.8); put(17.22,surf(.35,9),.35); steps(17.5,18.8,.2,120,.22,1.1); put(18.25,clink(1300),.5,-.3); rattle(18.25,18.6,.3,pan=-.3)
# ---- market ----
bed(18.8,22.6,300,1900,.20,.3,.05,lambda t:.55+.45*np.abs(np.sin(2*np.pi*6.5*t))); rattle(18.9,22.5,.10,(2200,5200),16,.2); bed(18.8,25,110,260,.05,.3,.6); steps(18.8,19.3,.17,120,.2); put(20.1,whoosh(.4,300,3000),.45,-.3); plug(20.5,1.1); voice(20.42,140,.9,.32,-.4,.1); put(20.65,bp(nz(.2),1500,8000)*np.hanning(int(.2*SR)),.4,-.3)
d=.42; t=T(d); put(22.16,creak(d,170)*1.0,.5,-.2); put(22.53,twang(98),1.1,-.2); put(22.55,whoosh(.5,250,4200),.9); voice(22.58,520,.45,.32,0,.3)
put(22.72,snap(),.9,.3); put(22.72,surf(.8,4.5),.9,.3); put(22.74,thud(42),1.1); [put(22.75+.9*rg.random()**1.3,clink(rg.uniform(700,1700)),.42*rg.uniform(.4,1),rg.uniform(0,.8)) for _ in range(34)]; put(23.08,thud(44),1.3); put(23.09,step(70),.7); put(23.9,creak(.4,130),.2); [put(23.9+.3*k,clink(900-60*k)*.6,.12,.6) for k in range(4)]
# ---- night, home ----
steps(24.2,26.1,.34,82,.27,.6); [put(24.3+.34*k,bp(nz(.16),500,2200)*np.hanning(int(.16*SR)),.18) for k in range(6)]; [put(24.1+.9*k,creak(.6,rg.uniform(85,120)),.22,-.4) for k in range(5)]
[put(24.9+q+.09*k,np.sin(2*np.pi*4300*T(.05))*np.hanning(int(.05*SR)),.045,.6) for q in (0,.6,1.2) for k in range(3)]; put(25.5,creak(.35,260),.25,.1); put(25.75,knock(190),.4)
bed(26.15,28.3,1400,8200,.20,.25,.3); bed(26.15,28.3,300,900,.10,.25,.3); [put(26.3+.27*k,clink(rg.uniform(1500,2300)),.22) for k in range(7)]; voice(27.2,600,1.1,.15,.2,.2)
lowbeep(22.0); lowbeep(25.0); lowbeep(27.95,.2); [put(28.45+q,bp(nz(.09),900,5000)*np.exp(-T(.09)*45),.35) for q in (0,.14,.3)]; d=.7; t=T(d); put(28.5,np.sin(2*np.pi*np.cumsum(210*np.exp(-t*2.4))/SR)*env(t,.02,.3),.4)
put(28.62,creak(.25,120),.25); put(28.86,thud(50),1.0); put(28.88,surf(.35,8),.4)
def sob(t0,f=430,g=.13,p=0): t=T(.24); w=f*(1+.16*np.sin(np.pi*t/.24)); put(t0,(np.sin(2*np.pi*np.cumsum(w)/SR)+.3*np.sin(4*np.pi*np.cumsum(w)/SR))*np.hanning(len(t)),g,p)
[sob(t0) for t0 in (29.15,29.4,30.9,31.6,33.0)]; [lowbeep(28.9+1.9*k,.15) for k in range(5)]; [put(29.3+1.1*k,pop(1500+120*(k%3))*.6,.10,.3) for k in range(5)]
# ---- the golden cord ----
put(31.0,whoosh(.9,300,2600),.30); put(31.05,chime(784,2.2),.22); put(31.15,chime(1175,2.2),.14); put(31.8,chime(1568,1.4),.10)
for i in range(5): unplug(35.02+.4*i,i)
put(37.2,whoosh(.5,500,6500),.5); put(37.62,snap(),.6); put(37.62,thud(44),1.0); put(37.63,chime(880,2.4),.4); d=3.0; t=T(d); w=70*2**(t/d*3); put(37.7,(signal.sawtooth(2*np.pi*np.cumsum(w)/SR)*.25+np.sin(2*np.pi*np.cumsum(w*2)/SR)*.5)*(t/d)**1.2*env(t,.1,.03),.22); put(37.7,bp(nz(d),600,8000)*(t/d)**2*env(t,.1,.03),.35)
[put(37.9+2.7*(k/22)**.8,pop(420+48*k),.16,(-1)**k*.3) for k in range(23)]; put(38.3,whoosh(1.5,150,1800),.35)
put(40.7,thud(36),1.5); put(40.7,surf(1.6,2.3),.9); [put(40.72+.05*k,chime(f,2.),.16,-.3+.2*k) for k,f in enumerate((1175,1480,1760,2349))]; voice(40.75,560,.6,.24); [put(40.95+.48*k,step(110),.3) for k in range(2)]; put(41.4,bp(nz(.35),250,1500)*np.hanning(int(.35*SR)),.4)
voice(42.7,330,.9,.12,0,-.25); steps(43.35,44.2,.3,95,.24,.6); bed(43.75,45.4,1400,8200,.13,.3,.7); [put(43.9+.28*k,clink(rg.uniform(1500,2300)),.20,-.3) for k in range(5)]
# ---- morning again ----
put(44.0,whoosh(.7,300,4200),.35)
for t0,f in ((44.4,2900),(45.0,3300),(46.0,2700),(47.2,3100),(48.6,2900)):
    for k in range(4): t=T(.09); put(t0+.13*k,np.sin(2*np.pi*np.cumsum(f*(1+.25*np.sin(np.pi*t/.09)*(-1)**k))/SR)*np.hanning(len(t)),.075,.6)
steps(44.7,45.9,.24,150,.12,.5); [put(44.8+.4*k,clink(2100),.08,.3) for k in range(3)]; voice(45.72,680,.8,.18,-.1,.2); put(45.98,snap(),.35); put(46.0,pop(700),.5); put(46.45,ding(1319),.30); put(46.55,ding(1760),.24); steps(47.15,47.95,.16,160,.12,.6); voice(47.42,560,1.0,.20,.3,.25)
[put(48.0+.5*k,knock(1500+300*(k%2)),.16+.05*k) for k in range(4)]; put(49.2,whoosh(.8,300,5200),.55); alarm(49.56,49.9,.20,0)
for b in (0,1.3,4.1,6.3,8.3,14.3,20.4,27.2,29.5,32.2,34.7,41.4,45.7,47.4): put(b,pop(),.24)
tt=np.arange(n)/SR; out*=10**(np.interp(tt,[0,1.2,9.2,9.6,12,13,18.7,22.4,22.6,24,26,26.3,28.3,28.9,31,37,37.6,40.6,41,43,44,49.2,49.5,50],[0,3,2,-3,-2,5,6,5,1,4,4,-1,-1,-3,2,2,2,3,2,3,6,6,-4,-4])/20)[:,None]
out=np.tanh(out/np.abs(out).max()*6.0)
wavfile.write(os.path.join(os.path.dirname(os.path.abspath(__file__)),'sfx.wav'),SR,(out/np.abs(out).max()*.9*32767).astype(np.int16)); print('sfx ok')
