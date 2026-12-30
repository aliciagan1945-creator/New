#!/usr/bin/env python3
"""Original score for TOP 5 SINS, RANKED. Every note is written and synthesised here: no samples, no loops, no outside recordings.
One fairground waltz in D minor. Each booth plays it its own way: sleepy, glittering, a half step sour, in a rage, in a crown.
When the lights go out only a broken music box is left. When the bill is paid, the same tune comes back in D major."""
import numpy as np, wave, os
from scipy.signal import fftconvolve, butter, sosfilt
SR=48000; DUR=54.0; N=int(SR*DUR); TAU=2*np.pi; rng=np.random.default_rng(515)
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
def pizz(m,d=.22): t=T(d+.2); w=TAU*f(m)*t; return (np.sin(w)+.4*np.sin(2*w)*np.exp(-t*9)+.18*np.sin(3*w)*np.exp(-t*16))*np.exp(-t*11)*env(len(t),.002,.06)
def reed(m,d): t=T(d+.05); w=TAU*f(m)*t; v=1+.004*np.sin(TAU*5.6*t); x=np.sin(w*v)+.42*np.sin(3*w*v)+.2*np.sin(5*w*v)+.08*np.sin(7*w*v); return x*env(len(t),.02,.05)*.6
# ---------- the tune ---------- eight bars of three-four: (bar, beat, note, length). In the carnival it is minor; when the bill is paid the same notes turn major
TU=[(0,0,69,2),(0,2,74,1),(1,0,76,1),(1,1,77,1),(1,2,76,1),(2,0,74,2),(2,2,69,1),(3,0,70,3),(4,0,70,1),(4,1,72,1),(4,2,74,1),(5,0,73,2),(5,2,76,1),(6,0,74,2),(6,2,73,1),(7,0,74,3)]
MI=[(38,57,62,65),(45,55,61,64),(38,57,62,65),(43,58,62,67),(43,58,62,67),(45,55,61,67),(38,57,62,65),(38,57,62,65)]
MA=[(38,57,62,66),(45,55,61,64),(47,57,62,66),(43,59,62,67),(40,59,64,67),(45,55,61,67),(38,57,62,66),(38,57,62,66)]
up=lambda m:m+{5:1,10:1,0:1}.get(m%12,0)
def organ(m,d): t=T(d+.06); w=TAU*f(m)*t; v=1+.12*np.sin(TAU*6.4*t); return (np.sin(w)+.55*np.sin(2*w)+.38*np.sin(3*w)+.2*np.sin(4*w)+.16*np.sin(6*w)+.08*np.sin(8*w))*v*env(len(t),.012,.05)*.5
def tuba(m,d): t=T(d+.05); w=f(m); x=np.tanh(2.2*(np.sin(TAU*w*t)+.5*np.sin(TAU*2*w*t)+.25*np.sin(TAU*3*w*t))); return filt(x,900)*env(len(t),.018,.05)
def waltz(t0,bars,Q,lay='',b0=0,tr=0,g=1):
    for k in range(bars):
        b=(b0+k)%8; t=t0+k*3*Q; c=[m+tr for m in MI[b]]
        lo=c[0] if 'heavy' in lay else c[0]+(0 if c[0]>37 else 12)
        put(t,tuba(lo-0,Q*.75),.36*g,-.1,.15); put(t,bass(lo-(12 if lo>40 else 0),Q*.8),.26*g,0,.05); put(t,kick(),.34*g,0,.08)
        for j in (1,2):
            [put(t+j*Q,organ(m,Q*.32),.055*g,(-1)**i*.35,.3) for i,m in enumerate(c[1:])]; put(t+j*Q,snare(),.045*g,.15,.2); put(t+j*Q,rim(),.03*g,.4,.2)
        for n in TU:
            if n[0]!=b: continue
            u=t+n[1]*Q; m=n[2]+tr; L=n[3]*Q
            put(u,organ(m,L*.85),.15*g,.12,.3); put(u,boxn(m+12,1),.13*g,-.3,.45)
            if 'gold' in lay: put(u,bell(m+12,.9),.09*g,.35,.4); [put(u+q*Q/2,vib(m+(12,7,12,4)[q%4],Q*.3),.07*g,(-1)**q*.5,.3) for q in range(2*n[3])]
            if 'snake' in lay: put(u,reed(m-12,L*.95),.15*g,-.35,.35); put(u,strings(m+12,L,.02,.1,5200)*(1+.6*np.sin(TAU*13*T(L+.1)))[:int((L+.1)*SR)],.09*g,.3,.4); (put(u-.07,reed(m-13,.06),.10*g,-.35,.3))
            if 'king' in lay: put(u,brass(m,L*.9),.19*g,-.15,.35); put(u,brass(m-12,L*.9),.15*g,.2,.35); put(u,strings(m+12,L,.03,.15,5000),.10*g,.3,.45)
        if 'king' in lay: put(t,timp(lo,.8),.30*g,0,.3); put(t,crash(1.0),.07*g,.2,.4); [put(t+j*Q/2,snare(),.05*g,.1,.2) for j in range(6)]; pad(t,tuple(c),3*Q-.03,.7*g,2800,1.0,.03)
        if 'snake' in lay: pad(t,tuple(c),3*Q-.03,.6*g,1800,.5,.05)
def run(t0,t1,m0,m1,n,ins,g): [put(t0+(t1-t0)*i/n,ins(round(m0+(m1-m0)*i/(n-1)),(t1-t0)/n*.9),g,-.5+i/n,.35) for i in range(n)]
# hook: the mouth, the bite, and the band is already playing
hit(0,.8); [put(0,organ(m,.3),.13,(-1)**i*.3,.4) for i,m in enumerate((50,56,62,65,71))]; hit(.33,1.0); run(.42,1.2,62,86,9,organ,.14); run(.42,1.2,74,98,9,lambda m,d:boxn(m,1),.09)
waltz(1.2,3,.3,'',5); put(3.55,sweep(.35,400,5000),.10,0,.3)
# 5 sloth: too slow, then the years run
hit(3.9,.6); waltz(3.9,1,.36,'',0,-2,.85); waltz(4.98,1,.34,'',1,-2,.8); waltz(6.0,1,.2,'',2,-2,.9); waltz(6.6,1,.135,'',3,-2,1); hit(7.0,.8)
[put(7.05+.16*i,pizz(38+(i%2)*6,.12),.42,0,.3) for i in range(4)]; run(7.7,8.8,60,91,12,lambda m,d:vib(m,d),.13); hit(8.85,.7); [put(8.95+.15*i,organ(m,.1),.12,.2,.3) for i,m in enumerate((69,68,67,69))]
# 4 greed: everything glitters
hit(9.55,.6); waltz(9.55,6,.29,'gold',0,0,1.0); run(14.77,15.42,86,50,10,lambda m,d:bell(m,.7),.12); hit(15.45,.8)
# 3 envy: the same tune, a half step sour
hit(16.0,.55); waltz(16.0,4,.3,'snake',0,1,1.0); waltz(19.6,1,.2,'snake',4,2,1.05); hit(20.2,.9); run(20.3,21.25,88,52,13,reed,.14); hit(21.3,.7)
# 2 wrath: her little music, then his
[put(21.75+.17*i,boxn(m,1),.26,.2,.6) for i,m in enumerate((81,86,90,88,93))]; hit(22.65,.7)
for i in range(15): u=22.95+i*.1333; put(u,timp(38+(i//5),.5),.20+.02*i,0,.2); put(u,snare(),.03+.008*i,.1,.2); put(u,brass(50+(i%3==0)*6+i//5,.09),.13+.006*i,-.2,.3); (i%3==0) and put(u,brass(38+i//5,.2),.2,.2,.3)
hit(25.0,1.2); put(25.0,sweep(.36,300,7000),.22,0,.3); hit(25.35,1.3); put(25.35,bell(86,3),.24,.1,.7); [put(25.35,brass(m,.7),.16,(-1)**i*.3,.4) for i,m in enumerate((38,50,56,62,65))]; [put(25.75+i*.05,timp(41-i//3,.4),.12+.02*i,0,.3) for i in range(12)]; hit(26.35,1.3)
for u,m,L in ((26.95,69,.55),(27.55,74,.35),(27.95,73,.3),(28.3,70,.8)): put(u,boxn(m+12,1,-12),.22,.1,.9); put(u,cello(m-12,L+.2,.1,.3),.17,-.2,.5)
pad(26.9,(38,50,57,62,65),2.2,.55,1300,.4,.5)
# 1 pride: brass, choir, and a key higher with every plaque
hit(29.4,.5); waltz(29.4,2,.3,'king',0,0,.9); hit(31.2,.9); waltz(31.2,1,.3,'king',2,2,.95); waltz(32.1,1,.3,'king',4,4,1.0); waltz(33.0,1,.3,'king',5,6,1.05); put(33.9,crash(2),.2,0,.6); pad(33.9,(44,56,63,68,72),.75,1.3,3600,1.4,.03)
for u,m,L in ((34.75,80,.4),(35.15,79,.3),(35.45,75,.45)): put(u,reed(m,L),.13,.1,.9)
hit(35.9,.8); run(36.1,37.45,92,38,22,organ,.15); run(36.1,37.45,80,32,22,lambda m,d:brass(m,d),.12); hit(37.5,1.5)
# the lights are out
put(37.6,filt(rng.normal(0,1,int(3.6*SR)),180)*env(int(3.6*SR),.5,1.0),.06,0,.2); pad(37.8,(26,38,45,51),3.3,.8,700,.5,.8)
for u in (38.0,38.95,39.9,40.75): put(u,heart(),.42,0,.15)
for u,m in ((38.35,81),(38.8,86),(39.25,88),(39.65,89),(40.2,88)): put(u,boxn(m,1,-30),.12,.3,.9)
# he comes in
pad(41.0,(34,46,53,58,62),1.15,1.2,1500,.8,.35); pad(42.1,(31,43,55,58,62,67),1.25,1.35,1900,.9,.25); put(42.0,bass(31,1.4),.3); put(41.0,bass(34,1.0),.26)
for u,m,L in ((41.3,62,.6),(41.95,65,.4),(42.35,67,.6),(42.95,70,.4)): put(u,cello(m,L,.1,.4),.30,-.1,.5); put(u,piano(m+12,L,.7),.16,.2,.6)
pad(43.35,(33,45,52,57,62,64),1.6,1.3,2600,1.1,.2); put(43.4,bass(33,1.6),.32)
for i in range(18): put(43.4+1.4*(1-(1-i/18)**1.2),boxn((57,61,64,67)[i%4]+12*(1+i//6),1),.09+.004*i,-.5+i/18,.5)
put(43.5,sweep(1.7,300,8000)*np.linspace(0,1,int(1.7*SR))**1.8,.17,0,.4); put(44.9,bell(81,2.4),.18,0,.8)
# paid: the same waltz, major, with everyone in it
B=.36; W=45.4; hit(W,1.0); put(W,crash(3.4),.22,0,.6)
for k in range(8):
    t=W+k*3*B; c=MA[k]; big=k<3 or k>=6; g=1 if big else .6; r=c[0]
    put(t,bass(r-(0 if r<40 else 12),B*2.2),.42*g,0,.06); put(t,tuba(r,B*.8),.20*g,-.1,.2); [[put(t+j*B,organ(m,B*.35),.04*g,(-1)**i*.35,.3) for i,m in enumerate(c[1:])] for j in (1,2)]; [put(t+j*B,nylon(c[1+(j+k)%3]+12,.5),.18,.3,.35) for j in (1,2)]
    if big: pad(t,c+(c[1]+12,c[3]+12),3*B-.04,1.1,3900,1.2,.05); put(t,timp(r,.6),.30,0,.3); [put(t+j*B,snare(),.05,.1,.4) for j in (1,2)]; [put(t+j*B/2,piano(c[j%4]+24,.4,.8),.09,(-1)**j*.4,.5) for j in range(6)]
    else: pad(t,c,3*B-.02,.75,2100,.4,.2)
    for n in TU:
        if n[0]!=k: continue
        u=t+n[1]*B; L=n[3]*B; m=up(n[2])
        if big: put(u,strings(m+12,L,.03,.2,5600),.24,.12,.5); put(u,strings(m,L,.03,.2,4200),.16,-.2,.5); put(u,brass(m,L*.95),.15,-.1,.4); put(u,bell(m+12,2.0),.13,.3,.6); put(u,choir(m,L,.05,.2),.12,0,.6)
        else: put(u,boxn(m+12,1),.26,.2,.7); put(u,piano(m,L,.7),.24,-.1,.55); put(u,cello(m-12,L*.95),.12,-.3,.5)
for i,u in enumerate((45.95,46.2,46.45,46.7,47.15)): put(u,bell((86,90,93,98,102)[i],1.6),.12,-.4+.2*i,.6)
# ---------- room ----------
n=int(2.1*SR); t=np.arange(n)/SR; ir=np.stack([filt(rng.normal(0,1,n),6200)*np.exp(-t*3.1)*np.minimum(1,t/.012) for _ in (0,1)],1); ir/=np.sqrt((ir**2).sum(0))
wet=np.stack([filt(fftconvolve(A['wet'][:,c],ir[:,c])[:len(A['wet'])],140,'high') for c in (0,1)],1); mix=A['dry']+wet*.75
tail=mix[N:N+SR*2].copy(); mix=mix[:N]; mix[:len(tail)]+=tail                                                   # ring over the loop point
mix=np.stack([filt(mix[:,c],28,'high') for c in (0,1)],1); mix*=np.interp(np.arange(len(mix))/SR,[0,6.9,7.1,7.6,8.9,21.0,21.7,22.6,22.7,26.6,27,29.2,29.5,34.2,34.7,35.8,36,37.6,38.2,41,43,45.2,45.4,48.4,49.2,51.4,52.4,54],[1.1,1.05,1.3,1.3,1.05,1.05,1.3,1.3,1.05,1.0,1.5,1.5,1.0,1.0,1.4,1.4,1.0,1.0,1.35,1.4,1.25,1.1,1.0,1.0,1.15,1.15,1.05,1.05])[:,None]; lev=np.percentile(np.abs(mix),99.95); mix=np.tanh(mix/lev*1.9)/np.tanh(1.9); mix*=10**(-3/20)
p=os.path.join(os.path.dirname(os.path.abspath(__file__)),'music.wav')
with wave.open(p,'wb') as w: w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(mix,-1,1)*32767).astype('<i2').tobytes())
seg=[0,1.2,3.9,7.0,7.7,9.55,14.7,16,20.2,21.7,22.7,25.3,26.6,29.4,31.2,34.5,35.9,37.5,41,43.4,45.4,48.6,51.8,54]
print(' '.join(f'{a:g}s:{20*np.log10(np.sqrt((mix[int(a*SR):int(b*SR)]**2).mean())+1e-9):.1f}' for a,b in zip(seg,seg[1:])))
