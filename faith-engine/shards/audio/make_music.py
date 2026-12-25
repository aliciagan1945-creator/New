#!/usr/bin/env python3
"""Original score for THE MAN WHO KEPT BREAKING. Every note is written and synthesised here: no samples, no loops, no outside recordings.
His theme has five notes, one for each piece of him. Every break takes a note out of the tune. When the pieces come home, so do the notes."""
import numpy as np, wave, os
from scipy.signal import fftconvolve, butter, sosfilt
SR=48000; DUR=48.0; N=int(SR*DUR); TAU=2*np.pi; rng=np.random.default_rng(21)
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

# ---------- the theme ---------- five notes: (beat, semitones over D, length)
M5=[(0,7,.5),(.5,12,.5),(1,14,.5),(1.5,15,.5),(2,19,1.6)]
def motif(t0,beat,have,inst,g,root=62,major=0,pan=0,send=.35,oct=0,**k):
    for i,(b,s,l) in enumerate(M5):
        if i in have: put(t0+b*beat,inst(root+12*oct+(16 if major and s==15 else s),l*beat,**k),g,pan,send)
def spic(m,d=.13): x=saws(m,d+.05,3,5); return filt(x,2600)*env(len(x),.006,.07)*1.25
def ost(t0,n,beat,roots,g=.2,up=0): # running eighth notes, low strings
    for i in range(n):
        r=roots[int(i*.5//4)%len(roots)]; m=r+(0,0,7,0,12,0,7,3)[i%8]; put(t0+i*beat/2,spic(m+up),g*(1.25 if i%4==0 else .85),-.25+.5*(i%2),.22)
        if i%2==0: put(t0+i*beat/2,bass(r-12 if r>43 else r,beat*.8),.26,0,.05)
def drums(t0,n,beat,g=1,half=0):
    for i in range(n):
        t=t0+i*beat/2; put(t,shaker(.05),.07*g,.35,.1)
        if i%(8 if half else 4)==0: put(t,kick(),.5*g,0,.1)
        if i%(8 if half else 4)==(4 if half else 2): put(t,snare(),.17*g,.05,.3)
        if i%8 in (3,6): put(t,timp(38,.5),.22*g,-.1,.3)
def pad(t,ms,d,g=1,c=2400,ch=0,a=.3):
    for i,m in enumerate(ms): p=(i/(len(ms)-1)-.5)*1.1; put(t,strings(m,d,a,.5,c),.10*g,p,.55); (put(t,choir(m+12 if m<57 else m,d,a,.6),.075*g*ch,-p,.75) if ch else None)
def hit(t,g=1): put(t,timp(38),.6*g,0,.35); put(t,kick(1.2),.6*g,0,.1); put(t,piano(26,1.6,.95),.34*g,0,.5); put(t,crash(1.6),.10*g,0,.5); [put(t+.012*i,bell(m,1.1),.07*g,(-1)**i*.4,.5) for i,m in enumerate((93,98,104,97))]
ALL={0,1,2,3,4}
# 0 - 5.2: running, all five notes
hit(0,.8); ost(0,26,.4,(38,34,36,38)); drums(0,26,.4)
for k,t in enumerate((0,1.6,3.2)): motif(t,.4,ALL,piano,.30,oct=(0,0,1)[k]*0,b=.9); motif(t,.4,ALL,strings,.13,oct=1,pan=.2,a=.03,r=.15,c=4200)
# 5.2 - 8.1: one gone. he tapes it up and pretends
hit(5.2); 
for i in range(8): t=5.7+i*.3; put(t,nylon((50,57,62,57,46,53,58,53)[i],.28),.34,(-1)**i*.3,.25); put(t,bass((38,38,38,38,34,34,34,34)[i],.2),.22) if i%2==0 else None; put(t,rim(),.07,.4,.2)
motif(5.8,.42,ALL-{1},nylon,.42,pan=.15); motif(6.95,.42,ALL-{1},vib,.20,pan=.2)
# 8.1 - 13: the bridge. the ground goes faster than he does
ost(8.1,27,.3,(38,39,41,43),.20); drums(8.1,27,.3,.9)
for k in range(3): motif(8.1+k*1.2,.3,ALL-{1},strings,.17,root=62+(0,1,3)[k],oct=1,pan=.1,a=.02,r=.12,c=4600); motif(8.1+k*1.2,.3,ALL-{1},brass,.11,root=50+(0,1,3)[k],pan=-.2)
x=saws(62,4.0,7,20); put(8.15,filt(x,2400)*env(len(x),2.,.05)*(.6+.4*np.sin(TAU*13*np.arange(len(x))/SR)),.10,.2,.4); put(11.2,sweep(.95,500,6000)*np.linspace(0,1,int(.95*SR))**2,.16,0,.4)
for i,m in enumerate((74,81,86)): x=strings(m,.7,.03,.1,5200); put(12.2,x,.08,(i-1)*.4,.7)     # the held breath over the gap
put(12.2,sweep(.8,5200,700),.09,0,.4)
# 13 - 15.4: two gone. limping
hit(13.0,1.1)
for i in range(4): t=13.45+i*.5; put(t,bass((38,34,31,33)[i],.42),.34); put(t+.25,nylon((57,53,50,49)[i],.22),.26,-.2,.3); put(t+.25,nylon((62,58,55,57)[i],.22),.22,.2,.3)
motif(13.5,.5,{0,3,4},piano,.30,b=.75)
# 15.4 - 19.5: the rock. drums that gain on him
for k in range(26): t=15.45+4.0*(1-(1-k/26)**1.0)*1.0; put(t,timp(36+(k%3==0),.5+.5*k/26),.26+.012*k,(-1)**k*.2,.3)
put(15.4,sweep(4.1,90,420)*np.linspace(.3,1,int(4.1*SR)),.30,0,.2); ost(16.2,22,.3,(38,39,40,41),.22)
for i,t in enumerate((16.2,17.4,18.3,18.9)): [put(t,brass(m+i,.32),.16,p,.4) for m,p in ((38,-.2),(45,0),(51,.2))]
motif(16.5,.3,{0,3,4},strings,.17,oct=1,a=.02,r=.12,c=4800); motif(17.7,.3,{0,3,4},strings,.18,root=64,oct=1,a=.02,r=.12,c=4800)
# 19.5: three gone. the fall
hit(19.5,1.35)
for i,m in enumerate((74,70,67,62,58,55,50,46,43)): put(19.62+i*.15,strings(m,.2,.02,.2,2600),.13-.006*i,(-1)**i*.3,.5); put(19.62+i*.15,piano(m,.2,.7),.12,0,.5)
# 21.9 - 24.7: the grave. one cello, two notes left of the tune
pad(21.7,(46,53,62,65),1.5,.7,1500); pad(23.2,(43,50,58,62),1.5,.7,1500)
for t,s,l in ((22.0,0,1.0),(23.0,3,.6),(23.6,2,.9)): put(t,cello(50+s,l,.1,.35),.27,-.1,.6)
motif(22.2,.52,{3,4},piano,.27,b=.7); put(23.9,piano(77,1.,.6),.2,.2,.6)
# 24.7: the last one falls by itself
[put(24.72+.09*i,boxn(m,1),.13,(-1)**i*.3,.8) for i,m in enumerate((93,89,86))]; put(24.9,piano(38,2.4,.6),.24,0,.6)
for t,g in ((25.4,.26),(26.3,.22),(27.35,.17),(28.5,.11)): put(t,boxn(81,1,det=-8*(t-25)),g,.1,.9)
d=5.6; t=T(d); put(25.2,(np.sin(TAU*36.7*t)+.6*np.sin(TAU*55.2*t+np.sin(TAU*.4*t)))*env(len(t),1.2,.6),.22,0,.3); x=filt(saws(38,d,5,40),420); put(25.2,x*env(len(x),2,.6),.16,0,.4)
for h in (28.75,29.65,30.4): put(h,heart(),.5,0,.1)
# 31: the hand. warmth, very quiet
put(31.0,bell(74,3.5),.20,0,.9); pad(31.0,(46,53,62,65,69),1.15,.75,1900,.4,.35); pad(32.05,(48,55,64,67,72),1.1,.95,2300,.6,.3)
put(32.2,sweep(.85,400,6500)*np.linspace(0,1,int(.85*SR))**2,.12,0,.4)
# 33.05 - 39.4: turn around. the road lights up
put(33.05,crash(3.),.15,0,.6); put(33.05,timp(31),.5,0,.4); put(33.05,bell(79,4),.16,.2,.9)
R4=((33.05,(43,55,62,67,71,74),31),(34.65,(42,54,62,66,69,74),30),(36.25,(47,54,62,66,71,74),35),(37.85,(45,57,61,64,69,73),33))
for k,(t,ms,r) in enumerate(R4):
    pad(t,ms[1:],1.55,1.05+.08*k,3200,1.0,.18); put(t,bass(r,1.4),.30); put(t,piano(r+12,1.5,.8),.24,0,.4)
    for i in range(8): m=ms[1+(i%5)]+12*(1+(i>=5)); put(t+i*.2,piano(m,.5,.7),.13,(i%4-1.5)/3,.55); put(t+i*.2,boxn(m+12,.4),.05,-(i%4-1.5)/3,.7)
    if k: [put(t+i*.4,timp(38 if i%2 else 43,.5),.12+.05*k,0,.3) for i in range(4)]; [put(t+i*.2,shaker(.05),.04+.02*k,.3,.1) for i in range(8)]
motif(35.4,.4,{0,3},cello,.24,major=1,root=50,pan=-.1)
# 39.4: they come home, one note each
put(39.4,sweep(1.6,300,8000)*np.linspace(0,1,int(1.6*SR))**1.8,.19,0,.4); pad(39.4,(45,57,62,64,69),1.55,.9,2600,.9,.6); put(39.4,bass(33,1.5),.3)
for i,(b,s,l) in enumerate(M5): t=39.4+.29*i; m=62+(16 if s==15 else s); put(t,bell(m+12,2.2),.17+.015*i,(i-2)/4,.8); put(t,piano(m,1.6,.85),.32,0,.5); put(t,strings(m,41-t,.05,.05,4200),.09,(i-2)/4,.5); put(t,kick(.8),.25+.05*i,0,.1)
for i in range(6): put(40.7+i*.05,snare(),.10+.035*i,0,.2)
# 41.0 - 44: all five. all of him
put(41,crash(3.4),.26,0,.6); put(41,timp(38,1.1),.65,0,.4); drums(41.0,15,.4,1.05)
for k,(t,ms,r) in enumerate(((41.0,(50,57,62,66,69,74),38),(41.8,(49,57,61,64,69,73),37),(42.6,(47,54,62,66,71,74),35),(43.4,(43,55,62,67,71,74),31))): pad(t,ms,.75,1.2,3800,1.15,.05); put(t,bass(r,.36),.36); put(t+.4,bass(r,.36),.32); [put(t+i*.1,piano(ms[1+i%5]+12,.3,.8),.11,(i%4-1.5)/3,.4) for i in range(8)]
for t0 in (41.0,42.6): motif(t0,.4,ALL,brass,.21,major=1,root=62-(0),pan=-.1); motif(t0,.4,ALL,strings,.17,major=1,oct=1,pan=.15,a=.02,r=.2,c=5200); motif(t0,.4,ALL,bell,.10,major=1,oct=1,pan=.3)
# 44.2 - 48: someone else walks in with a note missing. he knows the tune
pad(44.2,(43,55,59,62,66),1.7,.7,2000,.25,.25); motif(44.55,.36,{0,1,3,4},boxn,.23,oct=1,pan=.35,send=.7)
pad(45.9,(45,52,57,61,64),1.75,.75,2200,.35,.3); motif(46.0,.36,ALL,piano,.30,major=1,b=.75); put(46.0,bass(33,1.2),.2); put(44.2,bass(31,1.4),.2)
put(47.35,sweep(.65,350,5200)*np.linspace(0,1,int(.65*SR))**2,.17,0,.3); x=saws(50,.62,5,40); put(47.38,filt(x,1700)*env(len(x),.5,.01)*np.linspace(0,1,len(x)),.18,0,.3)
# ---------- room ----------
n=int(2.1*SR); t=np.arange(n)/SR; ir=np.stack([filt(rng.normal(0,1,n),6200)*np.exp(-t*3.1)*np.minimum(1,t/.012) for _ in (0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([filt(fftconvolve(A['wet'][:,c],ir[:,c])[:len(A['wet'])],140,'high') for c in (0,1)],1); mix=A['dry']+wet*.75
tail=mix[N:N+SR*2].copy(); mix=mix[:N]; mix[:len(tail)]+=tail                                                   # ring over the loop point
mix=np.stack([filt(mix[:,c],28,'high') for c in (0,1)],1); mix*=np.interp(np.arange(len(mix))/SR,[0,5.2,8.1,15.4,19.6,21.5,24.6,25.4,28.5,31,33,33.1,39.3,39.5,40.95,41,44,44.4,45.9,46.1,48],[1.05,1.05,1.05,.95,1.0,1.1,1.1,.8,.62,.95,1.05,1.0,1.0,.68,.8,1.35,1.35,1.25,1.1,.72,.8])[:,None]; lev=np.percentile(np.abs(mix),99.95); mix=np.tanh(mix/lev*1.9)/np.tanh(1.9); mix*=10**(-3/20)
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'music.wav')
with wave.open(p,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes())
seg=[0,5.2,8.1,12.2,13,15.4,19.5,21.7,24.7,28.6,31,33.05,36.25,39.4,41,44.2,46,47.35,48]
print(' '.join(f'{a:g}s:{20*np.log10(np.sqrt((mix[int(a*SR):int(b*SR)]**2).mean())+1e-9):.1f}' for a,b in zip(seg,seg[1:])))
