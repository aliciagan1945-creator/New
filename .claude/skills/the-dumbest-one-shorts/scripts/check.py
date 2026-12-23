# check.py camera <path.txt> | blank <scan.raw> | motion <scan.raw> <timing.json> | joins <scan.raw> <timing.json> <out.jpg> | strips <scan.raw> <out prefix>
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
    elif m=='motion':   # how much of each scene moves by itself, after the camera's own movement is taken away. The Titanic reference: half of the picture, quiet 8% of the time
        import cv2,json; S=[s['start'] for s in json.load(open(sys.argv[3]))['scenes']]+[1e9]; g=[cv2.cvtColor(i,cv2.COLOR_RGB2GRAY) for i in a]; yy,xx=np.mgrid[2:160:4,2:90:4]; p=np.stack([xx.ravel(),yy.ravel()],1).astype(np.float32); R={}
        for i in range(1,len(g)):
            n=int(np.searchsorted(S,i/10+1e-6,'right')); 
            if (i-1)/10<S[n-1]-1e-6: continue
            q=cv2.calcOpticalFlowFarneback(g[i-1],g[i],None,.5,4,13,3,5,1.1,0)[yy,xx].reshape(-1,2); A,_=cv2.estimateAffinePartial2D(p,p+q,method=cv2.RANSAC,ransacReprojThreshold=.35); A=np.eye(2,3) if A is None else A
            R.setdefault(n,[]).append((np.linalg.norm(p@A[:,:2].T+A[:,2]-p-q,axis=1)>1.08).mean()*100)
        al=np.concatenate(list(R.values())); print('movement: half of the time more than %d%% of the picture moves | quiet %d%% of the time'%(np.median(al),(al<5).mean()*100)); print('scenes where little moves (look at them: what does he do?):',', '.join('%d (%d%%)'%(n,np.median(v)) for n,v in R.items() if np.median(v)<15) or 'none')
    elif m=='joins':    # three pictures before and three after every cut: is each new place covered, does the movement go on?
        import cv2,json; r=[]
        for n,s in enumerate(json.load(open(sys.argv[3]))['scenes'][1:],2):
            c=int(np.ceil(s['start']*10-1e-6)); q=[a[min(len(a)-1,max(0,c+k))][...,::-1].copy() for k in (-3,-2,-1,0,1,2)]; q=[cv2.resize(i,(108,192)) for i in q]; q[2][:,-3:]=(0,0,255); cv2.putText(q[0],'%d>%d  %.1f'%(n-1,n,s['start']),(3,14),0,.42,(0,0,0),3); cv2.putText(q[0],'%d>%d  %.1f'%(n-1,n,s['start']),(3,14),0,.42,(255,255,255),1); r.append(np.hstack(q+[np.zeros((192,8,3),np.uint8)]))
        while len(r)%3: r.append(np.zeros_like(r[0]))
        cv2.imwrite(sys.argv[4],np.vstack([np.hstack(r[i:i+3]) for i in range(0,len(r),3)]),[1,88]); print(sys.argv[4])
    else:
        import cv2; b=[i[...,::-1].copy() for i in a]
        for i in range(0,len(b),5): cv2.putText(b[i],str(round(i/10,1)),(2,12),0,.4,(255,255,255),1)
        for p in range(0,len(b),130):
            q=b[p:p+130]; q+=[np.zeros_like(b[0])]*(130-len(q)); cv2.imwrite(f'{sys.argv[3]}{p//130+1}.jpg',np.vstack([np.hstack(q[r*26:r*26+26]) for r in range(5)]))
