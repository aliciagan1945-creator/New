"""Captions laid over the finished frames: python3 caps.py -> caps.ass, then bash finish_caps.sh NAME.
Two or three words at a time, the word being spoken turns yellow. '/' in CH splits a script line into captions."""
import json
from PIL import ImageFont
CH='''Maghihiwalay na kayo.../pero tatlo/ang anak n'yo./Paano 'yan/hahatiin?
Si Nena,/pagod na pagod na/sa asawa niyang/si Lolo Pedro.
"Ayoko na!/Maghiwalay/na tayo!"
"Sige./Pero sa harap/tayo ni Mayor."
Sabi ni Mayor,/"Madali lang 'yan!/Hatiin/ang mga anak!"
"Isa sa 'yo./Isa sa 'yo./Isa..."
Natahimik/ang buong/munisipyo.
Biglang ngumiti/si Lolo Pedro.
"Eh 'di dagdagan/natin ng isa./Para tig-dalawa/tayo!"
"Hay naku!/Sige na nga,/para matapos na!"
Makalipas/ang ilang buwan,/nasa doktor/na sila.
"Congrats, Misis!/Buntis ka!"
"Sa wakas!/Apat na!/Maghihiwalay/na tayo!"
Pero napatitig/ang doktor/sa ultrasound.
"Ay, Misis.../kambal po."
"Tatlo.../apat.../LIMA?!"
Dahan-dahan/silang lumingon/kay Lolo Pedro.
"Eh 'di.../dagdagan natin/ulit ng isa?"
"Aray ko po!"
Ikaw,/paano mo hahatiin/ang lima?/I-comment mo,/at mag-follow/para sa susunod/na kuwento!'''
Y=[(0,1500)]  # (from frame, middle of the caption); moved where it would cover something that matters
try:Y=json.load(open('caps_y.json'))
except FileNotFoundError:pass
d=json.load(open('t.json'));W=d['words'];C=[];i=0
for L in CH.split('\n'):
    for q in L.split('/'):
        n=len(q.split());w=W[i:i+n];assert [x['w'] for x in w]==q.split(),(q,[x['w'] for x in w]);C.append(w);i+=n
assert i==len(W),(i,len(W))
ts=lambda s:'%d:%02d:%05.2f'%(s//3600,s%3600//60,int(s*100+.5)/100%60)
fr=lambda s:round(s*30)/30
F=lambda z:ImageFont.truetype('Montserrat-800.ttf',z)
o=['[Script Info]','ScriptType: v4.00+','PlayResX: 1080','PlayResY: 1920','WrapStyle: 2','ScaledBorderAndShadow: yes','','[V4+ Styles]',
'Format: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding',
'Style: C,Montserrat Thin,100,&H00FFFFFF,&H00FFFFFF,&H00120A0A,&H78000000,0,0,0,0,100,100,0,0,1,9,5,5,0,0,0,1','','[Events]','Format: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text']
for k,w in enumerate(C):
    s=fr(w[0]['s']);nx=fr(C[k+1][0]['s']) if k+1<len(C) else d['dur'];e=min(nx,fr(w[-1]['e'])+.5);e=nx if nx-e<.25 else e
    wd=F(100).getlength(' '.join(x['w'] for x in w));z=108*min(1,940/(wd*1.08))
    for j,x in enumerate(w):
        a=s if j==0 else fr(x['s']);b=fr(w[j+1]['s']) if j+1<len(w) else e
        if b<=a:continue
        y=[v for g,v in Y if a*30>=g-1][-1]
        pop=r'\fscx86\fscy86\t(0,70,\fscx105\fscy105)\t(70,130,\fscx100\fscy100)' if j==0 else ''
        t=' '.join((r'{\c&H1FD2FF&}%s{\c&HFFFFFF&}'%q['w']) if q is x else q['w'] for q in w)
        # captions start a hair early so rounding never drops a frame
        o.append('Dialogue: 0,%s,%s,C,,0,0,0,,{\\an5\\pos(540,%d)\\fs%d%s}%s'%(ts(max(0,a-.01)),ts(b-.01),y,round(z*1.22),pop,t))
open('caps.ass','w').write('\n'.join(o)+'\n');json.dump([[round(fr(w[0]['s'])*30),' '.join(x['w'] for x in w)] for w in C],open('caps_f.json','w'));print(len(C),'captions')
