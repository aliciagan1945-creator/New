#!/usr/bin/env python3
"""captions.py EPISODE_FOLDER OUT.ass [height 0..1]
Short captions in the thumbnail's letters: up to 3 words at a time, the spoken word is yellow.
They follow timing.json, never cross a scene cut, and shrink to fit. film.sh join uses them when CAPS=file.ass is set. Needs fonttools."""
import sys,json,os
from fontTools.ttLib import TTFont
ep,out=sys.argv[1:3]; Y=int(1920*float(sys.argv[3] if len(sys.argv)>3 else .765)); SIZE=140; MAXW=920
f=TTFont(os.path.join(os.path.dirname(os.path.abspath(__file__)),'../assets/title_font.ttf')); cm,hm=f.getBestCmap(),f['hmtx']; NAME=f['name'].getDebugName(1)
em=f['OS/2'].usWinAscent+f['OS/2'].usWinDescent          # ASS sizes count ascent + descent
width=lambda s,z=SIZE: sum(hm[cm[ord(c)]][0] for c in s)*z/em
J=json.load(open(ep+'/timing.json')); import csv; W=list(csv.DictReader(open(ep+'/words.csv'))); i=0; E=[]
tc=lambda t:'%d:%02d:%05.2f'%(t//3600,t%3600//60,t%60)
for k,s in enumerate(J['scenes']):
    cut=s['start']; end=J['scenes'][k+1]['start'] if k+1<len(J['scenes']) else J['duration']
    G=[[]]
    for w in s['voice'].split():
        r=W[i]; i+=1; key=lambda q:''.join(c for c in q.lower() if c.isalnum()); assert key(r['word'])==key(w),(r['word'],w)
        t=w.strip('.,').upper(); g=G[-1]
        if g and (len(g)==3 or width(' '.join([x[0] for x in g]+[t]))>MAXW): G.append(g:=[])
        g.append((t,float(r['start']),float(r['end'])))
        if w[-1] in '.,?!': G.append([])
    G=[g for g in G if g]
    for n in range(len(G)-1,0,-1):                        # no lonely little word at the end of a sentence
        if len(G[n])==1 and len(G[n][0][0])<=4 and len(G[n-1])>1 and width(G[n-1][-1][0]+" "+G[n][0][0])<=MAXW and G[n][0][1]-G[n-1][-1][2]<.05: G[n].insert(0,G[n-1].pop())
    for n,g in enumerate(G):
        a=max(cut,g[0][1]-.04); z=G[n+1][0][1]-.04 if n+1<len(G) else end; z=min(z,g[-1][2]+.35,end)
        size=min(SIZE,SIZE*MAXW/width(' '.join(x[0] for x in g)))
        for m,x in enumerate(g):
            b=a if m==0 else x[1]; e=g[m+1][1] if m+1<len(g) else z
            txt=' '.join(('{\\c&H1AD8FF&}' if q==m else '{\\c&HFFFFFF&}')+y[0] for q,y in enumerate(g))
            pop='\\fscx86\\fscy86\\t(0,90,\\fscx100\\fscy100)' if m==0 else ''
            E.append('Dialogue: 0,%s,%s,C,,0,0,0,,{\\an5\\pos(540,%d)\\fs%d%s}%s'%(tc(b),tc(e),Y,size,pop,txt))
assert i==len(W)
open(out,'w').write('[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nScaledBorderAndShadow: yes\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name,Fontname,Fontsize,PrimaryColour,SecondaryColour,OutlineColour,BackColour,Bold,Italic,Underline,StrikeOut,ScaleX,ScaleY,Spacing,Angle,BorderStyle,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,Encoding\nStyle: C,%s,%d,&HFFFFFF,&HFFFFFF,&H160C14,&H160C14,0,0,0,0,100,100,1,0,1,11,6,5,0,0,0,1\n\n[Events]\nFormat: Layer,Start,End,Style,Name,MarginL,MarginR,MarginV,Effect,Text\n'%(NAME,SIZE)+'\n'.join(E)+'\n')
print(len(E),'caption steps')
