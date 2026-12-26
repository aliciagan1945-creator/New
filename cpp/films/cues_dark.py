import noirsong as N, numpy as np
TOTAL=48.0; BPM=120; KEY=50; MUSIC_LUFS=-19
def SECTIONS():
    x=N.compose(TOTAL,KEY,[(0,3,'black',['i'],.8),(3,10,'drift',['i','VI','iv','V'],.95),(10,14,'pulse',['i','VI'],1.0),(14,18,'drift',['iv','i'],.85),(18,22,'pulse',['VI','V'],.95),(22,24.1,'pulse',['i'],.9),(25.2,28.7,'drift',['iv','i'],.65),(30,38,'drop',['i','VI','III','VII'],1.0),(38,43,'after',['VI','VII','i'],.75),(43,48,'ember',['VI','III','i'],.95)])
    for t,d,g in((13,1,.5),(28.5,1.5,1.1)):
        r=N.rise(d,g);k=int(t*N.SR);x[k:k+len(r)]+=r[:,None]
    a,b=int(29.86*N.SR),int(30*N.SR);x[a:b]*=.05   # breath before the drop
    return x
C=[]; a=lambda t,_s,**k:C.append((t,_s,k))
a(0,'wind',d=3,g=.7); a(.05,'creak',d=.5,g=.9); a(.35,'gasp',g=.5); a(.62,'click',g=1.8); a(1.42,'swish',g=.6); a(1.5,'pop',f=240,g=.6); a(1.74,'voice',f=420,n=3,g=.9,pan=-.3)
s=3; a(s,'motor',d=4,f0=46,f1=48,g=.8); a(s+.32,'voice',f=250,n=6,up=.5,g=1.2,pan=.2)
for t,f in((.5,330),(.9,290),(1.35,360),(1.8,310)): a(s+t,'laugh',f=f,g=.7,pan=.4*(-1)**int(t*10))
a(s+2.55,'swish',g=.9); a(s+2.95,'crack',g=1.6); a(s+2.95,'thud',g=1.0); a(s+2.98,'clink',g=1.2); a(s+3.3,'gasp',g=.7,pan=-.2)
s=7; a(s+.3,'clink',g=.4); a(s+1.25,'click',g=1.6); a(s+1.27,'buzzer',d=.12,g=.25); a(s+1.5,'sparkle',g=1.0)
s=10
for i in range(3): a(s+.1+i*.3,'step',g=.9)
a(s+1,'wind',d=1,g=1); a(s+1.2,'step',g=.7); a(s+1.6,'step',g=.7); a(s+2.1,'skid',d=.3,g=.4); a(s+2.5,'skid',d=.3,g=.4); a(s+3.44,'clink',g=1.0); a(s+3.45,'thud',g=.6); a(s+3.5,'sparkle',g=.7)
s=14; a(s,'wind',d=4,g=.9); a(s+.75,'boom',g=1.6); a(s+.76,'thunder',g=1.2)
for i in range(8): a(s+1.1+i*.13,'click',g=.6,pan=-.6)
a(s+2.07,'voice',f=135,n=6,g=1.3,pan=.3)
s=18
for i in range(3): a(s+.05+i*.24,'step',g=.9)
a(s+.57,'voice',f=300,n=4,up=.5,g=1.0,pan=-.3); a(s+1.4,'heartb',g=1.4); a(s+1.97,'voice',f=165,n=1,g=1.5); a(s+2.1,'heartb',g=1.5); a(s+2.55,'click',g=1.9)
for i in range(4): a(s+2.9+i*.28,'step',g=.8-.1*i,pan=.2)
s=22
for i in range(5): a(s+.05+i*.3,'step',g=.8)
a(s+1.5,'thunder',g=1.1)
for i in range(6): a(s+1.75+i*.09,'thud',g=1.0,pan=-.3+.1*i)
a(s+2.15,'click',g=1.2); a(s+2.3,'gasp',g=1.0); a(s+2.75,'thud',g=.4); a(s+2.95,'thud',g=.5); a(s+3.15,'click',g=1.8); a(s+3.17,'sparkle',g=.5)
s=26
for i in range(3): a(s+.1+i*.752,'clink',g=1.3,pan=-.3)
a(s+.98,'voice',f=150,n=4,g=1.2,pan=-.1); a(s+2.75,'click',g=1.0); a(s+3.45,'crack',g=1.0,pan=-.5); a(s+3.7,'crack',g=1.2,pan=-.5)
s=30; a(s,'impact',g=1.8); a(s,'boom',g=1.2)
for i in range(6): a(s+.1+i*.1,'thud',g=.9,pan=-.4+.15*i)
a(s+1.08,'voice',f=150,n=4,up=.2,g=1.3); a(s+3.2,'clink',g=.4); a(s+3.2,'thud',g=.7)
s=34; a(s,'thunder',g=1.0); a(s+2.3,'thunder',g=1.2)
for i in range(16): a(s+.05+i*.24,'step',g=.8,pan=.3*(-1)**i)
for t in(.9,2.3,3.0): a(s+t,'impact',g=.8,pan=-.5)
a(s+3.4,'whoosh',g=1.2)
s=38; a(s,'wind',d=5,g=.8); a(s+.2,'crowd',d=2.2,g=.6); a(s+.48,'voice',f=150,n=6,up=.4,g=1.2,pan=.2); a(s+2.68,'voice',f=165,n=3,g=1.3,pan=-.2)
s=43; a(s+.18,'voice',f=440,n=4,up=.3,g=1.0,pan=-.3); a(s+2.0,'click',g=1.8); a(s+2.15,'sparkle',g=1.2); a(s+2.58,'voice',f=150,n=7,g=1.2,pan=.2)
CUES=[q for q in C if q]
