# joins the two uploaded voice parts, aligns the words with the script, writes voice.wav, words.json, caps.json and the old->new time map
import json,re,difflib,numpy as np,soundfile as sf,subprocess
A,B=[json.load(open(f'work/user/{k}.json')) for k in 'ab']
P=[]
for k in 'ab':
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'work/user/{k}.mp3','-ar','48000','-ac','1',f'work/user/{k}48.wav'],check=True)
    x,sr=sf.read(f'work/user/{k}48.wav');i=np.where(np.abs(x)>.008)[0];P.append((x,i[0]/sr,i[-1]/sr));print(k,len(x)/sr,i[0]/sr,i[-1]/sr)
sr=48000;GAP=.42
(a,a0,a1),(b,b0,b1)=P
cut0=max(0,a0-.02);x1=a[int(cut0*sr):int((a1+.06)*sr)];x2=b[int(max(0,b0-.02)*sr):int((b1+.06)*sr)]
off=len(x1)/sr+GAP-max(0,b0-.02)
v=np.concatenate([x1,np.zeros(int(GAP*sr)),x2]);T=len(v)/sr;SEC=round(T+.75,1);v=np.concatenate([v,np.zeros(int(SEC*sr)-len(v))]);sf.write('work/voice.wav',v,sr)
W=[(w,s-cut0,e-cut0) for w,s,e in A]+[(w,s+off,e+off) for w,s,e in B]
n=lambda w:re.sub(r"[^a-z0-9]","",w.lower())
S=open('work/script.txt').read().split();sm=difflib.SequenceMatcher(None,[n(x) for x in S],[n(w[0]) for w in W],autojunk=False)
t=[None]*len(S)
for op,i1,i2,j1,j2 in sm.get_opcodes():
    if op!='equal':print(op,S[i1:i2],[w[0] for w in W[j1:j2]])
    if op=='equal':
        for i,j in zip(range(i1,i2),range(j1,j2)):t[i]=[W[j][1],W[j][2]]
    elif j2>j1 and i2>i1:
        s,e=W[j1][1],W[j2-1][2];L=[len(x)+1 for x in S[i1:i2]];c=np.cumsum([0]+L)/sum(L)
        for k,i in enumerate(range(i1,i2)):t[i]=[s+(e-s)*c[k],s+(e-s)*c[k+1]]
    elif i2>i1: raise SystemExit(('missing',S[i1:i2]))
old=json.load(open('work/words_old.json'));oc=json.load(open('work/caps_old.json'))
json.dump([{'w':S[i],'s':round(t[i][0],3),'e':round(t[i][1],3)} for i in range(len(S))],open('work/words.json','w'))
C=[];k=0
for c in oc:
    m=len(c[0].split());C.append([c[0],round(t[k][0],3),t[k+m-1][1]]);k+=m
assert k==len(S)
for i in range(len(C)):
    nx=C[i+1][1] if i+1<len(C) else 1e9;C[i][2]=round(min(nx,C[i][2]+(.35 if nx-C[i][2]<.6 else .2)) if nx<1e9 else C[i][2]+.6,3)
C[0][1]=0;json.dump(C,open('work/caps.json','w'));json.dump(C,open('web/data/caps.json','w'))
m=[[0,0]]
for i in range(1,len(S)):
    o,q=old[i]['s'],t[i][0]
    if o>m[-1][0]+.04 and q>m[-1][1]+.04:m.append([round(o,3),round(q,3)])
m.append([65.9,SEC]);json.dump(m,open('web/data/map.json','w'))
f=json.load(open('work/film.json'));f['seconds']=SEC;f['voice']='user recording';json.dump(f,open('work/film.json','w'));print('speech',T,'film',SEC,'caps',len(C),C[:3],C[-2:])
