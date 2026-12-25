S=[0,1.5,6.8,9.7,11.46,15.06,19.66,24.06,27.86,31.35,34.2,38.4,47.4]
TOTAL=47.4; BPM=169; KEY=57; SECTIONS=[]
C=[]; a=lambda t,_s,**k:C.append((t,_s,k))
for i in (4,7): a(S[i]-.16,'whoosh',g=.9)
for t in (0,.35,.7,1.05): a(t,'pencil',d=.3,g=1.1)
s=S[1]; a(s+.02,'step',g=.8); a(s+.22,'step',g=.8); a(s+.4,'paper',g=1); a(s+1.6,'brush',d=.5,g=2.6); a(s+2.15,'thud',g=.7); a(s+2.25,'brush',d=.55,g=2.6); a(s+2.8,'thud',g=.6); a(s+3.05,'voice',f=140,n=7,g=1.1,pan=.3)
for t,f in ((3.1,240),(3.4,300),(3.8,260),(4.2,330)): a(s+t,'laugh',f=f,g=.75,pan=(f-270)/120)
a(s+4.68,'impact',g=.8); a(s+4.7,'paper',g=.8); a(s+4.95,'sob',f=300,g=.8)
s=S[2]; a(s+.3,'click',g=.6); a(s+1.0,'pop',f=240,g=1.5); a(s+1.55,'pop',f=320,g=1.6); a(s+1.85,'sparkle',g=1.3); a(s+1.87,'boom',g=.35); a(s+2.0,'voice',f=330,n=2,up=.8,g=.8)
s=S[3]; a(s+.12,'paper',g=.9); a(s+.3,'gasp',g=.8); a(s+.5,'sparkle',g=.6)
s=S[4]; a(s,'motor',d=1.4,f0=170,f1=190,g=.35)
for i in range(11): a(s+.05+i*.125,'tick',g=1.1)
a(s+1.6,'brush',d=.4,g=2.4); a(s+2.0,'brush',d=.45,g=2.4); a(s+2.5,'pop',f=260,g=1); a(s+2.68,'pop',f=330,g=1); a(s+2.9,'sparkle',g=1); a(s+3.0,'voice',f=300,n=2,up=.6,g=1)
s=S[5]; a(s,'rainL',d=9.0,g=.9); a(s+.5,'voice',f=300,n=4,up=.2,g=1.1,pan=-.2)
for i in range(9): a(s+.3+i*.45,'splash_step',g=.5,pan=.4-.1*i)
a(s+3.0,'sob',f=300,g=.9); a(s+3.9,'thunder',g=.5)
s=S[6]
for i in range(4): a(s+.1+i*.22,'splash_step',g=.7,pan=.4)
a(s+1.05,'paper',d=.4,g=1.8); a(s+1.05,'crack',g=.8); a(s+1.35,'thud',g=.8); a(s+1.45,'thud',g=.6); a(s+1.75,'voice',f=300,n=3,g=1,pan=-.2); a(s+2.3,'swish',g=1); a(s+2.75,'pop',f=300,g=1.2); a(s+2.78,'sparkle',g=1.1); a(s+2.9,'voice',f=420,n=2,up=.9,g=1.1,pan=.2); a(s+3.6,'bounce',g=.7)
s=S[7]; a(s,'motor',d=1.6,f0=52,f1=40,g=.3); a(s+1.35,'gasp',g=1.2); a(s+1.4,'voice',f=260,n=5,up=.6,g=1.1,pan=.3); a(s+2.1,'crowd',d=1.7,g=1.3)
for i in range(4): a(s+2.2+i*.16,'coin',g=.9)
s=S[8]; a(s,'motor',d=3.4,f0=170,f1=195,g=.35)
for i in range(26): a(s+.05+i*.125,'tick',g=.9)
for i in range(9): a(s+.35+i*.32,'pop',f=220+22*i,g=.6,pan=.3)
s=S[9]; a(s,'wind',d=2.8,g=.5); a(s+.5,'heartb',g=1.6); a(s+1.2,'heartb',g=1.7); a(s+1.9,'heartb',g=1.8); a(s+2.6,'click',g=2)
s=S[10]; a(s,'boom',g=1.2); a(s+.02,'impact',g=1.3); a(s+.03,'powerup',g=1.2); a(s+.1,'crowd',d=4.0,g=2.2); a(s+.5,'sparkle',g=1); a(s+1.2,'bbell',g=.7)
s=S[11]
for i in range(3): a(s+.05+i*.22,'step',g=.8)
a(s+1.0,'voice',f=430,n=5,up=.5,g=1.1,pan=-.1); a(s+2.75,'swish',g=.8); a(s+2.95,'gasp',g=.9); a(s+4.3,'brush',d=.45,g=2.2); a(s+4.8,'brush',d=.4,g=2.2); a(s+5.3,'pop',f=240,g=1.4); a(s+5.52,'pop',f=320,g=1.5); a(s+5.75,'sparkle',g=1.2); a(s+6.0,'voice',f=440,n=2,up=.9,g=1); a(s+6.7,'voice',f=200,n=5,g=1.1,pan=-.2); a(s+7.3,'sob',f=190,g=.8,pan=.3)
CUES=C
TRACK_SRC='out/ref_bgm.wav'; TRACK=[(0,0,34.13,.01,.01,0),(34.12,34.12,47.45,.01,.05,-1.5)]; MUSIC_LUFS=-20
