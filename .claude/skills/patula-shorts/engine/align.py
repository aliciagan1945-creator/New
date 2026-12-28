#!/usr/bin/env python3
"""voice + script -> t.json (word timing, captions, mouth loudness) and a printed shot plan.

  python3 align.py voice.mp3 script.txt          # one spoken line per text line; blank lines are ignored
  python3 align.py --check mix.wav               # is every word still understood under the effects? (needs t.json)

Words are timed with Whisper (Groq API: GROQ_API_KEY, or a proxy that adds the key; else a local faster-whisper),
then matched to YOUR script, so captions always show the script's spelling, never Whisper's guess.
"""
import sys,json,re,os,subprocess,difflib,unicodedata,numpy as np
FPS=30
def norm(w):return re.sub(r'[^a-z0-9]','',unicodedata.normalize('NFKD',w.lower()).encode('ascii','ignore').decode())
def pcm(p,sr=16000):
    r=subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout
    return np.frombuffer(r,np.float32)
def whisper(p,lang):
    subprocess.run(['ffmpeg','-v','error','-y','-i',p,'-ac','1','-ar','16000','-b:a','64k','.align.mp3'],check=True)
    err=''
    try:
        r=subprocess.run(['curl','-s','-m','90','https://api.groq.com/openai/v1/audio/transcriptions','-H','Authorization: Bearer '+os.environ.get('GROQ_API_KEY','gsk_dummy'),'-F','file=@.align.mp3','-F','model=whisper-large-v3','-F','language='+lang,'-F','response_format=verbose_json','-F','timestamp_granularities[]=word'],capture_output=True,text=True).stdout
        j=json.loads(r)
        if j.get('words'):return[(w['word'],w['start'],w['end'])for w in j['words']]
        err=r[:200]
    except Exception as e:err=repr(e)
    finally:
        if os.path.exists('.align.mp3'):os.remove('.align.mp3')
    try:from faster_whisper import WhisperModel
    except ImportError:sys.exit(f'No transcription: Groq said {err!r} and faster-whisper is not installed (pip install faster-whisper).')
    S,_=WhisperModel('large-v3',compute_type='int8').transcribe(p,language=lang,word_timestamps=True)
    return[(w.word.strip(),w.start,w.end)for s in S for w in s.words]
def check(p,lang='tl'):
    T=[norm(w)for c in json.load(open('t.json'))['caps']for w in c['t'].split()];H=[norm(h[0])for h in whisper(p,lang)];m=difflib.SequenceMatcher(None,T,H,autojunk=False)
    print(p,f'word match {m.ratio():.2f}',[(' '.join(T[a:b]),' '.join(H[c:d]))for o,a,b,c,d in m.get_opcodes()if o!='equal'])
def main(voice,script,lang='tl'):
    lines=[l.strip() for l in open(script,encoding='utf8') if l.strip()]
    W=[dict(w=w,line=i,s=None,e=None)for i,l in enumerate(lines)for w in l.split()if norm(w)]
    H=[h for h in whisper(voice,lang)if norm(h[0])]
    x=pcm(voice);dur=len(x)/16000
    # match on characters, so "na-traffic" = "na traffic" and "Kathryn" ~ "Catherine"
    A=''.join(norm(w['w'])for w in W);B=''.join(norm(h[0])for h in H);ia=[i for i,w in enumerate(W)for _ in norm(w['w'])];tb=[]
    for t,s,e in H:
        n=len(norm(t));tb+=[(s+(e-s)*k/n,s+(e-s)*(k+1)/n)for k in range(n)]
    hit=0
    for m in difflib.SequenceMatcher(None,A,B,autojunk=False).get_matching_blocks():
        for k in range(m.size):
            w=W[ia[m.a+k]];s,e=tb[m.b+k];w['s']=s if w['s']is None else min(w['s'],s);w['e']=e if w['e']is None else max(w['e'],e);hit+=1
    miss=[w['w']for w in W if w['s']is None]
    for i,w in enumerate(W):                                   # unheard words share the gap between their neighbours
        if w['s']is None:
            j=i
            while j<len(W)and W[j]['s']is None:j+=1
            a=W[i-1]['e']if i else 0;b=W[j]['s']if j<len(W)else dur;w['s'],w['e']=a,a+(b-a)/(j-i+1)
    # env: loudness per video frame, 0..1, for the mouths
    n=int(dur*FPS);k=16000//FPS;r=np.array([np.sqrt((x[i*k:(i+1)*k]**2).mean()+1e-12)for i in range(n)]);env=np.clip(r/np.percentile(r,95),0,1)**.8
    # snap line starts to where sound really begins (Whisper is often late or early by up to 0.2 s)
    on=r>np.percentile(r,95)*.09
    # captions: 1-3 words, broken at punctuation and line ends
    caps=[];cur=[]
    def flush():
        if cur:caps.append(dict(t=' '.join(w['w']for w in cur),s=round(cur[0]['s'],3),e=round(cur[-1]['e'],3)));cur.clear()
    for i,w in enumerate(W):
        if cur and(len(cur)==3 or len(' '.join(q['w']for q in cur+[w]))>17 or w['line']!=cur[-1]['line']):flush()
        cur.append(w)
        if re.search(r'[.,!?:;…]["\')”]*$',w['w']):flush()
    flush()
    for a,b in zip(caps,caps[1:]):a['e']=round(b['s']if b['s']-a['e']<.6 else a['e']+.25,3)
    caps[-1]['e']=round(min(dur,caps[-1]['e']+.3),3)
    L=[]
    for i,l in enumerate(lines):
        q=[w for w in W if w['line']==i]
        if q:L.append(dict(i=i+1,t=l,s=round(q[0]['s'],3),e=round(q[-1]['e'],3)))
    for i,l in enumerate(L):
        f=0 if i==0 else round(l['s']*FPS)
        if i:
            lo=max(round(L[i-1]['e']*FPS)-1,0)
            g=min(f,n-1)
            if on[g]:                                          # inside speech: walk back to the silence before this line
                while g>lo and on[max(lo,g-3):g].any():g-=1
            else:                                              # in silence: walk forward to the first sound
                while g<min(n-1,f+6)and not on[g]:g+=1
            f=g
        l['f']=f
    json.dump(dict(dur=round(dur,3),caps=caps,env=[round(float(v),3)for v in env],lines=L,words=[{**w,'s':round(w['s'],3),'e':round(w['e'],3)}for w in W]),open('t.json','w'),ensure_ascii=False)
    print(f'voice {dur:.2f}s = {n} frames | script match {hit/len(A):.0%}'+(f' | NOT HEARD: {miss}'if miss else''))
    print('line  frames        secs   text')
    for a,b in zip(L,L[1:]+[None]):
        e=b['f']if b else n;print(f"{a['i']:>3}  {a['f']:>5}-{e:<5} {(e-a['f'])/FPS:>6.2f}   {a['t']}")
if __name__=='__main__':
    if len(sys.argv)<3:sys.exit(__doc__)
    if sys.argv[1]=='--check':check(sys.argv[2])
    else:main(*sys.argv[1:4])
