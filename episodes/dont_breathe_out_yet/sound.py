#!/usr/bin/env python3
"""sound.py voice.wav OUT.wav   Voice plus soft music, breaths, heartbeats and small effects, all made here (no samples). 48 kHz."""
import sys,re,json,wave,numpy as np
wp=np.array([float(x) for x in re.search(r'WARP\[WARPN\]=\{(.*?)\}',open('warp.hpp').read()).group(1).replace('f','').split(',')])
T=lambda x:float(np.interp(x,wp,np.arange(len(wp))/60))       # times below are on the first recording's clock (see retime.py); T() gives the real time
CUT=[float(x) for x in re.search(r'CUT\[14\]=\{(.*?)\}',open('timing.hpp').read()).group(1).replace('f','').split(',')]
SR=48000; END=CUT[13]+.45; N=int(END*SR); t=np.arange(N)/SR; rng=np.random.default_rng(3)
def read(p): w=wave.open(p); return np.frombuffer(w.readframes(10**9),np.int16).astype(float)/32768
v=read(sys.argv[1]); V=np.zeros(N); V[:min(N,len(v))]=v[:N]
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
def band(n,lo,hi):                                      # noise between two pitches
    F=np.fft.rfft(rng.standard_normal(n)); f=np.fft.rfftfreq(n,1/SR); F*=1/(1+(lo/np.maximum(f,1))**4)/(1+(f/hi)**4); x=np.fft.irfft(F,n); return x/np.abs(x).max()
fx=np.zeros((N,2)); mu=np.zeros((N,2))
def add(b,x,at,g,pan=0):
    i=int(at*SR); x=x[:max(0,N-i)]; b[i:i+len(x),0]+=x*g*(1-max(0,pan)); b[i:i+len(x),1]+=x*g*(1+min(0,pan))
def breath(a,b,g,out):
    a,b=T(a),T(b); n=int((b-a)*SR); u=np.arange(n)/n; e=np.sin(np.pi*u**(.6 if out else 1.3))**1.2; x=band(n,350 if out else 900,1500 if out else 3800); add(fx,x*e,a,g)
for a,b,o in [(.05,1.15,0),(1.75,3.6,0),(4.95,6.95,1),(7.0,8.4,0),(8.75,10.35,1),(14.1,16.4,1),(24.75,25.75,0),(25.85,28.2,1),(35.55,36.75,1),(36.8,37.9,1)]: breath(a,b,.13 if o else .10,o)
def whoosh(c,g=.16,d=.5):
    n=int(d*SR); u=np.arange(n)/n; x=band(n,250,2600)*np.sin(np.pi*u)**2.2; add(fx,x,c-d/2,g)
for k in range(1,13):
    whoosh(CUT[k],*((.07,.35) if k in (4,5,6) else (.16,.5)))
def tone(f0,f1,d,k): u=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*(f0*u+(f1-f0)*u*u/2/d))*np.exp(-u*k)*np.minimum(1,u*300)
for c,f in [(11.95,260),(12.55,380),(12.95,430),(13.25,480)]: add(fx,tone(f,f*2.1,.16,22),T(c),.22); add(fx,band(int(.06*SR),500,5000)*np.exp(-np.arange(int(.06*SR))/SR*60),T(c),.10)
for c in [.1,1.7,7.86,26.58,28.75]: add(fx,tone(520,760,.12,30),T(c),.11)
def bell(f,at,g,k=3.2): u=np.arange(int(1.8*SR))/SR; add(fx,sum(a*np.sin(2*np.pi*f*m*u)*np.exp(-u*k*q) for m,a,q in [(1,1,1),(2,.4,1.6),(3.01,.18,2.4)])*np.minimum(1,u*400),at,g)
for i,f in enumerate([523.25,659.25,783.99]): bell(f,T(30.35)+i*.11,.055)
for i,f in enumerate([392,587.33,783.99]): bell(f,T(39.42)+i*.07,.06,2.4)
bell(880,T(40.77),.055); bell(1174.66,T(40.86),.045)
# heartbeats, same times as in film.cpp
s1=lambda a,b,x:float(ss(a,b,np.float64(x))); B=[]; q=T(16.1)
while q<T(21.4): B.append(q); q+=.66+.36*s1(T(17.8),T(20.6),q)
q=T(33.)
while q<END+1: B.append(q); q+=.55+.5*s1(T(38.8),T(40.3),q)
for b in B:
    if CUT[4]<b<CUT[5]-.1 or CUT[11]<b<CUT[12]-.1:
        for d,g in ((0.02,.34),(.22,.22)): u=np.arange(int(.2*SR))/SR; add(fx,np.sin(2*np.pi*(62*u+14*np.exp(-u*40)/40))*np.exp(-u*24)*np.minimum(1,u*250),b+d,g)
        if b>CUT[10]: add(fx,tone(990,990,.07,25),b+.0,.022)
# pen scratching on paper
n=int((T(23.35)-T(20.95))*SR); u=np.arange(n)/SR; add(fx,band(n,1800,6000)*(.3+.7*np.abs(np.sin(2*np.pi*u/1.03*1.0))**6),T(20.95),.035)
n=int(.7*SR); add(fx,band(n,2200,7000)*np.sin(np.pi*np.arange(n)/n),T(23.75),.05)       # marker
rain=band(N,700,5200)*(.8+.2*np.sin(t*1.3)); g=np.clip(ss(T(0),T(.4),t)*(1-ss(T(10.2),T(10.8),t))+ss(T(32.4),T(32.8),t)*(1-ss(T(37.3),T(37.7),t))+ss(T(40.4),T(40.8),t),0,1); fx+= (rain*g*.022)[:,None]
# music: slow warm chords and a few soft notes
CH=[[174.61,220,261.63,329.63],[130.81,196,261.63,329.63],[196,246.94,293.66,392],[220,261.63,329.63,392]]; L=END/8
for k in range(8):
    c=CH[k%4] if k<7 else CH[1]; a=k*L; e=ss(a-.7,a+1.1,t)*(1-ss(a+L-.7,a+L+1.1,t)) if k<7 else ss(a-.7,a+1.1,t)
    for j,f in enumerate(c):
        for dt,p in ((-.6,-.35),(.6,.35)):
            x=(np.sin(2*np.pi*(f+dt)*t+j)+.28*np.sin(4*np.pi*(f+dt)*t)+.08*np.sin(6*np.pi*f*t))*e*.05; mu[:,0]+=x*(1-p*.6); mu[:,1]+=x*(1+p*.6)
    mu+=(np.sin(np.pi*c[0]*t)*e*.05)[:,None]
    for m,(o,j) in enumerate([(0,2),(.33,3),(.62,1)]):
        u=np.arange(int(2.6*SR))/SR; f=c[j]*2; add(mu,(np.sin(2*np.pi*f*u)+.3*np.sin(4*np.pi*f*u)*np.exp(-u*4))*np.exp(-u*1.7)*np.minimum(1,u*120),a+o*L,.055,(-.4,.4,0)[m])
mu*=(ss(0,.6,t)*(1-ss(END-.9,END,t)))[:,None]
rms=lambda x:np.sqrt((x**2).mean()); r=rms(V[np.abs(V)>.01]); env=np.convolve(np.abs(V),np.ones(9600)/9600,'same'); duck=1-.35*np.clip(env/(env.max()*.5),0,1)
mu*=(r*.13/rms(mu))*duck[:,None]; fx*=r/.13*.62
mix=V[:,None]+mu+fx; mix[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))[:,None]; mix*=.9/np.abs(mix).max()
db=lambda x:20*np.log10(rms(x)+1e-9); print('voice %.1f dB, music %.1f, effects %.1f (rms)'%(db(V),db(mu),db(fx)))
o=wave.open(sys.argv[2],'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix*32767).astype('<i2').tobytes()); o.close()
