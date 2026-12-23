#!/usr/bin/env python3
"""retime.py   The movements in film.cpp and sound.py are written on the clock of the first recording (drawn_timing.json).
This makes warp.hpp: for any moment of the present voice (timing.json), the matching moment on that first clock. Smooth, word by word."""
import json,re,numpy as np
o,n=[json.load(open(f)) for f in ('drawn_timing.json','timing.json')]
assert [w['word'] for w in o['words']]==[w['word'] for w in n['words']],'the two recordings must say the same words'
a=[(0.,0.)]                                                                      # anchors: about every 0.6 s, always on the start of a word
for p,q in zip(o['words'],n['words']):
    if q['start']-a[-1][0]>.55 and p['start']-a[-1][1]>.6 and n['duration']-q['start']>.2: a.append((q['start'],p['start']))
a.append((n['duration'],o['duration'])); x,y=map(np.array,zip(*a)); h=np.diff(x); d=np.diff(y)/h
m=np.r_[d[0],[0 if d[i-1]*d[i]<=0 else 3*(h[i-1]+h[i])/((2*h[i]+h[i-1])/d[i-1]+(h[i]+2*h[i-1])/d[i]) for i in range(1,len(d))],d[-1]]
E=n['duration']+1; t=np.arange(int(E*60)+1)/60; i=np.clip(np.searchsorted(x,t,'right')-1,0,len(h)-1); u=(t-x[i])/h[i]
v=(1+2*u)*(1-u)**2*y[i]+u*(1-u)**2*h[i]*m[i]+u*u*(3-2*u)*y[i+1]+u*u*(u-1)*h[i]*m[i+1]; v=np.where(t>x[-1],y[-1]+(t-x[-1]),v); assert (np.diff(v)>0).all()
open('warp.hpp','w').write('// Made by retime.py: the first recording\'s clock at every 1/60 s of the present voice.\n#pragma once\nconst int WARPN=%d;\nconst float WARP[WARPN]={%s};\n'%(len(v),','.join('%.3ff'%q for q in v)))
r=np.diff(v)*60; print('speed against the first clock: %.2f to %.2f, mean %.2f'%(r.min(),r.max(),r.mean())); e=np.interp([w['start'] for w in n['words']],t,v)-[w['start'] for w in o['words']]; print('largest miss on a word: %.2f s'%abs(e).max())
