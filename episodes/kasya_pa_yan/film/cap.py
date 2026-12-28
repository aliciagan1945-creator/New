# grade + captions in the reference look: white, yellow key words, red scary words
import sys
from PIL import Image,ImageDraw,ImageFont,ImageEnhance,ImageFilter
import subprocess
FP=subprocess.run(['fc-list',':family=Inter:style=Black','file'],capture_output=True,text=True).stdout.split(':')[0].strip()
Yl,Rd,Wh=(255,210,48),(255,74,58),(255,255,255)
def caption(im,parts,y=.785):
    W,H=im.size;s=int(W*.077);f=ImageFont.truetype(FP,s);d=ImageDraw.Draw(im);tot=sum(d.textlength(t,font=f) for t,_ in parts)
    if tot>W*.92:s=int(s*W*.92/tot);f=ImageFont.truetype(FP,s);tot=sum(d.textlength(t,font=f) for t,_ in parts)
    x0=(W-tot)/2;sh=Image.new('RGBA',im.size,(0,0,0,0));ds=ImageDraw.Draw(sh);x=x0
    for t,c in parts:ds.text((x+W*.004,H*y+W*.008),t,font=f,fill=(0,0,0,215),stroke_width=int(s*.13),stroke_fill=(0,0,0,215));x+=d.textlength(t,font=f)
    sh=sh.filter(ImageFilter.GaussianBlur(W*.004));im.paste(sh,(0,0),sh);x=x0;d=ImageDraw.Draw(im)
    for t,c in parts:d.text((x,H*y),t,font=f,fill=(15,12,10),stroke_width=int(s*.11),stroke_fill=(15,12,10));x+=d.textlength(t,font=f)
    x=x0
    for t,c in parts:d.text((x,H*y),t,font=f,fill=c);x+=d.textlength(t,font=f)
def follow(im,y=.862):
    W,H=im.size;w,h=int(W*.44),int(W*.115);x=(W-w)//2;y=int(H*y);k=3;b=Image.new('RGBA',(w*k,h*k),(0,0,0,0));d=ImageDraw.Draw(b);d.rounded_rectangle([0,0,w*k-1,h*k-1],h*k//2,fill=(255,255,255,255));d.rounded_rectangle([5*k,5*k,w*k-5*k,h*k-5*k],h*k//2,fill=(228,28,46,255));f=ImageFont.truetype(FP,int(h*k*.46));t='+  FOLLOW';d.text(((w*k-d.textlength(t,font=f))/2,h*k*.21),t,font=f,fill='white');b=b.resize((w,h),Image.LANCZOS);im.paste(b,(x,y),b)
def grade(im,night=0):
    if night:
        import numpy as np;a=np.asarray(im).astype(float)/255;H,W=a.shape[:2];Y,X=np.mgrid[0:H,0:W];v=np.clip(1.12-.55*(((X/W-.5)/.62)**2+((Y/H-.46)/.72)**2),.35,1)[...,None];a=a**1.12*np.array(night)*v;im=Image.fromarray((np.clip(a,0,1)*255).astype('uint8'))
    im=ImageEnhance.Contrast(im).enhance(1.07);return ImageEnhance.Color(im).enhance(1.12)
C={1:[('"Kasya pa',Yl),(" 'yan,",Wh)],2:[('konting ',Wh),('usog',Yl),(' lang."',Wh)],3:[('Mali',Rd),(" 'yan!",Wh)],4:[('isang tao',Yl),(' na lang kayo.',Wh)],5:[('Nakakandong',Yl),(' ka na.',Wh)],6:[('Pasakayin',Yl),(' mo lahat.',Wh)],7:[("Pati 'yung ",Wh),('kalabaw.',Rd)],8:[('Hindi na siya ',Wh),('makahinga.',Rd)],9:[('Sundan',Rd),(" n'yo siya ",Wh),('pauwi.',Yl)],10:[('Siyam',Yl),(' sa kaliwa, ',Wh),('siyam',Yl),(' sa kanan.',Wh)],12:[('Follow',Yl),(' for more!',Wh)],11:[('"Kasya pa',Yl),(" 'yan...\"",Wh)]}
if __name__=='__main__':
    src,out=sys.argv[1:3]
    import os,glob;os.makedirs(out,exist_ok=True)
    for f in sorted(glob.glob(src+'/*.jpg')):
        n=round(float(os.path.basename(f)[:-4]));im=grade(Image.open(f).convert('RGB'),{9:(.80,.86,1.05),10:(.66,.76,1.02),11:(.72,.80,1.02)}.get(n,0))
        if n in C:caption(im,C[n])
        if n in(6,12):follow(im)
        im.save(f'{out}/{n:02d}.jpg',quality=93)
