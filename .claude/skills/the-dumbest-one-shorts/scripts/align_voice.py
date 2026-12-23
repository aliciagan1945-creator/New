#!/usr/bin/env python3
"""Finds when every word of the script is spoken and writes the timing files of an episode.
usage: align_voice.py voice.mp3 scenes.txt <episode folder> [--say WORD="PH ON EMES"] ...
scenes.txt: the exact spoken words, ONE LINE FOR EACH SCENE. Needs ffmpeg, and: pip install pocketsphinx numpy
Writes timing.json, timing.hpp, words.csv, words.srt, script.txt"""
import sys,os,re,json,csv,wave,subprocess,tempfile,difflib,argparse
import numpy as np
from pocketsphinx import Decoder
p=argparse.ArgumentParser(); p.add_argument('voice'); p.add_argument('scenes'); p.add_argument('out'); p.add_argument('--say',action='append',default=[]); a=p.parse_args()
KNOWN={'caveman':'K EY V M AE N','cavemen':'K EY V M EH N','mammoth':'M AE M AH TH','shoves':'SH AH V Z','firewood':'F AY ER W UH D','barbecue':'B AA R B IH K Y UW','ketchup':'K EH CH AH P','dumbest':'D AH M AH S T',"they've":'DH EY V','explodes':'IH K S P L OW D Z','heated':'HH IY T AH D'}
for s in a.say: w,_,q=s.partition('='); KNOWN[w.lower()]=q.strip('"')
tmp=tempfile.mkdtemp()+'/a.wav'; subprocess.run(['ffmpeg','-v','error','-y','-i',a.voice,'-ac','1','-ar','16000',tmp],check=True)
raw=wave.open(tmp).readframes(10**9); x=np.frombuffer(raw,np.int16).astype(float); dur=len(x)/16000
lines=[l.strip() for l in open(a.scenes) if l.strip()]; W=[w for l in lines for w in l.split()]; plain=lambda w:re.sub(r"[^a-z']",'',w.lower().replace('\u2019',"'"))
if any(not plain(w) for w in W): sys.exit('write numbers and signs as words: '+', '.join(w for w in W if not plain(w)))
d=Decoder(samprate=16000,loglevel='FATAL'); miss=sorted({plain(w) for w in W if d.lookup_word(plain(w)) is None}); need=[w for w in miss if w not in KNOWN]
if need: sys.exit('these words need a pronunciation (CMU sounds), e.g. --say '+' --say '.join('%s="..."'%w for w in need))
for w in miss: d.add_word(w,KNOWN[w],True)
def dec(s,e): d.start_utt(); d.process_raw(raw[int(s*16000)*2:int(e*16000)*2],full_utt=True); d.end_utt()
# listen freely first: does the recording really say the script?
loud=np.sqrt(np.convolve(x**2,np.ones(320)/320,'same'))[::160]; quiet=loud<32768*10**(-38/20); cuts=[0]; i=0
while i<len(quiet):
    j=i
    while j<len(quiet) and quiet[j]: j+=1
    if j-i>=24 and j<len(quiet)-20 and i>0: cuts.append((i+j)/200)
    i=j+1
heard=[]
for s,e in zip(cuts,cuts[1:]+[dur]):
    dec(s,e); h=d.hyp(); h=h.hypstr if h else ''; heard+=h.split(); print('%6.2f-%6.2f  %s'%(s,e,h))
same=sum(m.size for m in difflib.SequenceMatcher(None,[plain(w) for w in W],heard).get_matching_blocks())/len(W)
print('free listening agrees with the script on %.0f%% of the words'%(100*same)+('' if same>.7 else '  <- LOW: the recording may use other words, compare the lines above'))
d.set_align_text(' '.join(map(plain,W))); dec(0,dur); R=[(s.start_frame/100,(s.end_frame+1)/100) for s in d.seg() if s.word[0] not in '<[']
if len(R)!=len(W): sys.exit('timed %d of %d words: the script and the recording differ'%(len(R),len(W)))
w=[dict(i=i+1,word=W[i],start=round(s,2),end=round(e,2)) for i,(s,e) in enumerate(R)]; n=[len(l.split()) for l in lines]; first=[sum(n[:i]) for i in range(len(n))]
cut=[0.0]+[round((w[f-1]['end']+w[f]['start'])/2,2) for f in first[1:]]+[round(dur,2)]
sc=[dict(scene=i+1,start=cut[i],end=cut[i+1],seconds=round(cut[i+1]-cut[i],2),voice=l) for i,l in enumerate(lines)]
os.makedirs(a.out,exist_ok=True); o=lambda f:open(os.path.join(a.out,f),'w',newline='')
with o('timing.json') as f: json.dump(dict(duration=round(dur,2),words=w,scenes=sc),f,indent=1)
with o('words.csv') as f: c=csv.DictWriter(f,['i','word','start','end']); c.writeheader(); c.writerows(w)
t=lambda s:'%02d:%02d:%02d,%03d'%(s//3600,s//60%60,s%60,round(s*1000)%1000)
with o('words.srt') as f: f.write('\n'.join(f"{q['i']}\n{t(q['start'])} --> {t(q['end'])}\n{q['word']}\n" for q in w))
with o('script.txt') as f: f.write('\n'.join(lines)+'\n')
F=lambda v:','.join('%.2ff'%q for q in v)
with o('timing.hpp') as f: f.write('// Made from the voiceover. CUT = scene starts, FIRST = first word of each scene, WORD = start of every word, in seconds.\n#pragma once\nconst float CUT[%d]={%s};\nconst int FIRST[%d]={%s};\nconst float WORD[%d]={%s};\n'%(len(cut),F(cut),len(first),','.join(map(str,first)),len(w),F([q['start'] for q in w])))
print('%d words, %d scenes, %.2f s'%(len(w),len(sc),dur))
for q in sc: print('%2d  %6.2f  %.2f s  %s%s'%(q['scene'],q['start'],q['seconds'],q['voice'],'  <- over 3.2 s, split it' if q['seconds']>3.2 else ''))
