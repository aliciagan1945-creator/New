# sound effects + quiet music + voice, all synthesized here
import sys,numpy as np,subprocess
from scipy.signal import butter,sosfilt
k=int(sys.argv[1]);SR=48000
VO={7:"08428299",10:"0891615c",2:"927c6a61"}[k];D={7:1634,10:1619,2:1502}[k]/30
U="/root/.claude/uploads/20514523-0ffe-5fcb-b48f-557955dd9531/"
import glob
p=[f for f in glob.glob(U+"*ElevenLabs*.mp3") if VO in f][0]
vo=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",p,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).astype(float)
N=int(D*SR);fx=np.zeros((N,2));mu=np.zeros((N,2));rg=np.random.default_rng(k)
def bp(x,a,b,o=2):return sosfilt(butter(o,[a/(SR/2),min(b,SR/2-100)/(SR/2)],"band",output="sos"),x)
def add(dst,t,x,g=1,pan=0):
    i=int(t*SR);x=np.asarray(x);
    if i<0 or i>=N:return
    n=min(len(x),N-i);dst[i:i+n,0]+=x[:n]*g*np.sqrt((1-pan)/2+.0)*1.2;dst[i:i+n,1]+=x[:n]*g*np.sqrt((1+pan)/2)*1.2
T=lambda d:np.arange(int(d*SR))/SR
def whoosh(d=.45,a=300,b=2600):
    t=T(d);n=rg.normal(size=len(t));out=np.zeros(len(t));B=8
    for i in range(B):
        f=a*(b/a)**(i/(B-1));w=np.exp(-((t/d-(i+.5)/B)*5)**2);out+=bp(n,f*.7,f*1.5)*w
    return out*np.sin(np.pi*t/d)**.8*1.4
def thud(f=70,d=.35):t=T(d);return np.sin(2*np.pi*(f*t+f*.6*(1-np.exp(-t*30))/30*3))*np.exp(-t*11)+bp(rg.normal(size=len(t)),200,1400)*np.exp(-t*45)*.6
def knock(f=900):t=T(.09);return (np.sin(2*np.pi*f*t)*np.exp(-t*70)+.7*np.sin(2*np.pi*f*1.63*t)*np.exp(-t*95)+bp(rg.normal(size=len(t)),700,4500)*np.exp(-t*160)*1.2)
def pop(f=420):t=T(.12);return np.sin(2*np.pi*(f*t+f*3*t*t))*np.exp(-t*32)
def ding(f=1318,d=1.0):t=T(d);return sum(a*np.sin(2*np.pi*f*m*t)*np.exp(-t*q) for m,a,q in((1,1,4),(2.76,.4,7),(5.4,.2,12)))
def riser(d=1.2):t=T(d);u=t/d;return (bp(rg.normal(size=len(t)),900,6000)*u**2*.5+np.sin(2*np.pi*(180*t+260*t*t/d))*u**1.5*.25)*np.minimum(1,(d-t)*30)
def shimmer(d=1.4):
    x=np.zeros(int(d*SR))
    for i in range(16):
        q=ding([1046,1318,1568,2093,2637][i%5]*(1+(i>9)),.5);j=int(i*d/20*SR);n=min(len(q),len(x)-j);x[j:j+n]+=q[:n]*.18
    return x
def squish():t=T(.3);return bp(rg.normal(size=len(t)),250,1300)*np.exp(-((t-.08)/.06)**2)+np.sin(2*np.pi*(160*t+120*np.sin(t*40)/40))*np.exp(-t*14)*.4
def buzz(d=.35):t=T(d);return np.tanh(3*np.sin(2*np.pi*118*t))*.35*np.minimum(1,(d-t)*25)
def bell(d):t=T(d);return ding(2093,d)*.0+sum(np.sin(2*np.pi*f*t) for f in(2100,3170,4230))*.22*(.5+.5*np.sign(np.sin(2*np.pi*14*t)))*np.minimum(1,(d-t)*20)
def tick():t=T(.03);return bp(rg.normal(size=len(t)),2500,7000)*np.exp(-t*220)
def flap():t=T(.22);return bp(rg.normal(size=len(t)),120,900)*np.sin(np.pi*t/.22)**2
def crack():
    x=np.zeros(int(1.2*SR))
    for i in range(12):
        q=knock(260+rg.random()*300);j=int(rg.random()**1.5*.8*SR);x[j:j+len(q)]+=q*(.4+.6*rg.random())
    return x
sh=[float(l) for l in open(f"shots_{k}.txt")]
for i,s in enumerate(sh[1:]):add(fx,s-.16,whoosh(.36,350+40*(i%4),2400+300*(i%3)),.17,(-1)**i*.35)
if k==7:
    for i in range(4):add(fx,.1+i*.62,flap(),.7)
    add(fx,2.8,riser(1.5),.35);add(fx,4.3,ding(),.22)
    for i in range(8):add(fx,5+i*.27,flap(),.4)
    add(fx,7.0,thud(60,.5),.8);add(fx,7.0,crack(),.4);add(fx,9.8,riser(1.4),.30);add(fx,11.75,ding(1568),.25);add(fx,13.9,pop(300),.5);add(fx,14.0,whoosh(.6),.3)
    add(fx,17.8,pop(500),.35);add(fx,17.75,bp(rg.normal(size=int(.6*SR)),2500,8000)*np.hanning(int(.6*SR)),.12);add(fx,20.9,ding(1760,.6),.2);add(fx,21.5,whoosh(.7,500,5000),.35);add(fx,24.0,thud(90),.6);add(fx,26.3,riser(.95),.3);add(fx,27.25,ding(2093,.6),.25);add(fx,28.9,riser(.9),.28);add(fx,29.8,thud(110),.4)
    add(fx,32.75,shimmer(1.5),.55);add(fx,35.67,whoosh(.35,300,4500),.6);add(fx,35.7,thud(75),.5);add(fx,37.2,shimmer(1.2),.4)
    for i in range(5):add(fx,37.4+i*.55,flap(),.6)
    add(fx,40.4,pop(380),.4);add(fx,41.4,ding(1175),.22)
    for i in range(14):add(fx,44.8+i*.1,tick(),.35)
    add(fx,46.3,ding(880,1.4),.22)
    for i in range(3):add(fx,48.7+i*.55,crack(),.35);add(fx,49.75+i*.55,thud(48,.6),.7)
    add(fx,52.7,shimmer(1.6),.6)
if k==10:
    for i in range(19):add(fx,.05+i/8+.05,knock(820+30*(i%3)),.5)
    add(fx,2.7,riser(1.25),.35);add(fx,3.95,ding(),.22)
    for i in range(27):add(fx,4.95+i/9+.045,knock(860+25*(i%4)),.42)
    for i in range(8):add(fx,8.34+(i+.4)/2.2,knock(600),.5);add(fx,8.34+(i+.4)/2.2,thud(65),.6)
    for i in range(8):add(fx,12.95+i*.16,ding(1568*(1.0+.12*(i%3)),.4),.09)
    add(fx,15.4,squish(),.7);add(fx,16.74,buzz(),.55);add(fx,16.74,thud(80),.5)
    for i in range(2):add(fx,18.3+i*1.2,squish(),.7)
    add(fx,20.6,riser(.8),.3);add(fx,21.4,ding(1046,.8),.3)
    for i in range(4):add(fx,21.67+(i+.4)/2.3,knock(700),.7);add(fx,21.67+(i+.4)/2.3,ding(700,.35),.25)
    add(fx,25.45,pop(700),.6);add(fx,25.5,squish(),.4)
    for q in(1.86,2.63,3.13):add(fx,26.16+q,thud(58,.45),.9)
    add(fx,28.4,ding(1568,.7),.28);add(fx,31.0,squish(),.35);add(fx,33.85,whoosh(1.1,250,1500),.35);add(fx,35.0,squish(),.9);add(fx,35.9,squish(),.6);add(fx,37.9,riser(1.4),.3);add(fx,39.3,ding(1318,.7),.28)
    for i in range(9):add(fx,40.75+i*.14,bp(rg.normal(size=int(.12*SR)),900,5000)*np.hanning(int(.12*SR)),.35)
    add(fx,43.4,pop(350),.5);add(fx,43.9,thud(120),.5);add(fx,45.65,shimmer(1.4),.55);add(fx,47.3,shimmer(1),.35)
    for i in range(9):add(fx,48.05+i/8+.05,knock(840),.45)
    add(fx,49.85,pop(500),.35)
    for i in range(4):add(fx,52.62+(i+.4)/3.2,knock(780),.6)
if k==2:
    add(fx,.0,bell(.95),.5);add(fx,1.45,(lambda t:np.sin(2*np.pi*(500*t-180*t*t))*np.exp(-t*3))(T(.7)),.25);add(fx,2.9,riser(1.25),.35);add(fx,4.15,ding(),.22)
    for a in(1.55,5.2,40.0,45.4,46.7):
        for i in range(3):add(fx,a+i*.28,ding(990+i*110,.4),.10)
    for i in range(7):add(fx,7.8+i*.55,thud(70+4*i,.3),.4)
    for i in range(7):add(fx,13.1+i*.17,ding(1568*(1+.12*(i%3)),.4),.09)
    add(fx,15.4,pop(320),.45);add(fx,16.1,bp(rg.normal(size=int(.3*SR)),300,900)*np.hanning(int(.3*SR)),.3);add(fx,16.42,thud(85),1.0);add(fx,18.4,squish(),.7);add(fx,20.1,squish(),.8);add(fx,21.1,ding(1175,.6),.2);add(fx,23.2,pop(640),.6)
    add(fx,25.8,crack(),.45);add(fx,28.7,shimmer(1.3),.55);add(fx,31.2,crack(),.4);add(fx,32.3,(lambda t:np.sin(2*np.pi*(330*t-90*t*t))*np.exp(-t*3))(T(.9)),.25)
    n=int(3.6*SR);t=np.arange(n)/SR;add(fx,33.2,np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*22*t)>0)*(np.sin(2*np.pi*1.4*t)>.1)*np.hanning(n)**.3,.035)
    for i in range(9):add(fx,37.7+i*.2,tick(),.9)
    add(fx,37.65,ding(1318,.8),.25);add(fx,43.0,shimmer(1.5),.55);add(fx,44.7,shimmer(1.1),.4);add(fx,48.0,whoosh(1.0,250,1800),.65);add(fx,49.1,thud(100),.35)
# music: soft plucked pattern, new key and tempo for each film
root={7:50,10:55,2:53}[k];bpm={7:92,10:112,2:104}[k];ch={7:[(0,3,7),(-4,0,3),(-2,2,5),(-5,-1,2)],10:[(0,4,7),(5,9,12),(-3,0,4),(-5,-1,2)],2:[(0,4,7),(-3,0,4),(5,9,12),(-5,-1,2)]}[k]
hz=lambda m:440*2**((m-69)/12);b=60/bpm;t0=0;i=0
def pluck(f,d=.6):t=T(d);return (np.sin(2*np.pi*f*t)+.45*np.sin(4*np.pi*f*t)*np.exp(-t*6)+.2*np.sin(6*np.pi*f*t)*np.exp(-t*12))*np.exp(-t*6)*np.minimum(1,t*400)
def pad(f,d):t=T(d);return sum(np.sin(2*np.pi*f*q*t+q) for q in(1,1.003,.997))*np.sin(np.pi*t/d)**.6*.33
while t0<D:
    c=ch[(i//8)%4];s=i%8
    if s==0:
        for m in c:add(mu,t0,pad(hz(root+m+12),b*4.2),.12)
        add(mu,t0,pluck(hz(root+c[0]-12),1.2),.55)
    if s==4:add(mu,t0,pluck(hz(root+c[0]-12),.8),.35)
    m=[c[0],c[2],c[1]+12,c[2],c[0]+12,c[2],c[1]+12,c[1]][s];add(mu,t0,pluck(hz(root+m+12)),.20 if s%2 else .28,.3*(-1)**s)
    if s%2:add(mu,t0,tick(),.10)
    if s in(0,5):add(mu,t0,thud(55,.25),.28)
    t0+=b/2;i+=1
r=lambda x:np.sqrt(np.mean(x**2)+1e-12)
v=np.zeros(N);v[:min(N,len(vo))]=vo[:N];act=np.abs(v)>.02;vr=r(v[act]);v*=.16/vr
env=np.convolve(np.abs(v),np.ones(4800)/4800,"same");duck=1-.45*np.clip(env/.06,0,1)
mu*=(.16*10**(-19/20))/r(mu)*duck[:,None];fx*=1;fr=np.percentile(np.abs(fx).max(1),99.7);fx*=(.30/fr)
fx*=(1-.30*np.clip(env/.06,0,1))[:,None];mix=v[:,None]+mu+fx;fo=int(.5*SR);mu[-fo:]*=np.linspace(1,0,fo)[:,None];mix=v[:,None]+mu+fx
mix=np.tanh(mix*1.15)/1.15
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-af","loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000",f"a{k}.wav"],input=mix.astype(np.float32).tobytes())
db=lambda x:20*np.log10(r(x));print(k,"voice %.1f music %.1f fx %.1f dB"%(db(v[act]),db(mu),db(fx)))
