# Groups the timed words into captions of up to 3 words that break at punctuation. captions.py words.json out.txt
import json,sys
L=json.load(open(sys.argv[1]));C=[]
for l in L:
    g=[]
    def put():
        global g
        if g:C.append([g[0][1],g[-1][2],' '.join(w[0] for w in g)]);g=[]
    for w in l:
        if g and (len(g)>=3 or len(' '.join(x[0] for x in g)+' '+w[0])>17):put()
        g.append(w)
        if w[0][-1] in '.,?!:' and w[0]!='Mr.':put()
    put()
for i,c in enumerate(C):
    n=C[i+1][0] if i+1<len(C) else 1e9;c[1]=n if n-c[1]<.45 else c[1]+.25
open(sys.argv[2],'w').write(''.join('%.3f %.3f %s\n'%tuple(c) for c in C));print(len(C),'captions')
