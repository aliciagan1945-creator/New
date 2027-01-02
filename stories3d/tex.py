"""Tileable textures, made from seeded noise only. Run once: python3 tex.py"""
import numpy as np, cv2
rng=np.random.default_rng(11)
def fbm(n,f0,octs,gain=.5,ax=1,ay=1,seed=0):
    """periodic fbm by shaping white noise octave by octave (wraps on both axes)"""
    r=np.random.default_rng(seed);out=np.zeros((n,n),np.float32);a=1
    for o in range(octs):
        fx=max(1,int(f0*ax*2**o));fy=max(1,int(f0*ay*2**o))
        if max(fx,fy)>n//2:break
        g=r.standard_normal((fy,fx)).astype(np.float32);g=np.pad(g,2,mode='wrap')
        big=cv2.resize(g,((fx+4)*n//fx,(fy+4)*n//fy),interpolation=cv2.INTER_CUBIC);oy=2*n//fy;ox=2*n//fx
        out+=a*big[oy:oy+n,ox:ox+n];a*=gain
    return out
def nz(x,lo=1,hi=99):
    a,b=np.percentile(x,[lo,hi]);return np.clip((x-a)/(b-a),0,1)
N=1024
# concrete: R tone, G vertical streaks, B fine grain and specks
tone=nz(.7*fbm(N,4,7,.55,seed=1)+.4*fbm(N,16,5,.6,seed=2))
st=nz(fbm(N,20,4,.6,1,.08,seed=3)*.7+fbm(N,6,3,.5,1,.15,seed=4)*.6)
gr=rng.standard_normal((N,N)).astype(np.float32);gr=cv2.GaussianBlur(gr,(0,0),.8,borderType=cv2.BORDER_WRAP if False else cv2.BORDER_REFLECT);gr=gr/gr.std()
sp=np.zeros((N,N),np.float32)
for _ in range(900):
    x,y=rng.integers(3,N-3,2);cv2.circle(sp,(int(x),int(y)),int(rng.integers(1,3)),float(rng.uniform(.3,1)),-1,cv2.LINE_AA)
fine=np.clip(.45+.10*gr+.12*(nz(fbm(N,64,3,.6,seed=5))-.5)+.45*sp,0,1)
cv2.imwrite('tex/concrete.png',(np.dstack([fine,st,tone])*255).astype(np.uint8))
# rock slab: R tone, G height (wavy ripples), B grain
warp=fbm(N,4,4,.5,seed=6)*13
yy,xx=np.mgrid[0:N,0:N].astype(np.float32)
rip=fbm(N,16,6,.66,.62,1.25,seed=7)+.5*fbm(N,7,3,.6,seed=17)
rip=cv2.remap(rip,(xx+warp)%N,(yy+warp.T)%N,cv2.INTER_LINEAR,borderMode=cv2.BORDER_WRAP)
cv2.imwrite('tex/rock.png',(np.dstack([np.clip(.5+.13*gr,0,1),nz(rip),nz(fbm(N,5,6,.55,seed=8))])*255).astype(np.uint8))
# pit floor: R tone, G cracks (1 = crack), B grain
M=2048;cr=np.zeros((M,M),np.float32)
def crack(x,y,a,l,w):
    n=int(l/9)
    for i in range(n):
        a+=rng.normal(0,.27);x2=x+9*np.cos(a);y2=y+9*np.sin(a)
        ww=max(.7,w*(1-i/n));
        for ox in(-M,0,M):
            for oy in(-M,0,M):cv2.line(cr,(int((x+ox)*8),int((y+oy)*8)),(int((x2+ox)*8),int((y2+oy)*8)),1.0,max(1,int(round(ww))),cv2.LINE_AA,3)
        x,y=x2%M,y2%M
        if rng.random()<.035 and l>150:crack(x,y,a+rng.choice([-1,1])*rng.uniform(.5,1.1),l*.45,w*.7)
for _ in range(34):crack(*rng.uniform(0,M,2),rng.uniform(0,6.28),rng.uniform(160,620),rng.uniform(1.5,4))
g2=rng.standard_normal((M,M)).astype(np.float32);g2=cv2.GaussianBlur(g2,(0,0),1);g2/=g2.std()
t=cv2.resize(nz(.6*fbm(N,6,7,.62,seed=9)+.5*fbm(N,28,5,.6,seed=10)),(M,M),interpolation=cv2.INTER_CUBIC)
cv2.imwrite('tex/floor.png',(np.dstack([np.clip(.5+.14*g2,0,1),np.clip(cr,0,1),np.clip(t,0,1)])*255).astype(np.uint8))
# clouds: R billow, G wisps, B big cover
c1=fbm(N,5,8,.58,seed=21);c2=fbm(N,9,7,.62,.6,1.4,seed=22);c3=fbm(N,2,3,.5,seed=23)
cv2.imwrite('tex/cloud.png',(np.dstack([nz(c3),nz(c2),nz(c1)])*255).astype(np.uint8))
