from songcut import *
B=[4,4,6,6,4,6,2,4,4,4,4,4,4,4,4,4,4,8]; S=[sum(B[:i])*BT for i in range(len(B)+1)]
TOTAL=S[-1]; BPM=84.46; KEY=53; SECTIONS=[]
C=[]; a=lambda t,_s,**k:C.append((t,_s,k))
a(.14,'voice',f=360,n=4,up=.5,g=1.1,pan=-.3); a(1.75,'voice',f=250,n=1,up=-.1,g=1.1,pan=.2)
s=S[1]; a(s+.05,'creak',d=.5,g=.5,pan=.4); a(s+.6,'voice',f=250,n=3,up=-.2,g=.9)
for i,(k,x) in enumerate(((2,'truck'),(3,'car'),(5,'fire'))):
    s=S[k]; hit=s+2.13; a(s,'swish',g=.8); a(s+.22,'pop',f=300,g=.6)
    if x=='truck': a(s+.1,'horn',d=.5,g=.55,pan=-.4); a(s+.95,'horn',d=.9,g=.9,pan=-.3); a(s+1.15,'skid',d=1.0,g=1.0,pan=-.2)
    if x=='car': a(s+.1,'wind',d=4.1,g=.6); a(s+.3,'skid',d=.9,g=.7,pan=-.4); a(s+1.2,'skid',d=.9,g=1.0)
    if x=='car':
        for j in range(4): a(hit+.25+j*.42,'creak',d=.4,g=.8,pan=.2)
        for j in range(4): a(hit+.3+j*.21,'click',g=.7,pan=.3)
    if x=='fire': a(s,'sizzle',d=4.2,g=1.2); a(s+1.05,'crack',g=1.2); a(s+1.2,'riser',d=.9,g=.7)
    a(hit,'impact',g=1.2); a(hit+.02,'gasp',g=1.0); a(hit+.05,'sparkle',g=.6); a(hit+.7,'heartb',g=1.2); a(hit+1.4,'heartb',g=.9)
s=S[4]; a(s+.14,'voice',f=170,n=4,up=-.3,g=1.3,pan=-.2)
for i in range(4): a(s+1.8+i*.27,'step',g=.9,pan=-.3-.12*i)
s=S[6]; a(s+.62,'brush',d=.4,g=1.0); a(s+.66,'boom',g=.8)
s=S[7]
for i in range(4): a(s+.1+i*.33,'step',g=.9,pan=-.4+.1*i)
a(s+1.6,'creak',d=.6,g=.6)
s=S[8]; a(s+.3,'cloth' if False else 'paper',d=.3,g=.5); a(s+1.75,'tick',g=.8); a(s+1.95,'sparkle',g=.7); a(s+1.7,'riser',d=1.1,g=1.0)
for k in (9,10,11): a(S[k],'whoosh',d=.5,g=.8); a(S[k]+BT,'boom',g=1.3); a(S[k]+BT,'impact',g=1.1); a(S[k]+BT+.03,'sparkle',g=1.1)
a(S[9]+.05,'skid',d=.6,g=.6); a(S[10]+.05,'skid',d=.6,g=.6); a(S[11],'sizzle',d=2.8,g=1.0); a(S[10],'wind',d=2.8,g=.5)
s=S[12]; a(s+.5,'thud',g=1.1); a(s+1.35,'sparkle',g=1.0); a(s+1.8,'sob',f=170,g=1.0)
s=S[13]; a(s,'whoosh',d=1.4,g=.9); a(s+.5,'powerup',g=.5); a(s,'wind',d=2.8,g=.6)
s=S[14]; a(s+.5,'heartb',g=1.1); a(s+1.5,'heartb',g=1.1); a(s+1.7,'sparkle',g=1.0); a(s+2.4,'heartb',g=1.0)
s=S[15]
for i in range(4): a(s+i*BT,'bell' if False else 'sparkle',g=.5+.12*i)
s=S[16]; a(s,'boom',g=.7); a(s+.38,'voice',f=430,n=6,up=.5,g=1.2,pan=.2); a(s+1.2,'sparkle',g=.8)
s=S[17]; a(s,'boom',g=1.2); a(s+.03,'sparkle',g=1.2); a(s+1.25,'sparkle',g=.6); a(s+2.3,'sparkle',g=.6)
CUES=C; MUSIC_LUFS=-17
TRACK_SRC=SRC; TRACK=track([(0,INTRO,2,0),(2,G(0),13,0),(15,Q,2,6),(17,G(8),3,0)])
