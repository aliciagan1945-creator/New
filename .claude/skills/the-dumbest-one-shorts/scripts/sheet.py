# sheet.py out.jpg columns width  label picture[:x,y,w,h]  label picture ... : pictures side by side, each with its label. x,y,w,h = zoom into a part, as shares of the picture
import sys,cv2,numpy as np
o,c,W=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]); I=[]
for n,f in zip(sys.argv[4::2],sys.argv[5::2]):
    f,_,b=f.partition(':'); i=cv2.imread(f); h,w=i.shape[:2]
    if b: x,y,ww,hh=map(float,b.split(',')); i=i[int(y*h):int((y+hh)*h),int(x*w):int((x+ww)*w)]
    i=cv2.resize(i,(W,int(i.shape[0]*W/i.shape[1])),interpolation=cv2.INTER_CUBIC if W>i.shape[1] else cv2.INTER_AREA)
    for q,k in ((0,5),(255,2)): cv2.putText(i,n,(6,26),0,.8,(q,q,q),k)
    I.append(i)
H=max(i.shape[0] for i in I); I=[cv2.copyMakeBorder(i,0,H-i.shape[0],0,0,cv2.BORDER_CONSTANT) for i in I]
while len(I)%c: I.append(np.zeros_like(I[0]))
cv2.imwrite(o,np.vstack([np.hstack(I[k:k+c]) for k in range(0,len(I),c)]))
