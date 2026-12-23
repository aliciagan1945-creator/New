# film camera 0 1936 > path.txt ; python3 camera_check.py path.txt : how the camera moves, scene by scene
import sys,numpy as np
def load(p):
    d=np.loadtxt(p); return d[:,1].astype(int),d[:,2:5],d[:,5:8],d[:,8]
def speed(p):      # share of the picture height per second: turning + sliding + zooming
    n,e,l,f=load(p); u=l-e; D=np.linalg.norm(u,axis=1); u/=D[:,None]; v=(np.linalg.norm(np.diff(u,axis=0),axis=1)/f[1:]/2+np.linalg.norm(np.diff(e,axis=0),axis=1)/D[1:]/f[1:]/2+abs(np.diff(np.log(f))))*30
    return n,v
for p in sys.argv[1:]:
    n,v=speed(p); still=const=0; bad=[]; txt=[]
    for s in range(1,32):
        i=np.where(n==s)[0]; i=i[i<len(v)]; i=i[n[i]==n[i+1]]; w=v[i]; slow=w<.02; run=best=0
        for q in slow: run=run+1 if q else 0; best=max(best,run)
        c=w.std()/max(w.mean(),1e-6); still+=slow.sum(); const+=c<.12
        if best>=30 or (c<.12): bad.append('%d(%s)'%(s,'still %.1fs'%(best/30) if best>=30 else 'constant'))
        txt.append('%d:%.2f/%.2f'%(s,w.min(),w.max()))
    print(p.split('/')[-1],'| frames almost still:',still,'| problem scenes:',', '.join(bad) or 'none'); print('  slowest/fastest',' '.join(txt))
