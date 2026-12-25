# music + sound effects, all synthesised here (nothing sampled), timed to the shots -> work/music.wav, work/sfx.wav
# Keep the instruments (top half); rewrite the numbered timeline (bottom half) for a new film.
import json,os;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'
import numpy as np, soundfile as sf
from scipy.signal import butter,sosfilt
SR=48000;DUR=json.load(open(R+'work/film.json'))['seconds'];N=int(SR*DUR);rng=np.random.default_rng(23)
def bp(x,lo,hi,o=2): return sosfilt(butter(o,[lo,hi],'band',fs=SR,output='sos'),x)
def lp(x,f,o=2): return sosfilt(butter(o,f,fs=SR,output='sos'),x)
def add(b,t,x,g=1.,pan=0.):
    i=int(t*SR)
    if i>=N or i<0:return
    x=x[:N-i]; b[i:i+len(x),0]+=x*g*np.cos((pan+1)*np.pi/4); b[i:i+len(x),1]+=x*g*np.sin((pan+1)*np.pi/4)
T=lambda d:np.arange(int(d*SR))/SR
hz=lambda m:440*2**((m-69)/12)
# ------------- music: a slow music box over a low pulse and a held drone, A minor, 84 bpm
def kul(m,d=.9):
    u=T(d);f=hz(m);return sum(a*np.sin(2*np.pi*f*r*u+p)*np.exp(-u*k) for r,a,k,p in((1,1,5,0),(2.0,.45,8,.4),(2.92,.30,12,1),(4.15,.16,18,2),(5.43,.10,26,0)))*np.minimum(1,u/.0015)
def agung(m,d=2.6):
    u=T(d);f=hz(m)*(1+.012*np.exp(-u*9));return (np.sin(2*np.pi*np.cumsum(f)/SR)*np.exp(-u*1.7)+.4*np.sin(2*np.pi*np.cumsum(f*2.01)/SR)*np.exp(-u*3)+.2*np.sin(2*np.pi*np.cumsum(f*2.7)/SR)*np.exp(-u*5))*np.minimum(1,u/.006)
def tom(f=95): t=T(.45);return np.sin(2*np.pi*np.cumsum(f*(1+.8*np.exp(-t*28)))/SR)*np.exp(-t*9)
def box(m,d=2.2): u=T(d);f=hz(m);return (np.sin(2*np.pi*f*u)*np.exp(-u*2.6)+.32*np.sin(2*np.pi*f*3.01*u)*np.exp(-u*7)+.16*np.sin(2*np.pi*f*6.2*u)*np.exp(-u*16))*np.minimum(1,u/.0012)
def cello(m,d):
    u=T(d);f=hz(m)*(1+.003*np.sin(2*np.pi*4.8*u)*np.minimum(1,u));ph=2*np.pi*np.cumsum(f)/SR;x=sum(np.sin(ph*h)/h**1.25 for h in range(1,9));return lp(x,900)*np.minimum(1,u/.5)*np.minimum(1,(d-u)/.6)
M=np.zeros((N,2));beat=60/84
bars=[(45,[69,76,72,76]),(41,[69,77,72,77]),(43,[67,74,71,74]),(40,[68,76,71,74])];mel=[81,None,80,81,84,None,83,None,79,None,81,79,76,None,None,None]
for b in range(int(DUR/(4*beat))+1):
    t0=b*4*beat;ro,ar=bars[b%4]
    for q in range(8): add(M,t0+q*beat/2,box(ar[q%4]+(12 if q in(5,) else 0),1.6),.17,.35*np.sin(q*1.3+b))
    if b%2:
        for q in range(4):
            m_=mel[(b//2*4+q)%16]
            if m_: add(M,t0+q*beat,box(m_),.24,.15)
    add(M,t0,cello(ro-12,4*beat+.5),.16);add(M,t0,cello(ro,4*beat+.5),.07,.3)
    for q in(0,2.5): add(M,t0+q*beat,tom(52),.42)
    for q in range(8): add(M,t0+q*beat/2,bp(rng.normal(size=900),2500,7000)*np.exp(-np.arange(900)/140),.05 if q%2 else .085,-.3)
u=np.arange(N)/SR
for c in(0,1):
    dl=int(.23*SR)+c*900;M[dl:,c]+=.22*M[:-dl,1-c]
M*=np.minimum(1,u/.15)[:,None]*np.minimum(1,(DUR-u)/.7)[:,None];M/=np.abs(M).max();sf.write(R+'work/music.wav',M*.9,SR)
# ------------- effects: written on the first voice's times, W() moves them to the voice in use
MP=json.load(open(R+'web/data/map.json'));SH=json.load(open(R+'work/shots.json'))
W_=lambda x:float(np.interp(x,[m[0] for m in MP],[m[1] for m in MP]))
def V(x):
    for a,A,B,st,r in SH:
        if a<=x<a+(B-A)*r+1e-6: return A+(x-a)/r
    return W_(x)
S=np.zeros((N,2));t=np.arange(N)/SR
Z={k:[(a,b) for _,a,b,st,_ in SH if st==k] for k in('room','lab','crack','plain','jungle','cave','sea')}
def env(L,f=.05):
    e=np.zeros(N)
    for a,b in L: e=np.maximum(e,np.clip(np.minimum((t-a)/f+.5,(b-t)/f+.5),0,1))
    return e
E_={k:env(v) for k,v in Z.items()}
def nz(lo,hi): x=bp(rng.normal(size=N),lo,hi);return x/np.abs(x).max()
room=nz(60,420)*.055*(.8+.2*np.sin(t*.7));S+=(room*E_['room'])[:,None]
S+=((np.sin(2*np.pi*55*t)*.02+np.sin(2*np.pi*110.6*t)*.012)*E_['lab'])[:,None]
wd=nz(200,1700)*.075*(.55+.45*np.sin(t*1.1));S+=(wd*(E_['plain']+.6*E_['jungle']))[:,None]
deep=lp(rng.normal(size=N),240);deep/=np.abs(deep).max();S+=(deep*.16*E_['sea']+deep*.06*E_['cave'])[:,None]
for f,r,p,g in((4300,17,-.6,.026),(5180,13.1,.6,.022)): c=np.sin(2*np.pi*f*t)*np.clip(np.sin(2*np.pi*r*t),0,1)**2*(np.sin(2*np.pi*t*.7+f)>-.2);add(S,0,lp(c,9000)*(E_['jungle']+.5*E_['plain']),g,p)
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
def tick(hi=1): u=T(.05);return (np.sin(2*np.pi*(2600 if hi else 2100)*u)*np.exp(-u*190)+bp(rng.normal(size=len(u)),1500,6000)*np.exp(-u*260)*.6)
def breath(d=1.1): return blow(d,220,1500,d*.45,d*.5)
def skitter(a,b,rate=34,g=.12):
    x=a
    while x<b: add(S,x,scr(.02,2500,9000,120),g*(.5+.7*rng.random()),rng.uniform(-.4,.4));x+=(.6+.8*rng.random())/rate
def lab(): return swish(.4,1,900,5000)
def at(x,s_,g=.3,p=0.): add(S,V(x),s_,g,p)
def lb(x,ok=None): add(S,W_(x),pop(520 if ok is not False else 300),.24);ok is True and add(S,W_(x)+.05,ting(1174,.6),.10);ok is False and add(S,W_(x)+.06,thk(),.30)
# the bedroom clock, softly, whenever we are in the room
x=0.
while x<DUR-2.2:
    if E_['room'][min(N-1,int(x*SR))]>.5: add(S,x,tick(int(x*2)%2),.055,.55)
    x+=.5
# 1 he stands by the bed, then bumps against it
at(.02,agung(33,2.4),.42);at(.05,breath(1.2),.20,-.4);at(.35,heart(),.35);at(.95,heart(),.30)
at(1.42,whoosh(.35),.25)
for a in(1.75,2.05,2.62,2.95): at(a,thud(.55),.42);at(a+.02,creak(.25,150),.10)
lb(2.2,False);at(3.12,whoosh(.3),.16);at(3.25,scr(.16,1400,5200,14),.16);at(3.28,ting(1320,.5),.08);lb(3.75)
at(4.70,lab(),.24);at(5.12,thk(),.5);at(5.2,creak(.7,130),.24);lb(5.0,False)
at(6.5,squeeze(.7),.26);at(6.85,creak(.3,90),.10);at(7.0,swish(.9,1,300,1800),.42);lb(7.0,True)
# 2 cockroach
skitter(V(8.02),V(9.66));lb(8.55);skitter(V(9.72),V(11.5),40,.10);at(10.0,scr(.5,300,1600,3),.12);add(S,W_(10.3),ting(2100,.5),.10);add(S,W_(10.3)+.07,ting(2350,.5),.08);lb(10.3)
# 3 arms
at(11.7,swish(.6,1,250,1500),.24)
for a in(12.69,13.43,14.18): at(a,thk(),.20,.3);at(a,scr(.12,700,3600,22),.14,.3)
lb(13.3,False)
at(14.76,lab(),.24);at(15.05,swish(.5,1,500,3000),.35);at(15.55,thk(),.22);lb(15.15,False);at(15.72,squeeze(.8),.28);lb(16.0,True)
at(16.98,step(1.),.5);at(17.7,step(1.),.45);at(17.0,blow(1.2,90,420,.3,.6),.32);lb(17.55)
# 4 eyes, torch
at(18.55,breath(1.2),.24);at(20.28,squeeze(.45),.24);at(20.4,shine(980),.10);lb(20.65,True)
u=T(1.15);pr=np.sin(2*np.pi*25*u)*.5+.5;at(21.42,lp(rng.normal(size=len(u)),380)*pr**2*np.minimum(1,u/.15)*np.minimum(1,(1.15-u)/.3)*3,.10);lb(21.9)
at(22.66,step(.5),.35);at(22.95,step(.4),.28);at(23.22,click(),.9);at(23.24,thk(),.14);at(23.3,shine(1320),.10)
at(24.84,agung(37,1.6),.42);at(24.86,shine(1560),.14);lb(25.45);at(26.2,whoosh(.35),.35);lb(27.5,False)
at(28.4,breath(1.),.18);at(28.8,squeeze(.3),.10)
# 5 tarsier, eye and brain
for a in(30.05,30.35,31.2): at(a,screech(.12),.05,.5)
lb(30.95);at(31.76,lab(),.24);at(31.95,ting(880,.7),.10);at(32.85,ting(1174,.7),.10)
at(34.02,click(),.8);at(34.1,agung(40,1.2),.22);lb(34.55,True)
# 6 the foot, the long arm, waiting
at(35.7,breath(1.),.20);at(36.7,ting(1760,.5),.05);rustle(V(36.7),.6,.22);lb(37.3)
at(38.2,swish(1.7,1,160,900),.42);at(38.6,squeeze(1.1),.12);at(39.2,scr(.3,900,3600,8),.10,.4)
for a in(40.4,40.95): at(a,heart(),.38)
lb(40.75)
# 7 cave
for a in(41.62,41.9,42.4,42.75,43.3,44.0,44.35,45.0,46.1,46.8): d_=drip();at(a,d_,.20,rng.uniform(-.6,.6));at(a+.12,d_,.06);at(a+.25,d_,.03)
lb(43.6)
for i in range(7): add(S,W_(45.5)+i*.196,tick(i%2),.34);
add(S,W_(45.5)+6*.196,ting(1046,1.2),.14)
# 8 parents
at(47.28,creak(.7,170),.20);
for i,a in enumerate((47.8,48.0,48.2,48.4,48.58)): at(a,step(.7),.40+.04*i)
at(48.7,rustle and scr(.3,500,2600,9),.20);at(49.0,thud(.5),.42);rustle(V(49.42),.55,.55);at(50.34,click(),.9);at(50.36,thk(),.15);at(50.4,shine(1174),.12);lb(50.55)
at(51.3,breath(.9),.22);lb(52.0)
# 9 deep sea
at(52.72,blow(1.6,60,360,.5,.8),.40);bubs(V(52.8),V(55.4),22,.10);lb(53.3);at(55.5,shine(660),.10);at(55.8,agung(31,2.),.34);bubs(V(55.6),V(57.),10,.08);lb(55.75)
# 10 black skin
at(57.2,swish(.8,1,120,700),.26);at(57.9,agung(33,1.4),.18);lb(57.75,True)
for a in(58.45,59.0,59.6,60.2): at(a,heart(),.36)
lb(60.35)
at(61.2,scr(.3,500,2600,9),.18);at(61.45,step(.5),.3);lb(61.65,True)
add(S,W_(62.75),click(),1.);add(S,W_(62.75)+.01,thk(),.20)
at(63.12,creak(.6,150),.26);at(63.74,thud(.9),.62);at(63.75,thk(),.4)
# 11 eyes open
at(64.26,breath(.9),.26);at(64.5,agung(28,2.4),.55);at(64.52,moan(1.2,70,58),.18);at(64.55,shine(554),.10)
S/=max(1,np.abs(S).max());sf.write(R+'work/sfx.wav',S,SR);print('sfx peak',np.abs(S).max(),'len',N/SR)
