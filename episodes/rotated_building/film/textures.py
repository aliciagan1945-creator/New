import numpy as np
from PIL import Image
O='tx/';N=1024;rng=np.random.default_rng(4)
def noise(p,ax=1,ay=1,s=0):
    r=np.random.default_rng(s);f=np.fft.fft2(r.normal(size=(N,N)));y=np.fft.fftfreq(N)[:,None]*N*ay;x=np.fft.fftfreq(N)[None]*N*ax
    k=np.hypot(x,y);k[0,0]=1;a=np.real(np.fft.ifft2(f/k**p));a-=a.mean();return a/a.std()
def save(n,c,h,st,r=None):
    Image.fromarray((np.clip(c,0,1)*255).astype('uint8')).save(O+n+'_c.jpg',quality=93)
    dx=(np.roll(h,-1,1)-np.roll(h,1,1))*st;dy=(np.roll(h,1,0)-np.roll(h,-1,0))*st
    v=np.dstack([-dx,-dy,np.ones_like(h)]);v/=np.linalg.norm(v,axis=2,keepdims=True)
    Image.fromarray(((v*.5+.5)*255).astype('uint8')).save(O+n+'_n.jpg',quality=95)
    if r is not None: Image.fromarray((np.clip(np.dstack([r*0+1,r,r*0]),0,1)*255).astype('uint8')).save(O+n+'_r.jpg',quality=90)
Y,X=np.mgrid[0:N,0:N];fine=noise(.6,s=1);mid=noise(1.2,s=2);big=noise(1.8,s=3)
def brick(name,base,var,mort):
    bw,bh=N/8,N/16;row=(Y//bh).astype(int);xx=(X+(row%2)*bw/2)%N;col=(xx//bw).astype(int)
    wob=mid*.8;ex=np.minimum(xx%bw,bw-xx%bw)+wob;ey=np.minimum(Y%bh,bh-Y%bh)+wob
    e=np.clip((np.minimum(ex,ey)-3.2)/3,0,1);tone=rng.normal(size=(16,8))[row,col];hue=rng.normal(size=(16,8))[row,col]
    b=np.array(base)*(1+var*tone+.07*mid+.05*fine)[...,None]+hue[...,None]*np.array([.018,.0,-.01])
    c=b*e[...,None]+(np.array(mort)*(1+.07*fine+.05*big)[...,None])*(1-e[...,None]);c*=(1+.05*big)[...,None]
    save(name,c,e*3+fine*.16+mid*.18+tone*.2*e,.9,.86+.05*fine)
brick('brick',(.42,.215,.155),.13,(.50,.46,.41));brick('brickb',(.50,.40,.29),.09,(.48,.45,.40));brick('brickd',(.30,.17,.14),.14,(.36,.33,.30))
def flat(name,base,a,b,c,st,h=None,rough=.85):
    t=1+a*fine+b*mid+c*big;save(name,np.array(base)*t[...,None],fine*.35+mid*.4 if h is None else h,st,rough+.05*mid)
flat('stone',(.62,.57,.48),.035,.05,.07,.35);flat('conc',(.52,.485,.43),.06,.045,.03,.4);flat('plaster',(.60,.60,.52),.012,.02,.03,.12)
sp=(noise(.1,s=9)>1.5)*.10-(noise(.1,s=10)>1.5)*.09
c=np.array((.17,.165,.16))*(1+.10*fine+.06*mid+.035*big+sp*3)[...,None];save('asph',c,fine*.6+mid*.3,.8,.86+.04*mid)
c=np.array((.33,.25,.175))*(1+.13*fine+.16*mid+.12*big)[...,None];save('dirt',c,fine*.8+mid*1.6+big,.9,.97+0*mid)
def planks(name,base,n,var,gap,seed):
    r=np.random.default_rng(seed);w=N/n;k=(X//w).astype(int);g=np.zeros((N,N));fl=np.zeros((N,N))
    G=noise(1.0,ax=.9,ay=16,s=seed);F=noise(.5,ax=.5,ay=14,s=seed+1)
    for i in range(n):
        s=k==i;g[s]=np.roll(G,r.integers(N),0)[s];fl[s]=np.roll(F,r.integers(N),0)[s]
    t=r.normal(size=n)[k];e=np.clip((np.minimum(X%w,w-X%w)-1.2)/2.2,0,1) if gap else 1+0*X
    c=np.array(base)*(1+var*t+.10*g+.06*fl+.05*big)[...,None]*(.25+.75*e)[...,None];save(name,c,e*2.2+g*.35+fl*.2,.6,.62+.06*g)
planks('floor',(.36,.225,.13),8,.10,1,11);planks('timber',(.47,.35,.225),4,.09,1,21);planks('walnut',(.21,.115,.062),1,0,0,31);planks('deck',(.44,.35,.25),6,.10,1,41)
rs=np.clip(noise(1.5,s=51)*.5+.1,0,1);c=np.array((.20,.205,.21))*(1+.05*fine)[...,None]*(1-rs[...,None])+np.array((.27,.14,.08))*(1+.12*mid)[...,None]*rs[...,None];save('steel',c,fine*.2+rs*1.2,.6,.45+.45*rs)
c=np.array((.27,.26,.25))*(1+.16*fine+.07*big)[...,None];save('roof',c,fine,.7,.95+0*mid)
