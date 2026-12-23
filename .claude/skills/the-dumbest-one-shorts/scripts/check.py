# check.py camera <path.txt> | blank <scan.raw> | strips <scan.raw> <out prefix>
import sys,numpy as np
m,f=sys.argv[1:3]
if m=='camera':      # how fast the picture moves (share of its height per second): turning + sliding + zooming
    d=np.loadtxt(f); n,e,l,z=d[:,1].astype(int),d[:,2:5],d[:,5:8],d[:,8]; u=l-e; D=np.linalg.norm(u,axis=1); u=u/D[:,None]
    v=(np.linalg.norm(np.diff(u,axis=0),axis=1)/z[1:]/2+np.linalg.norm(np.diff(e,axis=0),axis=1)/D[1:]/z[1:]/2+abs(np.diff(np.log(z))))*30; still=0; bad=[]
    for s in np.unique(n):
        i=np.where(n==s)[0]; i=i[i<len(v)]; i=i[n[i]==n[i+1]]; w=v[i]; run=best=0
        if not len(w): continue
        for q in w<.02: run=run+1 if q else 0; best=max(best,run)
        still+=(w<.02).sum()
        if best>=30: bad.append('%d (still for %.1f s)'%(s,best/30))
        elif w.std()/max(w.mean(),1e-6)<.12: bad.append('%d (constant speed)'%s)
    print('camera: frames almost still:',still,'| problem scenes:',', '.join(bad) or 'none')
else:
    a=np.fromfile(f,np.uint8).reshape(-1,160,90,3)
    if m=='blank':
        g=a.astype(float).mean(3); e=np.abs(np.diff(g,axis=1)).mean((1,2))+np.abs(np.diff(g,axis=2)).mean((1,2)); b=[round(i/10,1) for i in np.where(e<3)[0]]
        print('blank pictures at:',b or 'none','| emptiest moments (look at them):',[(round(int(i)/10,1),round(float(e[i]),1)) for i in np.argsort(e)[:5]])
    else:
        import cv2; b=[i[...,::-1].copy() for i in a]
        for i in range(0,len(b),5): cv2.putText(b[i],str(round(i/10,1)),(2,12),0,.4,(255,255,255),1)
        for p in range(0,len(b),130):
            q=b[p:p+130]; q+=[np.zeros_like(b[0])]*(130-len(q)); cv2.imwrite(f'{sys.argv[3]}{p//130+1}.jpg',np.vstack([np.hstack(q[r*26:r*26+26]) for r in range(5)]))
