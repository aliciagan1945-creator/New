# sound: voice up front, quiet comic music (plucked strings, tuba, claps) and effects placed on the shots
import numpy as np,wave,subprocess
SR=48000;END=54.6;N=int(END*SR);rng=np.random.default_rng(5);fx=np.zeros((N,2));mu=np.zeros((N,2))
T=lambda d:np.arange(int(d*SR))/SR
def filt(x,lo=0,hi=1e9):
    f=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/SR);return np.fft.irfft(f/(1+(lo/np.maximum(q,1))**4)/(1+(q/hi)**4),len(x))
def nz(d,lo,hi):x=filt(rng.normal(size=int(d*SR)),lo,hi);return x/(np.abs(x).max()+1e-9)
def env(x,a=.02,r=.1):e=np.ones(len(x));A=max(1,int(a*SR));B=max(1,int(r*SR));e[:A]=np.linspace(0,1,A);e[-B:]*=np.linspace(1,0,B);return x*e
def put(x,t,g=1,pan=0,b=None):
    b=fx if b is None else b;i=int(t*SR)
    if i>=N:return
    x=x[:N-i];b[i:i+len(x),0]+=x*g*(1-max(0,pan));b[i:i+len(x),1]+=x*g*(1+min(0,pan))
def whoosh(d,lo=300,hi=2500):return nz(d,lo,hi)*np.sin(np.pi*T(d)/d)**2
def pop(f=500):t=T(.09);return np.sin(2*np.pi*(f*t+f*5*t*t))*np.exp(-t*38)
def boing(d=.55,f=170):t=T(d);return env(np.sin(2*np.pi*f*t+5*np.sin(2*np.pi*11*t)*np.exp(-t*3))*np.exp(-t*5),.004,.1)
def squeak(d=.16,f=700,up=1.6):t=T(d);ph=np.cumsum(f*(1+(up-1)*t/d)*(1+.05*np.sin(t*260)))/SR;return env(np.sin(2*np.pi*ph)+.4*np.sin(4*np.pi*ph),.01,.05)*.6
def thud(d=.4,f=75):t=T(d);return np.sin(2*np.pi*(f*t-30*t*t))*np.exp(-t*11)+nz(d,60,500)*np.exp(-t*22)*.5
def clank(f=700,d=.4):t=T(d);return sum(np.sin(2*np.pi*f*m*t+m)*np.exp(-t*k)*a for m,a,k in[(1,.5,12),(1.51,.4,16),(2.32,.35,22),(3.77,.25,34)])*.7+nz(d,1500,9000)*np.exp(-t*90)*.4
def ting():t=T(.9);return sum(np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,k in[(2637,5),(3951,7),(5274,9)])/3
def horn(d=.28,f=370):t=T(d);return env(sum(np.sin(2*np.pi*f*m*k*t)/k for m in(1,1.26) for k in(1,2,3,4,5))/5,.012,.04)
def engine(d,f=44):t=T(d);ph=np.cumsum(f*(1+.08*np.sin(t*2.6)))/SR;x=sum(np.sin(2*np.pi*ph*k+k*k)/k**.8 for k in range(1,9))/3+nz(d,60,400)*.5*(.6+.4*np.sin(2*np.pi*ph));return env(filt(x,40,900),.06,.08)
def moo(d=1.15):
    t=T(d);u=t/d;f=np.interp(u,[0,.15,.55,1],[118,150,158,104])*(1+.012*np.sin(t*34));ph=np.cumsum(f)/SR;x=sum(np.sin(2*np.pi*ph*k)/k**.7 for k in range(1,18));a=filt(x,150,480)+.5*filt(x,560,900)*np.interp(u,[0,.25,.6,1],[0,1,.9,.1]);a+=nz(d,200,900)*.12;return env(a/np.abs(a).max(),.09,.3)
def step(g=1):t=T(.11);return (nz(.11,90,1300)*np.exp(-t*48)+np.sin(2*np.pi*85*t)*np.exp(-t*40)*.5)*g
def scratch():t=T(.34);return env(nz(.34,500,6000)*(.4+.6*np.abs(np.sin(t*2*np.pi*(6+30*t)))),.005,.08)
def crowd(d,lo=250,hi=2400):t=T(d);return env(nz(d,lo,hi)*(.6+.4*np.sin(t*17+np.sin(t*5)*3)),.12,.25)
def snore(d=.8):t=T(d);return env(filt(np.sign(np.sin(2*np.pi*np.cumsum(62+18*t/d)/SR))*(.6+.4*np.sin(t*150)),80,700),.25,.3)
def cricket(d):t=T(d);return env(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*27*t)>0)*(np.sin(2*np.pi*1.6*t)>.1)*.5,.05,.05)
def click():t=T(.05);return np.sin(2*np.pi*2100*t)*np.exp(-t*150)*.7+nz(.05,2000,9000)*np.exp(-t*220)*.6
# --- effects on the picture
put(engine(1.32),0,.42);put(horn(.16),.10,.20);put(horn(.30),.32,.20)
for a,b,g in[(1.32,8.18,.15),(9.32,11.0,.15),(14.22,20.22,.15),(20.22,21.32,.22),(27.2,29.76,.12),(30.82,35.2,.12),(48.4,51.2,.36)]:put(engine(b-a,46+3*np.sin(a)),a,g)
put(whoosh(.45),2.45,.30);put(squeak(.12,500,1.3),2.75,.10)
put(boing(.5,200),5.12,.20)
for i in range(5):put(pop(420+60*i),6.2+i*.07,.13,(i-2)*.2)
for i in range(6):put(squeak(.15,620+40*i,1.5),7.24+i*.075,.20,(i-3)*.2)
put(scratch(),8.16,.36);put(thud(.6,70),8.40,.6);put(whoosh(.25,600,5000),8.18,.3)
for i in range(4):put(pop(300),9.8+i*.09+.0,.07)
for i in range(9):put(pop(360+55*i),11.06+i*.095,.30,((i*5)%9-4)*.12)
put(whoosh(.2,900,6000),12.88,.18)
for i in range(3):put(pop(600+130*i),13.14+i*.10,.24)
put(whoosh(.3),14.22,.18);put(squeak(.24,560,1.5),14.94,.28);put(squeak(.24,640,1.6),15.34,.28)
for i,k in enumerate((16.62,16.95,17.28)):put(squeak(.22,580+90*i,1.6),k,.30);put(thud(.15,120),k+.18,.25)
put(whoosh(.35,300,2200),18.08,.35);put(thud(.5,70),18.46,.75);put(boing(.7,150),18.48,.34);put(horn(.35,340),18.60,.15)
put(whoosh(.35),20.24,.3);put(clank(520,.3),20.5,.13);put(whoosh(.2),21.32,.16)
put(crowd(3.2),21.4,.10)
for i in range(6):put(step(),23.4+i*.21,.35,(i%2-.5)*.4)
put(click(),23.62,.55);put(pop(700),23.62,.3)
for k in(24.80,25.02,25.13,25.36,25.60):put(clank(rng.uniform(420,640),.4),k,.27,rng.uniform(-.3,.3))
put(moo(),26.32,.52);
for i in range(4):put(thud(.2,60),26.0+i*.22,.4)
for i in range(9):put(thud(.18,150),27.3+i*.26,.34,(i%2-.5)*.5)
for i in range(4):put(squeak(.2,900,.75),27.45+i*.55,.12)
put(whoosh(.2,900,5000),29.76,.14);put(ting(),30.30,.30)
put(whoosh(.2),30.82,.14);put(boing(.5,200),34.17,.20)
put(cricket(3.5),35.2,.05)
for i in range(6):
    for q in range(4):put(step(),35.25+i*.42+q*.03,.30,(q-1.5)*.4)
for i in range(6):put(step(),37.68+i*.17,.6,-.1)
put(crowd(1.0,300,1800),37.68,.12);put(cricket(1),37.7,.04)
put(snore(.42),38.70,.35)
for i in range(10):put(pop(330+45*i),38.84+(i//2)*.17+(i%2)*.07,.34,(-1)**i*.45)
for i in range(4):put(pop(480+60*i),40.30+(3-i)*.06,.30,-.5);put(pop(480+60*i),41.22+i*.06,.30,.5)
put(whoosh(.35),40.2,.14);put(whoosh(.35),41.05,.14)
t=T(1.6);put(env(np.sin(2*np.pi*92*t)*.5+np.sin(2*np.pi*97.5*t)*.5+nz(1.6,80,300)*.25,.8,.2),42.45,.34)
put(squeak(.10,900,1.2),42.66,.12);x=T(.6);put(env(sum(np.sign(np.sin(2*np.pi*f*x)) for f in(311,330,466))*np.exp(-x*3)/3,.004,.2),43.38,.13)
for i in range(8):put(whoosh(.16,400,2600),44.16+((i*3)%8)*.028,.14,((i*3)%8-4)*.12)
t=T(4.2);put(env(np.sin(2*np.pi*73*t)*.5+np.sin(2*np.pi*77.6*t)*.4,.3,.3),44.2,.26)
for i in range(4):put(squeak(.12,500,1.4),47.18+i*.06,.14,(-1)**i*.5)
put(boing(.9,150),47.40,.42);put(pop(240),47.38,.5)
put(horn(.15),48.42,.20);put(horn(.15),48.62,.20);put(horn(.4),48.82,.18);put(crowd(2.8,400,3000),48.4,.16);put(moo(.9),50.0,.22,.1)
for i in range(6):put(step(),49.9+i*.2,.42,-.3)
put(whoosh(.2),51.2,.15);put(pop(800),51.40,.2)
put(crowd(1.9,500,3600),52.72,.24);put(click(),52.98,.55);put(ting(),52.98,.14);put(horn(.14),53.75,.18);put(horn(.14),53.93,.18);put(horn(.36),54.12,.18)
# --- music: 126 bpm plucked tune in G, dark and slow in step three
def pluck(f,d=.45,b=.5):
    n=int(SR/f);buf=filt(rng.uniform(-1,1,n),0,4500);L=int(d*SR);o=np.zeros(L)
    from numpy import concatenate
    reps=L//n+1;cur=buf;ch=[]
    for _ in range(reps):ch.append(cur);cur=.994*(b*cur+(1-b)*np.roll(cur,1))
    return env(concatenate(ch)[:L],.002,.08)
def tuba(f,d=.24):t=T(d);return env(sum(np.sin(2*np.pi*f*k*t)/k**1.6 for k in(1,2,3,4)),.015,.08)
def clap():t=T(.09);return nz(.09,900,5000)*np.exp(-t*55)
hz=lambda m:440*2**((m-69)/12);B=60/126
ch=[(43,[67,71,74]),(43,[67,71,74]),(48,[67,72,76]),(50,[66,69,74])];mel=[74,None,76,74,71,None,67,None,74,76,79,None,78,76,74,None,76,None,79,76,72,None,76,None,74,72,71,69,66,None,69,None]
def bright(a,b,g=1):
    k=0;t=a
    while t<b-.05:
        bar=int(k//4)%4;r,c=ch[bar];bt=k%4
        if bt in(0,2):put(tuba(hz(r-(5 if bt==2 else 0))),t,.34*g,0,mu)
        else:
            for m in c:put(pluck(hz(m),.22),t,.13*g,.25,mu)
            put(clap(),t,.05*g,-.2,mu)
        for q in(0,1):
            m=mel[(int(k)*2+q)%32]
            if m and t+q*B/2<b-.05:put(pluck(hz(m+12),.34),t+q*B/2,.17*g,-.3,mu)
        k+=1;t+=B
bright(0,8.14);bright(9.35,29.7);bright(30.85,35.15,.8);bright(48.4,54.4,1.15)
for i,k in enumerate(np.arange(35.25,43.3,.46)):put(pluck(hz([55,58,62,61][i%4]),.5),k,.20,(-1)**i*.3,mu);(i%2==0) and put(tuba(hz([31,31,30,30][(i//2)%4]),.4),k,.32,0,mu)
# --- mix: music and effects duck under the voice
raw=subprocess.run(['ffmpeg','-v','error','-i','au/vo.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout
vo=np.frombuffer(raw,'<f4').astype(float);v=np.zeros(N);v[:min(N,len(vo))]=vo[:N]
def rms(x):return np.sqrt(np.mean(x[np.abs(x)>.01]**2))
v*=.142/rms(v);e=np.convolve(np.abs(v),np.ones(4800)/4800,'same');duck=1/(1+np.clip(e/.06,0,1.6)*.75)
fx=np.tanh(fx*.9);mu=np.tanh(mu)
g_mu=.34;g_fx=.72;mix=v[:,None]+fx*g_fx*duck[:,None]**.6+mu*g_mu*duck[:,None]
mix[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))[:,None]
sp=v!=0;print('voice/fx/music rms dB',[round(20*np.log10(np.sqrt(np.mean(x**2))+1e-9),1) for x in(v,fx*g_fx*duck[:,None]**.6,mu*g_mu*duck[:,None])])
mix=np.tanh(mix*1.05)/np.tanh(1.05);p=np.abs(mix).max();mix*=min(1,.93/p);print('peak',p)
w=wave.open('mix.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(SR);w.writeframes((mix*32767).astype('<i2').tobytes());w.close()
