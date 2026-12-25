S=[0,1.5,6.8,9.7,11.46,15.1,20.3,24.3,28.5,31.35,34.7,40.7,42.9,46.1,53.5]
TOTAL=53.5; BPM=169; KEY=57; SECTIONS=[]
C=[]; a=lambda t,_s,**k:C.append((t,_s,k))
for i in (4,5,7): a(S[i]-.16,'whoosh',g=.9)
for t in (0,.35,.7,1.05): a(t,'pencil',d=.3,g=1.1)
s=S[1]; a(s+.02,'step',g=.8); a(s+.22,'step',g=.8); a(s+.4,'paper',g=1); a(s+1.6,'brush',d=.5,g=2.6); a(s+2.15,'thud',g=.7); a(s+2.25,'brush',d=.55,g=2.6); a(s+2.8,'thud',g=.6); a(s+3.1,'voice',f=150,n=5,g=1.1,pan=.3)
for t,f in ((3.1,240),(3.4,300),(3.8,260),(4.2,330)): a(s+t,'laugh',f=f,g=.75,pan=(f-270)/120)
a(s+4.68,'impact',g=.8); a(s+4.7,'paper',g=.8); a(s+4.95,'sob',f=300,g=.8)
s=S[2]; a(s+.2,'click',g=.6); a(s+.5,'pencil',d=.45,g=1.5); a(s+.95,'pencil',d=.45,g=1.5); a(s+1.4,'pencil',d=.5,g=1.5); a(s+2.05,'sparkle',g=1.2); a(s+2.05,'pop',f=260,g=1); a(s+2.07,'boom',g=.35)
s=S[3]; a(s+.12,'paper',g=.9); a(s+.3,'gasp',g=.8); a(s+.5,'sparkle',g=.6)
s=S[4]; a(s+.3,'hammer',g=1.2); a(s+.8,'hammer',g=1.2); a(s+1.3,'brush',d=.5,g=2.4); a(s+1.95,'brush',d=.55,g=2.4); a(s+2.6,'sparkle',g=1); a(s+2.75,'voice',f=300,n=2,up=.6,g=1)
s=S[5]; a(s,'wind',d=5.2,g=.6); a(s,'crowd',d=1.7,g=1.3); a(s,'skid',d=2.4,g=.7); a(s+1.65,'crack',g=1.5); a(s+1.7,'yelp',f=520,g=.9); a(s+2.55,'impact',g=1.3); a(s+2.56,'splash',g=.8); a(s+3.05,'pop',f=240,g=1)
for i,t in enumerate((3.2,3.45,3.7,4.0,4.4,4.7)): a(s+t,'laugh',f=220+32*i,g=.85,pan=(i-2.5)/3)
s=S[6]; a(s+.05,'sizzle',d=2.0,g=2.2); a(s+.05,'motor',d=2.0,f0=210,f1=230,g=.35); a(s+2.6,'thud',g=.5); a(s+2.8,'gasp',g=.35); a(s+3.5,'gasp',g=.3); a(s+.0,'wind',d=4,g=.3)
s=S[7]; a(s,'crowd',d=4.2,g=1.4); a(s+.1,'jet',d=1.7,g=.9); a(s+1.35,'impact',g=1); a(s+1.36,'click',g=1.2); a(s+1.75,'voice',f=230,n=2,up=.7,g=1); a(s+1.4,'bbell',g=.7)
s=S[8]
for i in range(7): a(s+.1+i*.36,'step',g=1.1)
a(s,'crowd',d=2.85,g=.7); a(s+.7,'heartb',g=1.2); a(s+1.6,'heartb',g=1.4)
s=S[9]; a(s,'crowd',d=3.3,g=.7); a(s,'horn',d=.22,g=.8); a(s+.95,'horn',d=.22,g=.8); a(s+1.05,'click',g=1); a(s+1.9,'horn',d=.22,g=.8); a(s+2.85,'horn',d=.6,g=1.3); a(s+2.85,'impact',g=1.4); a(s+2.87,'boom',g=1); a(s+2.9,'jet',d=.9,g=1.6)
s=S[10]; a(s,'jet',d=6,f0=500,f1=2600,g=1.1); a(s,'crowd',d=6,g=.9)
for t in (.95,1.95,2.85,3.8,4.5,4.85): a(s+t-.1,'swish',g=1.6,pan=.5 if int(t*10)%2 else -.5); a(s+t-.05,'whoosh',d=.35,g=1)
a(s+3.15,'skid',d=1.2,g=1); a(s+4.9,'powerup',g=.9)
s=S[11]; a(s,'jet',d=2.2,f0=900,f1=2800,g=1.1); a(s+.3,'whoosh',d=.5,g=1.1); a(s,'crowd',d=2.2,g=1)
s=S[12]; a(s,'jet',d=.9,f0=1500,f1=500,g=1.2); a(s+.75,'impact',g=1.4); a(s+.76,'boom',g=.8); a(s+.7,'crowd',d=2.6,g=2.4); a(s+1.1,'bbell',g=.9); a(s+1.05,'voice',f=230,n=2,up=.8,g=1)
s=S[13]
for t,f in ((0,250),(.25,320),(.5,280)): a(s+t,'laugh',f=f,g=.6)
a(s+.4,'door',g=.8)
for i in range(4): a(s+.45+i*.36,'step',g=1)
a(s+2.4,'voice',f=205,n=5,up=.3,g=1,pan=.2); a(s+3.95,'voice',f=205,n=3,g=1.1,pan=.2); a(s+5.2,'swish',g=.8); a(s+5.5,'click',g=1.2); a(s+5.52,'sparkle',g=1); a(s+5.6,'crowd',d=1.8,g=1)
CUES=C
# the reference's own track, in step with it: still while 3-2-1 is written, first drop on the workshop, second drop on the zero
TRACK_SRC='out/ref_bgm.wav'; TRACK=[(0,0,34.13,.01,.01,0),(34.12,34.12,53.55,.01,.05,-1.5)]; MUSIC_LUFS=-20
