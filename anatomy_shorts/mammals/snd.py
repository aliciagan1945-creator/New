# sound effects + quiet music + voice, all synthesized here
import sys,numpy as np,subprocess
from scipy.signal import butter,sosfilt
k=int(sys.argv[1]);SR=48000
L=[l.split() for l in open(f"vo/beats_{k}.txt")];D=round(float(L[-1][1])*30)/30;sh=[float(l[0]) for l in L[:-1]];E=lambda s,i=None:sh[s] if i is None else float(L[s][i+1])
vof=sys.argv[2] if len(sys.argv)>2 else None
vo=np.frombuffer(subprocess.run(["ffmpeg","-v","error","-i",vof,"-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True).stdout,np.float32).astype(float) if vof else np.zeros(1)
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

noise=lambda d,a,b:bp(rg.normal(size=int(d*SR)),a,b)*np.hanning(int(d*SR))
for i,s in enumerate(sh[1:]):add(fx,s-.16,whoosh(.36,350+40*(i%4),2400+300*(i%3)),.17,(-1)**i*.35)
def rep(a,b,dt,f,g):
    t=a
    while t<b:add(fx,t,f(),g);t+=dt
if k==1:
    rep(.15,E(0,0),.45,pop,.35);add(fx,E(0,0),riser(.4),.3);add(fx,E(0,0)+.1,squish(),.8);add(fx,E(0,0)+.35,ding(),.22)
    add(fx,sh[1],riser(1.1),.35);add(fx,E(1,0),ding(),.22);add(fx,E(2,0),pop(620),.5);rep(sh[3]+.1,sh[4]-.2,.11,knock,.22);add(fx,E(3,0),thud(90),.5)
    add(fx,E(4,0),squish(),.7);add(fx,E(4,1),riser(E(4,2)-E(4,1)),.35);add(fx,E(4,2),ding(1568),.3)
    rep(sh[5]+.1,sh[6],.21,lambda:pop(700+300*rg.random()),.22);[add(fx,E(6,0)+.25+.12*i,pop(380+80*i),.5) for i in range(4)];add(fx,E(6,1),ding(1318),.32)
    add(fx,E(7,0),thud(52,.6),1);add(fx,E(7,0),squish(),.6);add(fx,E(8,0),squish(),.6);add(fx,E(8,1),riser(.75),.35);add(fx,E(8,1)+.75,thud(80),.5)
    rep(sh[9]+.05,sh[10]-.1,.131,lambda:noise(.09,900,5200),.55);add(fx,E(10,0),riser(.7),.35);add(fx,E(10,0)+.75,ding(1760),.3)
    rep(sh[11],sh[12],.8,lambda:ding(2093,.5),.10);rep(sh[12],sh[13],.075,tick,.45);add(fx,E(12,0),riser(.9),.3);add(fx,E(12,0)+1,ding(),.3)
    add(fx,sh[13]+.1,shimmer(1.3),.55);add(fx,sh[14],shimmer(1.2),.45);rep(sh[15],E(15,0)-.2,.15,lambda:knock(520),.20);rep(E(15,0)+.1,E(15,1)-.2,.5,tick,.9);add(fx,E(15,0),ding(1046,1.2),.3);rep(E(15,1),sh[16]-.1,.15,lambda:knock(520),.20);add(fx,E(15,1),pop(500),.5)
    rep(sh[16]+.4,E(16,1),.2,lambda:pop(360+200*rg.random()),.45);add(fx,E(16,1),squish(),.6);add(fx,E(16,1)+.1,ding(1568),.25)
if k==2:
    growl=lambda d:(lambda t:np.tanh(4*np.sin(2*np.pi*(62*t+3*np.sin(t*9)))*(.6+.4*np.sin(2*np.pi*27*t)))*np.sin(np.pi*t/d)**.6*.5+bp(rg.normal(size=len(t)),180,900)*np.sin(np.pi*t/d)*.8)(T(d))
    wind=lambda d:bp(rg.normal(size=int(d*SR)),250,900)*np.hanning(int(d*SR))
    snore=lambda:noise(.8,120,420)
    rep(.2,E(0,0)-.8,1.5,snore,.7);add(fx,E(0,0)+.1,growl(1.3),.9);add(fx,sh[1],riser(1.1),.35);add(fx,E(1,0),ding(),.22);add(fx,sh[2],wind(sh[3]-sh[2]+.3),.5)
    rep(E(3,0),sh[4]-.3,.2,lambda:pop(300+200*rg.random()),.45);add(fx,E(3,1),riser(1.0),.35);add(fx,E(3,1)+1.1,ding(1568),.3);add(fx,sh[4],wind(sh[5]-sh[4]+.3),.5);add(fx,E(5,0),thud(70,.5),.9);add(fx,E(5,0),squish(),.5);add(fx,E(6,0),whoosh(.35,900,6000),.5);add(fx,E(6,0)+.1,ding(2093,.5),.25)
    rep(sh[7]+.1,sh[8]-.1,.37,lambda:thud(62,.3),.6);rep(sh[7]+.15,sh[8]-.1,.37,lambda:noise(.25,500,3500),.5);rep(sh[8]+.2,E(8,0),1.5,snore,.6);add(fx,E(8,0),(lambda t:np.sin(2*np.pi*(500*t-150*t*t))*np.exp(-t*2))(T(1.1)),.25)
    # heart beats follow the picture
    ph=0;last=-1;t0=sh[9];e1=E(9,1)
    for n in range(int((sh[10]-t0)*200)):
        t=n/200;s=np.clip((t-(e1-t0)+.6)/1.2,0,1);s=s*s*(3-2*s) if True else s;bpm=40+(8-40)*s;ph+=bpm/60/200
        if int(ph-.10+1)!=last:last=int(ph-.10+1);last and add(fx,t0+t,thud(50,.5),1.2);last and add(fx,t0+t+.2,thud(44,.45),.9)
    rep(sh[10],sh[11]-.1,.18,tick,.7);add(fx,E(10,0),pop(420),.6);rep(sh[11]+.2,sh[12]-.2,.3,lambda:pop(800+300*rg.random()),.16);add(fx,E(11,0),whoosh(.5),.4);add(fx,E(11,1)+.5,ding(1318),.32)
    for i in range(3):add(fx,E(12,i),pop(420),.5);add(fx,E(12,i)+.3,buzz(.22),.5)
    add(fx,E(13,0),(lambda t:np.sin(2*np.pi*(420*t-110*t*t))*np.exp(-t*2))(T(1.1)),.3);add(fx,E(14,0),growl(1.0),.9);add(fx,sh[15]+.1,shimmer(1.3),.55);add(fx,sh[16],shimmer(1.2),.4);add(fx,sh[16]+.6,growl(1.0),.7);rep(sh[17]+.1,E(17,0),1.5,snore,.7);add(fx,E(17,1),pop(640),.6)
# music: soft plucked pattern, new key and tempo for each film
root={1:55,2:48}[k];bpm={1:116,2:88}[k];ch={1:[(0,4,7),(-3,0,4),(5,9,12),(-5,-1,2)],2:[(0,3,7),(-4,0,3),(-2,2,5),(-5,-1,2)]}[k]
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
v=np.zeros(N);v[:min(N,len(vo))]=vo[:N];act=np.abs(v)>.02;vr=r(v[act]) if act.any() else 1;v*=.16/vr
env=np.convolve(np.abs(v),np.ones(4800)/4800,"same");duck=1-.45*np.clip(env/.06,0,1)
mu*=(.16*10**(-19/20))/r(mu)*duck[:,None];fx*=1;fr=np.percentile(np.abs(fx).max(1),99.7);fx*=(.30/fr)
fx*=(1-.30*np.clip(env/.06,0,1))[:,None];mix=v[:,None]+mu+fx;fo=int(.5*SR);mu[-fo:]*=np.linspace(1,0,fo)[:,None];mix=v[:,None]+mu+fx
mix=np.tanh(mix*1.15)/1.15
subprocess.run(["ffmpeg","-v","error","-y","-f","f32le","-ar",str(SR),"-ac","2","-i","-","-af",f"loudnorm=I={-14 if vof else -20}:TP=-1.5:LRA=11,aresample=48000",f"a{k}.wav"],input=mix.astype(np.float32).tobytes())
db=lambda x:20*np.log10(r(x));print(k,"voice %.1f music %.1f fx %.1f dB"%(db(v[act]) if act.any() else -99,db(mu),db(fx)))
