from PIL import Image,ImageDraw,ImageFont,ImageEnhance,ImageFilter
from cap import FP
im=Image.open('th/001.000.jpg').convert('RGB');W,H=im.size;im=ImageEnhance.Color(ImageEnhance.Contrast(im).enhance(1.10)).enhance(1.18)
def text(im,t,cy,maxw,maxs,fill,rot=0,out=(15,10,8)):
    s=maxs
    while True:
        f=ImageFont.truetype(FP,s);w=f.getlength(t)
        if w<=maxw:break
        s-=4
    L=Image.new('RGBA',(W,int(s*1.9)),(0,0,0,0));d=ImageDraw.Draw(L);x=(W-w)/2;y=s*.3
    d.text((x+8,y+14),t,font=f,fill=(0,0,0,200),stroke_width=int(s*.12),stroke_fill=(0,0,0,200));L=L.filter(ImageFilter.GaussianBlur(5));d=ImageDraw.Draw(L)
    d.text((x,y),t,font=f,fill=out,stroke_width=int(s*.12),stroke_fill=out);d.text((x,y),t,font=f,fill=fill);L=L.rotate(rot,Image.BICUBIC,expand=True);im.paste(L,((W-L.width)//2,int(cy-L.height/2)),L)
text(im,'KASYA PA',235,W*.93,230,(255,214,40),3);text(im,"'YAN?!",440,W*.8,230,(255,255,255),3)
k=Image.new('RGBA',(W,H),(0,0,0,0));d=ImageDraw.Draw(k);f=ImageFont.truetype(FP,76);t='MALING PAYO';w=f.getlength(t);d.rounded_rectangle([(W-w)/2-44,1560,(W+w)/2+44,1694],30,fill=(222,28,40,255),outline=(255,255,255,255),width=8);d.text(((W-w)/2,1580),t,font=f,fill='white');k=k.rotate(-2,Image.BICUBIC,center=(W/2,1627));im.paste(k,(0,0),k)
im.save('thumbnail.jpg',quality=93)
