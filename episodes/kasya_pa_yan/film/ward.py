# Filipino skin / hair / clothes for each avatar: writes h.png b.png o.png + pale creepy head hp.png
import numpy as np,os
from PIL import Image,ImageFilter,ImageDraw
rng=np.random.default_rng(5)
def rd(n,k,m='RGB'):return np.asarray(Image.open(f'm/{n}/{k}.png').convert(m)).astype(float)/255
def wr(n,k,a):Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(f'm/{n}/{k}.png')
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
def blur(m,r):return np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(r))).astype(float)/255
def skinmask(a):
    r,g,b=a[...,0],a[...,1],a[...,2];return sm(.05,.13,r-b)*sm(.0,.05,r-g)*sm(.24,.42,r)*sm(-.02,.03,g-b)
def tint(a,m,col,gain=1,con=1):
    l=a.mean(2);w=m>.5
    if w.sum()<10:print('empty');return a
    r=l[w].mean();q=np.clip(1+(l/r-1)*con,.25,1.6)*gain;return a*(1-m[...,None])+q[...,None]*np.array(col)*m[...,None]
def lawn(h,w,cols,n,s,seed=1):   # loud flower print, returned as colour + alpha
    im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im);g=np.random.default_rng(seed)
    for _ in range(n):
        x,y=g.random()*w,g.random()*h;c=cols[g.integers(len(cols))];o=g.random()*6;R=s*(.7+.6*g.random())
        for k in range(5):
            t=o+k*1.2566;px,py=x+np.cos(t)*R*.6,y+np.sin(t)*R*.6;d.ellipse([px-R*.45,py-R*.45,px+R*.45,py+R*.45],fill=c+(255,))
        d.ellipse([x-R*.25,y-R*.25,x+R*.25,y+R*.25],fill=(255,215,80,255))
    q=np.asarray(im).astype(float)/255;return q[...,:3],q[...,3]
def head(n,tgt,hair=.12,grey=0):
    a=rd(n,'head_color');H,W=a.shape[:2];Y,X=np.mgrid[0:H,0:W]/H
    k=skinmask(a)*(Y<.8);f=a[int(.24*H):int(.42*H),int(.42*W):int(.58*W)].reshape(-1,3);ref=np.median(f,0)
    sk=a/ref*np.array(tgt);l=a.mean(2,keepdims=True)
    # lips keep some red
    hr=np.clip(l*(1 if grey else .55),0,1)*np.array((1,.95,.9));hz=(1-k)*(Y<.8)
    out=a.copy();out=out*(1-k[...,None])+sk*k[...,None];out=out*(1-hz[...,None])+hr*hz[...,None]
    # brown eyes
    lb=blur(a.mean(2),W/200);z=(Y>.86)&(Y<.985)&(X>.2)&(X<.33)&(blur(sm(.45,.6,a.mean(2)),W/50)>.25);i=np.argmin(np.where(z,lb,9));cy,cx=np.unravel_index(i,lb.shape);cy,cx=cy/H,cx/W
    rr=np.hypot(X-cx,Y-cy);bl=(sm(.026,.021,rr)*sm(.75,.55,a.mean(2)))[...,None];out=out*(1-bl)+(l*np.array((.75,.42,.2))*.8)*bl;print(n,round(cx,3),round(cy,3))
    # hair cards painted on the head sheet
    hc=((Y>.6)&(X>.36)).astype(float)*(1-(n.startswith('Security') or n.startswith('Wood')));hc=hc*(1-k);out=out*(1-hc[...,None])+hc[...,None]*l*(1 if grey else .5)*np.array((1,.95,.9))
    wr(n,'h',out)
    # pale, sunken version for the scary faces
    L=out.mean(2,keepdims=True);p=(L*.55+out*.45)/np.array(tgt).mean()*np.array((.74,.76,.71));pale=out*(1-k[...,None])+p*k[...,None]
    d=np.zeros((H,W))
    for ex in(.437,.563):d=np.maximum(d,np.exp(-(((X-ex)/.042)**2+((Y-.285)/.036)**2)**1.3))
    pale*=1-.62*(d*k)[...,None];wr(n,'hp',pale)
    p='m/%s/opacity_color.png'%n
    if os.path.exists(p):
        o=rd(n,'opacity_color','RGBA');c=o[...,:3];lu=c.mean(2,keepdims=True);o[...,:3]=lu*(1 if grey else .6)*np.array((1,.95,.9));wr(n,'o',o)
def body(n,tgt,f):
    a=rd(n,'body_color');H,W=a.shape[:2];Y,X=np.mgrid[0:H,0:W]/H;r=a[...,0];k=((r-a[...,2]>.15)&(r>.42)&(r-a[...,1]>.055)).astype(float)
    k,cl=f(a,X,Y,k);k=blur(k,1);w=k>.5;q=k[...,None]*.98+.02;rf=np.stack([blur(np.clip(a[...,i]*q[...,0],0,1),W/22) for i in range(3)],-1)/np.maximum(blur(q[...,0],W/22)[...,None],.02);sk=np.clip(a/np.maximum(rf,.08),.4,1.5)*np.array(tgt)
    out=a.copy()
    for m,c,*o in cl:
        m=blur(m.astype(float)*(k<.5),1)
        if callable(c):out=c(out,m)
        else:out=tint(out,m,c,*o)
    out=out*(1-k[...,None])+sk*k[...,None];wr(n,'b',out);pl=(sk*.45+sk.mean(2,keepdims=True)*.55)/np.array(tgt).mean()*np.array((.74,.76,.71));wr(n,'bp',out*(1-k[...,None])+pl*k[...,None])
def flor(base,cols,n,s,seed=1):
    def g(a,m):
        q=tint(a,m,base);h,w=m.shape;c,al=lawn(h,w,cols,n,s,seed);l=a.mean(2);r=l[m>.5].mean();sh=np.clip(l/r,.45,1.35)[...,None];al=(al*m)[...,None];return q*(1-al)+c*sh*al
    return g
A=(.72,.50,.35);B=(.66,.45,.31);C=(.76,.55,.40);D=(.58,.38,.25)
mid=lambda X,a=.3,b=.7:(X>a)&(X<b)
def hero(a,X,Y,k):
    s=((mid(X)&(Y<.68))|mid(X,.36,.64)|((Y>.44)&(Y<.6)))&(a.max(2)<.95);k=k*~mid(X);s=s&(Y<.9);return k,[(s,(.03,.50,.55),1,.06),(((X<.32)|(X>.68))&(Y<.45),(.25,.33,.46),1)]
def driver(a,X,Y,k):
    pant=((X<.3)|(X>.7))&(Y<.42);arm=((X<.3)|(X>.7))&(Y>.62)&(Y<.86);sh=~pant&(Y<.86)&~arm;k=np.where(Y>.83,k,0)*((X<.22)|(X>.78));return k,[(sh,flor((.80,.17,.10),[(255,238,205),(255,190,60),(30,120,110)],150,46)),(pant,(.22,.24,.27),1),(arm,B,1,.45)]
def boy(a,X,Y,k):
    t=mid(X,.28,.72)|((Y>.42)&(Y<.62));k=k*~mid(X,.28,.72);sh=((X<.3)|(X>.7))&(Y<.24);k=k*(Y>.24)
    return k,[(t&(Y<.93),(.93,.80,.30),1,1.1),(sh,(.16,.27,.42),1)]
def office(a,X,Y,k):
    t=(a[...,2]>.42)&(Y>.02);return k*~mid(X,.28,.72),[(t,(.80,.62,.78),1)]
def jersey(a,X,Y,k):
    bl=(a[...,2]>a[...,0]*1.6);return k*~bl,[(bl,(.86,.62,.05),1),(((a.min(2)>.45))&(Y<.5),(.16,.18,.42),1)]
def taho(a,X,Y,k):
    pant=((X<.32)|(X>.68))&(Y<.45);t=~pant&(Y<.86);return k*((Y>.83)&((X<.25)|(X>.75))),[(t,(.88,.45,.16),1),(pant,(.33,.30,.24),1)]
def guard(a,X,Y,k):
    pant=((X<.33)|(X>.67))&(Y<.44);t=~pant&(Y<.84);return k*(Y>.8),[(t,(.80,.86,.92),1,.7),(pant,(.07,.09,.17),1)]
def lolo(a,X,Y,k):
    t=(a.min(2)>.5);return k*~t,[(t,(.90,.84,.68),1)]
def lola(a,X,Y,k):
    t=(a.min(2)>.4)&(a.max(2)-a.min(2)<.15);sk=(a.max(2)<.55)&(Y>.45)&(Y<.8);return k*~t,[(t,flor((.52,.25,.62),[(255,205,225),(250,245,235),(120,205,120)],330,26,3)),(sk,(.50,.24,.60),1)]
def student(a,X,Y,k):
    t=mid(X,.33,.67)|((Y>.33)&(Y<.55)&(a.max(2)-a.min(2)<.12));return k*~mid(X,.33,.67),[(t&(Y<.78),(.93,.36,.48),1,.8)]
def hood(a,X,Y,k):
    t=(a.max(2)<.45)&(Y<.55)|mid(X,.3,.7)&(Y>.05)&(Y<.95)&(a.max(2)<.5);return k,[(t,(.10,.42,.24),1,1)]
def nurse(a,X,Y,k):return k*(a.min(2)<.62),[]
for n,t,f,g in[('Male_Adult_09',C,hero,0),('Male_Adult_14',B,driver,0),('Male_Adult_01',A,boy,0),('Male_Adult_08',A,office,0),('Sports_Male_04',D,jersey,0),('Wood_Male_01',D,taho,0),('Security_Male_01',B,guard,0),('Business_Male_07',A,lolo,1),('Female_Adult_02',A,lola,0),('Female_Adult_08',C,student,0),('Female_Adult_12',C,hood,0),('Medical_Female_01',C,nurse,0)]:
    head(n,t,grey=g);body(n,t,f)
n='Male_Adult_09';a=rd(n,'body_normal');H,W=a.shape[:2];Y,X=np.mgrid[0:H,0:W]/H;m=blur(((X>.35)&(X<.65)&(Y>.5)&(Y<.86)).astype(float),12)[...,None];wr(n,'bn',a*(1-m)+np.stack([blur(a[...,i],16) for i in range(3)],-1)*m)
# carabao: dark slate hide
a=rd('Cow_Black_01','black_color');l=a.mean(2,keepdims=True);wr('Cow_Black_01','cb',(l+.05)/(blur(l[...,0],14)[...,None]+.05)*.20*np.array((1,.95,.93)))
# hero shirt: remove the printed logo completely
b=rd(n,'b');H,W=b.shape[:2];Y,X=np.mgrid[0:H,0:W]/H;m=blur(((X>.36)&(X<.64)&(Y>.52)&(Y<.88)).astype(float),10)[...,None];wr(n,'b',b*(1-m)+np.stack([blur(b[...,i],30) for i in range(3)],-1)*m)
