import sys,json,glob,numpy as np
from faster_whisper import WhisperModel
m=WhisperModel("small",device="cpu",compute_type="int8",cpu_threads=4)
for f in sorted(glob.glob("*.raw")):
    a=np.fromfile(f,dtype=np.int16).astype(np.float32)/32768
    s,i=m.transcribe(a,language="tl",word_timestamps=True,beam_size=5)
    w=[(x.word.strip(),round(float(x.start),2),round(float(x.end),2)) for g in s for x in g.words]
    json.dump(w,open(f[:8]+".json","w"),ensure_ascii=False)
    print(f[:8],len(w),len(a)/16000,flush=True);print(" ".join(f"{a}@{b}" for a,b,c in w),flush=True)
