S=[0,4.46,7.7,11.0,15.6,18.3,21.2,24.35,27.2,31.5,38.1,40.5]
TOTAL=46.5; BPM=169; KEY=57; SECTIONS=[]
C=[]; a=lambda t,_s,**k:C.append((t,_s,k))
s=0; a(.1,'splash',g=.5); a(.3,'clink',g=.7); a(.6,'splash',g=.6); a(.9,'swish',g=.7); a(1.15,'clink',g=.6); a(1.42,'voice',f=430,n=4,up=.6,g=1.1,pan=.3); a(2.97,'voice',f=235,n=4,g=1.1,pan=-.2); a(3.5,'clink',g=.5); a(4.1,'clink',g=.5)
s=S[1]; a(s+.05,'clink',g=.7); a(s+.1,'voice',f=430,n=2,up=.9,g=.9,pan=.3); a(s+1.0,'whoosh',g=.6); a(s+1.18,'voice',f=400,n=4,up=.6,g=1,pan=.3); a(s+2.17,'voice',f=230,n=4,g=1.1,pan=-.2)
s=S[2]; a(s+.12,'voice',f=350,n=4,up=.4,g=1.3,pan=.3); a(s+1.0,'thud',g=.9); a(s+1.0,'skid',d=.3,g=.5); a(s+1.05,'splash',g=.9); a(s+1.12,'gasp',g=.6,pan=-.3)
for i in range(5): a(s+1.8+i*.26,'step',g=.9,pan=.1+.15*i)
a(s+3.0,'door',g=.8)
s=S[3]; a(s+.1,'creak',d=.8,g=.9)
for t in (1.0,2.6): a(s+t,'clink',g=.55)
a(s+2.0,'clink',g=.4); a(s+3.3,'gasp',g=1,pan=.4); a(s+3.75,'sob',f=230,g=.9,pan=-.2)
s=S[4]
for t in (.85,1.85): a(s+t,'coin',g=1.6); a(s+t+.02,'clink',g=.9)
s=S[5]; a(s+.1,'heartb',g=1.3); a(s+.4,'sob',f=330,g=1.1); a(s+.95,'heartb',g=1.4); a(s+1.8,'heartb',g=1.4); a(s+2.0,'sob',f=330,g=.8)
s=S[6]; a(s,'bubbles',d=3.1,g=1)
for i in range(9): a(s+.2+i*.32,'clink',g=.6,pan=-.3)
for i in range(3): a(s+.98+i*.8,'coin',g=.9,pan=.4)
s=S[7]
for i in range(6): a(s+.1+i*.31,'step',g=.8)
a(s+.32,'voice',f=300,n=5,g=1,pan=-.1); a(s+2.2,'heartb',g=1.6); a(s+2.62,'click',g=1.8)
s=S[8]; a(s,'boom',g=1); a(s+.02,'powerup',g=1.1); a(s+.05,'crowd',d=4.1,g=2.2); a(s+.1,'sparkle',g=1.2); a(s+.4,'gasp',g=1.2); a(s+1.0,'bbell',g=.7)
s=S[9]; a(s+.65,'clink',g=.8); a(s,'crowd',d=6.4,g=.35); a(s+1.32,'voice',f=215,n=4,g=1.1,pan=.3); a(s+1.4,'swish',g=.5); a(s+3.15,'swish',g=.5); a(s+3.27,'voice',f=300,n=1,g=1.2,pan=-.3); a(s+3.85,'voice',f=280,n=2,g=1.2,pan=-.3); a(s+4.2,'sob',f=215,g=1,pan=.3); a(s+5.3,'clink',g=.5)
s=S[10]; a(s+.3,'thud',g=.5); a(s+.5,'heartb',g=1.3); a(s+.6,'sob',f=220,g=.7); a(s+1.2,'sparkle',g=.8); a(s+1.35,'heartb',g=1.3)
s=S[11]; a(s,'wind',d=6,g=.7); a(s+.4,'voice',f=440,n=3,up=.6,g=.9,pan=-.2); a(s+1.6,'voice',f=235,n=2,up=.5,g=.9,pan=.3)
for i in range(8): a(s+2.1+i*.32,'step',g=.55,pan=-.1+.05*i)
a(s+4.7,'bbell',g=.9); a(s+4.75,'voice',f=440,n=2,up=.9,g=.9); a(s+5.0,'sparkle',g=1)
CUES=C
TRACK_SRC='out/ref_bgm.wav'; TRACK=[(0,7.0,34.13,.05,.01,0),(27.12,34.12,53.55,.01,.05,-1.5)]; MUSIC_LUFS=-20
