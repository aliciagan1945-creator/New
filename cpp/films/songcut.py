# the supplied song, cut on its bars: groove from 13.70 s, build at 33.59 s, drop at 36.43 s, quiet part from 8.02 s
BAR=2.8416; BT=BAR/4; SRC='out/song.wav'
G=lambda n: 13.70+n*BAR          # bar n of the groove (bar 8 = the drop)
Q=8.02; INTRO=2.33               # quiet part (2 bars), loud intro (2 bars)
def track(parts):                # (film bar, song second, bars, gain dB)
    r=[]
    for i,(b,s,n,g) in enumerate(parts):
        last=i==len(parts)-1; t=b*BAR
        r.append((t,s,s+n*BAR+(0 if last else .02),.004 if b else .01,1.2 if last else .02,g))
    return r
LIMIT=.78                        # headroom for the AAC encoder: the song is mastered very hot
FX_LUFS=-20.5                    # the song leads, effects sit under it
