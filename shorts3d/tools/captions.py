"""Splits the script into short captions and times them with words found by speech recognition.
Usage: python tools/captions.py <words.json>  (a list of [word, start, end])"""
import json, re, sys
HERE = "src/shorts/smile-detector/"
heard = json.load(open(sys.argv[1]))
FPS, out = 30, []
KEYS = {"sold", "gone", "nothing", "him", "smiling", "perfect", "device", "detector", "off", "teeth", "one", "horn", "funny", "problem", "seventeen", "face", "soup", "something", "back", "bear", "three", "hours", "record", "asleep", "dream", "first", "knees", "sorry", "button", "home", "fine", "smiles", "silence", "punishment", "secrets", "pizza", "a", "b", "shadow", "room"}
for it in json.load(open(HERE + "timing.json"))["items"]:
    if it["kind"] != "say": continue
    words = it["text"].split()
    a, b = it["at"] / FPS, (it["at"] + it["len"]) / FPS
    near = [w for w in heard if a - 0.45 <= w[1] < b - 0.05]
    if len(near) == len(words):
        starts = [max(a, w[1]) for w in near]
    else:
        chars = [len(w) + 1.5 for w in words]; tot = sum(chars); s = 0; starts = []
        for c in chars: starts.append(a + (b - a) * s / tot); s += c
        print("estimated:", it["id"], [w[0] for w in near])
    starts[0] = a
    if it["id"] == "comment":
        out.append(dict(at=it["at"], text="Comment A or B", key=True, end=0, stop=10**6)); continue
    groups, cur = [], []
    for i, w in enumerate(words):
        end = i == len(words) - 1 or w[-1] in ".,"
        clean = re.sub(r"[^\w']", "", w)
        key = end and clean.lower() in KEYS and not (clean.lower() == "a" and i == 0)
        if key and cur: groups.append((cur, False)); cur = []
        cur.append(i)
        if key or end or len(cur) == 3 or len(" ".join(words[j] for j in cur)) > 13:
            groups.append((cur, key)); cur = []
    for g, key in groups:
        text = " ".join(words[j] for j in g).strip(",.")
        out.append(dict(at=round(starts[g[0]] * FPS), text=text.upper() if key else text, key=key, end=0, stop=round(b * FPS) + 5))
for x, y in zip(out, out[1:] + [None]):
    x["end"] = min(x.pop("stop"), y["at"] if y else 10**6)
# A caption that would flash by too fast joins the one after it.
i = 0
while i < len(out) - 1:
    x, y = out[i], out[i + 1]
    if x["end"] - x["at"] < 8 and not x["key"] and x["end"] == y["at"]:
        out[i : i + 2] = [dict(at=x["at"], pre=(x.get("pre", "") + " " + x["text"]).strip(), text=y["text"], key=y["key"], end=y["end"])]
    else: i += 1
json.dump(out, open(HERE + "captions.json", "w"), indent=0)
print(len(out), "captions;", " | ".join((c.get("pre", "") + " " + c["text"]).strip() for c in out))
print("shortest", min(c["end"] - c["at"] for c in out), "frames")
