import sys,numpy as np,cv2
for k in(1,2):
    c=cv2.VideoCapture(f"v{k}.mp4");p=None;d=[]
    while 1:
        o,f=c.read()
        if not o:break
        g=cv2.resize(f,(162,288),interpolation=cv2.INTER_AREA).astype(float)[:195]
        d.append(0 if p is None else np.abs(g-p).mean());p=g
    d=np.array(d);cuts=[round(float(l)*30) for l in [l.split()[0] for l in open(f"../vo/beats_{k}.txt") if l[0]!="e"]]
    med=np.array([np.median(d[max(0,i-6):i+7]) for i in range(len(d))])
    bad=[(i,round(i/30,2),round(d[i],1),round(med[i],1)) for i in range(1,len(d)) if d[i]>4*med[i]+3 and min(abs(i-c) for c in cuts)>2]
    miss=[c for c in cuts[1:] if d[max(0,c-1):c+2].max()<6];st=[i for i in range(len(d)) if d[i]<.05]
    print(k,len(d),"frames; jumps inside shots:",bad,"; soft cuts:",miss,"; frozen frames:",len(st))
