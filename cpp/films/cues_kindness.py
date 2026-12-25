TOTAL=57.033; BPM=94.7; KEY=60; F=1/30
S=[0,5.1,7.633,12.7,17.8,20.333,22.867,27.933,33.0,34.267,37.433,39.333,44.4,46.933,50.733]
SECTIONS=[(0,7.633,'hope',['I','V','vi','IV'],.9),(7.633,17.8,'hope',['vi','IV','I','V'],1),(17.8,27.933,'epic',['I','V','vi','IV'],.8),(27.933,33.0,'tense',['vi','IV'],1),(33.6,36.1,'sad',['vi'],.6),(36.17,39.333,'tense',['IV','V'],1.1),(39.333,44.4,'tense',['vi','V'],1.25),(44.4,50.733,'epic',['I','V','vi','IV'],1.1),(50.733,57.033,'warm',['I','IV','V','I'],1.15)]
C=[]; a=lambda t,_s,**k:C.append((t,_s,k))
def steps(t0,t1,p,n='step',g=.7):
    t=t0
    while t<t1: a(t,n,g=g); t+=p
for i in (1,2,3,4,5,6,7): a(S[i]-.16,'whoosh',g=.9)
# diner
a(0,'rainL',d=5.1,g=1.3); a(.33,'thunder',g=.6); steps(.1,1.45,.23,'splash_step',.6); a(.12,'pop',f=300,g=.8); a(1.75,'swish',g=.9); a(2.35,'voice',f=130,n=4,g=.7,pan=.3); a(3.25,'voice',f=215,n=2,up=.4,g=.8,pan=-.3); a(2.4,'sparkle',g=.5)
s=S[1]; a(s,'bubbles',d=2.4,g=1); a(s+.05,'thud',g=.8); a(s+.2,'thud',g=.9); a(s+.38,'impact',g=.8); a(s+.4,'splash',g=.6); a(s+1.0,'swish'); a(s+1.45,'voice',f=420,n=2,up=.8,g=.9,pan=-.3); a(s+1.5,'sparkle',g=.8)
s=S[2]; a(s,'rainL',d=5.0,g=1); steps(s+.1,s+1.6,.25,'splash_step',.55); a(s+1.75,'swish',g=.8); a(s+2.5,'pop',g=.7); a(s+2.6,'voice',f=215,n=2,g=.8,pan=-.3); a(s+2.8,'sparkle',g=.6); steps(s+3.6,s+5,.25,'splash_step',.5); a(s+4.15,'voice',f=180,n=2,g=.7,pan=.3)
for i in range(16): C.append((s+i*.317,'pluck' if False else 'click',dict(g=.15)))
s=S[3]; a(s,'sea',d=5.1,g=.7); a(s,'motor',d=2.1,f0=45,f1=75,g=.35); a(s+.15,'voice',f=330,n=3,up=.3,g=1,pan=-.4); steps(s+.8,s+2,.16,'step',.8); a(s+2.05,'thud',g=1); a(s+2.05,'skid',d=1.3,g=.9); a(s+3.35,'impact',g=1); a(s+3.36,'crack',g=.6)
for k,t in enumerate((.3,1.0,1.7,2.5,3.9,4.4)): a(s+t,'yelp',f=800+90*(k%3),g=.8,pan=.2)
a(s+3.75,'voice',f=215,n=2,up=.3,g=.9)
s=S[4]; a(s,'motor',d=.95,f0=40,f1=120,g=.5); a(s+.75,'click',g=1); a(s+.92,'powerup',g=.9); a(s+.95,'crowd',d=1.6,g=1.3); a(s+1.0,'bubbles',d=.6,g=.7); a(s+1.3,'bbell',g=.5)
s=S[5]; a(s+.95,'horn',d=.42,g=.9); a(s+1.5,'horn',d=.26,g=.7); a(s+1.38,'voice',f=215,n=2,g=.9); steps(s+.1,s+2.4,.38,'click',.35)
s=S[6]
for t in (0,.42,.84): a(s+t+.05,'bounce',g=.9)
a(s+1.05,'voice',f=215,n=2,up=.4,g=.9,pan=-.2); a(s+1.25,'swish'); a(s+1.6,'step'); 
for t in (.17,1.17,2.17): a(s+t,'tick',g=1)
a(s+1.95,'swish',g=.8); steps(s+2.45,s+2.95,.16,'step',.8); a(s+3.14,'impact',g=1.1); a(s+3.17,'buzzer',g=.7); a(s+3.2,'crowd',d=1.9,g=2.2); a(s+3.75,'bounce',g=.7); a(s+4.27,'bounce',g=.5)
s=S[7]; a(s,'rainL',d=5.1,g=1.1); a(s+.27,'thunder',g=1.2); a(s,'wind',d=5.1,g=.9); a(s+.4,'yelp',f=950,g=1,pan=.4); a(s+.9,'yelp',f=1000,g=1,pan=.4); a(s+1.55,'voice',f=330,n=3,up=.4,g=1,pan=-.3); steps(s+1.2,s+2.6,.17,'step',.9)
for t in (2.65,2.95,3.6,4.5): a(s+t,'creak',g=1)
a(s+2.95,'thunder',g=.8); a(s+3.3,'voice',f=215,n=2,up=.3,g=1); a(s+4.1,'swish'); a(s+4.6,'bark',g=.7)
s=S[8]; a(s,'creak',g=1.2); a(s+.28,'crack',g=1.5); a(s+.3,'impact',g=1); a(s+.4,'gasp',g=1); a(s+.45,'sweep' if False else 'swish',g=.8); a(s,'rainL',d=.5,g=1)
s=S[9]; a(s,'wind',d=1.9,g=1.4); 
for t in (.1,.75,1.3): a(s+t,'heartb',g=1.2)
a(s+1.5,'swish',g=1); a(s+1.9,'impact',g=1.5); a(s+1.9,'boom',g=.8); a(s+2.0,'rope',g=1); a(s+1.95,'rainL',d=3.1,g=1); a(s+2.35,'voice',f=180,n=2,up=.3,g=1)
s=S[10]
for t in (.35,.75,1.15): a(s+t,'skid',d=.18,g=1); a(s+t+.02,'creak',d=.4,g=1)
a(s+.1,'voice',f=185,n=3,up=.5,g=1); a(s+.8,'thunder',g=.7)
s=S[11]; a(s,'rainL',d=5.1,g=.9)
for i in range(7): a(s+.25+i*.36,'step',g=.8); a(s+.25+(i+.8)*.36,'thud',g=.8)
a(s+.3,'voice',f=320,n=2,up=.3,g=1); a(s+1.3,'thunder',g=.8)
for i in range(3): t=s+3.17+i*.6333; a(t-.05,'voice',f=230,n=1,g=1.2); a(t-.05,'voice',f=150,n=1,g=1); a(t-.05,'voice',f=330,n=1,g=.9); a(t,'impact',g=.6+.2*i); a(t,'creak',d=.35,g=.8)
s=S[12]; a(s,'whoosh',d=1.1,g=1.2); a(s+.05,'thunder',g=.6); a(s+1.25,'impact',g=1.2); a(s+1.3,'crowd',d=2.2,g=1.8); a(s+1.7,'bark',g=.8); a(s,'rainL',d=2.2,g=.7)
s=S[13]; a(s+.15,'voice',f=180,n=1,up=.5,g=.9); a(s+1.28,'whoosh',d=.2,g=1); a(s+1.32,'pop',f=200,g=1.2); a(s+1.35,'sparkle',g=1); a(s+1.75,'voice',f=215,n=2,up=.4,g=1); a(s+2.4,'riser',d=1.4,g=.7)
s=S[14]; a(s+.9,'crowd',d=1.8,g=1.1); a(s+1.05,'pop',f=300,g=1); a(s+1.1,'sparkle',g=.9); a(s+3.15,'pop',f=350,g=1); a(s+3.2,'sparkle',g=.8); a(s+2.0,'bark',g=.6); a(s+4.6,'yelp',g=.5)
CUES=C

# the user's track: a quiet intro, the drop on the first cut, the intro again for the lonely moment, the second drop on the climax, its own ending on the last scene
_D=8.6780; _L=11.36642
TRACK=[(0,_D-5.1,_D+.004,.12,.004,4),(5.1,_D,_D+2*_L,.002,.012,0),(5.1+2*_L-.012,_D-.012,_D+33.0-5.1-2*_L+.15,.012,.30,0),(33.70,_D-5.633,_D+.004,.10,.004,5),(39.333,_D+_L,37.06,.002,.05,0)]
MUSIC_LUFS=-20
