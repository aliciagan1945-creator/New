# side by side: python3 sbs.py own.png ref.png out.jpg  -> picture + numbers (palette, light, contrast, edges)
import sys,numpy as np
from PIL import Image,ImageDraw,ImageFont
a,b,o=sys.argv[1:4]
A,B=[Image.open(p).convert('RGB').resize((1080,1920),Image.LANCZOS) for p in (a,b)]
def pal(I,n=8):
    q=I.resize((270,480),Image.BOX).quantize(n,method=Image.MEDIANCUT,dither=0);p=np.array(q.getpalette()[:n*3]).reshape(-1,3);c=np.bincount(np.array(q).ravel(),minlength=n)
    k=np.argsort(-c);return p[k],c[k]/c.sum()
def st(I):
    x=np.asarray(I,float);L=x@[.2126,.7152,.0722];M=x.max(2);m=x.min(2);s=(M-m)/np.maximum(M,1);d=np.abs(np.diff(L,axis=1))[1:]+np.abs(np.diff(L,axis=0))[:,1:]
    h=L.shape;c=L[h[0]//4:3*h[0]//4,h[1]//4:3*h[1]//4].mean();e=np.concatenate([L[:240].ravel(),L[-240:].ravel()]).mean()
    return dict(mean_light=L.mean(),contrast_sd=L.std(),dark_pct=100*(L<40).mean(),bright_pct=100*(L>200).mean(),saturation=s.mean()*100,warm_minus_cool=(x[...,0]-x[...,2]).mean(),centre_over_edge=c/max(e,1),ink_edge_pct=100*(d>60).mean(),mean_rgb=x.reshape(-1,3).mean(0).round().astype(int).tolist())
s,r=st(A),st(B);(pa,wa),(pb,wb)=pal(A),pal(B)
print(f"{'':18}{'mine':>18}{'reference':>18}{'diff':>9}")
for k in s:
    if k=='mean_rgb':print(f"{k:18}{str(s[k]):>18}{str(r[k]):>18}")
    else:print(f"{k:18}{s[k]:18.2f}{r[k]:18.2f}{s[k]-r[k]:+9.2f}")
D=np.sqrt(((pa[:,None]-pb[None])**2).sum(2));print('nearest palette distance (0-441), weighted: %.1f'%((D.min(1)*wa).sum()*.5+(D.min(0)*wb).sum()*.5));print('mine',['#%02x%02x%02x'%tuple(c) for c in pa]);print('ref ',['#%02x%02x%02x'%tuple(c) for c in pb])
C=Image.new('RGB',(2260,2180),(18,18,22));d=ImageDraw.Draw(C);f=ImageFont.truetype('DejaVuSans-Bold.ttf',46)
for x,I,t,p,w in((30,A,'MINE (drawn in C++)',pa,wa),(1150,B,'REFERENCE',pb,wb)):
    C.paste(I,(x,100));d.text((x,30),t,font=f,fill=(240,240,240));q=x
    for c,v in zip(p,w):n=q+1080*v;d.rectangle([q,2050,n,2150],fill=tuple(int(z) for z in c));q=n
C.save(o,quality=90)
