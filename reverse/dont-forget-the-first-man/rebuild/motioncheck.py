# finds sudden one-frame jumps: compares each frame with the ones before and after (a glitch differs from both neighbours or makes a lone spike)
import subprocess, sys, glob, numpy as np
CUT={96,237,393,498,601,718,862,961,1042,1168,1465,1639,1735,1915,2026}
for p in sorted(glob.glob('out/part_[0-9][0-9].mp4')):
    n0=int(p[-6:-4])*60; r=subprocess.run(['ffmpeg','-v','error','-i',p,'-vf','scale=108:192,format=gray','-f','rawvideo','-'],capture_output=True).stdout
    a=np.frombuffer(r,np.uint8).reshape(-1,192*108).astype(float); d=np.abs(np.diff(a,axis=0)); top=np.sort(d,1)[:,-400:].mean(1); out=[]
    for i in range(len(top)):
        f=n0+i+1; nb=[top[j] for j in range(max(0,i-3),min(len(top),i+4)) if j!=i and n0+j+1 not in CUT]
        if f in CUT or not nb: continue
        if top[i]>2.2*np.median(nb)+8: out.append((f,round((f+1)/60,2),round(float(top[i])),round(float(np.median(nb)))))
    lum=a.mean(1)/255; print(p[-6:-4],'frames',len(a),'lum %.2f-%.2f'%(lum.min(),lum.max()),'frozen',int((d.mean(1)<.004).sum()),'jumps',out)
