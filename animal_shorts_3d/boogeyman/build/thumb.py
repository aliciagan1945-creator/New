from PIL import Image,ImageDraw,ImageFont,ImageEnhance,ImageFilter
import glob
P=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/'
im=Image.open(glob.glob(P+'check/thumb/*.jpg')[0]).convert('RGB')
im=ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.18)).enhance(1.14)
W,H=im.size
# dark top and bottom so the words and the body stand out
m=Image.new('L',(1,H))
for y in range(H):
    a=max(0,1-y/430)*.62+max(0,(y-1450)/470)*.75;m.putpixel((0,y),int(255*min(.8,a)))
im.paste(Image.new('RGB',(W,H),(6,12,24)),(0,0),m.resize((W,H)))
F=P+'web/data/font/Poppins-ExtraBold.ttf';d=ImageDraw.Draw(im)
def line(t,y,size,col):
    f=ImageFont.truetype(F,size);w=d.textlength(t,font=f)
    while w>W-90: size-=4;f=ImageFont.truetype(F,size);w=d.textlength(t,font=f)
    d.text(((W-w)/2,y),t,font=f,fill=col,stroke_width=12,stroke_fill=(8,12,20))
line('NEVER LET YOUR',70,104,(255,255,255));line('FOOT HANG',180,164,(255,214,64))
im.save(P+'out/boogeyman_thumbnail.jpg',quality=94)
