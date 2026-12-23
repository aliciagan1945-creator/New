# Lays out the motion stills: python3 make_motion_sheet.py <folder with stills> <out.jpg>
import cv2,numpy as np,sys
A,OUT=sys.argv[1:3]; F=cv2.FONT_HERSHEY_DUPLEX; INK=(55,35,45); S=np.full((2560,3480,3),(244,238,236),np.uint8)
def text(t,x,y,s,c=False): th=max(2,int(s*2)); w=cv2.getTextSize(t,F,s,th)[0][0]; cv2.putText(S,t,(int(x-w/2) if c else x,y),F,s,INK,th,cv2.LINE_AA)
def pic(n,x,y,w,h): i=cv2.resize(cv2.imread(f'{A}/{n}.png',-1).astype(np.float32)/255*1.0,(w,h),interpolation=cv2.INTER_AREA); a=i[...,3:]; S[y:y+h,x:x+w]=np.clip((i[...,:3]*a+(1-a))*255,0,255); cv2.rectangle(S,(x,y),(x+w,y+h),(205,195,200),2)
text('BANDANA BOY  -  MOTION RULES',50,85,1.9)
R=['0.47 s  calm','0.60 s  eyes go first','0.67 s  eyes hold','0.83 s  head turns','0.97 s  gathers','1.13 s  squash','1.23 s  pops too far','1.83 s  settles']
B=['open','closing','closing','closed','closed','opening','opening','open']
text('1. HEARS A SOUND (at 0.50 s): eyes first, then head, then a bounce into the new face',50,170,1.25)
for i in range(8): pic(f'react{i}',50+i*425,195,410,473); text(R[i],255+i*425,712,.80,True)
text('2. BLINK: every 3 to 4 seconds, 0.3 s long',50,820,1.25)
for i in range(8): pic(f'blink{i}',50+i*425,845,410,473); text(B[i],255+i*425,1362,.80,True)
text('3. BIGGER FACES FOR PHONES: top = character sheet, bottom = phone version',50,1470,1.25)
for i,e in enumerate(['neutral','happy','angry','scared','sad','suspicious']):
    pic(f'normal{i}',50+i*567,1495,420,485); pic(f'phone{i}',50+i*567,1995,420,485); text(e,260+i*567,2520,.95,True)
cv2.imwrite(OUT,S,[1,93])
