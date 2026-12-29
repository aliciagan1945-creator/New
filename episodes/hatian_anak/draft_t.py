"""Stand-in t.json with guessed word times, so pictures can be made before the voice arrives. align.py replaces it."""
import json,math,re
t=0;W=[];L=[]
for i,l in enumerate(open('script.txt').read().strip().split('\n')):
    s=t
    for w in l.split():
        d=.13+.062*len(re.sub(r'\W','',w));W.append(dict(w=w,line=i,s=round(t,2),e=round(t+d,2)));t+=d
        if w.rstrip('"')[-3:]=='...':t+=.4
        elif w.rstrip('"')[-1] in '.!?':t+=.26
        elif w[-1]==',':t+=.12
    L.append(dict(i=i+1,t=l,s=round(s,2),e=round(t,2),f=round(s*30)));t+=.1
n=round(t*30);env=[0]*n
for w in W:
    for f in range(round(w['s']*30),min(n,round(w['e']*30))):env[f]=round(.35+.5*abs(math.sin(f*.9)),2)
json.dump(dict(dur=round(t,3),caps=[],env=env,lines=L,words=W,draft=1),open('t.json','w'),ensure_ascii=False);print(round(t,1),'s')
