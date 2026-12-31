#!/usr/bin/env python3
"""Counter + captions, laid out and timed like the reference. usage: captions.py <cleanFrameDir> <outDir> <part> <parts>"""
import sys,os,glob,functools;sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from PIL import Image,ImageDraw,ImageFont,ImageFilter
H=os.path.dirname(os.path.abspath(__file__));F=os.path.join(H,"src/LilitaOne.ttf")
T=[1.7,3.3,4.9,6.5,8.1,8.9,9.7,11.3,12.9,13.7,15.3,16.9,18.5,20.1,21.7,23.3,24.1,24.9,25.7,27.5]
W,Y,R=(255,246,228),(255,197,46),(255,86,70)
# start, end, lines (text, size, centre y, colour); times measured in the reference
from timing import game as _g,RICE
C=[(0,1.87,[("IWASAN GAMIT ANG",56,302,W),("TOTOONG ULO MO!",70,372,Y),("sundan ang pulang arrow",35,440,R)]),
(2.0,3.75,[("MAMAAAAA!",92,345,Y)]),
(7.07,7.83,[("LEVEL 2",46,300,W),("MAS MABILIS!",72,366,Y)]),
(14.03,14.93,[("LEVEL 3",46,300,W),("NAGPAPALIT NA!",72,366,Y)]),
(13.64,14.98,[("Walang pwedeng mag-agaw!",40,440,W)]),
(22.03,22.93,[("LEVEL 4",46,300,W),("SIRA ANG PRENO!",70,366,Y)]),
(25.95,27.0,[("HARD MODE!",84,318,R)]),
(27.68,29.95,[("ILAN ANG TUMAMA?",68,232,W),("i-comment ang score mo!",38,300,Y)]),
(float(_g(RICE+.86)),float(_g(RICE+2.45)),[("WALA KANIN,",78,310,W),("BOSSING!",92,398,Y)]),
(30.25,99,[("IWASAN GAMIT ANG",56,302,W),("TOTOONG ULO MO!",70,372,Y),("sundan ang pulang arrow",35,440,R)])]
S=2;cl=lambda x:max(0.,min(1.,x))
@functools.lru_cache(None)
def words(i):
    L=Image.new("RGBA",(720*S,640*S));D=ImageDraw.Draw(L);sh=Image.new("L",L.size);E=ImageDraw.Draw(sh)
    for t,s,y,c in C[i][2]:
        f=ImageFont.truetype(F,s*S);o=max(3,round(s*.115))*S
        E.text((360*S,(y+5)*S),t,font=f,fill=150,anchor="mm",stroke_width=o)
        D.text((360*S,y*S),t,font=f,fill=(24,18,30,255),anchor="mm",stroke_width=o)
        assert f.getlength(t)/S<660,t
    for t,s,y,c in C[i][2]:D.text((360*S,y*S),t,font=ImageFont.truetype(F,s*S),fill=c+(255,),anchor="mm")
    b=Image.new("RGBA",L.size,(10,8,20,0));b.putalpha(sh.filter(ImageFilter.GaussianBlur(5*S)));return Image.alpha_composite(b,L)
INTRO=2.4
def intro(t):   # how to play: a head that leans the way the arrow points
    import math
    u=t+INTRO;O=Image.new("RGBA",(720,1280));L=Image.new("RGBA",(720*S,1280*S));D=ImageDraw.Draw(L)
    def line(x,s,y,c,st):
        a=cl((u-st)/.09)
        if a<=0:return
        z=round(s*S*(1+.2*(1-a)));f=ImageFont.truetype(F,z);D.text((360*S,y*S),x,font=f,fill=c+(255,),anchor="mm",stroke_width=max(3,round(s*.115))*S,stroke_fill=(24,18,30,255))
    line("PAANO MAGLARO?",44,298,W,-1);line("IGALAW ANG ULO MO!",66,362,Y,.0-.1);line("sundan ang pulang arrow",42,432,R,.75)
    m=math.sin(math.pi*2*max(0,u-.25)/1.15)*cl((u-.2)/.2);m=max(-1,min(1,m*1.5));sgn=1 if m>=0 else -1
    k=cl(u/.12)*cl((INTRO-.12-u)/.15)
    if k>0.02:
        B=Image.new("RGBA",(260*S,260*S));E=ImageDraw.Draw(B);c=130*S;r=70*S;ink=(24,18,30,255)
        for q in(-1,1):E.ellipse((c+q*r-16*S,c-14*S,c+q*r+16*S,c+22*S),fill=(226,168,122,255),outline=ink,width=6*S)
        E.ellipse((c-r,c-r*1.12,c+r,c+r*1.12),fill=(240,186,140,255),outline=ink,width=7*S);E.chord((c-r,c-r*1.14,c+r,c+r*.62),192,348,fill=(38,26,22,255))
        for q in(-1,1):
            x=c+q*25*S+m*9*S;E.ellipse((x-13*S,c-10*S,x+13*S,c+18*S),fill=(255,255,255,255),outline=ink,width=3*S);E.ellipse((x-6*S+m*5*S,c-2*S,x+6*S+m*5*S,c+13*S),fill=ink)
        E.chord((c-20*S+m*7*S,c+22*S,c+20*S+m*7*S,c+56*S),0,180,fill=(120,30,30,255),outline=ink,width=3*S)
        B=B.rotate(-24*m,resample=Image.BICUBIC);z=round(260*S*k);B=B.resize((z,z),Image.LANCZOS);L.alpha_composite(B,(round((360+70*m)*S-z/2),round(600*S-z/2)))
        x=360+sgn*215;w=52*k;D.ellipse(((x-w)*S,(600-w)*S,(x+w)*S,(600+w)*S),fill=(120,8,6,235),outline=(255,60,45,255),width=8*S)
        P=[(-26,-6),(4,-6),(-8,-19),(2,-26),(28,0),(2,26),(-8,19),(4,6),(-26,6)];D.polygon([((x+sgn*a*k*1.05)*S,(600+b*k*1.05)*S) for a,b in P],fill=(255,240,232,255))
    return Image.alpha_composite(O,L.resize((720,1280),Image.LANCZOS))
def overlay(t):
    O=Image.new("RGBA",(720,1280))
    if t<-.001:return intro(t)
    # counter
    a=1 if t<27.5 else cl(1-(t-27.5)/.15) if t<30 else cl((t-30.2)/.12)
    if a>0:
        n=1 if t>30 else min(20,1+sum(q<=t for q in T));u=t-T[n-2] if n>1 else 9;p=cl(u/.06) if u<.06 else cl(1-(u-.06)/.25)
        L=Image.new("RGBA",(720*S,300*S));D=ImageDraw.Draw(L);k=S*(1+.14*p);x,y=360*S,191*S;w=65 if n<10 else 74
        D.rounded_rectangle((x-w*k,y-24*k,x+w*k,y+24*k),24*k,fill=(28,26,40,236));D.text((x,y+1*S),f"{n} / 20",font=ImageFont.truetype(F,round(31*k)),fill=W,anchor="mm")
        for i in range(20):
            r=6.2*S*(1+(.45*p if i==n-1 else 0));cx=(163+i*20.7)*S;cy=238*S;D.ellipse((cx-r-1.3*S,cy-r-1.3*S,cx+r+1.3*S,cy+r+1.3*S),fill=(42,40,54,255));D.ellipse((cx-r+1.3*S,cy-r+1.3*S,cx+r-1.3*S,cy+r-1.3*S),fill=(Y if i<n else (235,235,240))+(255,))
        L=L.resize((720,300),Image.LANCZOS)
        if a<1:L.putalpha(L.getchannel("A").point(lambda v:int(v*a)))
        O.alpha_composite(L)
    for i,(s,e,_) in enumerate(C):
        if not s<=t<e:continue
        u=t-s;al=cl(u/.08) if s>0 else 1;al*=cl((e-t)/.1);g=1
        if s>0:g=1+.22*(1-cl(u/.09)) if u<.09 else 1-.035*max(0,1-abs(u-.14)/.06)
        im=words(i);dx=dy=0
        if i==1:import math;g*=1+.05*math.sin(t*38)*cl(1.6-u);dx=4*math.sin(t*61);dy=3*math.sin(t*47)   # the shout shakes
        if C[i][2][0][0]=="HARD MODE!":import math;g*=1+.06*abs(math.sin((t-s)*2*math.pi*2.5))
        cy=C[i][2][0][2];w,h=round(720*g),round(640*g);im=im.resize((w,h),Image.LANCZOS)
        if al<1:im.putalpha(im.getchannel("A").point(lambda v:int(v*al)))
        P=Image.new("RGBA",(720,1280));P.paste(im,(round(360-w/2+dx),round(cy-cy*g+dy)));O.alpha_composite(P)
    return O
if __name__=="__main__":
    a,b,k,n=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);from timing import game;os.makedirs(b,exist_ok=True)
    for f in sorted(glob.glob(a+"/f*.png"))[k::n]:
        i=int(os.path.basename(f)[1:5]);im=Image.open(f).convert("RGBA");im.alpha_composite(overlay(float(game(i/30))));im.convert("RGB").save(f"{b}/f{i:04d}.png",compress_level=1)
