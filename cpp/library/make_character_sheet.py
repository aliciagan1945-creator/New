# Stacks the pieces (body, empty head, eyes, eyebrows, mouth) into finished pictures and lays out the two sheets.
import cv2, numpy as np
D='characters/bandana_boy/'; P=['eye_left','eye_right','eyebrow_left','eyebrow_right','mouth']; E=['neutral','happy','angry','scared','sad','suspicious']; VW=[('front','FRONT'),('three_quarter','THREE-QUARTER')]
BG=np.array([244,238,236],np.float32)/255; INK=(55,35,45); F=cv2.FONT_HERSHEY_DUPLEX
def load(f): i=cv2.imread(D+f+'.png',-1).astype(np.float32)/255; i[...,:3]*=i[...,3:]; return i       # premultiplied
def stack(L):
    c=L[0].copy()
    for i in L[1:]: c=i+c*(1-i[...,3:])
    return c
def save(f,c): a=c[...,3:]; o=np.concatenate([np.where(a>0,c[...,:3]/np.maximum(a,1e-6),0),a],2); cv2.imwrite(D+f+'.png',np.clip(o*255+.5,0,255).astype(np.uint8))
def box(L,p=16): a=np.max([i[...,3] for i in L],0)>.02; y=np.where(a.any(1))[0]; x=np.where(a.any(0))[0]; h,w=a.shape; return max(0,y[0]-p),min(h,y[-1]+p),max(0,x[0]-p),min(w,x[-1]+p)
def put(S,c,b,x,y,w,h):                                                                                     # fit the cut-out b of picture c in the cell
    c=c[b[0]:b[1],b[2]:b[3]]; k=min(w/c.shape[1],h/c.shape[0]); W,H=int(c.shape[1]*k),int(c.shape[0]*k); c=cv2.resize(c,(W,H),interpolation=cv2.INTER_AREA if k<1 else cv2.INTER_CUBIC)
    x+=(w-W)//2; y+=(h-H)//2; r=S[y:y+H,x:x+W]; r[:]=np.clip(c[...,:3]+r*(1-c[...,3:]),0,1)
LABELS=[]
def text(S,*a,**k): LABELS.append((id(S),a,k))                                                              # labels are drawn last, on the finished picture
def finish(S,f):
    I=(S*255).astype(np.uint8)
    for i,(t,x,y,s,*c),k in LABELS:
        if i==id(S): th=max(2,int(s*2)); w=cv2.getTextSize(t,F,s,th)[0][0]; cv2.putText(I,t,(x if c else int(x-w/2),y),F,s,INK,th,cv2.LINE_AA)
    cv2.imwrite(D+f,I,[1,93])
def card(S,x,y,w,h): cv2.rectangle(S,(x,y),(x+w,y+h),(1,1,1),-1); cv2.rectangle(S,(x,y),(x+w,y+h),(.80,.76,.78),2)
sheet=np.ones((2330,3940,3),np.float32)*BG; pieces=np.ones((2160,3400,3),np.float32)*BG
text(sheet,'BANDANA BOY  -  CHARACTER SHEET',60,105,2.2,1); text(pieces,'BANDANA BOY  -  SEPARATE FACE PIECES',60,100,2.0,1)
for vi,(v,name) in enumerate(VW):
    body,head=load(v+'/body'),load(v+'/head_empty_face'); pc={e:{p:load(f'{v}/{e}/{p}') for p in P} for e in E}; hb=box([head],24)
    for i,e in enumerate(E):
        face=[pc[e][p] for p in P]; full=stack([body,head]+face); save(f'{v}/{e}/assembled',full); h=stack([head]+face)
        if i==0: x=60+vi*790; card(sheet,x,160,770,2110); put(sheet,full,(120,2290,200,1200),x+10,190,750,1930); text(sheet,name,x+385,2215,1.6)
        x=1660+(i%2)*1120+vi*545; y=160+(i//2)*710
        if vi==0: card(sheet,x,y,1100,690); text(sheet,e.upper(),x+550,y+655,1.5)
        put(sheet,h,hb,x+15,y+20,525,570)
        x0=330+vi*1530; y0=200+i*318
        if vi==0: card(pieces,60,y0,3280,304); text(pieces,e.upper(),95,y0+165,1.0,1)
        for (ps,w) in ((['eyebrow_left','eyebrow_right'],370),(['eye_left','eye_right'],420),(['mouth'],300),(None,340)):
            if ps: put(pieces,stack([pc[e][p] for p in ps]),box([pc[k][p] for k in E for p in ps],6),x0+15,y0+20,w-30,264)
            else: put(pieces,h,hb,x0+10,y0+10,w-20,284)
            if i==0: text(pieces,{'e':'EYEBROWS' if ps and 'brow' in ps[0] else 'EYES','m':'MOUTH'}[ps[0][0]] if ps else name,x0+w//2,y0-22,1.0)
            x0+=w+20
finish(sheet,'character_sheet.jpg'); finish(pieces,'face_pieces.jpg')
