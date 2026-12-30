# effects under the voice, no music; frames come from t.json through the same word cues as episode.js. python3 sfx.py voice.mp3 -> mix.wav
from sfxkit import *
import sys,json,re,sfxkit
J=json.load(open('t.json'));TOT=round(J['dur']*30);start(TOT/30)
nz_=lambda w:re.sub(r'[^a-z0-9-]','',w.lower())
def q(l,w=None,n=1):
    if w is None:return J['lines'][l-1]['f'] if l<=len(J['lines']) else TOT
    return round([x for x in J['words'] if x['line']==l-1 and nz_(x['w'])==w][n-1]['s']*30)
def step(d=1):t=t_(.13);return bp(nz(.13),350,2600)*np.exp(-t*34)+.8*np.sin(2*np.pi*88*t)*np.exp(-t*38)
def creak(d=.4):t=t_(d);f=210+170*t/d+30*np.sin(2*np.pi*5*t);x=np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))*(.5+.5*np.sin(2*np.pi*np.cumsum(34-20*t)/sr))**3;return fade(bp(x,300,2600),.03,.12)
def sweep(d=.32):t=t_(d);return fade(bp(nz(d)[:len(t)],1500,7000)*np.sin(np.pi*t/d)**1.5,.02,.05)
def boom():t=t_(1.1);return np.sin(2*np.pi*np.cumsum(95*np.exp(-t*7)+34)/sr)*np.exp(-t*3.4)+.3*bp(nz(1.1),70,900)*np.exp(-t*9)
def snip():t=t_(.09);return bp(nz(.09),2600,9000)[:len(t)]*np.exp(-t*60)
def cricket():t=t_(.3);return fade(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*34*t)>0)*.5,.02,.05)
def paper(d=.3):t=t_(d);return fade(bp(nz(d)[:len(t)],1200,6500)*(.4+.6*np.abs(np.sin(2*np.pi*19*t)))*np.exp(-t*5),.005,.06)
def pop_():t=t_(.12);return np.sin(2*np.pi*np.cumsum(420+900*t/.12)/sr)*np.exp(-t*30)
def beep():t=t_(.11);return fade(np.sin(2*np.pi*980*t),.005,.03)
def pin():t=t_(.25);return (np.sin(2*np.pi*1500*t)+.5*np.sin(2*np.pi*3010*t))*np.exp(-t*20)
def slap():t=t_(.2);return bp(nz(.2),500,5200)[:len(t)]*np.exp(-t*36)+.8*np.sin(2*np.pi*130*t)*np.exp(-t*28)
def gal():t=t_(.16);return bp(nz(.16),90,900)[:len(t)]*np.exp(-t*26)+.9*np.sin(2*np.pi*66*t)*np.exp(-t*24)
def roar(d=1.1):
    t=t_(d);f=95+42*np.sin(np.pi*t/d)+9*np.sin(2*np.pi*23*t);x=np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))+.6*np.sin(2*np.pi*np.cumsum(f*.5)/sr);return fade(bp(x*(.7+.3*np.sin(2*np.pi*31*t))+1.1*nz(d)[:len(t)],80,1500)*np.sin(np.pi*t/d)**.7,.03,.25)
def rustle(d=.4):t=t_(d);return fade(bp(nz(d)[:len(t)],1800,8000)*(.5+.5*np.abs(np.sin(2*np.pi*9*t))),.05,.15)
def scratch():t=t_(.13);return bp(nz(.13),900,5200)[:len(t)]*np.exp(-t*24)
def key_():t=t_(.03);return bp(nz(.03),2200,8000)[:len(t)]*np.exp(-t*150)
def msg():t=t_(.3);return np.sin(2*np.pi*880*t)*np.exp(-t*22)+np.where(t>.09,np.sin(2*np.pi*1320*t)*np.exp(-(t-.09)*20),0)
def crack():t=t_(.5);x=bp(nz(.5),400,6000)[:len(t)];return x*sum(np.where(t>=a,np.exp(-(t-a)*90),0) for a in(0,.05,.09,.17,.22,.3))
wind_bed([(0,1),(TOT,1)],-40)
def chase(a,b):
    for i,f in enumerate(range(a,b,5)):add(f,step(),-21,-.35);
    for i,f in enumerate(range(a+2,b,10)):add(f,gal(),-16,.35);add(f+3,gal(),-19,.35)
def typing(a,t,sp,b):
    for i in range(1,len(t),2):
        f=a+round(i/sp)
        if f<b:add(f,key_(),-24)
b=q(1,'anong')-2;chase(0,q(2));add(0,whoosh(.35,300,4200),-15);add(2,roar(1.2),-19,.4);add(b,whoosh(.25,300,3800),-19);add(b+4,roar(.8),-22,.4)
a=q(2);b=q(2,'hindi')-1;add(a,msg(),-16);typing(a+2,'Umakyat ka sa puno.',.9,b)
add(b,whoosh(.3,300,3600),-17)
for i,f in enumerate(range(b+3,q(3)-8,6)):add(f,scratch(),-17,(-.25,.1)[i%2])
add(b+14,roar(.8),-20,.3)
a=q(3);b=q(3,'hanggang')-1;add(a-8,rustle(.3),-20);add(a,pop_(),-18);add(b,boing(),-19)
a=q(4);b=q(4,'pabababain')-1;add(a+3,whoosh(.2,400,3600),-18,.2);add(a+10,ding(),-17,.2);add(b,whoosh(.2,400,3000),-24);add(b+16,pop_(),-19,-.2)
a=q(5);b=q(5,'malakas')-2;add(a,msg(),-16);typing(a+2,'Madali lang. Alugin mo nang malakas ang puno.',1.1,b);add(b,boom(),-13);add(b+2,spark(),-22)
a=q(6);b=q(7)
for i,f in enumerate(range(a,b-2,5)):add(f,creak(.25),-19,(-.3,.3)[i%2]);add(f+2,rustle(.3),-19,(.4,-.4)[i%2])
for f in range(a,b-2,11):add(f,thud(),-15)
add(a,roar(.7),-19,-.2)
a=q(7);w=[x for x in J['words'] if x['line']==6][-1];z=min(q(8)-34,round(w['e']*30)+11);add(a,msg(),-15);typing(a+3,'Sa may load po.',.8,z)
add(z+4,drip(.8),-22);add(z+12,crack(),-7);add(z+12,thud(),-12);add(z+13,rustle(.5),-16);add(z+18,whoosh(.45,250,2600),-14)
b=q(8,'i-comment')-2;chase(q(8),b);add(q(8),whoosh(.3,300,4200),-15);add(q(8)+6,roar(1),-21,.4);add(b,pop_(),-17);add(b+2,ding(),-22,.3)
add(q(8,'mag-follow'),spark(),-21)
# keep the voice clear
g=np.ones(sfxkit.N)
for w in J['words']:g[max(0,int((w['s']-.05)*sr)):int((w['e']+.05)*sr)]=.45
k=int(.12*sr);h=np.hanning(k);sfxkit.out[:]*=np.convolve(g,h/h.sum(),'same')[:,None]
finish(sys.argv[1])
