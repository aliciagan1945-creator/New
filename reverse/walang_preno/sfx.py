#!/usr/bin/env python3
"""All sound effects, synthesised here (no samples, no music). usage: sfx.py <shout.wav> <rice.wav> <cyclist.wav> <out_dir>   (both 48k mono)"""
import sys,os,wave,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)));from timing import video,game,rate,FRAMES,RICE
SR=48000;DUR=FRAMES/30;N=int(SR*DUR);g=np.random.default_rng(7);pi2=2*np.pi
T=[1.7,3.3,4.9,6.5,8.1,8.9,9.7,11.3,12.9,13.7,15.3,16.9,18.5,20.1,21.7,23.3,24.1,24.9,25.7,27.5];DIR='RLDULRDULDRLDRLRDLRL'
SW={10:[1.25],11:[1.25],13:[1.25],14:[1.25],19:[1.38,.9]}
FLY=[(.95,-1),(2.05,1),(3.75,-1),(5.55,1),(7.2,-1),(10.35,1),(12.05,1),(14.5,-1),(16.05,1),(17.55,-1),(19.15,1),(20.95,-1),(22.45,1),(24.9,-1),(26.5,1),(28.3,-1),(28.75,1)]
tt=lambda d:np.arange(int(SR*d))/SR
def bp(x,a,b,o=2):return sosfilt(butter(o,[a,b],'band',fs=SR,output='sos'),x)
def lp(x,a,o=2):return sosfilt(butter(o,a,'low',fs=SR,output='sos'),x)
def hp(x,a,o=2):return sosfilt(butter(o,a,'high',fs=SR,output='sos'),x)
nz=lambda d:g.standard_normal(int(SR*d));osc=lambda f:np.sin(pi2*np.cumsum(f)/SR)
def norm(x):return x/(np.abs(x).max()+1e-9)
def env(t,a,d):return np.clip(t/a,0,1)*np.exp(-np.clip(t-a,0,None)/d)
def fade(x,a=.004,b=.02):
    x=x.copy();n,m=int(a*SR),min(int(b*SR),len(x)//2);x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
bus=np.zeros((N,2))
def put(x,t,db,pan=0):   # pan -1..1, or an array; wraps round the loop point
    x=fade(x);p=(np.clip(np.asarray(pan)*np.ones(len(x)),-1,1)+1)*np.pi/4;s=np.stack([np.cos(p)*x,np.sin(p)*x],1)*10**(db/20)*1.2;i=int(round(float(video(t))*SR));a=max(0,-i);b=min(len(x),N-i);bus[i+a:i+b]+=s[a:b]   # t is game time
# ---- beds: wind, tyres, freewheel
v=tt(DUR)[:N];t=game(v);speed=13+2*np.clip((t-5.9),0,1)+2*np.clip((t-21.1),0,1)-3*np.clip((t-27.1)/1.1,0,1)
def loopnoise(f):   # noise that joins at the loop point
    X=np.fft.rfft(g.standard_normal(N));fr=np.fft.rfftfreq(N,1/SR);return norm(np.fft.irfft(X*f(fr),N))
w1=loopnoise(lambda f:(f>120)*np.exp(-f/700)*(f/(f+150)));w2=loopnoise(lambda f:np.exp(-((f-1500)/900)**2));w3=loopnoise(lambda f:(f>30)*np.exp(-f/110))
lean=np.zeros(N)
for q in T:lean+=np.exp(-((t-q+.32)/.17)**2)
gust=.75+.25*np.sin(pi2*v*.39)*np.sin(pi2*v*.23);k=(speed*(.45+.55*rate(t))/15)**2
for x,l,pn in((w1,-19,0),(w2,-31,.35)):
    y=x*k*gust*(1+1.1*lean);bus+=np.stack([y,np.roll(y,911)],1)*10**((l-3)/20)
bus+=(w3*(.8+.2*np.sin(pi2*v*2.05)))[:,None]*10**(-19/20)
ph=np.cumsum(speed*rate(t)/SR)/.62;ck=np.flatnonzero(np.diff(np.floor(ph)))
d=tt(.018);clk=bp(nz(.018)*np.exp(-d/.0025),2500,7500)
for i in ck:put(clk*(.7+.6*g.random()),t[i],-38+3*g.random(),.12*(g.random()-.5))
# ---- building blocks
def whoosh(d=.62,f0=350,f1=2300,pk=.55):
    n=int(SR*d);x=nz(d);o=np.zeros(n);u=np.arange(n)/n;c=np.where(u<pk,f0+(f1-f0)*(u/pk)**1.6,f1-(f1-f0*1.3)*np.clip((u-pk)/(1-pk),0,1)**.7)
    for q in np.geomspace(f0*.7,f1*1.5,9):o+=bp(x,q*.82,q*1.2,1)*np.exp(-(np.log2(c/q)/.55)**2)
    return norm(o*np.where(u<pk,(u/pk)**2.4,((1-u)/(1-pk))**1.7))
def thump(f=70,d=.28):x=tt(d);return norm(osc(f*(1+1.4*np.exp(-x/.025)))*np.exp(-x/.08)+.35*lp(nz(d),900)*np.exp(-x/.02))
def burst():
    x=tt(.55);y=np.zeros(len(x))
    for f in g.uniform(2300,7800,16):s=g.uniform(0,.09);y+=np.sin(pi2*f*x)*(x>s)*np.exp(-np.clip(x-s,0,None)/g.uniform(.03,.13))*.25
    return norm(y+hp(nz(.55),3500)*np.exp(-x/.035)*.8)
def ding(f):x=tt(.5);return norm(sum(a*np.sin(pi2*f*r*x)*np.exp(-x/dd) for r,a,dd in((1,1,.16),(2.76,.45,.07),(5.4,.2,.03))))
def blip(up):x=tt(.13);f=np.where(x<.055,780,1170 if up else 980);return osc(f)*env(x,.004,.05)+.25*osc(f*2)*env(x,.004,.03)
def flip():x=tt(.3);return norm(osc(620+520*np.sin(np.pi*x/.3)**2+60*np.sin(pi2*28*x))*np.sin(np.pi*x/.3)**.7)
def squawk(long=False,p=1.):   # chicken: buzzy source through two throat resonances
    out=np.zeros(int(SR*(.75 if long else .42)))
    L=[(0,.055,520,.55),(.1,.055,560,.6)]+([(.2,.42,980,1.)] if long else [(.2,.13,760,1.)])
    for s,dd,f,a in L:
        x=tt(dd);u=x/dd;ff=f*p*(1+.28*np.sin(np.pi*u**.6)-.2*u+.02*np.sin(pi2*38*x));ph=np.cumsum(ff)/SR;src=2*(ph%1)-1+.25*g.standard_normal(len(x));y=bp(src,900*p,1700*p,1)+.8*bp(src,2500*p,3800*p,1);y=norm(y)*np.sin(np.pi*np.clip(u,0,1)**.45)**.8*a;i=int(s*SR);out[i:i+len(y)]+=y[:len(out)-i]
    return norm(out)
def flaps(d=.9):x=tt(d);return norm(bp(nz(d),250,1500)*np.clip(np.sin(pi2*8.5*x),0,1)**3*np.sin(np.pi*x/d))
def horn(d,f=(392,494)):x=tt(d);y=sum(np.tanh(2.5*(np.sin(pi2*q*x)+.5*np.sin(pi2*2*q*x+.4))) for q in f);return norm(bp(y,250,4200,1)*np.clip(x/.012,0,1)*np.clip((d-x)/.03,0,1))
def screech(d):x=tt(d);f=1050+160*np.sin(pi2*5*x)-260*x/d;ph=np.cumsum(f*(1+.012*lp(g.standard_normal(len(x)),90)*9))/SR;return norm((bp(2*(ph%1)-1,800,4200)+.35*bp(nz(d),900,3000))*np.sin(np.pi*x/d)**.6)
def boom():x=tt(1.0);return norm(osc(48*(1+2.2*np.exp(-x/.04)))*np.exp(-x/.28)+.4*lp(nz(1.0),1500)*np.exp(-x/.05))
def riser(d):x=tt(d);u=x/d;return norm((hp(nz(d),1200)*.5+osc(240+900*u**2)*.35)*u**2.2)
def bell(f=2350):
    x=tt(.75);y=np.zeros(len(x))
    for s in(0,.085,.17,.255):y+=(x>s)*np.exp(-np.clip(x-s,0,None)/.12)*(np.sin(pi2*f*x)+.5*np.sin(pi2*f*2.41*x))
    return norm(y)
def whistle(d=.42):x=tt(d);return norm(osc(2750+110*np.sign(np.sin(pi2*31*x)))*np.sin(np.pi*x/d)**.3+.15*bp(nz(d),2000,5000))
def bleat(d=.62,f=430):x=tt(d);u=x/d;ph=np.cumsum(f*(1-.12*u+.05*np.sin(pi2*9.5*x)))/SR;s=2*(ph%1)-1;return norm((bp(s,600,1100,1)+.7*bp(s,1700,2600,1))*(.55+.45*np.sin(pi2*9.5*x))*np.sin(np.pi*u**.6)**.6)
def meow(d=.62,f=640):x=tt(d);u=x/d;ph=np.cumsum(f*(.86+.42*np.sin(np.pi*u**.75)))/SR;s=2*(ph%1)-1;a=bp(s,700,1300,1);b=bp(s,1700,2800,1);return norm((a*(.4+.6*np.sin(np.pi*u))+b*(1-u)*.9+.05*nz(d))*np.sin(np.pi*u**.7)**.8)
def rattle(d=.5):
    y=np.zeros(int(SR*d));x=tt(.12)
    for s in np.sort(g.uniform(0,d-.13,11)):i=int(s*SR);f=g.uniform(700,2600);c=(np.sin(pi2*f*x)+.7*np.sin(pi2*f*1.53*x)+.6*bp(nz(.12),1500,6000))*np.exp(-x/.025);y[i:i+len(x)]+=c*g.uniform(.4,1)
    return norm(y)
def creak(d=.6):x=tt(d);f=95+70*np.sin(np.pi*x/d)+18*np.sin(pi2*7*x);return norm(bp(2*((np.cumsum(f)/SR)%1)-1,350,1500)*np.sin(np.pi*x/d))
# ---- the twenty dodges
for i,(q,dr) in enumerate(zip(T,DIR)):
    prev=T[i-1] if i else -.02;put(blip(i%2),max(.02,prev-.05) if i else .06,-25,{'R':.4,'L':-.4}.get(dr,0))
    sd={'R':-1,'L':1}.get(dr,0)
    if sd:n=int(SR*.62);put(whoosh(),q-.17-.34,-8.5,sd*np.linspace(.15,1,n));put(whoosh(.4,500,3200),q-.4,-19,-sd*.4)
    elif dr=='D':put(whoosh(.6,220,1500),q-.12-.36,-9)
    else:put(whoosh(.5,300,1700),q-.52,-12);put(thump(64,.3),q+.05,-9);put(rattle(.3),q+.06,-23)
    put(burst(),q,-16,-sd*.35);put(ding(1240+18*i),q,-20,-sd*.2)
    for b in SW.get(i,[]):put(flip(),q-b-.03,-15,0)
# ---- things in the street
for k,(c,s) in enumerate(FLY):put(squawk(k%3==1,.9+.25*g.random()),c-.22,-15,s*.5);put(flaps(),c-.5,-19,np.linspace(s,-s,int(SR*.9)))
put(creak(),.45,-20,-.4);put(thump(90),6.05,-16);put(rattle(.5),7.35,-27,.4)
put(bell(),14.35,-17,-.4);put(horn(.12,(520,)),16.1,-20,.4);put(horn(.16,(520,)),16.28,-20,.4);put(whistle(.18),17.25,-19,-.4);put(whistle(.5),17.48,-18,-.4)
put(bleat(),20.75,-14,.4);put(bleat(.45,510),21.35,-18,.2)
for k,f in enumerate((2093,2637,3136,2349)):put(ding(f),23.55+k*.07,-27,-.5+k*.3)
put(rattle(.55),24.2,-17,.6)
# ---- level cards
for s in(7.07,14.03,22.03):put(riser(.55),s-.55,-20);put(boom(),s,-9)
# ---- hard mode jeepney
put(riser(.7),25.25,-17);put(boom(),25.95,-6)
for k in range(3):x=tt(.15);put(np.sign(osc(np.where(x<.075,740,590)))*.6,25.95+k*.19,-25)
x=tt(1.95);u=(x+25.4);dst=np.maximum(1.2,np.abs((27.31-u)*24));dop=np.where(u<27.31,1.07,.93);dop=lp(dop-1.07,14)+1.07;fr=92*dop*(1+.03*np.sin(pi2*3*x));ph=np.cumsum(fr)/SR
eng=norm(np.tanh(3*(2*(ph%1)-1+.7*(2*((ph*.5)%1)-1)))*(.8+.2*np.sin(pi2*23*x)));eng=lp(eng,1300)*np.clip(5/dst,0,1)**.8*np.clip((1.95-x)/.2,0,1);put(eng,25.4,-7,np.clip((u-26.75)*1.3,0,.85))
for s,dd,l in((26.0,.14,-15),(26.2,.14,-14),(26.4,.3,-13),(26.9,.42,-9)):put(horn(dd),s,l,.25)
put(screech(.32),26.12,-15,-.2);put(screech(.36),26.6,-12,.3);put(whoosh(.7,250,2600,.5),26.96,-5,np.linspace(.1,1,int(SR*.7)));put(rattle(.4),27.32,-18,.8)
# ---- relief ending
for k,f in enumerate((1568,1976,2349,3136)):put(ding(f),27.68+k*.075,-20,-.3+k*.2)
put(meow(),28.05,-12);put(bell(2100),29.2,-23);
# ---- how-to-play opening, 2.4 s before t = 0 (the beds loop, so they run straight into it)
z0=-2.4;x=tt(1.5);put(norm(lp(nz(1.5),500)*np.sin(np.pi*x/1.5)**2+.5*osc(150-70*x/1.5)*np.sin(np.pi*x/1.5)**2),.33,-13)   # slow-motion swell
x=tt(1.5);put(norm(lp(nz(1.5),500)*np.sin(np.pi*x/1.5)**2+.5*osc(150-70*x/1.5)*np.sin(np.pi*x/1.5)**2),14.12,-15)   # slow-motion swell
put(thump(80),z0+.02,-13);put(ding(1568),z0+.03,-17);put(blip(1),z0+.75,-17)
for u,p in((.42,.6),(1.0,-.6),(1.57,.6),(2.12,-.6)):put(whoosh(.42,420,2100),z0+u-.2,-15,p);put(blip(p>0),z0+u,-21,p)
put(riser(.4),-.42,-20)
# ---- light street echo
ir=np.stack([nz(.35),nz(.35)],1)*np.exp(-tt(.35)/.07)[:,None];ir/=np.sqrt((ir**2).sum(0));wet=np.stack([fftconvolve(hp(bus[:,c],250),ir[:,c]) for c in(0,1)],1);sfx=bus+.10*wet[:N]
# ---- the shout: starts as the statue comes into view, still loud as it goes by (2.85 s)
sh=np.frombuffer(wave.open(sys.argv[1]).readframes(10**8),np.int16)/32768.;SHOUT=float(video(1.68))
a=sh[int(.36*SR):int(3.02*SR)].copy();a=hp(a,110);a=np.tanh(1.5*a/np.percentile(np.abs(a),99.5));m=int(.28*SR);a[-m:]*=np.linspace(1,0,m)**1.5;a[:480]*=np.linspace(0,1,480)
rc=np.frombuffer(wave.open(sys.argv[2]).readframes(10**8),np.int16)/32768.;c=hp(rc[int(.3*SR):int(2.52*SR)].copy(),140);c=np.tanh(1.4*c/np.percentile(np.abs(c),99.3));m=int(.12*SR);c[-m:]*=np.linspace(1,0,m);c[:2400]*=np.linspace(0,1,2400);R0=RICE+.3
bk=np.frombuffer(wave.open(sys.argv[3]).readframes(10**8),np.int16)/32768.;e=hp(bk[int(2.9*SR):int(4.74*SR)].copy(),130);e=np.tanh(1.4*e/np.percentile(np.abs(e),99.3));m=int(.06*SR);e[-m:]*=np.linspace(1,0,m);e[:1200]*=np.linspace(0,1,1200);B0=float(video(13.56))+.12   # cyclist
voice=np.zeros((N,2));i=int(SHOUT*SR);voice[i:i+len(a)]=np.stack([a,a],1)*10**(-11.5/20);i=int(R0*SR);voice[i:i+len(c)]+=np.stack([c,c],1)*10**(-11/20);i=int(B0*SR);voice[i:i+len(e)]+=np.stack([e,e],1)*10**(-11/20);w=np.stack([fftconvolve(voice[:,c],ir[:,c])[:N] for c in(0,1)],1);voice+=.10*w
duck=np.ones(N);z=((v>SHOUT)&(v<SHOUT+len(a)/SR))|((v>R0)&(v<R0+len(c)/SR))|((v>B0)&(v<B0+len(e)/SR));duck[z]=.5;duck=np.convolve(duck,np.ones(4800)/4800,'same');duck[:2400]=duck[2401];duck[-2400:]=1
sfx*=duck[:,None]
def lim(x,c=.89):
    import scipy.ndimage as nd;p=np.abs(x).max(1);k=nd.minimum_filter1d(np.minimum(1,c/(p+1e-9)),480);return x*nd.uniform_filter1d(k,480)[:,None]
def save(n,x):
    with wave.open(os.path.join(sys.argv[4],n),'wb') as f:f.setnchannels(2);f.setsampwidth(2);f.setframerate(SR);f.writeframes((np.clip(x,-1,1)*32767).astype('<i2').tobytes())
os.makedirs(sys.argv[4],exist_ok=True);G=1.55;out=np.clip((DUR-v)/.15,0,1)[:,None];J=lambda x:x*out*G
save('mix_no_music.wav',lim(J(sfx+voice)));save('sfx_only.wav',lim(J(sfx)));save('voices_only.wav',lim(J(voice)))
