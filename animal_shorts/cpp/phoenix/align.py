# Times every word of the script in the voice file and cuts the scenes on the words. align.py voice16k.wav  (pip install pocketsphinx)
import wave,re,json,sys
from pocketsphinx import Decoder
sc=[l.split('|')[2].strip() for l in open('../../phoenix_scenes.md') if re.match(r'\| *\d+ *\|',l)];assert len(sc)==42
d=Decoder(samprate=16000,loglevel='FATAL',beam=1e-80,wbeam=1e-60,pbeam=1e-80,maxhmmpf=-1)
for w,p in {'saharan':'S AH HH EH R AH N','fireproof':'F AY ER P R UW F','fingernail':'F IH NG G ER N EY L','jellyfish':'JH EH L IY F IH SH'}.items():
    if d.lookup_word(w) is None:d.add_word(w,p,True)
toks=[(k,w) for k,l in enumerate(sc) for w in l.split()];ws=[re.sub(r"[^a-z']","",w.lower()) for _,w in toks]
print('missing',[w for w in ws if d.lookup_word(w) is None]);assert ' '.join(sc).split()==open('script.txt').read().split()
d.set_align_text(' '.join(ws));w=wave.open(sys.argv[1]);pcm=w.readframes(w.getnframes());d.start_utt();d.process_raw(pcm,full_utt=True);d.end_utt()
o=[(re.sub(r'\(\d+\)','',s.word),s.start_frame/100,(s.end_frame+1)/100) for s in d.seg() if s.word[0] not in '<[(+'];assert [x[0] for x in o]==ws,(len(o),len(ws),o[-4:])
L=[[] for _ in sc]
for (k,t),x in zip(toks,o):L[k].append([t,round(x[1],2),round(x[2],2)])
json.dump(L,open('words.json','w'));cut=[0]+[round((L[k][0][1]-.06)*30)/30 for k in range(1,42)];end=w.getnframes()/16000
open('cuts.inc','w').write(','.join('%.4ff'%c for c in cut)+'\n')
for k,l in enumerate(L):print(k+1,'%.2f'%cut[k],'len %.2f'%((cut+[end])[k+1]-cut[k]),' '.join('%s@%.2f'%(a,b) for a,b,_ in l))
