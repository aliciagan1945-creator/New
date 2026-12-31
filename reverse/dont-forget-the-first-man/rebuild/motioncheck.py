# Finds sudden one-frame jumps, frozen frames and brightness per part: python3 motioncheck.py [folder]
# A glitch is a frame that differs from its neighbours far more than they differ from each other. Cuts are skipped.
import subprocess, sys, glob, numpy as np
from concurrent.futures import ThreadPoolExecutor
CUT = {96,237,393,498,601,718,862,961,1042,1168,1465,1639,1735,1915,2026}
def one(p):
    n0 = int(p[-6:-4]) * 60; r = subprocess.run(['ffmpeg','-v','error','-threads','1','-i',p,'-vf','scale=108:192,format=gray','-f','rawvideo','-'], capture_output=True).stdout
    a = np.frombuffer(r, np.uint8).reshape(-1, 192*108).astype(float); d = np.abs(np.diff(a, axis=0)); top = np.sort(d, 1)[:, -400:].mean(1); out = []
    for i in range(len(top)):
        f = n0+i+1; nb = [top[j] for j in range(max(0, i-3), min(len(top), i+4)) if j != i and n0+j+1 not in CUT]
        if f in CUT or not nb: continue
        if top[i] > 2.2*np.median(nb)+8: out.append((f, round((f+1)/60, 2), round(float(top[i])), round(float(np.median(nb)))))
    lum = a.mean(1)/255; return p[-6:-4], len(a), lum.min(), lum.max(), int((d.mean(1) < .004).sum()), out
ps = sorted(glob.glob((sys.argv[1] if len(sys.argv) > 1 else 'out') + '/part_[0-9][0-9].mp4'))
with ThreadPoolExecutor(4) as ex: R = list(ex.map(one, ps))
for r in R: print('%s frames %d lum %.2f-%.2f frozen %d jumps %s' % r)
print('total frames', sum(r[1] for r in R), 'parts', len(R))
