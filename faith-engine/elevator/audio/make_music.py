#!/usr/bin/env python3
"""Original score for THE ELEVATOR THAT ONLY GOES DOWN. Every note is written and synthesised here: no samples, no loops, no outside recordings.
One tune: cheerful lift muzak that breaks a little more at every floor, disappears at the bottom, runs backwards, and comes home as the big theme."""
import numpy as np, wave, os
from scipy.signal import fftconvolve, butter, sosfilt
SR=48000; DUR=46.0; N=int(SR*DUR); TAU=2*np.pi; rng=np.random.default_rng(10)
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
# ---------- the tune ---------- two bars of eight beats: (beat, semitones over the root, length)
TUNE=[(0,7,.75),(.75,4,.5),(1.5,9,.5),(2,7,1),(3,2,.5),(3.5,4,.5),(4,5,.75),(4.75,2,.5),(5.5,7,.5),(6,11,.5),(6.5,12,1.5)]
MINOR={4:3,9:8,11:10}
def tune(t0,root,beat,inst,g,pan=0,send=.3,minor=0,frm=0,to=8,skip=(),dst=None,**k):
    for i,(b,s,l) in enumerate(TUNE):
        if frm<=b<to and i not in skip: put(t0+(b-frm)*beat,inst(root+(MINOR.get(s,s) if minor else s),l*beat,**k),g,pan,send,dst)
def bossa(t0,beats,root,beat,g=1,frm=0,tr=None):
    ch=[(0,(4,7,11,14)),(4,(2,5,9,12))]; 
    for b in np.arange(frm,frm+beats,.5):
        t=t0+(b-frm)*beat; q=b%8; c=ch[int(q>=4)][1]; put(t+.012*(b%1>0),shaker(.07,.5+.5*(b%1==0)),.10*g,.35,.1)
        if q in (0,1.5,3,4,5,6.5): 
            for j,n in enumerate(c): put(t+.006*j,nylon(root-12+n+(12 if n<5 else 0),.32),.20*g,-.35,.22)
            put(t,rim(),.06*g,.5,.2)
        if q in (0,1.5,2,4,5.5,6): put(t,bass(root-24+(0 if q<4 else 7 if q<6 else 2),.42),.34*g,0,.05)
mutes=[]
# 0 - 2.5: only up from here
bossa(0,5,65,.5,1); tune(0,77-0,.5,vib,.30,.15,.35,to=5); put(1.75,vib(84,.3),.18,.2); put(2.125,vib(89,.4),.16,.2)
SNAP=2.5
# every drop: air falling away, a low glide, and a hit when he is caught
DROPS=[(2.5,4.0),(8.25,9.25),(13.25,14.25),(18.25,19.25),(23.25,24.25),(27.3,28.1)]
for i,(a,b) in enumerate(DROPS):
    d=b-a; t=T(d); m0=[53,51,50,48,46,43][i]; gl=np.sin(TAU*np.cumsum(f(m0)*2**(-(t/d)**1.6*1.4))/SR)+.5*np.sin(TAU*np.cumsum(2.99*f(m0)*2**(-(t/d)**1.6*1.4))/SR); put(a,gl*env(len(t),.05,.02)*np.linspace(.4,1,len(t)),.22,0,.3); put(a,sweep(d,4200,420)*env(int(d*SR),.08,.02)*np.linspace(.3,1,int(d*SR)),.12,0,.3)
    x=saws(m0+12,d,5,30); put(a,filt(x,1800)*env(len(x),.3,.02)*np.linspace(.1,1,len(x)),.09,0,.4); put(b,timp(m0-14),.55,0,.35); put(b,kick(1.1),.6,0,.15); put(b,piano(m0-12,1.2,.95),.22,0,.5)
# 9: the party behind the door, already half a tone flat
a=4.5; bossa(4.5,6.5,63,.5,.62); tune(4.5,75,.5,vib,.24,.15,.4,to=7,det=-18,wow=.05)
for b in np.arange(0,7,1): put(4.75+b*.5,filt(kick(),420),.5,0,.15); put(5.0+b*.5,filt(snare(),1800),.16,.1,.3) if b<6 else None
# 7: office: minor, ticking
for b in np.arange(0,7.25,.5): put(9.6+b*.5,rim(),.10*(1 if b%1==0 else .6),-.5+(b%2),.25); put(9.6+b*.5,bass(38 if b%4<2 else 34,.2),.22) if b%1==0 else None
tune(9.6,74,.5,vib,.22,.1,.45,minor=1,to=6.5,det=-34,wow=.14); [put(9.6+b*.5,strings(m,1.6,.3,.5,1500),.09,.2*(-1)**i,.5) for b,ms in ((0,(50,57,65)),(3.5,(46,53,62))) for i,m in enumerate(ms)]
# 5: his own house: a music box running down
tt=14.7
for i,(b,s,l) in enumerate(TUNE[:9]): put(tt,boxn(72+MINOR.get(s,s),l,det=-48-6*i),.24,.1,.6); tt+=(.34+.028*i)*(1 if l<.75 else 1.25)
for m in (48,55,63): put(14.6,strings(m,3.0,.8,.7,1100),.10,(m-55)/20,.5)
# 3: the platform: one cello, one piano
for b,s,l in ((0,7,1.4),(1.5,3,.9),(2.5,2,.9),(3.4,0,1.6)): put(19.7+b*.62,cello(58+s-12,l*.62,.08,.35),.30,-.15,.55)
for t,ms in ((19.7,(46,53,61)),(21.1,(42,54,58)),(22.3,(39,51,54))): [put(t+.03*i,piano(m,1.4,.7),.17,.2,.5) for i,m in enumerate(ms)]
# 1: nothing but a pulse and two notes that cannot find the rest of the tune
for k in np.arange(24.6,27.2,.42): put(k,bass(33,.3),.3); put(k+.21,filt(kick(.6),200),.3)
for t,m in ((24.9,69),(25.6,68),(26.3,69),(26.9,64)): put(t,boxn(m,.5,det=-70),.15,.2,.8)
x=filt(saws(45,2.6,5,40),700); put(24.5,x*env(len(x),.5,.5),.14,0,.4)
# B: the bottom. a drone and a heartbeat that slows down
d=2.95; t=T(d); put(28.05,(np.sin(TAU*36.7*t)+.6*np.sin(TAU*55.2*t+np.sin(TAU*.4*t))+.25*np.sin(TAU*73.1*t))*env(len(t),.5,.03),.30,0,.3); x=filt(saws(50,d,6,60),520); put(28.05,x*env(len(x),1.2,.03)*np.linspace(.3,1,len(x)),.20,0,.4)
for h in (28.45,29.25,30.12): put(h,heart(),.62,0,.1)
n=int(.9*SR); put(30.1,sweep(.9,300,5000)*np.linspace(0,1,n)**2,.16,0,.4)
# 31: the hand. one bell, one breath of the home chord
put(31.0,bell(77,4.),.30,0,.9); put(31.0,bell(65,3.),.14,0,.9)
for i,m in enumerate((53,60,65,69,72)): put(31.04,strings(m,.85,.35,.4,2600),.07,(i-2)/4,.7)
# 31.75 - 36.25: the same tune, backwards and climbing home
R={k:np.zeros((SR*6,2)) for k in ('dry','wet')}
for j,(root,mn) in enumerate(((77,0),(75,0),(74,1),(72,1),(70,1))): tune(.05+j*.88,root,.22,vib,.26,.1,.5,minor=mn,to=4,dst=R); tune(.05+j*.88,root-12,.22,piano,.16,-.2,.5,minor=mn,to=4,dst=R); [put(.05+j*.88,strings(root-24+s,.85,.05,.1,2200),.09,.1*s/4,.5,R) for s in (0,(3 if mn else 4),7)]
L=int(4.5*SR)
for k in R: b=R[k][:L][::-1].copy(); e=env(L,.05,.05)*np.linspace(.75,1.1,L); A[k][int(31.75*SR):int(31.75*SR)+L]+=b*e[:,None]
for k in range(18): put(31.75+k*.25,shaker(.05),.07+.004*k,(-1)**k*.4,.1); put(31.75+k*.25,kick(.7),.10+.018*k) if k%2==0 else None
# 36.25 - 37.5: slow motion. the held breath before the answer
x=saws(60,1.25,7,25); put(36.25,filt(x,2600)*env(len(x),.5,.02)*np.linspace(.1,1,len(x)),.17,0,.5); put(36.25,sweep(1.25,500,7000)*np.linspace(0,1,int(1.25*SR))**2,.17,0,.4); [put(36.25+.8*(1-.72**k),timp(36,.35+.08*k),.35,0,.3) for k in range(8)]
# 37.5: he never got off. the tune at half speed, in major, on piano and strings
def chord(t,ms,d,g=1,ch=1):
    for i,m in enumerate(ms): p=(i/(len(ms)-1)-.5)*1.1; put(t,strings(m,d,.10,.4,3600),.10*g,p,.5); (put(t,choir(m+12 if m<55 else m,d,.12,.5),.075*g*ch,-p,.7) if ch else None)
put(37.5,timp(29,1),.6,0,.4); put(37.5,crash(),.12,0,.5); put(37.5,bell(77),.12,.2,.8)
for t,ms,r in ((37.5,(53,60,65,69,72),29),(38.5,(50,57,65,69,74),26),(39.25,(48,55,64,67,72),24)): chord(t,ms,.8,.85,.7); put(t,piano(r+12,1.2,.8),.3,0,.4); put(t,bass(r+12,.8),.25)
for b,s,l in TUNE[:6]: put(37.5+b*.55,piano(77+s-12,l*.7,.85),.34,.05,.5); put(37.5+b*.55,piano(77+s,l*.7,.6),.16,.15,.5)
# 39.75 - 43.4: everything goes up
def drive(t0,beats,beat,g=1):
    for b in np.arange(0,beats,.5):
        t=t0+b*beat; put(t,shaker(.06),.10*g,.4,.1)
        if b%1==0: put(t,kick(),.55*g,0,.08)
        if b%2==1: put(t,snare(),.30*g,.05,.3)
        if b%1==.5: put(t,filt(shaker(.12,1.3),7000,'high'),.13*g,-.3,.15)
drive(39.75,3,.5,.85); put(39.75,sweep(1.5,300,8000)*np.linspace(0,1,int(1.5*SR))**1.5,.17,0,.4)
for k in range(12): m=(53,57,60,65)[k%4]+12*(k//4); put(39.75+k*.125,piano(m,.3,.85),.19,(k%4-1.5)/3,.35); put(39.75+k*.125,strings(m,.12,.02,.08,4200),.07,-(k%4-1.5)/3,.35)
for i,t in enumerate((39.75,40.25,40.75)): chord(t,[(53,60,65,69),(55,62,67,70),(57,60,65,72)][i],.45,.8,.7); put(t,bass((41,43,45)[i],.45),.36)
put(41.0,snare(),.3); put(41.125,snare(),.34)
drive(41.25,4,.5,1); put(41.25,crash(3.),.24,0,.5); put(41.25,timp(31,1),.6,0,.4)
for t,ms,r in ((41.25,(55,62,67,71,74),43),(42.25,(52,60,67,72,76),40)): chord(t,ms,.95,1.15,1); put(t,bass(r,.45),.38); put(t+.5,bass(r+(0 if r==43 else 5),.45),.34)
for b,s,l in TUNE[:6]: put(41.25+b*.5,brass(79+s-12,l*.45),.20,-.1,.4); put(41.25+b*.5,strings(79+s,l*.5,.03,.2,5200),.15,.2,.5); put(41.25+b*.5,bell(79+s,1.2),.06,.35,.6)
# 43.25 - 46: back to the lift, whole again, ready for the next passenger
put(43.25,bell(77,3),.13,.2,.8); put(43.25,crash(1.6),.06,0,.5); [put(43.25,strings(m,.9,.05,.9,2400),.08,p,.6) for m,p in ((53,-.4),(60,0),(69,.4))]
bossa(44.0,4,65,.5,.95,frm=4); tune(44.0,77,.5,vib,.30,.15,.35,frm=4,to=8)
# ---------- the cable snaps: the first section runs down like a tape ----------
i0=int(2.38*SR); L2=int(.75*SR); u=np.arange(L2)/SR; pos=i0+np.cumsum(np.maximum(0,1-u/.62)**.8)
for k in ('dry','wet'):
    src=np.zeros_like(A[k][:SR*3]); 
C={k:np.zeros((N+SR*4,2)) for k in A}; keep={k:A[k] for k in A}
B0={k:np.zeros((SR*5,2)) for k in A}; save=A; 
A=dict(B0); bossa(0,7,65,.5,1); tune(0,77,.5,vib,.30,.15,.35,to=7)
stop={k:np.stack([np.interp(pos-0,np.arange(len(A[k])),A[k][:,c]) for c in (0,1)],1)*np.linspace(1,.2,L2)[:,None] for k in A}; A=save
for k in A: j=int(SNAP*SR); g=np.ones(N+SR*4); j1=j+int(.9*SR)
A['dry'][int(2.5*SR):int(2.5*SR)+L2]+=stop['dry']*.9; A['wet'][int(2.5*SR):int(2.5*SR)+L2]+=stop['wet']
# ---------- room ----------
n=int(1.9*SR); t=np.arange(n)/SR; ir=np.stack([filt(rng.normal(0,1,n),6200)*np.exp(-t*3.4)*np.minimum(1,t/.012) for _ in (0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([fftconvolve(A['wet'][:,c],ir[:,c])[:len(A['wet'])] for c in (0,1)],1); wet=np.stack([filt(wet[:,c],140,'high') for c in (0,1)],1)
mix=A['dry']+wet*.75
g=np.ones(len(mix)); a,b=int(30.93*SR),int(31.0*SR); g[a:b]=np.linspace(1,0,b-a); mix[a:b]*=g[a:b,None]           # the silence before the hand
tail=mix[N:N+SR*2].copy(); mix=mix[:N]; mix[:len(tail)]+=tail                                                   # ring over the loop point
mix=np.stack([filt(mix[:,c],28,'high') for c in (0,1)],1); mix*=np.interp(np.arange(len(mix))/SR,[0,31.7,31.8,36.2,36.3,37.45,37.5,39.7,39.8,41.2,41.25,43.2,43.6,46],[1,1,.7,.95,.85,.85,.78,.82,1.0,1.1,1.45,1.4,1.05,1])[:,None]; lev=np.percentile(np.abs(mix),99.97); mix=np.tanh(mix/lev*1.9)/np.tanh(1.9); mix*=10**(-3/20)
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'music.wav')
with wave.open(p,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes())
seg=[(0,2.5),(2.5,4),(4,8.25),(8.25,13.25),(13.25,18.25),(18.25,23.25),(23.25,28),(28,31),(31,31.75),(31.75,36.25),(36.25,37.5),(37.5,39.75),(39.75,41.25),(41.25,43.25),(43.25,46)]
print(' '.join(f'{a:g}s:{20*np.log10(np.sqrt((mix[int(a*SR):int(b*SR)]**2).mean())+1e-9):.1f}' for a,b in seg))
