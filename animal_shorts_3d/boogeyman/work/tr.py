import sys,json,wave,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel(sys.argv[2],device='cpu',compute_type='int8',cpu_threads=2)
s,_=m.transcribe(np.frombuffer(wave.open(f'work/user/{sys.argv[1]}.wav').readframes(10**9),np.int16).astype(np.float32)/32768,language='en',word_timestamps=True,beam_size=5)
W=[]
for x in s:
    print(f'{x.start:.2f}-{x.end:.2f}',x.text)
    W+=[[w.word.strip(),round(w.start,2),round(w.end,2)] for w in x.words]
json.dump(W,open(f'work/user/{sys.argv[1]}.json','w'))
