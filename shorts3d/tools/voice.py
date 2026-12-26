"""Makes the narration one line at a time and lays it on the 150 BPM beat.
Usage: python tools/voice.py <kokoro.onnx> <voices.bin>"""
import json, math, sys
import numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

HERE = "src/shorts/smile-detector/"
OUT = "public/smile-detector/voice.wav"
BEAT, SR, FPS = 0.4, 24000, 30
k = Kokoro(sys.argv[1], sys.argv[2])
FIX = {"comment": "Comment A, or B."}

def say(name, text):
    x, sr = k.create(FIX.get(name, text), voice="am_michael", speed=1.12, lang="en-us")
    assert sr == SR
    loud = np.where(np.abs(x) > 0.012)[0]
    return x[max(0, loud[0] - 480) : loud[-1] + 1200]

t, items, clips = 0.0, [], []
for kind, name, text, extra in json.load(open(HERE + "script.json")):
    if kind == "say":
        x = say(name, text)
        d = len(x) / SR
        items.append(dict(kind=kind, id=name, text=text, at=round(t * FPS), len=round(d * FPS)))
        clips.append((t, x))
        t = math.ceil((t + d + 0.07) / BEAT) * BEAT + extra * BEAT
    else:
        items.append(dict(kind=kind, id=name, size=text, at=round(t * FPS), len=round(extra * BEAT * FPS)))
        t += extra * BEAT
total = np.zeros(int((t + 0.4) * SR), np.float32)
for s, x in clips:
    i = int(s * SR)
    total[i : i + len(x)] += x
sf.write(OUT, total, SR)
json.dump(dict(frames=round(t * FPS), items=items), open(HERE + "timing.json", "w"), indent=1)
for i in items:
    print(f"{i['at']/FPS:6.2f} {i['len']/FPS:5.2f} {i['id']:9} {i.get('text', i.get('size'))}")
print("total", round(t, 2), "s")
