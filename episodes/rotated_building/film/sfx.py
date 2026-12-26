import json,numpy as np,wave
C={c['n']:c for c in json.load(open('cues.json'))};SR=48000;N=int(C[24]['e']*SR);out=np.zeros((N,2));rng=np.random.default_rng(3)
def filt(x,lo=0,hi=1e9):
    f=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);g=1/(1+(lo/np.maximum(q,1))**4)/(1+(q/hi)**4);return np.fft.irfft(f*g,len(x))
def nz(d,lo,hi):x=filt(rng.normal(size=int(d*SR)),lo,hi);return x/(np.abs(x).max()+1e-9)
def T(d):return np.arange(int(d*SR))/SR
def put(x,t,g=1,pan=0):
    i=int(t*SR);
    if i<0:x=x[-i:];i=0
    x=x[:max(0,N-i)];out[i:i+len(x),0]+=x*g*(1-max(0,pan));out[i:i+len(x),1]+=x*g*(1+min(0,pan))
def env(x,a=.05,r=.15):n=len(x);e=np.ones(n);A=int(a*SR);R=int(r*SR);e[:A]=np.linspace(0,1,A);e[-R:]*=np.linspace(1,0,R);return x*e
def rumble(d,g=1):t=T(d);return env(nz(d,28,110)*(.7+.3*np.sin(t*5))+.35*nz(d,150,500)*(.5+.5*np.sin(t*9)**2),.15,.25)*g
def clank(f=900,d=.35):
    t=T(d);return sum(np.sin(2*np.pi*f*m*t+p)*np.exp(-t*k)*a for m,a,k,p in[(1,.5,14,0),(1.51,.4,19,1),(2.32,.35,26,2),(3.77,.25,38,.5)])*.6+nz(d,1500,9000)*np.exp(-t*90)*.6
def creak(d=.6,f=180):t=T(d);ph=np.cumsum(f*(1+.35*np.sin(t*4+1))+30*nz(d,2,14))/SR;s=np.sign(np.sin(2*np.pi*ph))*.5;return env(filt(s,200,1800),.08,.2)*.5
def street(d):
    x=nz(d,70,700)*.5+nz(d,1200,3500)*.06;return env(x,.2,.25)
def bell(d=.7):t=T(d);return env((np.sin(2*np.pi*1180*t)+.8*np.sin(2*np.pi*1420*t)+.4*np.sin(2*np.pi*2710*t))*(.55+.45*np.sign(np.sin(2*np.pi*20*t)))*.3,.005,.25)
def click(f=2200):t=T(.05);return np.sin(2*np.pi*f*t)*np.exp(-t*160)*.6+nz(.05,2000,9000)*np.exp(-t*220)*.6
def whoosh(d,lo=200,hi=1600):t=T(d);return nz(d,lo,hi)*np.sin(np.pi*t/d)**2
def step(g=1):t=T(.12);return nz(.12,90,1400)*np.exp(-t*45)*g
def thud(d=.7):t=T(d);return np.sin(2*np.pi*(62*t-18*t*t))*np.exp(-t*7)+nz(d,40,300)*np.exp(-t*12)*.6
S=lambda n:C[n]['s'];E=lambda n:C[n]['e'];D=lambda a,b=None:E(b or a)-S(a)
put(rumble(D(1,2)+.1),S(1),.42);put(creak(.9,150),.3,.22);put(street(D(1,2)),0,.10);put(click(3100),2.0,.10)
put(whoosh(1.3,150,900),S(2)+.35,.28);put(clank(420,.5),S(2)+1.5,.10)
put(street(D(3,4)),S(3),.30);t=T(1.8);put(env(np.sin(2*np.pi*np.cumsum(46+10*np.sin(t*1.8))/SR*2)*.4+nz(1.8,60,400)*.5,.05,1.0)*np.exp(-t*1.1),S(3),.34,-.5)
for k in(0,.28):t=T(.22);put(env(np.sign(np.sin(2*np.pi*310*t))*.3+np.sin(2*np.pi*392*t)*.4,.01,.05),S(3)+.35+k,.13,-.4)
put(whoosh(1.4,400,3000),S(4)+.35,.20);t=T(1.6);put(env(sum(np.sin(2*np.pi*f*t) for f in(392,494,587))/3*np.exp(-t*1.4),.3,.3),S(4)+.6,.13)
h=D(5)*.62;put(creak(.6,120),S(5)+.05,.2);put(whoosh(h+.05,60,700),S(5)+.1,.75);put(clank(300,.7),S(5)+h,.45);put(creak(.55,210),S(5)+h+.08,.35)
put(env(nz(D(6,7),150,900),.1,.2),S(6),.05)
r7=S(7)+.55
for i in range(16):
    x=S(6)+rng.random()*(r7-S(6)-.1);put(click(1700+rng.random()*1400),x,.16,rng.random()-.5)
put(bell(.6),S(6)+.15,.13,.3);put(bell(.6),S(6)+1.35,.10,-.3);put(click(1500),S(6)+.95,.4)
for i in range(9):put(click(900-i*45),r7+i*.085,.35,.5-i*.1)
t=T(1.3);put(env(np.sin(2*np.pi*np.cumsum(230*np.exp(-t*1.5)+32)/SR)*.7,.02,.4),r7,.33)
put(street(D(8,9)),S(8),.14);put(whoosh(.35,900,6000),S(8)+.05,.18);put(whoosh(.3,250,1800),S(9)-.12,.34)
for k in range(8):put(clank(240+k*28,.3),S(10)+.05+k*.135,.22);put(thud(.3),S(10)+.05+k*.135,.22)
put(thud(1.0),S(10)+1.28,.95);put(street(D(10)),S(10),.10)
per=2*np.pi/5.2
for k in range(3):
    x=S(11)+.12+k*per
    while x<E(11)-.1:
        put(clank(620+90*k,.22),x,.20 if k==0 else .09,k*.4);x+=per/2
put(rumble(D(11)),S(11),.45);put(creak(1.0,110),S(11)+.5,.4);put(creak(1.0,140),S(11)+1.9,.4)
put(rumble(D(12)),S(12),.3);put(whoosh(.8,300,2500),S(12),.18)
for k in range(11):put(clank(500+rng.random()*300,.25),S(12)+.35+k*.15,.17,.5-k*.09)
put(env(nz(D(13,14),60,300),.1,.1),S(13),.07);put(creak(.95,95),S(14)+.12,.6)
sn=S(14)+1.02;put(clank(700,.6),sn,.8);put(thud(.4),sn,.6);d=E(14)-sn;put(env(nz(d,700,9000)*.7+nz(d,150,700)*.5,.03,.12),sn,.5)
put(env(nz(D(15,16),80,500),.1,.2),S(15),.06);put(creak(.8,260),S(15)+.4,.12);put(rumble(D(15,16)),S(15),.2)
for k in(0,.16,.32):put(clank(1100,.16),S(15)+.15+k,.2)
put(click(1300),S(16)+.9,.7);t=T(1.2);put(env(np.sin(2*np.pi*120*t)*.3+np.sin(2*np.pi*240*t)*.15,.1,.4),S(16)+.92,.12)
x=S(17)+.45
while x<E(17):put(clank(480,.3),x,.42);put(clank(560,.25),x+.03,.25,.4);x+=np.pi/6.2
put(rumble(D(17,18)),S(17),.55);put(creak(1.2,90),S(18)+.4,.4)
for k in range(15):put(click(2600),S(18)+.2+k*.125,.2)
put(env(nz(D(19),100,500),.1,.2),S(19),.05);put(rumble(D(19)),S(19),.12)
for k in range(9):
    put(env(nz(.13,2500,8000),.03,.05),S(19)+.35+k*.24,.09)
put(clank(3300,.12),S(19)+.3,.05)
put(street(D(20)),S(20),.24);put(rumble(D(20)),S(20),.25);put(creak(.8,170),S(20)+.5,.2)
for k in range(9):put(step(),S(20)+.1+k*.27,.55,(-.4,.4)[k%2]);
d=D(21);put(whoosh(d,90,1200),S(21),.32);put(rumble(d),S(21),.5)
for k in range(int(d/.125)):put(click(1900 if k%2 else 1500),S(21)+k*.125,.22)
for k in range(3):put(creak(.7,100+30*k),S(21)+.3+k*1.6,.3)
put(thud(.8),E(21)-.4,.7)
put(bell(.65),S(22)+.05,.2);put(click(1500),S(22)+.65,.5)
for i in range(12):put(click(1700+rng.random()*1400),S(22)+.1+rng.random()*(D(22)-.2),.15,rng.random()-.5)
put(street(D(23)),S(23),.12);t0=S(23)
for k in range(4):put(step(),t0+.05+k*.28,.7)
put(whoosh(.55,200,1500),t0+1.7,.32);t=T(1.1);put(env(nz(1.1,250,900)*(.6+.4*np.sin(t*2)),.3,.4),t0+2.1,.14)
for k in range(5):put(step(),S(24)+.05+k*.365,.9)
put(street(1.75),S(24),.2);o=S(24)+1.75;put(rumble(E(24)-o),o,.38);put(street(E(24)-o),o,.10);put(creak(.9,150),E(24)-1.2,.2)
out=np.tanh(out*1.05)*.8;p=np.abs(out).max();out*=.7/p
w=wave.open('sfx.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((out*32767).astype('<i2').tobytes());w.close();print(N/SR,p)
# captions: 2-5 words, timed by letters inside each spoken line
def f(t,s=','):h=int(t//3600);m=int(t//60%60);x=t%60;return f'{h:02}:{m:02}:{int(x):02}{s}{int(round(x%1*1000))%1000:03}'
import re
num=0;o=[]
for c in C.values():
    ws=c['text'].split();gr=[];cur=[]
    for i,w in enumerate(ws):
        cur.append(w);left=len(ws)-i-1
        if len(cur)>=4 or w[-1] in '.,?' and len(cur)>=2 and left!=1 or (len(cur)==3 and left==4 and False):
            if left==1 and len(cur)<5:continue
            gr.append(cur);cur=[]
    if cur:gr.append(cur)
    L=[len(' '.join(g))+3 for g in gr];t=c['s'];dur=c['e']-c['s']
    for g,l in zip(gr,L):
        d=dur*l/sum(L);num+=1;o.append(f"{num}\n{f(t)} --> {f(t+d-.02)}\n{' '.join(g)}\n");t+=d
open('captions.srt','w').write('\n'.join(o));print(num);print('\n'.join(x.split('\n')[2] for x in o))
