#!/usr/bin/env python3
"""Original score for THE MOM WITH 1% LEFT. Every note is written and synthesised here: no samples, no loops, no outside recordings.
One lullaby runs through the whole day. In the daytime it is played as a gallop, and everyone who plugs into her adds a part she has to carry.
At the shop the band runs out of battery: it slows and sinks like a toy. On the kitchen floor there is one note left.
Each cord He takes gives back a bass note, and at 100% she finally hears the lullaby whole, as a waltz."""
import numpy as np, wave, os
from scipy.signal import fftconvolve, butter, sosfilt
SR=48000; DUR=50.0; N=int(SR*DUR); TAU=2*np.pi; rng=np.random.default_rng(33)
A={k:np.zeros((N+SR*4,2)) for k in ('dry','wet')}
f=lambda m:440*2**((m-69)/12)
def filt(x,c,kind='low',o=2): return sosfilt(butter(o,np.array(c)/(SR/2),kind,output='sos'),x)
def env(n,a,r,hold=None):
    e=np.ones(n); a=max(1,min(n,int(a*SR))); r=max(1,min(n,int(r*SR))); e[:a]=.5-.5*np.cos(np.pi*np.arange(a)/a); e[-r:]*=.5+.5*np.cos(np.pi*np.arange(r)/r); return e
def put(t,x,g=1.0,pan=0.0,send=.25,dst=None):
    D=dst or A; i=int(t*SR); 
    if i<0: x=x[-i:]; i=0
    l=min(len(x),len(D['dry'])-i)
    if l<=0: return
    s=np.stack([x[:l]*np.sqrt(.5*(1-pan)),x[:l]*np.sqrt(.5*(1+pan))],1)*g; D['dry'][i:i+l]+=s; D['wet'][i:i+l]+=s*send
T=lambda d:np.arange(int(d*SR))/SR
# ---------- instruments ----------
def vib(m,d,det=0,wow=0):
    t=T(d+1.1); w=f(m+det/100); ph=TAU*w*t+wow*np.sin(TAU*1.3*t+m); tr=1+.22*np.sin(TAU*5.2*t)
    x=np.sin(ph)*np.exp(-t*2.1)+.28*np.sin(4*ph)*np.exp(-t*6)+.07*np.sin(10*ph)*np.exp(-t*20); return x*tr*env(len(t),.003,.25)
def nylon(m,d):
    n=int((d+.35)*SR); p=SR/f(m); L=int(p); b=filt(rng.uniform(-1,1,L),5200); y=np.zeros(n); y[:L]=b
    k=.4985
    for i in range(L,n,L):                       # block Karplus-Strong
        a=y[i-L:i]; c=np.roll(a,1); s=k*(a+c)*.998; e=min(L,n-i); y[i:i+e]=s[:e]
    return y*env(n,.002,.08)
def bass(m,d): t=T(d); w=TAU*f(m)*t; return np.tanh(1.5*(np.sin(w)+.35*np.sin(2*w)*np.exp(-t*5)))*env(len(t),.006,.07)*np.exp(-t*.9)
def piano(m,d,b=1.):
    t=T(d+.9); x=np.zeros(len(t)); w=f(m)
    for k in range(1,11):
        fk=w*k*np.sqrt(1+.0004*k*k)
        if fk>12000: break
        for s in (-.35,.35): x+=np.sin(TAU*(fk+s*k*.4)*t+k)*np.exp(-t*(.9+.55*k*(w/260)**.5))*b**(k-1)/k**1.25*.5
    x+=filt(rng.normal(0,1,len(t)),900)*np.exp(-t*70)*.5; return x*env(len(t),.002,.5)
def saws(m,d,n=6,sp=9):
    t=T(d); x=np.zeros(len(t))
    for k in range(n): fr=f(m+(k/(n-1)-.5)*2*sp/100); v=1+.0025*np.sin(TAU*(5+.2*k)*t+k)*np.minimum(1,t*2); x+=2*((np.cumsum(fr*v)/SR+k*.37)%1)-1
    return x/n
def strings(m,d,a=.18,r=.35,c=3000): x=filt(saws(m,d+r),c); return x*env(len(x),a,r)
def cello(m,d,a=.09,r=.3): x=saws(m,d+r,3,4); x=filt(x,1500)+.35*filt(x,[2000,3300],'band'); return x*env(len(x),a,r)
def choir(m,d,a=.25,r=.6):
    s=saws(m,d+r,7,14); return (filt(s,[520,860],'band')+.75*filt(s,[960,1300],'band')+.22*filt(s,[2300,3000],'band'))*env(len(s),a,r)*1.7
def brass(m,d): t=T(d+.15); s=saws(m,d+.15,3,5); k=np.minimum(1,t/.07); return (filt(s,1100)*(1-k*.6)+filt(s,3600)*k*.6)*env(len(s),.03,.13)
def boxn(m,d,det=0): t=T(1.5); w=TAU*f(m+det/100)*t; return (np.sin(w)*np.exp(-t*3.6)+.45*np.sin(3.01*w)*np.exp(-t*7)+.18*np.sin(6.3*w)*np.exp(-t*16))*env(len(t),.001,.2)
def bell(m,d=4): t=T(d); return sum(a*np.sin(TAU*f(m)*r*t)*np.exp(-t*k) for r,a,k in ((.5,.4,.7),(1,1,.9),(1.19,.35,1.4),(1.5,.3,1.7),(2,.55,1.8),(2.74,.25,3),(4.1,.12,5)))*env(len(t),.002,.6)
def kick(g=1): t=T(.38); return np.sin(TAU*(46*t+88*(1-np.exp(-t*28))/28))*np.exp(-t*8.5)*g+filt(rng.normal(0,1,len(t)),2500)*np.exp(-t*160)*.3
def snare(): t=T(.3); return filt(rng.normal(0,1,len(t)),[900,8500],'band')*np.exp(-t*15)*.9+np.sin(TAU*185*t)*np.exp(-t*24)*.6
def shaker(l=.07,g=1): t=T(l); return filt(rng.normal(0,1,len(t)),[5200,12000],'band')*np.sin(np.pi*t/l)**1.5*g
def rim(): t=T(.07); return (np.sin(TAU*1750*t)+.6*np.sin(TAU*2630*t))*np.exp(-t*75)
def timp(m,g=1): t=T(1.8); return (np.sin(TAU*f(m)*t*(1+.02*np.exp(-t*20)))+.4*np.sin(TAU*f(m)*1.5*t)*np.exp(-t*2))*np.exp(-t*2.6)*g*env(len(t),.003,.4)
def crash(d=2.6): t=T(d); return filt(rng.normal(0,1,len(t)),4200,'high')*np.exp(-t*2.0)*env(len(t),.002,.4)
def heart(): t=T(.5); h=lambda o:np.where(t>o,np.sin(TAU*(44*(t-o)+20*(1-np.exp(-(t-o)*30))/30))*np.exp(-(t-o)*15),0); return h(0)+.75*h(.2)
def sweep(d,a,b,g=1): # filtered air, rising or falling
    n=int(d*SR); x=rng.normal(0,1,n); o=np.zeros(n); K=24
    for i in range(K):
        s=i*n//K; e=(i+1)*n//K; pad=2400; s0=max(0,s-pad); e1=min(n,e+pad); c=a*(b/a)**((i+.5)/K); y=filt(x[s0:e1],[c*.75,c*1.35],'band'); w=np.interp(np.arange(s0,e1),[s-pad,s+pad,e-pad,e+pad] if e-s>2*pad else [s-pad,(s+e)/2,(s+e)/2+1,e+pad],[0,1,1,0]); o[s0:e1]+=y*w
    return o*g
def spic(m,d=.13): x=saws(m,d+.05,3,5); return filt(x,2600)*env(len(x),.006,.07)*1.25
def pad(t,ms,d,g=1,c=2400,ch=0,a=.3):
    for i,m in enumerate(ms): p=(i/(len(ms)-1)-.5)*1.1; put(t,strings(m,d,a,.5,c),.10*g,p,.55); (put(t,choir(m+12 if m<57 else m,d,a,.6),.075*g*ch,-p,.75) if ch else None)
def hit(t,g=1): put(t,timp(38),.6*g,0,.35); put(t,kick(1.2),.6*g,0,.1); put(t,piano(26,1.6,.95),.34*g,0,.5); put(t,crash(1.6),.10*g,0,.5); [put(t+.012*i,bell(m,1.1),.07*g,(-1)**i*.4,.5) for i,m in enumerate((93,98,104,97))]
# ---------- the lullaby ---------- in three-four: (bar, beat, note, length), D major
LB=[(0,0,69,2),(0,2,74,1),(1,0,73,2),(1,2,71,1),(2,0,69,2),(2,2,66,1),(3,0,67,3),(4,0,67,2),(4,2,71,1),(5,0,69,2),(5,2,66,1),(6,0,64,2),(6,2,66,1),(7,0,62,3)]
CH=[(50,57,62,66),(54,57,61,66),(47,54,62,66),(43,55,59,62),(52,55,59,64),(50,57,62,66),(45,55,61,64),(50,57,62,66)]
DAY={k:np.zeros((N+SR*4,2)) for k in ('dry','wet')}; Q=.4
def pizz(m,d=.22): t=T(d+.2); w=TAU*f(m)*t; return (np.sin(w)+.4*np.sin(2*w)*np.exp(-t*9)+.18*np.sin(3*w)*np.exp(-t*16))*np.exp(-t*11)*env(len(t),.002,.06)
def reed(m,d): t=T(d+.05); w=TAU*f(m)*t; v=1+.004*np.sin(TAU*5.6*t); x=np.sin(w*v)+.42*np.sin(3*w*v)+.2*np.sin(5*w*v)+.08*np.sin(7*w*v); return x*env(len(t),.02,.05)*.6
def d(t,x,g=1,pan=0,send=.2): put(t,x,g,pan,send,DAY)
# the gallop: one lullaby bar becomes one bar of four at 150
def galop(t0,bars,layers,b0=0,g=1,tune=1):
    for k in range(bars):
        t=t0+k*4*Q; c=CH[(b0+k)%8]; ns=[n for n in LB if n[0]==(b0+k)%8]
        for i in range(8):
            u=t+i*Q/2
            if i%4==0: d(u,kick(),.44*g,0,.08); d(u,bass(c[0]-12 if c[0]>45 else c[0],Q*.8),.34*g,0,.04)
            if i%4==2: d(u,snare(),.13*g,.05,.25); d(u,bass((c[0]-5 if c[0]>45 else c[0]+7),Q*.7),.24*g,0,.04)
            d(u,shaker(.05),.07*g*(1.4 if i%2 else .8),.35,.1); d(u,pizz(c[1+i%3]+12),.15*g,-.35+.1*(i%3),.25)
            if 'girl' in layers and i%2: d(u,pizz(c[1+(i+1)%3]+24),.13*g,.45,.35)
            if 'gran' in layers and i in(3,6): d(u,reed(c[2]+12,.16),.11*g,-.45,.3)
            if 'boss' in layers and i in(2,5): [d(u,brass(m+0,.13),.075*g,.25,.25) for m in c[1:]]
            if 'rent' in layers: d(u,spic(c[0] if c[0]<50 else c[0]-12),.2*g,-.2,.2)
        if tune:
            for n in ns: # the tune, dotted into a skip
                u=t+(0 if n[1]==0 else 2.5*Q); L=(2.3 if n[3]==2 else 1.2 if n[3]==1 else 3.6)*Q
                d(u,boxn(n[2]+12,1),.20*g,.15,.35); d(u,strings(n[2]+12,L*.8,.03,.12,4600),.10*g,.3,.35)
                if 'boy' in layers: d(u,vib(n[2]+12,L*.6),.13*g,-.15,.3); d(u+Q,boxn(n[2]+(12 if n[3]==2 else 16),1),.08*g,.4,.4)
def slam(t,m,g=1): # a plug goes in
    d(t,kick(1.2),.6*g,0,.1); d(t,timp(38,.9),.45*g,0,.3); d(t,crash(.9),.08*g,.1,.4); [d(t+.03*i,brass(k,.16),.12*g,-.1,.3) for i,k in enumerate((m,m+6))]
# 0: the alarm has already rung
slam(0,62,.8); [d(.0+.1*i,boxn(m,1),.16,.2,.4) for i,m in enumerate((86,81,86,81))]
galop(0,1,(),0); galop(1.6,2,('boy',),1); galop(4.8,1,('boy','girl'),3); galop(6.4,2,('boy','girl','gran'),4)
slam(1.35,64); slam(4.2,65); slam(6.4,67)
[d(8.6+.1*i,snare(),.05+.02*i,0,.2) for i in range(9)]
# 9.6 - 12.8: hanging off the bus, the tune gets air
for k in (0,1):
    t=9.6+k*1.6; c=CH[(6,7)[k]]; [d(t,strings(m+12,1.55,.08,.2,3600),.085,(i-1.5)/3,.5) for i,m in enumerate(c)]; [d(t+i*.2,nylon(c[i%4]+(12 if i>3 else 0),.35),.22,.3-.1*(i%4),.3) for i in range(8)]; d(t,bass(c[0]-12 if c[0]>45 else c[0],.7),.34); d(t+.8,bass(c[0]-5 if c[0]>45 else c[0]+7,.6),.26); d(t,kick(),.4,0,.1); d(t+.8,snare(),.12,0,.3)
for u,m,L in ((9.6,76,.9),(10.4,78,.4),(10.8,81,.8),(11.4,79,.3),(11.7,78,.8)): d(u,strings(m,L,.05,.15,5200),.12,.1,.5); d(u,vib(m,L),.14,-.2,.4)
# 12.8 - 16.7: eleven plates, a tuba and a clarinet on tiptoe
for k in range(3):
    t=12.8+k*1.6; c=CH[k]
    for i in range(4):
        u=t+i*Q
        if u>16.65: break
        d(u,brass((c[0] if c[0]<50 else c[0]-12)+(0,7,0,5)[i]-(12 if c[0]>45 else 0),.17),.30,-.1,.2); d(u+Q/2,pizz(c[2]+12),.16,.3,.2); d(u+Q/2,pizz(c[3]+12),.14,.35,.2); d(u,kick(),.25,0,.05); d(u+Q/2,rim(),.045,.4,.2)
        r=(69,73,74,78, 73,71,69,66, 66,69,71,74)[k*4+i]; d(u,reed(r+(12 if k==0 else 0),.17),.15,.15,.3); d(u+Q/2,reed(r-1+(12 if k==0 else 0),.1),.10,.15,.3); d(u,boxn(r+12,1),.08,-.4,.3)
slam(14.4,68)
[d(16.7+.055*i,boxn(86+2*(i%4)+i,1),.10,-.4+.08*i,.4) for i in range(9)] # the hop: nothing but plates in the air
slam(17.22,62,.8); galop(17.2,1,('boy','girl','gran','boss'),3,.95)
# 18.8 - 22.55: riding the trolley
galop(18.8,1,('boy','girl','gran','boss'),4,1.05); galop(20.4,2,('boy','girl','gran','boss','rent'),5,1.0)
slam(20.5,66,1.1); [d(20.5+.2*i,brass(m-12,.17),.17,-.3,.3) for i,m in enumerate((62,61,60,59,58,57))]
for u,m,L in ((18.8,79,.9),(19.8,83,.5),(20.4,81,.3)): d(u,strings(m,L,.04,.15,5200),.13,.1,.5)
# the yank, and then the band runs down
d(22.55,kick(1.4),.8,0,.2); d(22.55,timp(36,1.2),.8,0,.5); d(22.72,crash(1.8),.18,.1,.5); [d(22.72+.05*i+.03*(i%3),bell(80+(i*7)%19,.5),.05,-.5+.1*i,.4) for i in range(11)]
for k,b in enumerate((0,1,2,3,4)): # written at speed, heard dying
    t=23.2+k*3*.36; c=CH[b]; [d(t,x,g,p,.4) for x,g,p in ((reed(c[0]+12,.9),.10,-.3),(pizz(c[1]+12),.16,.2))]; [d(t+j*.36,pizz(c[2+j%2]+12),.12,.3,.3) for j in (1,2)]
    for n in LB:
        if n[0]==b: d(t+n[1]*.36,boxn(n[2]+12,1),.24,.05,.5); d(t+n[1]*.36,vib(n[2],n[3]*.3),.12,-.1,.4)
# play the day through a battery that is running out
n=N+SR*2; t=np.arange(n)/SR; sp=np.interp(t,[0,12.8,20.5,22.55,23.2,25.5,27.2,28.4,28.9,60],[1,1,1,1,.93,.80,.62,.40,.04,.04]); sp[t<22.55]=1; ph=np.cumsum(sp)/SR; vol=np.interp(t,[0,23.2,27,28.4,28.85],[1,1,.8,.55,0])
for k in DAY:
    for c in (0,1): A[k][:n,c]+=np.interp(ph*SR,np.arange(len(DAY[k])),DAY[k][:,c])*vol
# 28.9 - 31: one per cent
for u in (29.0,30.25): put(u,heart(),.42,0,.15)
for u in (29.55,30.75): put(u,boxn(81,1,-18),.13,.1,.9)
put(28.8,filt(rng.normal(0,1,int(2.6*SR)),200)*env(int(2.6*SR),.6,1.0),.05,0,.2)
# 31: warmth comes in under the door
pad(31.0,(38,45,50,57,62),2.2,1.15,1500,.7,.9); put(31.1,bass(26,2.2),.24)
pad(33.1,(43,50,55,59,66),1.9,1.1,1700,.7,.5)
for u,m,L in ((31.7,57,1.0),(32.75,62,.45),(33.2,61,.95),(34.2,59,.45),(34.65,57,.6)): put(u,cello(m,L,.12,.4),.30,-.12,.5); put(u,piano(m+12,L,.7),.14,.2,.6)
for u in (31.5,32.7,33.9): put(u,heart(),.24,0,.1)
# 35.02 + .4 each: He takes them, one bass note at a time
for i,(b,c) in enumerate(((43,(55,59,62,67)),(45,(57,61,64,69)),(47,(59,62,66,71)),(48,(60,64,67,72)),(45,(57,64,69,73)))):
    u=35.02+.4*i; L=.42 if i<4 else 1.0; put(u,bass(b-12,L+.1),.42+.03*i,0,.08); put(u,timp(b-5,.6),.22+.04*i,0,.3); [put(u,strings(m,L,.03,.2,2000+500*i),.075+.012*i,(j-1.5)/3,.5) for j,m in enumerate(c)]; put(u,bell(c[-1]+12,1.8),.12,.3-.15*i,.7); put(u,piano(c[-1],1.2,.85),.26,0,.5)
# 37.6 - 40.7: the charge
put(37.6,bell(69,3),.22,0,.8); put(37.6,bass(33,3.1),.30); put(37.6,sweep(3.1,250,9000)*np.linspace(0,1,int(3.1*SR))**1.8,.17,0,.4)
for i in range(24): u=37.7+3.0*(1-(1-i/24)**1.25); m=(57,61,64,69,73,76,79,81)[i%8]+12*(i//8)-(0 if i<16 else 0); put(u,boxn(min(m,100),1),.08+.005*i,-.5+.04*i,.6); put(u,piano(min(m,93),.4,.8),.10+.006*i,.4-.03*i,.4)
x=np.stack([strings(m,2.9,2.2,.2,3800) for m in (45,57,61,64,67,69,73,76)]).sum(0); put(37.7,x,.055,-.2,.6); put(37.72,x,.05,.2,.6); put(38.6,choir(69,2.0,1.4,.2),.09,0,.8)
for i in range(10): put(39.9+i*.08,snare(),.02+.018*i,0,.25)
# 40.7: a hundred per cent. the whole lullaby, a waltz at last
B=.42; W=40.7; put(W,crash(3.6),.26,0,.6); put(W,timp(38,1.2),.75,0,.4); put(W,kick(1.2),.6,0,.1)
for k in range(7):
    t=W+k*3*B; c=CH[k]; big=k<3; g=1 if big else .55; r=c[0]-12 if c[0]>45 else c[0]
    put(t,bass(r,B*2.2),.42*g,0,.06); [put(t+j*B,nylon(c[1+(j+k)%3]+12,.5),.22,.3,.35) for j in (1,2)]
    if big: pad(t,c+(c[1]+12,c[3]+12),3*B-.05,1.15,3900,1.1,.06); put(t,timp(r+0 if r>35 else 38,.6),.32,0,.3); [put(t+j*B,snare(),.06,.1,.4) for j in (1,2)]; [put(t+j*B/2,piano(c[j%4]+24,.4,.8),.09,(-1)**j*.4,.5) for j in range(6)]
    else: pad(t,c,3*B-.02,.72,2000,.3,.25)
    for n in LB:
        if n[0]!=k: continue
        u=t+n[1]*B; L=n[3]*B
        if big: put(u,strings(n[2]+12,L,.03,.2,5600),.24,.12,.5); put(u,strings(n[2],L,.03,.2,4200),.17,-.2,.5); put(u,brass(n[2],L*.95),.17,-.1,.4); put(u,bell(n[2]+12,2.2),.13,.3,.6)
        else: put(u,boxn(n[2]+12,1),.27,.2,.75); put(u,piano(n[2],L,.7),.24,-.1,.55); (put(u,cello(n[2]-12,L*.95),.10,-.3,.5) if k<6 else None)
put(46.45,bell(93,1.6),.10,.2,.8); put(46.58,bell(98,1.8),.09,-.2,.8) # plus one
# 49.5: the last chord never lands, the alarm lands it
put(49.35,sweep(.65,400,6000)*np.linspace(0,1,int(.65*SR))**2,.10,0,.3); [put(49.5+.125*i,snare(),.02+.02*i,0,.2) for i in range(4)]
# ---------- room ----------
n=int(2.1*SR); t=np.arange(n)/SR; ir=np.stack([filt(rng.normal(0,1,n),6200)*np.exp(-t*3.1)*np.minimum(1,t/.012) for _ in (0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([filt(fftconvolve(A['wet'][:,c],ir[:,c])[:len(A['wet'])],140,'high') for c in (0,1)],1); mix=A['dry']+wet*.75
tail=mix[N:N+SR*2].copy(); mix=mix[:N]; mix[:len(tail)]+=tail                                                   # ring over the loop point
mix=np.stack([filt(mix[:,c],28,'high') for c in (0,1)],1); mix*=np.interp(np.arange(len(mix))/SR,[0,9.4,12.8,16.6,17.2,22.5,23.2,28.5,28.9,31,32,35,37.6,40.6,40.75,43.8,44.6,49,50],[1.0,1.0,.98,1.0,1.02,1.05,1.15,1.1,1.0,1.0,1.1,1.0,.95,.95,1.0,1.05,1.1,1.05,1.05])[:,None]; lev=np.percentile(np.abs(mix),99.95); mix=np.tanh(mix/lev*1.9)/np.tanh(1.9); mix*=10**(-3/20)
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'music.wav')
with wave.open(p,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes())
seg=[0,1.35,4.2,6.4,9.5,12.8,16.6,17.2,18.8,20.5,22.5,23.2,25.5,28.5,31,33,35,37.6,40.7,42,44.4,47,49.4,50]
print(' '.join(f'{a:g}s:{20*np.log10(np.sqrt((mix[int(a*SR):int(b*SR)]**2).mean())+1e-9):.1f}' for a,b in zip(seg,seg[1:])))
