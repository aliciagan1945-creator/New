#!/usr/bin/env python3
"""sound.py voice.wav OUT.wav   Voice plus soft music and heartbeats and small effects, all made here (no samples). 48 kHz."""
import sys,re,json,wave,numpy as np
CUT=[float(x) for x in re.search(r'CUT\[14\]=\{(.*?)\}',open('timing.hpp').read()).group(1).replace('f','').split(',')]
SR=48000; END=CUT[13]+.45; N=int(END*SR); t=np.arange(N)/SR; rng=np.random.default_rng(5)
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
for k in range(1,13): whoosh(CUT[k],*((.07,.35) if k in (4,8,10,12) else (.15,.5)))
def tone(f0,f1,d,k): u=np.arange(int(d*SR))/SR; return np.sin(2*np.pi*(f0*u+(f1-f0)*u*u/2/d))*np.exp(-u*k)*np.minimum(1,u*300)
def bell(f,at,g,k=3.2): u=np.arange(int(1.8*SR))/SR; add(fx,sum(a*np.sin(2*np.pi*f*m*u)*np.exp(-u*k*q) for m,a,q in [(1,1,1),(2,.4,1.6),(3.01,.18,2.4)])*np.minimum(1,u*400),at,g)
def noise(at,d,lo,hi,g,k=0): n=int(d*SR); u=np.arange(n)/n; add(fx,band(n,lo,hi)*(np.exp(-u*k)*np.minimum(1,u*60) if k else np.sin(np.pi*u)),at,g)
def clink(at,g,f=2300): u=np.arange(int(.35*SR))/SR; add(fx,sum(a*np.sin(2*np.pi*f*m*u)*np.exp(-u*q) for m,a,q in [(1,1,26),(1.53,.6,34),(2.31,.45,46),(3.1,.25,60)])*np.minimum(1,u*900),at,g,rng.uniform(-.3,.3)); noise(at,.03,2500,9000,g*.6,5)
def drip(at,g=.10): add(fx,tone(900,1700,.09,34),at,g,rng.uniform(-.4,.4))
def tick(at,g): noise(at,.035,1800,7000,g,7); add(fx,tone(1500,1300,.05,70),at,g*.8)
def thump(at,g):
    for d,h in ((0,1),(.24,.6)): u=np.arange(int(.2*SR))/SR; add(fx,np.sin(2*np.pi*(62*u+14*np.exp(-u*40)/40))*np.exp(-u*24)*np.minimum(1,u*250),at+d,g*h)
def hum(a,b,f,g): n=int((b-a)*SR); u=np.arange(n)/SR; add(fx,(np.sin(2*np.pi*f*u)+.4*np.sin(2*np.pi*f*1.5*u))*np.sin(np.pi*np.arange(n)/n)**.7,a,g)
hum(0,1.6,74,.10); thump(.05,.30); thump(.75,.30); noise(.95,.4,300,1600,.08); noise(1.32,.2,150,700,.12,5); hum(1.68,2.35,110,.12)     # dizzy, legs cross, squeeze
noise(3.05,.35,200,1200,.07); noise(3.42,.3,80,420,.24,5); noise(3.5,.25,400,1400,.07,4)                                   # she sits
for q in np.arange(5.3,7.3,.62): thump(q,.30)
for q in np.arange(7.4,9.4,.85): thump(q,.18)
n=int(1.5*SR); u=np.arange(n)/SR; add(fx,np.sin(2*np.pi*(330*u-85*u*u))*np.exp(-u*1.2)*np.minimum(1,u*20),7.2,.06); noise(8.1,1.3,200,900,.10)      # pressure falls, blood sinks
for q in (9.7,10.6): thump(q,.14)
n=int(1.3*SR); u=np.arange(n)/SR; add(fx,np.sin(2*np.pi*(520*u-150*u*u))*np.sin(np.pi*np.arange(n)/n),9.75,.035); hum(11.25,12.95,58,.20); noise(11.4,1.5,120,600,.09); [thump(q,.26) for q in (11.4,12.1)]   # the room goes dark
noise(13.15,.4,300,1600,.08); noise(13.6,.2,150,700,.12,5); hum(14.25,16.3,110,.09); [add(fx,tone(f,f*1.5,.16,18),q,.13) for q,f in ((14.76,360),(15.39,430),(15.88,500))]   # thighs, butt, belly
[noise(q,.34,150,1100,.13) for q in (16.62,17.35,18.05)]; noise(17.0,1.4,400,2400,.05)                                      # muscles pump the vein
[tick(19.25+i*.13,.07) for i in range(8)]; [tick(22.28+i*.05,.12) for i in range(9)]; bell(659.25,22.75,.06); bell(987.77,22.84,.045)      # the gauge
noise(23.55,1.2,500,2200,.08); [bell(f,24.4+i*.1,.045) for i,f in enumerate((523.25,659.25,783.99))]                                   # a breath, the feeling fades
[thump(q,.36) for q in (25.62,26.24,26.86,27.48)]; tick(26.82,.24); tick(27.12,.16); tick(27.42,.16)                          # chest pain, the clock
tick(28.16,.2); [add(fx,sum(np.sin(2*np.pi*f*np.arange(int(.22*SR))/SR) for f in (440,480))*np.minimum(1,np.minimum(np.arange(int(.22*SR)),np.arange(int(.22*SR))[::-1])/400),q,.035) for q in (28.3,28.62)]   # the call rings
for i in range(4): noise(29.0+i*.17,.2,700,4500,.12); noise(29.2+i*.17,.07,120,600,.14,6)                                # cards slide in
for i,f in enumerate([392,587.33,783.99]): bell(f,31.14+i*.07,.055,2.4)
bell(880,33.02,.05); bell(1174.66,33.11,.04)
# music: slow, low chords and a few plucked notes
CH=[[164.81,196,246.94,329.63],[130.81,196,261.63,329.63],[196,246.94,293.66,392],[146.83,220,293.66,369.99]]; L=END/8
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
mu*=(r*.13/rms(mu))*duck[:,None]; fx*=r/.13*.36
mix=V[:,None]+mu+fx; mix[-int(.12*SR):]*=np.linspace(1,0,int(.12*SR))[:,None]; mix*=.9/np.abs(mix).max()
db=lambda x:20*np.log10(rms(x)+1e-9); print('voice %.1f dB, music %.1f, effects %.1f (rms)'%(db(V),db(mu),db(fx)))
o=wave.open(sys.argv[2],'wb'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(SR); o.writeframes((mix*32767).astype('<i2').tobytes()); o.close()
