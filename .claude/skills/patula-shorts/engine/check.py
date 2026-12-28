#!/usr/bin/env python3
"""python3 check.py [frames]  -> missing/dark frames, cuts at the wrong place, one-frame flashes and background jumps."""
import cv2,json,os,sys,numpy as np
from concurrent.futures import ThreadPoolExecutor as P
d=sys.argv[1]if len(sys.argv)>1 else'frames';S=json.load(open('shots.json'));n=S['total'];cuts=set(S['cuts'])
def load(i):
    a=cv2.imread(f'{d}/{i:04d}.jpg',cv2.IMREAD_REDUCED_GRAYSCALE_8);return None if a is None else a.astype(np.int16)
with P(4)as p:F=list(p.map(load,range(n)))
miss=[i for i in range(n)if F[i]is None]
if miss:sys.exit(f'missing {len(miss)}: {miss[:20]}')
D=np.array([0]+[np.abs(F[i]-F[i-1]).mean()for i in range(1,n)])
# the left/right strips above the caption are background: they move slowly inside a shot
edge=lambda a:np.concatenate([a[8:150,:9].ravel(),a[8:150,-9:].ravel()])
E=np.array([0]+[np.median(np.abs(edge(F[i])-edge(F[i-1])))for i in range(1,n)])
print(n,'frames |',len(cuts),'shots')
print('dark (mean<18):',[i for i in range(n)if F[i].mean()<18][:12]or'none')
print('planned cut but almost no change:',[c for c in sorted(cuts)if c and D[c]<2.5]or'none')
print('one-frame flash:',[i for i in range(1,n-1)if i not in cuts and i+1 not in cuts and D[i]>9 and D[i+1]>9 and np.abs(F[i+1]-F[i-1]).mean()<.35*D[i]]or'none')
print('background jump inside a shot:',[i for i in range(2,n-1)if i not in cuts and E[i]>=4 and E[i]>3*max(E[i-1],E[i+1],1)and D[i]>1]or'none')
