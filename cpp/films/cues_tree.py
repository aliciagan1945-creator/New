B=8/3; S=[0,B,3*B,3.5*B,4*B,4.5*B,5*B,7*B,9*B,11*B,13*B,15*B]
TOTAL=46.6667; BPM=90; KEY=55
SECTIONS=[(0,3*B,'sad',['i','bVI','bIII'],.9),(3*B,5*B,'hope',['bVI','bVII'],.95),(5*B,7*B,'tense',['i','bVI'],.9),(7*B,9*B,'hope',['bIII','bVII'],1.1),(9*B,11*B,'tense',['i','bVI'],1.2),(11*B,13*B,'epic',['bVI','bVII'],1.1),(13*B,TOTAL,'warm',['bIII','bVII','bVI','bIII'],1.1)]
C=[]; a=lambda t,_s,**k:C.append((t,_s,k))
a(.05,'sparkle',g=.4); a(.55,'whoosh',g=.8); a(.70,'impact',g=1.5); a(.71,'crack',g=.9); a(1.35,'swish',g=.6); a(1.58,'whoosh',g=.7); a(1.72,'thud',g=1.6); a(2.1,'swish',g=.6)
s=S[1]
for i in range(5): a(s+.05+i*.24,'step',g=.7,pan=.4-.08*i)
a(s+1.32,'voice',f=125,n=6,g=1.2,pan=.3); a(s+1.6,'laugh',f=150,g=.4,pan=.4)
for i in range(4): a(s+3.2+i*.3,'step',g=.5,pan=.3+.15*i)
a(s+3.57,'voice',f=430,n=4,up=.5,g=1.1,pan=-.2)
def water(t,d):
    a(t,'bubbles',d=d,g=1.0); a(t,'sizzle',d=d,g=.9)
water(s+3.1,1.8); a(s+4.5,'sparkle',g=.9)
s=S[2]; water(s+.05,1.1); a(s+.1,'pop',f=300,g=.8)
s=S[3]; a(s,'wind',d=1.33,g=1.5); a(s+.3,'rope',g=.8)
s=S[4]; a(s,'wind',d=1.33,g=1.2); a(s+.3,'swish',g=.7); a(s+.7,'swish',g=.6)
s=S[5]; water(s+.05,1.2); a(s+.2,'sparkle',g=.6)
s=S[6]; a(s,'motor',d=5.3,f0=42,f1=38,g=.7); a(s+.45,'brush',d=.25,g=2.4); a(s+.72,'brush',d=.25,g=2.4); a(s+.78,'voice',f=160,n=4,up=.2,g=1.2,pan=.3)
for i in range(4): a(s+1.36+i*.1,'step',g=.8,pan=-.3)
a(s+1.75,'impact',g=1); a(s+1.76,'skid',d=.3,g=.4); a(s+1.92,'voice',f=330,n=3,g=1.3)
for i in range(7): a(s+3.0+i*.16,'step',g=.6,pan=-.4)
a(s+3.95,'horn',g=.5,pan=.4); a(s+4.0,'crowd',d=1.3,g=1.1)
s=S[7]; water(s,1.2); a(s+.1,'powerup',g=.5); a(s+.2,'creak',d=.7,g=.6); a(s+1.6,'creak',d=.7,g=.6); a(s+2.4,'pop',f=280,g=.9); a(s+2.7,'laugh',f=380,g=.7,pan=.4); a(s+3.8,'laugh',f=400,g=.6,pan=.4); a(s+3.2,'sparkle',g=.8)
s=S[8]; a(s,'rainL',d=10.7,g=1); a(s,'sea',d=10.7,g=1.3); a(s,'wind',d=5.3,g=1); a(s+.3,'thunder',g=1.2); a(s+1.02,'voice',f=170,n=5,up=.4,g=1.4); a(s+2.7,'thunder',g=1.3); a(s+2.72,'splash',g=1.1); a(s+3.9,'gasp',g=1.1); a(s+4.1,'thunder',g=1); a(s+4.3,'bubbles',d=1,g=1.2)
s=S[9]; a(s+.35,'thud',g=1.4); a(s+.36,'crack',g=1); a(s+.4,'creak',d=.7,g=1.1); a(s+1.02,'voice',f=250,n=2,up=.6,g=1.5,pan=.2); a(s+2.0,'impact',g=1.2); a(s+2.0,'clink',g=1); a(s+2.02,'boom',g=.6); a(s+2.8,'rope',g=1); a(s+3.5,'splash',g=.9); a(s+3.9,'crowd',d=1.4,g=1.6,pan=.4)
s=S[10]
for i in range(6): a(s+.2+i*.8,'tick',g=.5)
a(s+.38,'voice',f=140,n=4,g=1.1,pan=.3); a(s+1.7,'sob',f=170,g=.6,pan=.3); a(s+2.52,'voice',f=235,n=6,g=1.1,pan=-.3); a(s+2.6,'step',g=.5); a(s+4.2,'voice',f=225,n=2,g=1,pan=-.3); a(s+4.5,'sparkle',g=.8)
s=S[11]; water(s,1.8)
for i in range(5): a(s+.95+i*.24,'step',g=.6,pan=-.4+.05*i)
a(s+2.1,'swish',g=.8); a(s+2.2,'voice',f=145,n=4,up=.3,g=1.3,pan=.1); a(s+2.3,'yelp',f=560,g=.5,pan=-.3); a(s+4.1,'voice',f=430,n=2,up=.8,g=.9,pan=-.3); a(s+4.4,'sparkle',g=1); a(s+5.2,'bbell',g=.4)
CUES=C
MUSIC_LUFS=-20
# supplied track, cut on its own beat (.463 s): first drop on the stomp, second on "NOT TODAY", third drop on the rescue at 29.33
_A,_B=1.56,-12.253
TRACK_SRC='out/drive_bgm.wav'; TRACK=[(0,_A,23.79+_A,.01,.04,0),(23.76,23.76+_B,46.667+_B,.02,.05,0)]
