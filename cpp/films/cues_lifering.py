S=[0,1.5,6.8,9.4,11.1,15.7,20.6,23.8,27.2,30.8,33.0,39.0,42.7,49.4]
TOTAL=49.4; BPM=96; KEY=57
SECTIONS=[(0,6.8,'sad',['i','bVI','bIII','v'],.9),(6.8,11.1,'hope',['bVI','bVII'],.8),(11.1,18.0,'hope',['i','bVI','bIII','bVII'],.9),(18.9,20.6,'sad',['i'],.7),(20.6,25.1,'sad',['bVI','bIII'],.8),(25.15,33.0,'tense',['i','bVI','bVII','i'],1.1),(33.0,42.7,'epic',['i','bVI','bIII','bVII'],1.05),(42.7,49.4,'warm',['bIII','bVII','bVI','bIII'],1.1)]
C=[]; a=lambda t,_s,**k:C.append((t,_s,k))
for i in (4,5,9): a(S[i]-.16,'whoosh',g=.9)
for t in (0,.35,.7,1.05): a(t,'pencil',d=.3,g=1.1)
s=S[1]
for t in (.02,.22): a(s+t,'step',g=.8)
a(s+.4,'paper',g=1); a(s+.5,'swish',g=.8)
for t,f in ((.8,230),(1.0,310),(1.25,260),(3.1,240),(3.4,300),(3.8,260),(4.2,330)): a(s+t,'laugh',f=f,g=.75,pan=(f-270)/120)
a(s+1.9,'brush',d=.38,g=2.4); a(s+2.3,'brush',d=.38,g=2.6); a(s+1.92,'thud',g=.6); a(s+2.32,'thud',g=.7); a(s+3.05,'voice',f=235,n=5,g=1,pan=.3); a(s+4.68,'impact',g=.8); a(s+4.7,'paper',g=.8); a(s+4.95,'sob',f=300,g=.8)
s=S[2]; a(s+.2,'click',g=.6); a(s+.55,'brush',d=1.0,g=2.6); a(s+1.56,'sparkle',g=1.2); a(s+1.56,'pop',f=260,g=1); a(s+1.58,'boom',g=.35)
s=S[3]; a(s+.12,'paper',g=.9); a(s+.3,'gasp',g=.8); a(s+.5,'sparkle',g=.6)
s=S[4]; a(s+.42,'hammer',g=1.2); a(s+1.02,'hammer',g=1.2); a(s+1.85,'brush',d=.35,g=2.4); a(s+2.2,'brush',d=.35,g=2.4); a(s+2.55,'brush',d=.65,g=2.4); a(s+3.25,'sparkle',g=1); a(s+3.4,'voice',f=300,n=2,up=.6,g=1)
s=S[5]; a(s,'sea',d=4.9,g=.6); a(s,'crowd',d=2.1,g=1.4); a(s+2.1,'pop',f=180,g=1.6); a(s+2.1,'impact',g=.8); a(s+2.3,'bubbles',d=1.4,g=1.6); a(s+2.3,'creak',g=1); a(s+3.35,'splash',g=1.3); a(s+3.75,'yelp',f=520,g=.7)
for i,t in enumerate((3.4,3.6,3.85,4.1,4.4)): a(s+t,'laugh',f=220+35*i,g=.8,pan=(i-2)/3)
s=S[6]
for i in range(8): a(s+.15+i*.33,'brush',d=.3,g=1.6)
a(s+1.0,'sparkle',g=.6); a(s,'sea',d=3.2,g=.45)
s=S[7]; a(s,'rainL',d=3.4,g=.9); a(s,'motor',d=1.3,f0=38,f1=42,g=.3); a(s+1.33,'click',g=1.4); a(s+1.35,'powerup',g=1); a(s+1.4,'motor',d=2.0,f0=45,f1=95,g=.6); a(s+2.0,'voice',f=160,n=6,g=.9); a(s+2.5,'siren',d=.9,g=.8)
s=S[8]; a(s,'rainL',d=3.6,g=.8); a(s+.27,'boom',g=.7); a(s+.28,'sparkle',g=1); a(s+.95,'motor',d=2.6,f0=80,f1=130,g=.7); a(s+1.0,'whoosh',d=.5,g=1); a(s+1.55,'whoosh',d=.5,g=1); a(s+2.15,'splash',g=1.7); a(s+2.15,'impact',g=1); a(s+1.0,'siren',d=2.4,g=.6)
s=S[9]; a(s,'rainL',d=2.2,g=.8); a(s+.1,'impact',g=1); a(s+.15,'splash',g=1); a(s+.25,'voice',f=420,n=2,up=.6,g=1.2); a(s+.8,'thunder',g=.8); a(s+1.2,'crack',g=1.6); a(s+1.2,'creak',g=1.2); a(s+1.5,'voice',f=460,n=2,up=.6,g=1)
s=S[10]; a(s,'rainL',d=6,g=.7); a(s,'motor',d=1.4,f0=120,f1=50,g=.6); a(s,'sea',d=6,g=.8); a(s+1.42,'swish',g=1.4); a(s+1.55,'voice',f=210,n=3,up=.2,g=1); a(s+2.0,'impact',g=.7); a(s+2.02,'clink',g=.7)
for i in range(4): t=s+2.35+i*.88; a(t+.05,'rope',g=1); a(t+.1,'whoosh',d=.4,g=.8); a(t+.54,'thud',g=.8); a(t+.56,'voice',f=430+20*i,n=2,up=.7,g=.9,pan=-.3); a(t+.58,'pop',f=350+60*i,g=.7)
s=S[11]; a(s,'rainL',d=3.7,g=.7); a(s,'creak',d=1.2,g=1.4); a(s+.25,'voice',f=210,n=3,up=.4,g=1.2); a(s+1.0,'heartb',g=1.4); a(s+1.42,'impact',g=1.4); a(s+1.45,'gasp',g=1); a(s+1.7,'rope',g=1); a(s+1.9,'creak',d=1.0,g=1); a(s+2.2,'splash',g=1.4); a(s+2.4,'bubbles',d=1.2,g=1.6); a(s+2.5,'boom',g=.6)
s=S[12]; a(s,'sea',d=6.7,g=.35); a(s+1.1,'voice',f=235,n=5,g=.9,pan=-.3); a(s+2.5,'gasp',g=.7); a(s+3.35,'click',g=.8); a(s+3.45,'swish',g=.6); a(s+3.7,'voice',f=205,n=6,g=.95,pan=.3); a(s+4.0,'sparkle',g=.7); a(s+4.9,'sob',f=240,g=.8,pan=-.3); a(s+5.2,'crowd',d=1.4,g=.9)
CUES=C

# the reference's own track: loud under the teacher, still while the circle is drawn, first drop on the first hammer blow, second drop as the ring is thrown
TRACK_SRC='out/ref_bgm.wav'; TRACK=[(.06,0,34.13,.03,.01,0),(.06+34.12,34.12,49.40,.01,.05,-1.5)]; MUSIC_LUFS=-20
