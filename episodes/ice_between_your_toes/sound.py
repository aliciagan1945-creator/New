#!/usr/bin/env python3
"""sound.py voice.wav OUT.wav   Voice plus soft music and small ice, clock and paper sounds, all made here (no samples). 48 kHz."""
import sys,re,json,wave,numpy as np
CUT=[float(x) for x in re.search(r'CUT\[12\]=\{(.*?)\}',open('timing.hpp').read()).group(1).replace('f','').split(',')]
SR=48000; END=CUT[11]+.45; N=int(END*SR); t=np.arange(N)/SR; rng=np.random.default_rng(5)
def read(p): w=wave.open(p); return np.frombuffer(w.readframes(10**9),np.int16).astype(float)/32768
v=read(sys.argv[1]); V=np.zeros(N); V[:min(N,len(v))]=v[:N]
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
def band(n,lo,hi):                                      # noise between two pitches
    F=np.fft.rfft(rng.standard_normal(n)); f=np.fft.rfftfreq(n,1/SR); F*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); x=np.fft.irfft(F,n); return x/np.abs(x).max()
fx=np.zeros((N,2)); mu=np.zeros((N,2))
def add(b,x,at,g,pan=0):
    i=int(at*SR); x=x[:max(0,N-i)]; b[i:i+len(x),0]+=x*g*(1-max(0,pan)); b[i:i+len(x),1]+=x*g*(1+min(0,pan))
def whoosh(c,g=.16,d=.5):
    n=int(d*SR); u=np.arange(n)/n; x=band(n,250,2600)*np.sin(np.pi*u)**2.2; add(fx,x,c-d/2,g)
for k in range(1,11): whoosh(CUT[k],*((.07,.35) if k in (3,7,10) else (.15,.5)))
def tone(f0,f1,d,k): u=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*(f0*u+(f1-f0)*u*u/2/d))*np.exp(-u*k)*np.minimum(1,u*300)
def bell(f,at,g,k=3.2): u=np.arange(int(1.8*SR))/SR; add(fx,sum(a*np.sin(2*np.pi*f*m*u)*np.exp(-u*k*q) for m,a,q in [(1,1,1),(2,.4,1.6),(3.01,.18,2.4)])*np.minimum(1,u*400),at,g)
def noise(at,d,lo,hi,g,k=0): n=int(d*SR); u=np.arange(n)/n; add(fx,band(n,lo,hi)*(np.exp(-u*k)*np.minimum(1,u*60) if k else np.sin(np.pi*u)),at,g)
def clink(at,g,f=2300): u=np.arange(int(.35*SR))/SR; add(fx,sum(a*np.sin(2*np.pi*f*m*u)*np.exp(-u*q) for m,a,q in [(1,1,26),(1.53,.6,34),(2.31,.45,46),(3.1,.25,60)])*np.minimum(1,u*900),at,g,rng.uniform(-.3,.3)); noise(at,.03,2500,9000,g*.6,5)
def drip(at,g=.10): add(fx,tone(900,1700,.09,34),at,g,rng.uniform(-.4,.4))
def tick(at,g): noise(at,.035,1800,7000,g,7); add(fx,tone(1500,1300,.05,70),at,g*.8)
noise(1.1,1.0,300,1400,.05); clink(2.05,.06,1900); noise(2.1,.7,3500,10000,.045)          # ice slides in, cold shiver
for a in (3.45,4.05,4.62): tick(a,.26); tick(a+.29,.13)                                     # the watch counts 1 2 3
for a in (3.95,4.35,4.85,5.2): drip(a)
noise(5.5,.35,150,700,.10,4); noise(6.45,.4,500,2500,.07); add(fx,tone(420,640,.16,16),6.62,.14); noise(7.45,.2,150,700,.08,5)   # hands on the desk, the question mark
noise(8.0,.7,1200,6000,.07); add(fx,tone(500,900,.16,18),9.95,.15); noise(10.55,.8,1500,6500,.05)                      # paper, the spot, ink
bell(587.33,12.1,.05); n=int(3.1*SR); u=np.arange(n)/SR; add(fx,np.sin(2*np.pi*(220*u+36*u*u))*np.sin(np.pi*np.arange(n)/n)**1.5,12.3,.035)   # the line climbs
clink(15.5,.07,2600); noise(15.6,1.0,4000,11000,.05); [add(fx,tone(1900+90*i,2300+90*i,.05,60),16.7+i*.17,.05,(-.3,.3)[i%2]) for i in range(8)]   # cold, nerve sparks
n=int(2.2*SR); u=np.arange(n)/SR; add(fx,np.sin(2*np.pi*70*u)*(.5+.5*np.sin(2*np.pi*1.2*u))*np.exp(-u*1.1),18.35,.16); noise(19.0,1.9,500,2600,.06)   # the ache, then it cools
noise(21.85,.5,400,2600,.09); [tick(21.9+i*.06,.06) for i in range(5)]; noise(22.15,.4,200,900,.07); [clink(22.5+i*.05,.06,2000+240*i) for i in range(3)]; clink(22.62,.13,2500)   # pills go, ice comes
noise(23.6,.25,150,700,.06,4); noise(24.25,.25,150,700,.06,4); clink(24.95,.07); clink(25.15,.06,2700)
for i in range(7): noise(26.2+i*.13,.09,90,500,.16,6); add(fx,tone(300+30*i,240+30*i,.08,40),26.2+i*.13,.09)       # jars land on the shelf
for i,f in enumerate([392,587.33,783.99]): bell(f,27.88+i*.07,.055,2.4)
bell(880,29.34,.05); bell(1174.66,29.43,.04); drip(28.4,.05); drip(29.9,.05)
# music: slow, low chords and a few plucked notes
CH=[[146.83,220,261.63,349.23],[116.54,174.61,293.66,349.23],[174.61,220,261.63,349.23],[130.81,196,293.66,329.63]]; L=END/8
for k in range(8):
    c=CH[k%4] if k<7 else CH[2]; a=k*L; e=ss(a-.7,a+1.1,t)*(1-ss(a+L-.7,a+L+1.1,t)) if k<7 else ss(a-.7,a+1.1,t)
    for j,f in enumerate(c):
        for dt,p in ((-.6,-.35),(.6,.35)):
            x=(np.sin(2*np.pi*(f+dt)*t+j)+.28*np.sin(4*np.pi*(f+dt)*t)+.08*np.sin(6*np.pi*f*t))*e*.05; mu[:,0]+=x*(1-p*.6); mu[:,1]+=x*(1+p*.6)
    mu+=(np.sin(np.pi*c[0]*t)*e*.05)[:,None]
    for m,(o,j) in enumerate([(0,1),(.25,3),(.5,2),(.75,3)]):
        u=np.arange(int(2.6*SR))/SR; f=c[j]*2; add(mu,(np.sin(2*np.pi*f*u)+.3*np.sin(4*np.pi*f*u)*np.exp(-u*4))*np.exp(-u*2.6)*np.minimum(1,u*120),a+o*L,.055,(-.4,.4,0,.25)[m])
mu*=(ss(0,.6,t)*(1-ss(END-.9,END,t)))[:,None]
rms=lambda x:np.sqrt((x**2).mean()); r=rms(V[np.abs(V)>.01]); env=np.convolve(np.abs(V),np.ones(9600)/9600,'same'); duck=1-.35*np.clip(env/(env.max()*.5),0,1)
mu*=(r*.13/rms(mu))*duck[:,None]; fx*=r/.13*.62
mix=V[:,None]+mu+fx; mix[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))[:,None]; mix*=.9/np.abs(mix).max()
db=lambda x:20*np.log10(rms(x)+1e-9); print('voice %.1f dB, music %.1f, effects %.1f (rms)'%(db(V),db(mu),db(fx)))
o=wave.open(sys.argv[2],'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix*32767).astype('<i2').tobytes()); o.close()
