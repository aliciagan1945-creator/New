import sys;from PIL import Image,ImageDraw,ImageFont,ImageEnhance,ImageFilter
F='/home/user/New/reverse/walang_preno/src/LilitaOne.ttf'
im=Image.open(sys.argv[1]).convert('RGB').crop((40,70,680,1208)).resize((1080,1920),Image.LANCZOS)
im=ImageEnhance.Color(ImageEnhance.Contrast(im.filter(ImageFilter.UnsharpMask(3,90))).enhance(1.08)).enhance(1.2).convert('RGBA')
def t(x,s,y,c,r):
    f=ImageFont.truetype(F,s);L=Image.new('RGBA',im.size);e=ImageDraw.Draw(L);e.text((540,y+12),x,font=f,fill=(10,8,20,200),anchor='mm',stroke_width=s//8);e.text((540,y),x,font=f,fill=c,anchor='mm',stroke_width=s//8,stroke_fill=(24,18,30));assert f.getlength(x)<1000,x
    im.alpha_composite(L.rotate(r,center=(540,y),resample=Image.BICUBIC))
t('WALANG',170,200,(255,246,228),3);t('PRENO!',215,385,(255,197,46),3);t('KAYA MO BA UMIWAS?',88,1690,(255,246,228),-2)
im.convert('RGB').save(sys.argv[2],quality=93)
