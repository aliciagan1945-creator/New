S=[0,3,9,12,15,21,24,27,33,39,43.5]
TOTAL=48.0; BPM=80; KEY=53
SECTIONS=[(0,9,'sad',['i','bVI','bIII'],.9),(9,15,'hope',['bVI','bVII'],1.0),(15,21,'tense',['i','bVI'],.9),(21,27,'sad',['i','bVI'],.8),(27,33,'epic',['bIII','bVII'],1.1),(33,39,'warm',['bVI','bIII'],1.1),(39,48,'epic',['bVI','bVII','bIII'],.95)]
C=[]; a=lambda t,_s,**k:C.append((t,_s,k))
a(.1,'paper',d=.3,g=.8); a(.72,'paper',d=.55,g=3.0); a(.74,'crack',g=.6); a(1.35,'swish',g=.9); a(1.9,'paper',d=.4,g=1.6); a(1.95,'thud',g=1.1); a(2.3,'sob',f=360,g=1.0)
s=S[1]; a(s+.17,'voice',f=350,n=5,up=.6,g=1.2,pan=-.3)
for t,f in ((.7,330),(1.0,400),(1.35,290),(1.8,360)): a(s+t,'laugh',f=f,g=.8,pan=-.4)
for i in range(6): a(s+1.0+i*.27,'step',g=.6,pan=.2+.1*i)
for i in range(5): a(s+2.45+i*.26,'step',g=.8,pan=-.5+.1*i)
a(s+2.5,'brush',d=.5,g=1.4); a(s+3.1,'brush',d=.5,g=1.4); a(s+3.6,'click',g=.8); a(s+4.15,'paper',g=1.4); a(s+4.85,'paper',d=.4,g=1.1); a(s+5.25,'sparkle',g=.8)
s=S[2]; a(s+.2,'paper',d=.4,g=1.2)
for t in (.85,1.4,1.95): a(s+t,'skid',d=.3,g=.55); a(s+t+.02,'paper',d=.3,g=1.4); a(s+t+.35,'pop',f=300,g=.7)
a(s+2.35,'sparkle',g=1.1)
s=S[3]
for i in range(12): a(s+.25+i*.215,'pop',f=240+18*i,g=.9,pan=(i%3-1)*.3)
for i in range(4): a(s+.2+i*.7,'swish',g=.7,pan=.5); a(s+.7+i*.7,'thud',g=.5,pan=.4)
s=S[4]; a(s+.5,'gasp',g=.6,pan=-.3); a(s+1.5,'impact',g=1.7); a(s+1.5,'thud',g=1.5); a(s+1.52,'buzzer',d=.35,g=.6); a(s+1.88,'voice',f=250,n=4,g=1.2,pan=.3); a(s+3.4,'step',g=.7); a(s+3.6,'step',g=.7); a(s+4.45,'clink',g=.7); a(s+4.47,'thud',g=1.1); a(s+4.52,'voice',f=330,n=3,g=1.2,pan=-.2); a(s+5.3,'sob',f=330,g=.9,pan=-.2)
s=S[5]
for i in range(5): a(s+.1+i*.28,'step',g=1,pan=-.3+.06*i)
a(s+1.45,'paper',d=.4,g=1.4); a(s+1.95,'gasp',g=.9); a(s+2.07,'voice',f=340,n=2,up=.7,g=1)
s=S[6]; a(s+.2,'heartb',g=1.5); a(s+.95,'heartb',g=1.6); a(s+1.2,'click',g=1.6); a(s+1.3,'creak',d=1.2,g=1.6); a(s+2.0,'riser',d=1.0,g=1.6)
s=S[7]; a(s,'boom',g=1.1); a(s+.02,'powerup',g=.9); a(s+.05,'sparkle',g=1.4)
for i in range(10): a(s+.5+i*.45,'flutter',d=.6,g=1.1,pan=(-.5,.5,0)[i%3])
a(s+1.3,'gasp',g=1.2)
for i in range(4): a(s+2.6+i*.45,'pop',f=300+60*i,g=1.2,pan=(-.4,.4)[i%2])
s=S[8]; a(s+.05,'step',g=.8,pan=.4); a(s+.25,'step',g=.8,pan=.3); a(s+.37,'voice',f=340,n=4,up=.5,g=1.1,pan=-.2); a(s+2.37,'voice',f=150,n=5,g=1.3,pan=.2); a(s+3.3,'sob',f=340,g=.8,pan=-.2)
for i in range(3): a(s+4.25+i*.12,'step',g=.7)
a(s+4.52,'thud',g=.7); a(s+4.95,'bounce',g=.9); a(s+5.2,'bounce',g=.5); a(s+4.8,'sparkle',g=.8); a(s+5.0,'heartb',g=1.2)
s=S[9]; a(s,'crowd',d=1.5,g=.5); a(s+1.5,'swish',g=1); a(s+1.5,'clink',g=1); a(s+1.55,'crowd',d=2.9,g=2.2); a(s+1.6,'sparkle',g=1.1)
s=S[10]
for i in range(3): a(s+.05+i*.16,'step',g=.9)
a(s+.95,'paper',g=1.2); a(s+1.16,'voice',f=290,n=1,up=.3,g=1.2); a(s+1.75,'paper',d=.4,g=1.2); a(s+2.36,'voice',f=290,n=6,up=.2,g=1.2); a(s+3.25,'sparkle',g=1.2); a(s+3.3,'flutter',d=.7,g=1.2); a(s+3.6,'flutter',d=.7,g=1.1); a(s+3.7,'laugh',f=430,g=.6,pan=-.3)
CUES=C
MUSIC_LUFS=-20
# supplied track, cut on its own beat (.463 s): first drop on the rip, quiet hall, big drop on the wall of birds, last drop after "WAIT."
_A,_B,_C=1.54,-9.92,-13.624
TRACK_SRC='out/drive_bgm.wav'; TRACK=[(0,_A,20.95+_A,.01,.55,0),(20.96,20.96+_B,26.70+_B,.02,.004,-4),(26.697,26.697+_B,39.03+_B,.004,.03,0),(39.01,39.01+_C,48+_C,.02,.05,0)]
