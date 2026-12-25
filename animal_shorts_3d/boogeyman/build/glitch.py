import json,numpy as np
from concurrent.futures import ThreadPoolExecutor as P
S=__import__('os').path.dirname(__import__('os').path.dirname(__import__('os').path.abspath(__file__)))+'/'
from PIL import Image
def L(f):
    im=Image.open(S+f'frames/f_{f:05d}.jpg');im.draft('L',(135,240));return np.asarray(im.convert('L'),'f4')
with P(2) as e:A=list(e.map(L,range(2106)))
print('unreadable',[i for i,a in enumerate(A) if a is None],'sizes',{a.shape for a in A if a is not None},'darkest',min(a.mean() for a in A))
cuts=[s[1]*30 for s in json.load(open(S+'work/shots.json'))]
d=[0]+[float(np.abs(A[i]-A[i-1]).mean()) for i in range(1,len(A))]
out=[]
for i in range(2,len(A)-2):
    if min(abs(i-c) for c in cuts)<2.5:continue
    skip=float(np.abs(A[i+1]-A[i-1]).mean())
    if d[i]>1.5 and d[i+1]>1.5 and skip<.5*min(d[i],d[i+1]):out.append(('one-frame',i,round(i/30,2),round(d[i],1)))
    m=np.median(d[max(0,i-5):i+6])
    if d[i]>6*m+2.5:out.append(('jump',i,round(i/30,2),round(d[i],1),round(float(m),2)))
print(len(out));print(*out[:40],sep='\n')
