# music + sound effects, all synthesised here (nothing sampled), timed to the shots -> work/music.wav, work/sfx.wav
# Keep the instruments (top half); rewrite the numbered timeline (bottom half) for a new film.
import json,os;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import numpy as np, soundfile as sf
from scipy.signal import butter,sosfilt
SR=48000;DUR=json.load(open(R+'work/film.json'))['seconds'];N=int(SR*DUR);rng=np.random.default_rng(11)
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,fs=SR,output='sos'),x)
def add(b,t,x,g=1.,pan=0.):
    i=int(t*SR)
    if i>=N or i<0:return
    x=x[:N-i]; b[i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4); b[i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
# ------------- music: small bronze gongs over a deep hanging gong, 112 bpm, dark scale; night drone underneath
M=np.zeros((N,2));beat=60/112
def kul(m,d=.9):
    u=T(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*r*u+p)*np.exp(-u*k) for r,a,k,p in((1,1,5,0),(2.0,.45,8,.4),(2.92,.30,12,1),(4.15,.16,18,2),(5.43,.10,26,0)))*np.minimum(1,u/.0015)
def agung(m,d=2.6):
    u=T(d);f=hz(m)*(1+.012*np.exp(-u*9));return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-u*1.7)+.4*np.sin(2*np.pi*np.cumsum(f*2.01)/SR)*np.exp(-u*3)+.2*np.sin(2*np.pi*np.cumsum(f*2.7)/SR)*np.exp(-u*5))*np.minimum(1,u/.006)
def tom(f=95): t=T(.45);return np.sin(2*np.pi*np.cumsum(f*(1+.8*np.exp(-t*28)))/SR)*np.exp(-t*9)
def stick(d=.05): u=T(d);return bp(rng.normal(size=len(u)),1800,5200)*np.exp(-u*95)
scale=[62,63,65,69,70,74,75,77];pat=[(0,3),(.5,1),(.75,2),(1.25,0),(2,4),(2.5,3),(3,1),(3.5,2)];alt=[(0,5),(.5,4),(1,3),(1.5,4),(2,1),(2.75,2),(3.25,0)]
nb=int(DUR/beat)+1
for b in range(0,nb,4):
    k=b//4;t0=b*beat
    for o_,q in (alt if k%4==3 else pat):
        if rng.random()<.08: continue
        add(M,t0+o_*beat,kul(scale[(q+(2 if k%8>3 else 0))%8]),.26,.45*np.sin(q*1.7+k))
    add(M,t0,agung(38 if k%2==0 else 39),.62);add(M,t0+2.5*beat,agung(45,1.4),.26,-.2)
    for o_ in np.arange(0,4,.5): add(M,t0+o_*beat,stick(),.07 if o_%1 else .13,.35)
    if k>=1:
        for o_ in(0,1.5,3): add(M,t0+o_*beat,tom(70),.34,-.15)
u=np.arange(N)/SR;dr=sum(np.sin(2*np.pi*f*u+a*np.sin(2*np.pi*.13*u))*g for f,a,g in((73.4,1,.05),(110.2,2,.035),(146.6,3,.02)));M+=dr[:,None]
M*=np.minimum(1,u/.25)[:,None]*np.minimum(1,(DUR-u)/.7)[:,None]
M/=np.abs(M).max();sf.write(R+'work/music.wav',M*.9,SR)
# ------------- effects
S=np.zeros((N,2));t=np.arange(N)/SR
LAB=[(3.22,4.95),(21.9,23.84),(27.42,29.7),(43.92,46.04)];WET=[(53.76,59.42)];DAY=[(40.74,43.92)];ROOM=[(33.42,34.94),(38.32,39.36)]
def env(L,f=.04):
    e=np.zeros(N)
    for a,b in L: e=np.maximum(e,np.clip(np.minimum((t-a)/f+.5,(b-t)/f+.5),0,1))
    return e
el,ew,ed,er=env(LAB),env(WET),env(DAY),env(ROOM);en=np.clip(1-el-ew-ed,0,1)*(1-.55*er)
# crickets and a gecko-quiet night
for f,r,p,g in((4300,17,-.6,.030),(4780,14.3,.55,.026),(3650,9.1,.1,.016)):
    c=np.sin(2*np.pi*f*t)*np.clip(np.sin(2*np.pi*r*t),0,1)**2*(np.sin(2*np.pi*t*.62+f)>-.25);add(S,0,lp(c,9000)*(en+.5*ed),g,p)
for c in(0,1):
    q=bp(rng.normal(size=N),180,1500);q/=np.abs(q).max();S[:,c]+=q*(.5+.5*np.sin(t*.9+c*1.3))*.05*(en+ed)
w=lp(rng.normal(size=N),260);w/=np.abs(w).max();S+=(w*.12*ew)[:,None];h=np.sin(2*np.pi*55*t)*.02+np.sin(2*np.pi*110.6*t)*.012;S+=(h*el)[:,None]
def whoosh(d=.4,g=1.): return swish(d,g,200,2600)
def rip(d=.35): u=T(d);x=bp(rng.normal(size=len(u)),600,5200)*(rng.random(len(u)//220+1).repeat(220)[:len(u)]);return x/np.abs(x).max()*np.sin(np.pi*u/d)**.6
def squeeze(d=.7): u=T(d);return np.tanh(2*np.sin(2*np.pi*np.cumsum(170+190*u/d+18*np.sin(2*np.pi*19*u))/SR))*np.sin(np.pi*u/d)**.8*.5
def flaps(a,b,f,g=.7):
    x=a;i=0
    while x<b: add(S,x,flap(1.),g,(-1)**i*.15);x+=1/f;i+=1
def label(x,ok=None): add(S,x,pop(520 if ok is not False else 300),.26);ok is True and add(S,x+.05,ting(1174,.6),.10);ok is False and add(S,x+.06,thk(),.30)
def rustle(a,d,g=.25): add(S,a,bp(rng.normal(size=int(d*SR)),1500,8000)*np.abs(np.sin(np.pi*T(d)[:int(d*SR)]/d))*(.4+.6*np.abs(np.sin(2*np.pi*9*T(d)[:int(d*SR)]))),g*.35)
def step(big=1):
    u=T(.22);return (tom(62)[:len(u)]*.8*np.exp(-u*10)+bp(rng.normal(size=len(u)),300,2600)*np.exp(-u*26)*.55)*big
def scr(d,lo,hi,a=8): u=T(d);x=bp(rng.normal(size=len(u)),lo,hi);return x/np.abs(x).max()*np.minimum(1,u/.02)*np.exp(-u*a)
def hiss(d): u=T(d);x=bp(rng.normal(size=len(u)),2600,9000);return x/np.abs(x).max()*np.sin(np.pi*np.clip(u/d,0,1))**1.5
def growl(d,f=52): 
    u=T(d);ph=2*np.pi*np.cumsum(f*(1+.18*np.sin(2*np.pi*3*u)-.25*u/d))/SR;x=np.tanh(3*np.sin(ph)+1.2*np.sin(2*ph+.4))*(.65+.35*np.sin(2*np.pi*27*u));x=bp(x+.35*rng.normal(size=len(u)),70,900);return x/np.abs(x).max()*np.abs(np.sin(np.pi*u/d))**.7
def pop(f): u=T(.09);return np.sin(2*np.pi*np.cumsum(f*(1+1.6*u/.09))/SR)*np.exp(-u*45)
def ting(f,d=1.1): u=T(d);return sum(a*np.sin(2*np.pi*f*r*u)*np.exp(-u*k) for r,a,k in((1,1,4),(2.76,.5,7),(5.4,.28,11),(8.93,.12,16)))/1.6
def snap(): u=T(.16);return bp(rng.normal(size=len(u)),900,7000)*np.exp(-u*70)*1.1+tom(120)[:len(u)]*.8
def drip(): u=T(.14);return np.sin(2*np.pi*np.cumsum(700+1500*(u/.14)**2)/SR)*np.exp(-u*26)

def roar(d,f=92,br=.5):
    u=T(d);e=np.minimum(1,u/.10)*np.clip((d-u)/(d*.45),0,1)**1.2;ph=2*np.pi*np.cumsum(f*(1+.55*np.exp(-((u/d-.3)/.22)**2)-.30*u/d+.02*np.sin(2*np.pi*23*u)+.015*np.cumsum(rng.normal(size=len(u)))/np.sqrt(len(u))))/SR
    x=np.tanh(3.5*(np.sin(ph)+.7*np.sin(1.5*ph+.4)+.5*np.sin(2.01*ph)))*(.6+.4*np.sin(2*np.pi*34*u+2*np.sin(2*np.pi*5*u)));x=bp(x,80,1500)+.6*bp(x,1500,3400);n=bp(rng.normal(size=len(u)),250,3000);x=x/np.abs(x).max()+br*n/np.abs(n).max();return x/np.abs(x).max()*e
def flap(b=1.): u=T(.34);n=lp(rng.normal(size=len(u)),420+300*b);n/=np.abs(n).max();return n*np.sin(np.pi*np.clip(u/.34,0,1))**2*b
def thud(b=1.): u=T(.7);n=lp(rng.normal(size=len(u)),900);n/=np.abs(n).max();return (np.sin(2*np.pi*np.cumsum(46*(1+1.6*np.exp(-u*24)))/SR)*np.exp(-u*7)+.6*n*np.exp(-u*16))*b
def blow(d,lo,hi,a=.06,r=.3): u=T(d);x=bp(rng.normal(size=len(u)),lo,hi);return x/np.abs(x).max()*np.minimum(1,u/a)*np.minimum(1,(d-u)/r)
def fire(d):
    u=T(d);x=lp(rng.normal(size=len(u)),1500);y=lp(rng.normal(size=len(u)),220);m=lp(rng.normal(size=len(u)),12);x=x/np.abs(x).max()*.8+y/np.abs(y).max();x*=(.75+.25*m/np.abs(m).max())
    for k in range(int(d*26)):
        j=int(rng.random()*(len(u)-900));x[j:j+900]+=bp(rng.normal(size=900),1200,7000)*np.exp(-np.arange(900)/110)*.35
    return np.tanh(x*1.3)*np.minimum(1,u/.05)*np.minimum(1,(d-u)/.35)
def zap(d,g=1.):
    u=T(d);x=np.sign(np.sin(2*np.pi*120*u))*.25+bp(rng.normal(size=len(u)),1800,9000);gate=(np.repeat(rng.random(len(u)//900+1),900)[:len(u)]>.42)*1.;gate=lp(gate,300);return x/np.abs(x).max()*np.clip(gate,0,1)*np.minimum(1,(d-u)/.08)*g
def twang(): u=T(.3);return np.sin(2*np.pi*np.cumsum(190+60*np.exp(-u*30))/SR)*np.exp(-u*16)+.3*np.sin(2*np.pi*570*u)*np.exp(-u*28)
def thk(): u=T(.12);return tom(170)[:len(u)]*.8+bp(rng.normal(size=len(u)),700,4000)*np.exp(-u*80)*.7
def clank():
    f=1500+1600*rng.random();x=ting(f,.25)*np.exp(-T(.25)*14);y=scr(.05,2000,7000,60)*.4;x[:len(y)]+=y;return x
def screech(d=.9): u=T(d);f=1050+500*np.sin(np.pi*u/d)-250*u/d;x=np.tanh(2*np.sin(2*np.pi*np.cumsum(f*(1+.03*np.sin(2*np.pi*42*u)))/SR))+.5*bp(rng.normal(size=len(u)),900,4200);return bp(x,600,5000)*np.abs(np.sin(np.pi*u/d))**.6
def bubs(a,b,n,g=.16,lo=350,hi=1100):
    for i in range(int(n)):
        f=lo+(hi-lo)*rng.random();u=T(.05+.05*rng.random());x=np.sin(2*np.pi*np.cumsum(f*(1+.9*u/u[-1]))/SR)*np.abs(np.sin(np.pi*u/u[-1]))**.8;add(S,a+rng.random()*(b-a),x,g*(.4+.8*rng.random()),rng.uniform(-.6,.6))
def swish(d,g=1.,lo=120,hi=900):
    u=T(d);x=bp(rng.normal(size=len(u)),lo,hi);return x/np.abs(x).max()*np.sin(np.pi*np.clip(u/d,0,1))**1.6*g
def moan(d,f0,f1):
    u=T(d);f=f0+(f1-f0)*np.sin(np.pi*u/d*.8)+3*np.sin(2*np.pi*4.5*u);ph=2*np.pi*np.cumsum(f)/SR;x=np.sin(ph)+.35*np.sin(2*ph+.5)+.12*np.sin(3*ph);x*=np.abs(np.sin(np.pi*u/d))**.8
    for dl,gg in((.21,.45),(.43,.25)):
        n=int(dl*SR);x[n:]+=x[:-n]*gg
    return x/np.abs(x).max()
def heart(): u=T(.42);x=np.sin(2*np.pi*np.cumsum(58*(1+.7*np.exp(-u*30)))/SR)*np.exp(-u*13);y=np.zeros_like(x);n=int(.17*SR);y[n:]=x[:-n]*.65;return x+y
def click(): u=T(.012);return np.sin(2*np.pi*2300*u)*np.exp(-u*420)
def shine(f=1320): x=ting(f,1.3);y=ting(f*1.5,1.0);n=int(.09*SR);x[n:n+len(y)]+=.6*y;return x
def engine(d,f=27):
    u=T(d);p=(np.maximum(0,np.sin(2*np.pi*f*u/2))**8);n=lp(rng.normal(size=len(u)),420);x=p*(np.sin(2*np.pi*f*2*u)+.8*n/np.abs(n).max());x=lp(x,520);return x/np.abs(x).max()*np.minimum(1,u/.12)*np.minimum(1,(d-u)/.15)
def horn(d=.75): u=T(d);x=sum(np.sin(2*np.pi*f*u+.3*np.sin(2*np.pi*5*u))+.4*np.sin(4*np.pi*f*u) for f in(155,196));return x/np.abs(x).max()*np.minimum(1,u/.05)*np.minimum(1,(d-u)/.2)
def splash(d=.9,b=1.): u=T(d);x=bp(rng.normal(size=len(u)),500,7000);return x/np.abs(x).max()*np.minimum(1,u/.01)*np.exp(-u*5)*b
def creak(d=.5,f=210): u=T(d);x=np.tanh(2.5*np.sin(2*np.pi*np.cumsum(f*(1+.25*np.sin(2*np.pi*2.1*u)))/SR))*(np.sin(2*np.pi*38*u)>0);x=bp(x,250,2200);return x/np.abs(x).max()*np.sin(np.pi*u/d)
def bark(d=.42): return growl(d,96)
# 1 split
add(S,.02,agung(33,2.2),.5);add(S,.98,rip(.38),.45);add(S,1.02,thud(.8),.75);add(S,1.12,whoosh(.55),.45);label(2.42,False)
for a in(1.95,2.45,2.95): add(S,a,heart(),.45)
# 2 blood leaves
add(S,3.22,swish(.4,1,900,5000),.24)
for i in range(26): add(S,3.5+i*.052,drip(),.10+.05*(i%3==0),rng.uniform(-.4,.4))
for a,g in((3.4,.6),(3.95,.5),(4.45,.32)): add(S,a,heart(),g)
u=T(1.3);add(S,3.55,np.sin(2*np.pi*np.cumsum(420-270*u/1.3)/SR)*np.sin(np.pi*u/1.3)**.7,.10)
# 3 snap line, seal
for i in range(7): add(S,5.45+i*.035,click(),.22,-.4+.13*i)
label(5.5);add(S,6.0,snap(),.85);add(S,6.0,twang(),.35);add(S,6.72,squeeze(.85),.30);label(7.5,True)
# 4 gecko
label(8.7);add(S,8.35,scr(.10,1500,6000,30),.25);add(S,8.62,scr(.10,1500,6000,30),.22);add(S,9.12,snap(),.7)
for i in range(9): add(S,9.2+i*.09,scr(.06,900,4500,45),.26,(-1)**i*.3)
# 5 no legs, wings
add(S,10.2,step(.8),.55);label(10.94,False);add(S,11.82,whoosh(.5),.7);add(S,11.95,flap(1.),1.0);add(S,12.3,thud(.5),.35);label(12.0,True)
flaps(12.6,13.7,1.7,.5);add(S,12.75,screech(.5),.06);label(12.9)
# 6 scale
label(13.86);add(S,13.8,creak(.6,190),.14);add(S,14.7,creak(.5,170),.10);label(15.62);add(S,15.1,whoosh(.5),.25)
add(S,16.28,whoosh(.36),.5);add(S,16.62,thud(1.2),1.0);add(S,16.64,creak(.5,120),.22);add(S,16.66,twang(),.35);label(16.7);add(S,17.55,thk(),.35)
# 7 roof
flaps(17.98,19.9,2.6,.75);rustle(17.98,1.2);label(19.4,False);add(S,20.0,thud(.9),.36);rustle(19.98,.5,.22);add(S,20.7,whoosh(.45),.5);add(S,21.1,flap(.7),.5)
# 8 hollow bone, wings grow
add(S,21.95,swish(.4,1,900,5000),.24)
for i,m in enumerate((74,77,81)): add(S,22.7+i*.13,kul(m),.20)
label(22.65,True)
u=T(1.25);add(S,23.98,np.tanh(1.6*np.sin(2*np.pi*np.cumsum(90+230*(u/1.25)**1.5+7*np.sin(2*np.pi*13*u))/SR))*np.sin(np.pi*u/1.25)**.6,.18);add(S,25.0,flap(1.),1.0);add(S,25.2,ting(1174,.8),.12);add(S,25.05,thk(),.35)
flaps(26.24,27.4,1.3,1.0);add(S,26.24,blow(1.15,250,1800,.2,.4),.22)
# 9 gut at home, face
add(S,27.42,swish(.4,1,900,5000),.24);label(28.1,False);add(S,28.25,whoosh(.5),.35);bubs(28.8,29.6,16,.12,120,420)
add(S,30.25,agung(32,1.6),.45);add(S,30.3,shine(740),.13);label(30.36)
flaps(30.98,32.2,2.0,.5);add(S,31.36,screech(.7),.10);label(31.1)
bubs(32.35,33.3,12,.10,250,700);label(32.75);add(S,33.0,ting(1500,.3),.12)
# 10 sleeper: slow breath
for a in(33.55,38.45): add(S,a,growl(1.0,38),.15)
label(33.6)
for a in(35.38,35.92,36.42): add(S,a,thud(.8),.75);add(S,a,creak(.35,150),.18);rustle(a,.4,.4)
label(35.9,False)
u=T(1.0);add(S,37.2,np.sin(2*np.pi*np.cumsum(520-330*u)/SR)*np.sin(np.pi*u)**.7*(.7+.3*np.sin(2*np.pi*24*u)),.13);label(37.5,True);rustle(37.4,.6,.25)
add(S,38.35,shine(660),.10);add(S,38.4,squeeze(.9),.12);add(S,39.6,squeeze(.6),.10)
# 11 nectar bat
flaps(40.76,43.9,2.1,.28);add(S,41.2,whoosh(.6),.30);label(41.4);add(S,42.35,thk(),.30);add(S,42.5,pop(480),.24);add(S,43.0,thk(),.30);add(S,43.12,pop(420),.24)
add(S,43.92,swish(.4,1,900,5000),.24);add(S,44.2,squeeze(.9)[::-1],.20);add(S,45.08,snap(),.5);label(45.1,True)
# 12 villagers, salt
for a in(46.12,46.52,46.94): add(S,a,step(.8),.35,rng.uniform(-.4,.4))
add(S,46.04,fire(1.24),.24);label(47.4);add(S,47.4,agung(33,1.5),.35);add(S,48.9,fire(1.5),.10)
add(S,49.15,bp(rng.normal(size=int(1.25*SR)),3200,12000)*np.sin(np.pi*T(1.25)/1.25)**.4,.13);label(49.8)
add(S,50.5,whoosh(.7),.45);add(S,51.27,scr(1.0,2500,11000,3.2),.42);add(S,51.27,thud(.8),.6);add(S,51.32,snap(),.5);add(S,51.34,screech(.4),.07)
flaps(50.6,52.4,2,.45)
# 13 back to the split
add(S,52.46,whoosh(.6)[::-1],.5);add(S,53.05,thk(),.45)
for i in range(7): add(S,53.05+i*.035,click(),.2,-.4+.13*i)
label(53.1)
# 14 slug
bubs(53.76,59.4,34,.10);label(53.95);add(S,54.4,squeeze(.7),.20);add(S,54.75,pop(260),.45)
for a in(55.62,56.16): add(S,a,heart(),.7)
label(55.75)
for i in range(12): add(S,57.25+i*.135,pop(300+34*i),.15,rng.uniform(-.3,.3))
add(S,58.86,shine(1046),.18);label(57.0)
# 15 old legs fall, new legs, name
flaps(59.42,60.4,1.6,.6);add(S,59.6,shine(988),.15);add(S,60.9,creak(.5,140),.14);add(S,61.86,thud(1.1),1.0);add(S,61.88,scr(.4,2500,9000,9),.22);label(61.95,False)
flaps(62.95,64.9,1.5,.45)
u=T(1.2);add(S,63.28,np.sin(2*np.pi*np.cumsum(160+260*u/1.2+9*np.sin(2*np.pi*11*u))/SR)*np.sin(np.pi*u/1.2)**.7,.09);add(S,64.5,pop(520),.18);label(64.15,True)
add(S,64.90,agung(26,2.0),.42);add(S,64.92,thud(1.2),.36);flaps(65.0,66.7,.8*2,.4);add(S,65.34,agung(33,1.5),.25)
fade=np.minimum(1,(DUR-t)/.35);S*=fade[:,None];pk=np.abs(S).max();S=np.tanh(S*1.1)/1.1;S/=max(1,np.abs(S).max());sf.write(R+'work/sfx.wav',S*.95,SR);print('peak',pk)
