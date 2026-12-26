import numpy as np
from PIL import Image,ImageFilter
P='m/'
def rd(m):return np.asarray(Image.open(P+m+'/body_color.png').convert('RGB')).astype(float)/255
def wr(m,a,n='body_1930'):Image.fromarray((np.clip(a,0,1)*255).astype('uint8')).save(P+m+'/'+n+'.png')
def tint(a,mask,col,gain=1,ref=None):
    l=a.mean(2);r=ref or l[mask].mean();l=np.minimum(l,r*1.7);out=(l/r*gain)[...,None]*np.array(col);a[mask]=out[mask]
Y,X=np.mgrid[0:2048,0:2048]*500/2048
# operator: bottle-green suit, cream blouse
a=rd('Business_Female_03');mx,mn=a.max(2),a.min(2)
hands=(Y<142)&((X<158)|(X>342));legs=(Y>360)&((X<152)|(X>348))
vee=(Y>228)&(Y<332)&(abs(X-252)<36-(Y-228)*.33)
skin=(a[...,0]>.62)&((a[...,0]-a[...,2])>.17)
suit=~hands&~legs&~skin&~vee&(Y<405)
tint(a,suit,(.12,.20,.175))
tint(a,vee&~skin,(.62,.56,.45),1)
wr('Business_Female_03',a)
# clerk: brown pinstripe suit, wine tie
a=rd('Business_Male_02');blue=(a[...,2]>a[...,0]*1.08)
tie=(Y>425)&(X>185)&(X<290)
s=blue&~tie;tint(a,s,(.235,.165,.115))
st=s&((X%6)<.55);a[st]+=.05
t=tie&(a.mean(2)>.03);tint(a,t,(.20,.05,.055));wr('Business_Male_02',a)
# foreman: rust-brown waistcoat, cream shirt, grey-brown trousers
a=rd('Business_Male_04');l=a.mean(2);hands=(Y>415)&((X<118)|(X>378))
slv=(Y>215)&(Y<422)&((X<142)|(X>358))
L=np.asarray(Image.fromarray((l*255).astype('uint8')).filter(ImageFilter.GaussianBlur(5))).astype(float)/255
tor=(Y>35)&(Y<430)&(X>=142)&(X<=358)
side=tor&(Y<300)&((X<171)|(X>329))&(L>.30)
coll=(Y>262)&(Y<352)&(abs(X-250)<27)&(L>.27)
sh=slv|side|coll
tint(a,sh,(.68,.63,.53));tint(a,tor&~sh,(.23,.15,.10));wr('Business_Male_04',a)
# labourer: faded blue work shirt, brown canvas trousers, suspenders
a=rd('Delivery_Male_01');red=(a[...,0]>a[...,1]*1.5)&(a[...,0]>.12)&(Y<420)
l=a.mean(2);k=(Y<420)&~(((X<152)|(X>348))&(Y<205))
b=np.clip(.62+.5*(a[...,0]-.6),.35,.8);a[k]=(b[...,None]*np.array((.50,.60,.68)))[k]
tr=((X<152)|(X>348))&(Y<205);tint(a,tr,(.30,.23,.16),1)
sus=(Y>38)&(Y<392)&((abs(X-216)<5.5)|(abs(X-284)<5.5));a[sus]=(.20,.10,.05);wr('Delivery_Male_01',a)

def rec(m,out,f):
    a=rd(m);f(a);wr(m,a,out)
def w2(sh,trc):
    def g(a):
        l=a.mean(2);k=(Y<420)&~(((X<152)|(X>348))&(Y<205));b=np.clip(.62+.28*(a[...,0]-.6),.42,.75);a[k]=(b[...,None]*np.array(sh))[k];tint(a,((X<152)|(X>348))&(Y<205),trc)
        s=(Y>38)&(Y<392)&((abs(X-216)<5.5)|(abs(X-284)<5.5));a[s]=(.09,.08,.07)
    return g
rec('Delivery_Male_01','body_w2',w2((.72,.66,.54),(.17,.18,.20)))
def ops(col,bl):
    def g(a):
        hands=(Y<142)&((X<158)|(X>342));legs=(Y>360)&((X<152)|(X>348));vee=(Y>228)&(Y<332)&(abs(X-252)<36-(Y-228)*.33);skin=(a[...,0]>.62)&((a[...,0]-a[...,2])>.17)
        tint(a,~hands&~legs&~skin&~vee&(Y<405),col);tint(a,vee&~skin,bl)
    return g
rec('Business_Female_03','body_o2',ops((.30,.13,.12),(.62,.58,.5)));rec('Business_Female_03','body_o3',ops((.16,.20,.30),(.6,.6,.58)))
