# grade + captions + FOLLOW button on hd/*.jpg, then encode with mix.wav.  python3 finish.py out.mp4 [frame numbers for a test]
import sys,glob,re,subprocess,numpy as np
from multiprocessing import Pool
from PIL import Image,ImageDraw,ImageFont,ImageFilter
from cap import FP,Yl,Rd,Wh,follow
W,H=1080,1920
# *yellow*  !red!
CAP='''0.00 0.84 Pag nasa *jeep* ka,
1.38 2.50 tapos *paulit-ulit*
2.50 3.70 na sinasabi ng *driver*,
3.96 4.90 "*Kasya pa* 'yan,
4.90 5.95 konting *usog* lang."
6.32 7.10 *Karamihan*,
7.28 8.05 *uusog*.
8.30 9.15 !Mali! 'yan!
9.40 10.60 Kasi halatang *gusto* niyang
10.60 11.50 maging *isang tao*
11.50 12.80 na lang !kayong lahat!.
12.92 14.05 May *tatlong steps*.
14.32 14.85 *Una*,
14.98 15.95 *umusog* ka.
16.08 16.72 Tapos,
16.80 17.80 umusog ka *pa*,
17.90 18.45 hanggang sa
18.45 19.32 *nakakandong* ka na
19.32 20.15 sa !driver!.
20.35 21.10 *Pangalawa*,
21.28 22.00 ikaw na ang
22.00 23.25 *magtawag* ng pasahero.
23.45 24.62 *Pasakayin* mo lahat.
24.70 25.88 Pati 'yung *magtataho*.
25.94 27.15 Pati 'yung !kalabaw!.
27.27 28.45 Pag *sumigaw* ang driver
28.45 29.72 na hindi na siya !makahinga!,
29.86 30.80 *ngumiti* ka,
30.86 31.80 tapos sabihin mo
31.80 32.72 nang *magalang*,
32.78 33.80 "*Kasya pa* 'yan,
33.85 35.05 konting *usog* lang."
35.22 36.10 *Pangatlo*,
36.14 37.60 !sundan! n'yo siya pauwi.
37.68 38.64 !Lahat! kayo.
38.74 40.10 *Tumabi* kayo sa kama niya,
40.18 41.22 *siyam* sa kaliwa,
41.24 42.36 *siyam* sa kanan.
42.42 43.22 Pag *nagising* siya
43.22 44.10 at !sumigaw!,
44.16 44.84 *ibulong* n'yo
44.84 45.82 nang *sabay-sabay*,
45.90 47.02 "*Kasya pa* 'yan,
47.04 48.34 konting *usog* lang."
48.44 49.84 Kasi sa *Pilipinas*,
49.88 51.18 walang !punong! jeep.
51.24 52.00 *Kulang* ka lang
52.00 52.66 sa *usog*.
52.76 54.60 *Follow* for more!'''
C=[]
for l in CAP.split('\n'):
    a,b,x=l.split(' ',2);P=[];c=Wh
    for q in re.split(r'([*!])',re.sub(r"!(?=$)",'\x01',x)):
        if q in('*','!') :c=Wh if c!=Wh else(Yl if q=='*' else Rd);continue
        if q:P.append((q.replace('\x01','!'),c))
    C.append((float(a),float(b),P))
NIGHT=[(35.2,38.72,(.80,.86,1.05)),(38.72,42.42,(.66,.76,1.02)),(42.42,47.06,(.72,.80,1.02)),(47.06,48.4,(.66,.76,1.02))]
Yg,Xg=np.mgrid[0:H,0:W].astype('float32');VN=np.clip(1.12-.55*(((Xg/W-.5)/.62)**2+((Yg/H-.46)/.72)**2),.35,1)[...,None];VD=np.clip(1.05-.20*(((Xg/W-.5)/.62)**2+((Yg/H-.5)/.72)**2),.8,1)[...,None]
X8=np.arange(256)/255.
_c={}
def layer(i):
    if i in _c:return _c[i]
    P=C[i][2];s=int(W*.080);d=ImageDraw.Draw(Image.new('RGB',(9,9)));f=ImageFont.truetype(FP,s);tot=sum(d.textlength(t,font=f) for t,_ in P)
    if tot>W*.90:s=int(s*W*.90/tot);f=ImageFont.truetype(FP,s);tot=sum(d.textlength(t,font=f) for t,_ in P)
    hh=int(s*2.2);L=Image.new('RGBA',(W,hh),(0,0,0,0));S=L.copy();ds=ImageDraw.Draw(S);y=s*.5;x=x0=(W-tot)/2
    for t,c in P:ds.text((x+4,y+9),t,font=f,fill=(0,0,0,215),stroke_width=int(s*.13),stroke_fill=(0,0,0,215));x+=d.textlength(t,font=f)
    S=S.filter(ImageFilter.GaussianBlur(4));dl=ImageDraw.Draw(S);x=x0
    for t,c in P:dl.text((x,y),t,font=f,fill=(15,12,10),stroke_width=int(s*.11),stroke_fill=(15,12,10));x+=d.textlength(t,font=f)
    x=x0
    for t,c in P:dl.text((x,y),t,font=f,fill=c);x+=d.textlength(t,font=f)
    _c[i]=S;return S
B=Image.new('RGBA',(W,H),(0,0,0,0))
def button():
    if 'b' not in _c:
        # draw the button on its own transparent tile
        k=3;w,h=int(W*.44),int(W*.115);b=Image.new('RGBA',(w*k,h*k),(0,0,0,0));d=ImageDraw.Draw(b);d.rounded_rectangle([0,0,w*k-1,h*k-1],h*k//2,fill=(255,255,255,255));d.rounded_rectangle([5*k,5*k,w*k-5*k,h*k-5*k],h*k//2,fill=(228,28,46,255));f=ImageFont.truetype(FP,int(h*k*.46));t='+  FOLLOW';d.text(((w*k-d.textlength(t,font=f))/2,h*k*.21),t,font=f,fill='white');_c['b']=b
    return _c['b']
def pop(u):return 1 if u>.16 else (.72+.40*u/.10 if u<.10 else 1.12-.12*(u-.10)/.06)
def one(a):
    f,t=a;im=np.asarray(Image.open(f).convert('RGB')).astype('float32')/255;n=next((g for s,e,g in NIGHT if s-1e-4<=t<e-1e-4),None)
    if n:im=im**1.12*np.array(n,'float32')*VN
    else:im=im*VD
    im=(im-.5)*1.07+.5;l=(im@np.array([.299,.587,.114],'float32'))[...,None];im=l+(im-l)*1.12;im=Image.fromarray((np.clip(im,0,1)*255).astype('uint8'))
    for i,(s,e,_) in enumerate(C):
        if s-1e-4<=t<e-1e-4:
            L=layer(i);k=pop(t-s);L=L if k==1 else L.resize((max(1,int(L.width*k)),max(1,int(L.height*k))),Image.BICUBIC);im.paste(L,((W-L.width)//2,int(H*.805-L.height/2)),L)
    for s,e in((23.62,25.88),(52.96,99)):
        if s<=t<e:
            u=t-s;k=pop(u)*(1+.03*np.sin(u*7))*(1-.12*max(0,1-abs(u-.55)/.09));b=button();w,h=int(W*.44*k),int(W*.115*k);b=b.resize((w,h),Image.LANCZOS);im.paste(b,((W-w)//2,int(H*.893-h/2)),b)
    return im.tobytes()
if __name__=='__main__':
    F=sorted(glob.glob('hd/*.jpg'),key=lambda f:float(f[3:-4]))
    if len(sys.argv)>2:
        for t in sys.argv[2].split(','):
            f=min(F,key=lambda f:abs(float(f[3:-4])-float(t)));Image.frombytes('RGB',(W,H),one((f,float(f[3:-4])))).save(f'{sys.argv[1]}_{t}.jpg',quality=92)
        sys.exit()
    assert len(F)==1638,len(F)
    p=subprocess.Popen(['ffmpeg','-y','-v','error','-f','rawvideo','-pix_fmt','rgb24','-s','1080x1920','-r','30','-i','-','-i','mix.wav','-c:v','libx264','-preset','medium','-crf','22','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-c:a','aac','-b:a','192k','-movflags','+faststart','-shortest',sys.argv[1]],stdin=subprocess.PIPE)
    with Pool(3) as P:
        for b in P.imap(one,[(f,i/30) for i,f in enumerate(F)],chunksize=6):p.stdin.write(b)
    p.stdin.close();sys.exit(p.wait())
