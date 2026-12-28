# Sound kit: weather beds, synthesized effects, the user's sfx_library and the final mix. No music in here on purpose.
# An episode's sfx.py does: from sfxkit import *; start(seconds) ... bed()/add()/lib() ... finish('voice.mp3')
import numpy as np,soundfile as sf,subprocess,os
from scipy.signal import butter,sosfilt
sr=48000;rng=np.random.default_rng(7);HERE=os.path.dirname(os.path.abspath(__file__));out=None;T=N=0
def start(seconds):
    global out,T,N;T=seconds;N=int(T*sr);out=np.zeros((N,2))
t_=lambda d:np.arange(int(d*sr))/sr
nz=lambda d:rng.normal(size=int(d*sr))
def bp(x,a,b):return sosfilt(butter(2,[a,b],'band',fs=sr,output='sos'),x)
def fade(x,a=.05,b=.12):
    n,m=int(a*sr),int(b*sr);x=x.copy();x[:n]*=np.linspace(0,1,n);x[-m:]*=np.linspace(1,0,m);return x
def add(fr,x,db,pan=0):
    """one effect: fr = video frame of the hit, db = peak level (voice peaks near -2), pan -1..1"""
    i=int(fr/30*sr);x=x/(np.abs(x).max()+1e-9)*10**(db/20);n=min(len(x),N-i)
    if n>0:out[i:i+n,0]+=x[:n]*np.sqrt((1-pan)/2)*1.414;out[i:i+n,1]+=x[:n]*np.sqrt((1+pan)/2)*1.414
def bed(k,x2,db):
    """continuous ambience; k = [(frame,gain),...], db = RMS level at gain 1"""
    e=np.interp(np.arange(N)/sr*30,[a for a,_ in k],[g for _,g in k]);x2=x2/np.sqrt((x2**2).mean())*10**(db/20);out[:]+=x2*e[:,None]
st=lambda a,b:np.stack([bp(rng.normal(size=N),a,b) for _ in 'LR'],1)
def rain_bed(k,db=-31):bed(k,st(1200,9000)+.55*st(250,900),db)
def wind_bed(k,db=-33):
    n=np.arange(N)/sr;bed(k,st(180,620)*(.55+.45*np.sin(2*np.pi*.23*n)*np.sin(2*np.pi*.11*n+1))[:,None],db)
# ---- makers: each returns a mono clip; play it with add(frame, clip, dB, pan)
def whoosh(d=.28,a=300,b=3500):
    t=t_(d);x=nz(d)[:len(t)];lo,hi=bp(x,a,900),bp(x,900,b);p=np.sin(np.pi*t/d)**2;return (lo*(1-t/d)+hi*t/d)*p
def poof():t=t_(.09);return np.sin(2*np.pi*np.cumsum(520+900*t/.09)/sr)*np.exp(-t*38)
def thunder(d=2.6):
    t=t_(d);x=bp(nz(d),35,240)*np.exp(-t*1.5)*(1+.7*np.sin(2*np.pi*3.1*t+rng.uniform(0,6))*np.sin(2*np.pi*1.7*t));c=bp(nz(d),600,4000)*np.exp(-t*16)*.35;return fade(x+c,.006,.6)
def clang(q=1,d=1.1):
    t=t_(d);return (sum(a*np.sin(2*np.pi*f*q*t+rng.uniform(0,6))*np.exp(-t*k) for f,k,a in((213,5,1),(347,6,.9),(587,8,.8),(941,10,.6),(1510,14,.5),(2390,20,.4)))+bp(nz(d),400,6000)*np.exp(-t*30)*1.6)
def wobble(d,f0=5):  # flapping metal sheet
    t=t_(d);f=95+38*np.sin(2*np.pi*f0*t);x=np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))*.4+bp(nz(d),300,3200)*.8;return fade(bp(x,120,3000)*(.35+.65*np.abs(np.sin(np.pi*f0*t))),.05,.3)
def drip(f=1):t=t_(.16);return np.sin(2*np.pi*np.cumsum((900+1500*(t/.16)**1.6)*f)/sr)*np.exp(-t*30)*np.minimum(1,t*600)
def splash():t=t_(.16);return bp(nz(.16),500,5200)*np.exp(-t*30)*np.minimum(1,t*300)+.5*np.sin(2*np.pi*90*t)*np.exp(-t*40)
def thud():t=t_(.35);return np.sin(2*np.pi*np.cumsum(140*np.exp(-t*16)+48)/sr)*np.exp(-t*11)+.25*bp(nz(.35),200,1800)*np.exp(-t*40)
def boing():t=t_(.3);return np.sin(2*np.pi*np.cumsum(170+120*np.sin(2*np.pi*11*t)*np.exp(-t*6)+260*t)/sr)*np.exp(-t*9)
def bird(n=4):
    o=np.zeros(int(.9*sr));p=0;f0=rng.uniform(2700,3900)
    for _ in range(n):
        t=t_(rng.uniform(.05,.1));x=np.sin(2*np.pi*np.cumsum(f0+rng.uniform(-900,1100)*t/t[-1]+rng.uniform(-200,200))/sr)*np.sin(np.pi*t/t[-1])**2;o[p:p+len(x)]+=x[:max(0,len(o)-p)];p+=len(x)+int(rng.uniform(.03,.09)*sr)
    return o
def spark():
    o=np.zeros(int(.9*sr))
    for i in range(9):
        t=t_(.3);k=int(i*.055*sr);o[k:k+len(t)]+=np.sin(2*np.pi*rng.uniform(3200,7600)*t)*np.exp(-t*16)
    return o
def tone(fs,d,q):t=t_(d);return sum(np.sin(2*np.pi*f*t) for f in fs)*np.exp(-t*q)
def sniff(d=.26):t=t_(d);return bp(nz(d)[:len(t)],1400,5200)*(t/d)**1.4*np.minimum(1,(d-t)*60)
def engine(d,f0,pk):   # jeep: loudness peaks at pk (0..1)
    t=t_(d);f=f0*(1.06-.14/(1+np.exp(-(t/d-pk)*14)));ph=np.cumsum(f)/sr;x=sum(np.sin(2*np.pi*ph*k+k)/k for k in range(1,9))*(1+.5*np.sin(2*np.pi*ph*.5))+bp(nz(d)[:len(t)],80,900)*.5;return fade(bp(x,60,1400)*(.18+np.exp(-((t/d-pk)/.33)**2)),.08,.4)
# extra makers used often
def sneeze():t=t_(.32);return bp(rng.normal(size=len(t)),700,6500)*np.exp(-t*13)*np.minimum(1,t*120)
def buzz():t=t_(.34);return fade(bp(np.sign(np.sin(2*np.pi*165*t))*(np.sin(2*np.pi*14*t)>-.2),120,900),.01,.05)
def ding():return np.concatenate([tone((1175,),.11,9),tone((1568,3136),.5,8)])
def tick():return tone((1900,2870),.09,55)
def horn():t=t_(.42);return fade(np.sign(np.sin(2*np.pi*415*t))+np.sign(np.sin(2*np.pi*523*t)),.01,.05)
def sea(d=2.2):t=t_(d);return fade(bp(nz(d),250,2600)[:len(t)]*(.5+.5*np.sin(2*np.pi*t/1.5)),.15,.3)
# where the hit sits inside each library file (seconds); see sfx_library/GABAY.md
HIT=dict(angels=.10,bong=.07,water_drip=.15,boom=.05,caught_reveal=.06,alert=.25,ring_chime=0.,baby_laugh=.42,bonk=.54,wtf=.34,what_the_hell=.14,crazy=.33)
def lib(name,fr,length,db,out_fade=.3):
    """the user's own effect: the hit lands on frame fr; db = loudest 50 ms RMS (-15 strong, -24 under the voice)"""
    p=next((q for q in(os.path.join(HERE,'sfx_library',name+'.mp3'),os.path.join(HERE,'..','sfx_library',name+'.mp3'))if os.path.exists(q)),None)
    if not p:print('skipped, file not found:',name);return
    x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar',str(sr),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32).astype(float)
    o=HIT.get(name,0);x=x[int(o*sr):int((o+length)*sr)];r=np.sqrt(np.convolve(x**2,np.ones(2400)/2400,'same')).max();x=fade(x/r*10**(db/20),.004,min(out_fade,length/2));i=int(fr/30*sr);m=min(len(x),N-i)
    if m>0:out[i:i+m]+=x[:m,None]
def loud(p):
    e=subprocess.run(['ffmpeg','-hide_banner','-i',p,'-af','ebur128','-f','null','-'],capture_output=True,text=True).stderr;return float(e[e.rindex('I:')+2:].split()[0])
def finish(voice,target=-15.0):
    """voice to ~target LUFS, effects dip 5 dB while it speaks -> mix.wav (also voice.wav and sfx.wav alone)"""
    g=target-loud(voice)
    subprocess.run(['ffmpeg','-v','error','-y','-i',voice,'-af',f'aresample=48000,highpass=f=65,volume={g:.2f}dB,alimiter=limit=0.82:level=0:attack=3:release=60,apad=whole_dur={T}','-t',str(T),'-ac','1','voice.wav'],check=True)
    v,_=sf.read('voice.wav');v=np.pad(v[:N],(0,max(0,N-len(v))));k=int(.08*sr)
    e=np.sqrt(np.convolve(v**2,np.ones(k)/k,'same'));talk=np.clip((20*np.log10(e+1e-6)+40)/12,0,1);m=int(.09*sr);h=np.hanning(2*m+1);talk=np.convolve(talk,h/h.sum(),'same')
    s=out*(10**(-5*talk/20))[:,None];sf.write('sfx.wav',s,sr);sf.write('pre.wav',s+v[:,None],sr,subtype='FLOAT')
    subprocess.run('ffmpeg -v error -y -i pre.wav -af alimiter=limit=0.86:level=0,volume=-3dB -ar 48000 mix.wav',shell=True,check=True);os.remove('pre.wav')
    w=sr//5;bad=[]
    for i in range(0,N-w,w):
        a,b=[20*np.log10(np.sqrt((q[i:i+w]**2).mean())+1e-6)for q in(v,s.mean(1))]
        if a>-30 and a-b<6:bad.append(f'{i/sr:.1f}s')
    print(f'mix {loud("mix.wav"):.1f} LUFS | effects close to the voice at:',', '.join(bad)or'nowhere')
