# script + (optional) word times from the voice -> shot times, event times, captions.  python beats.py K [words.json duration]
import re,sys,json,difflib
k=sys.argv[1];raw=open(f"vo/s_{k}.txt").read().replace("\n"," ");W=[]
for tok in raw.split():
    sh="|" in tok;ev="^" in tok;hi="*" in tok;w=re.sub(r"[|^*]","",tok);W.append(dict(w=w,sh=sh,ev=ev,hi=hi))
norm=lambda s:re.sub(r"[^a-z0-9]","",s.lower())
if len(sys.argv)>2:
    NUM={"20":"dalawampung","000":"libong"}
    J=json.load(open(sys.argv[2]));D=float(sys.argv[3])+.35;A="".join(norm(w["w"]) for w in W);B="";tm=[]
    for t,a,b in J:
        n=norm(t);n=NUM.get(n,n)
        for i,c in enumerate(n):B+=c;tm.append(a+(b-a)*i/len(n))
    m={};
    for x,y,n in difflib.SequenceMatcher(None,A,B,False).get_matching_blocks():
        for i in range(n):m[x+i]=tm[y+i]
    print(k,"matched %.1f%%"%(100*len(m)/len(A)));c=0;ks=sorted(m)
    import bisect
    def at(i):
        if i in m:return m[i]
        j=bisect.bisect(ks,i);lo=ks[max(0,j-1)];hi=ks[min(len(ks)-1,j)];return m[lo] if hi==lo else m[lo]+(m[hi]-m[lo])*(i-lo)/(hi-lo)
    for w in W:w["a"]=at(c);c+=len(norm(w["w"]))
    end=J[-1][2]
else:
    t=.05
    for w in W:
        w["a"]=t;t+=.105+.052*len(norm(w["w"]))
        if w["w"][-1] in ".!?":t+=.36
        elif w["w"][-1]==",":t+=.16
    end=t-.36;D=end+.55
for i,w in enumerate(W):w["b"]=W[i+1]["a"] if i+1<len(W) else end
S=[]
for i,w in enumerate(W):
    if w["sh"]:S.append([0 if not S else max(0,w["a"]-.04)])
    if w["ev"]:S[-1].append(w["a"])
open(f"vo/beats_{k}.txt","w").write("\n".join(" ".join("%.3f"%x for x in s) for s in S)+"\nend %.3f\n"%D)
C=[];g=[]
def fl():
    global g
    if g:C.append((g[0]["a"],g[-1]["b"]," ".join(x["w"] for x in g).upper()," ".join(x["w"] for x in g if x["hi"]).upper()));g=[]
for w in W:
    if w["sh"] or (g and (len(" ".join(x["w"] for x in g)+w["w"])>13 or (g[-1]["hi"]!=w["hi"] and len(g)>1))):fl()
    g.append(w)
    if w["w"][-1] in ".,!?":fl()
fl();st=lambda s:s.strip(".,")
M=[]  # a tiny leftover word joins the caption before it, else it only flashes
for c in C:
    if M and len(c[2])<=3 and c[1]-c[0]<.4 and M[-1][2][-1] not in ".,!?" and len(M[-1][2]+c[2])<17:p=M[-1];M[-1]=(p[0],c[1],p[2]+" "+c[2],p[3] or c[3])
    else:M.append(c)
C=M;C[-1]=(C[-1][0],D,*C[-1][2:])
open(f"vo/caps_{k}.txt","w").write("".join(f"{round(a*30)}\t{round(min(b,a+2)*30)}\t{st(t)}\t{st(h)}\n" for a,b,t,h in C))
print(k,"D %.2f shots %d caps %d"%(D,len(S),len(C)))
