import noirsong as N
TOTAL=49.0; BPM=120; KEY=48; MUSIC_LUFS=-19
def SECTIONS():
    x=N.compose(TOTAL,KEY,[(0,7,'drift',['i','VI','iv','V'],.9),(7,13,'pulse',['i','VI','III'],.95),(13,17,'drift',['iv','V'],.9),(17,20,'pulse',['i','VII'],1.05),(20,25,'black',['i'],.8),(25,26.8,'drift',['iv'],.5),(27,39,'drop',['VI','VII','i','III'],1.0),(39,43,'after',['VI','VII'],.8),(43,49,'ember',['VI','III','I'],.95)],motif=(15,14,12,7,8,12,14,15))
    for t,d,g in((18.2,1.25,.9),(25.3,1.55,1.0)):
        r=N.rise(d,g);k=int(t*N.SR);x[k:k+len(r)]+=r[:,None]
    a,b=int(26.86*N.SR),int(27*N.SR);x[a:b]*=.05
    return x
C=[]; a=lambda t,_s,**k:C.append((t,_s,k))
a(0,'crowd',d=3,g=.8); a(.05,'click',g=1.4); a(.57,'voice',f=430,n=4,g=1.0,pan=-.3)
s=3; a(s+.2,'voice',f=430,n=4,up=.5,g=1.0,pan=-.3); a(s+1.52,'voice',f=145,n=4,g=1.2,pan=.2); a(s+2.7,'door',g=1.1); a(s+2.75,'rainL',d=1.1,g=.7)
for i in range(4): a(s+2.9+i*.25,'step',g=.8-.15*i,pan=.2)
a(s+2.9,'paper',g=.6); a(s+3.75,'door',g=.8)
s=7; a(s,'crowd',d=2,g=.6); a(s+.05,'laugh',f=300,g=.5,pan=-.4); a(s+.1,'bounce',g=.8,pan=-.4); a(s+.7,'bounce',g=.5,pan=-.5)
for i in range(3): a(s+.12+i*.16,'step',g=.9,pan=.3)
a(s+.68,'whoosh',g=.8); a(s+1.05,'sparkle',g=.6)
s=9; a(s,'rainL',d=2,g=1.0); a(s+.2,'sob',f=360,g=.6,pan=-.2); a(s+1.05,'thud',g=.35)
s=11; a(s,'crowd',d=2,g=.6); a(s+.1,'swish',g=.8); a(s+.8,'buzzer',d=.25,g=.5); a(s+.82,'swish',g=1.2,pan=.3); a(s+1.2,'bounce',g=.9,pan=.4); a(s+1.55,'bounce',g=.6,pan=.4)
s=13; a(s+.22,'voice',f=215,n=3,g=1.1,pan=-.2); a(s+1.32,'paper',g=2.0); a(s+1.42,'paper',g=1.4); a(s+1.62,'voice',f=205,n=4,g=1.2,pan=-.2)
for i in range(4): a(s+2.65+i*.24,'step',g=.8-.12*i,pan=-.4)
a(s+3.4,'heartb',g=1.0)
s=17; a(s,'crowd',d=2.9,g=1.0)
for i in range(4): a(s+.05+i*.24,'tick',g=.7)
for t in(.85,1.1,1.35,1.6): a(s+t,'step',g=.9)
a(s+.95,'bounce',g=.9); a(s+1.4,'bounce',g=.9); a(s+1.7,'whoosh',g=1.0); a(s+2.45,'impact',g=1.6)
a(s+3.0,'boom',g=1.3); a(s+3.0,'thud',g=1.4); a(s+3.05,'gasp',g=1.0); a(s+3.1,'bounce',g=.5,pan=.5); a(s+3.55,'bounce',g=.3,pan=.6)
s=21
for i in range(8): a(s+.1+i*.21,'step',g=1.1,pan=.5-.05*i)
a(s+1.35,'gasp',g=.7,pan=.2); a(s+2.05,'heartb',g=1.6); a(s+2.32,'thud',g=1.6); a(s+2.37,'voice',f=210,n=3,up=.4,g=1.1,pan=-.2); a(s+2.9,'heartb',g=1.4); a(s+3.6,'heartb',g=1.2)
s=25; a(s+.2,'heartb',g=1.2); a(s+.95,'creak',d=.5,g=.8); a(s+1.0,'heartb',g=1.4); a(s+1.98,'pop',f=150,g=1.4); a(s+2.0,'whoosh',g=1.4); a(s+2.0,'boom',g=1.0); a(s+2.05,'gasp',g=1.0); a(s+2.82,'voice',f=215,n=1,up=.6,g=1.8,pan=-.2)
s=29; a(s+.32,'voice',f=145,n=5,g=1.3,pan=.15); a(s+1.4,'sob',f=190,g=.6,pan=.2); a(s+2.02,'voice',f=130,n=2,g=1.5,pan=.15); a(s+2.5,'sob',f=300,g=.6,pan=-.2)
for i in range(4): a(33+i*1.5,'whoosh',g=1.0); a(33+i*1.5,'click',g=1.4)
a(34.5,'rainL',d=1.5,g=.7); a(36.35,'swish',g=.9); a(37.7,'paper',g=.8)
s=39; a(s+.5,'thud',g=.8); a(s+.55,'sob',f=300,g=.7,pan=-.1); a(s+1.0,'crowd',d=3,g=1.5)
s=43; a(s,'crowd',d=6,g=.8)
for i in range(6): a(s+.1+i*.333,'step',g=.7,pan=-.2)
a(s+2.5,'pop',f=170,g=1.3); a(s+2.55,'whoosh',g=1.0); a(s+2.6,'sparkle',g=1.0); a(s+3.12,'voice',f=205,n=5,g=1.3,pan=-.2); a(s+3.9,'laugh',f=170,g=.8,pan=.25); a(s+4.6,'laugh',f=230,g=.7,pan=-.2)
CUES=C
