"""voice_raw.mp3 + aligned t_raw.json -> voice_fix.wav + t.json. Drops the noise before the first word and opens two real gaps,
so the last answer lands and the branch has time to break. Never cuts inside a word. Frames at 30 fps."""
import json,subprocess,numpy as np
CUT=27;INS=[(750,10),(779,43)]   # (frame in the raw voice, frames of silence added there)
m=lambda f:f-CUT+sum(n for a,n in INS if f>=a)
sr=48000;x=np.frombuffer(subprocess.run(f'ffmpeg -v error -i voice_raw.mp3 -ac 1 -ar {sr} -f f32le -'.split(),capture_output=True,check=True).stdout,np.float32)
F=sr//30;P=[];p=CUT
for a,n in INS:P+=[x[p*F:a*F],np.zeros(n*F,np.float32)];p=a
P.append(x[p*F:]);y=np.concatenate(P)
for q in np.cumsum([len(k) for k in P])[:-1]:   # 4 ms fades at every join
    r=int(.004*sr);y[q-r:q]*=np.linspace(1,0,r);y[q:q+r]*=np.linspace(0,1,r)
subprocess.run(f'ffmpeg -v error -y -f f32le -ar {sr} -ac 1 -i - voice_fix.wav'.split(),input=y.astype(np.float32).tobytes(),check=True)
d=json.load(open('t_raw.json'));e=d['env'];E=[];p=CUT
for a,n in INS:E+=e[p:a]+[0]*n;p=a
E+=e[p:]
# words the recogniser placed too early: true start seen in the waveform
TRUE={(6,0):754,(7,0):781}
W=d['words'];c={}
for w in W:
    i=c.get(w['line'],0);c[w['line']]=i+1;a=TRUE.get((w['line'],i),w['s']*30);b=max(a+3,w['e']*30)
    if w['line']==6 and i==3:b=776
    w['s']=round(m(a)/30,3);w['e']=round((m(b) if not(w['line']==6) else m(min(b,778)))/30,3)
S=[0]+[round(next(w['s'] for w in W if w['line']==i)*30)-4 for i in range(1,8)];D=len(y)/sr
for i,l in enumerate(d['lines']):l['f']=S[i];l['s']=round(S[i]/30,3);l['e']=round((S[i+1]/30) if i<7 else D,3)
for q in d['caps']:q['s']=max(0,round(m(q['s']*30)/30,3));q['e']=round(m(q['e']*30)/30,3)
d.update(env=E,dur=round(D,4));json.dump(d,open('t.json','w'),ensure_ascii=False);print(round(D,2),'s',S,len(E))
