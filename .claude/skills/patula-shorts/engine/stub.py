#!/usr/bin/env python3
"""t.json -> episode.js and sfx.py: one plain placeholder shot per spoken line, already on the right frames.
Replace every act/set/camera with what the line says; only the a/b numbers are meant to survive."""
import json,os,sys
if os.path.exists('episode.js')and'--force'not in sys.argv:sys.exit('episode.js exists; use --force to overwrite it')
j=json.load(open('t.json'));L=j['lines'];n=round(j['dur']*30);W=[(100,112),(150,170),(212,236),(124,138)]
o=["// one shot (or more) per spoken line, frames at 30 fps. Fields: references/engine.md. Finished example: example-payong/episode.js",
"import{line,ell,shape,lg,vg,P,K,flower,rad}from'./cast.js';import{SHED}from'./sets.js';",
"import{sara,at,drops,wring,poste,polo,bloom,tsinelas,bimpo,termo,usok,kumot,phoneB,star,phoneIn}from'./props.js';",
"import{ctx,W,H,TAU,sin,cos,abs,cl,mix,es,tk,pop,blink,wave,key,yakap,hawak,leaf2,debris,batya,flare,bokeh,pata}from'./kit.js';","","export const SH=["]
for i,l in enumerate(L):
    b=L[i+1]['f']if i+1<len(L)else n;w=W[i%4]
    o+=[f"// {l['i']}. {l['t']}",f"{{a:{l['f']},b:{b},set:'barangay',md:'araw',at:[0,0],w:[{w[0]},{w[1]}],yH:[252,250],act:f=>[{{n:'lalaki',o:{{eyes:blink(f,'oval',24),mouth:'talk',mo:tk(),sq:pop(f,0)}}}}]}},"]
o+=[f"// ending card",f"{{a:{n},b:{n+100},card:{{lines:[['Isang linyang',800,66],['TATATAK',930,112,'#FFC91F']]}}}},",
f"// background for the thumbnail, not in the video",f"{{a:{n+100},b:{n+101},thumb:1,set:'barangay',md:'araw',at:[0,0],w:[84,84],yH:[330,330],bl:1.2}}];",
"export const THUMB={cast:[{n:'lalaki',x:540,y:865,s:5.5,o:{eyes:'wide',mouth:'small'}}],lines:[['ISANG TANONG',1462],['NA BITIN?',1612,'#FFD023']]};",""]
open('episode.js','w').write('\n'.join(o))
if not os.path.exists('sfx.py')or'--force'in sys.argv:
    open('sfx.py','w').write(f"# effects only, no music. Every number is a video frame (30 fps).\nfrom sfxkit import *\nstart({(n+100)/30:.4f})\n# rain_bed([(0,1),(400,.3)]); wind_bed([(0,1)])\n# add(frame,maker(),dB,pan)   lib('bong',frame,length,dB)\nfinish('voice.mp3')\n")
print(len(L),'shots,',n+100,'frames ->',round((n+100)/30,2),'s')
