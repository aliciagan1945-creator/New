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
room=[(0,1),(TOT,1)];bed(room,st(120,700),-46)
# hook
for f in range(0,q(1,'pero')-4,8):add(f,creak(.26),-23,(-.35,.35)[f//8%2]);add(f+3,step(),-24,(.3,-.3)[f//8%2])
add(1,whoosh(.35,300,4000),-15)
for i in range(3):add(q(1,'tatlo')+i*5,pop_(),-15,(-.35,0,.35)[i])
c=q(1,'paano');add(c-3,whoosh(.4,300,3200),-20)
for f in range(c+6,q(2)-2,9):add(f,snip(),-19,.1)
add(q(1,'hahatiin')-2,boing(),-20)
# at home
for i,f in enumerate(range(q(2)+2,q(2,'asawa')-4,11)):add(f,sweep(),-21,(-.2,.2)[i%2])
for f in range(q(2)+4,q(2,'asawa')-4,8):add(f,step(),-29,.3)
b=q(2,'asawa')
for i,h in enumerate((523,659,784,659)):add(b+4+i*13,np.sin(2*np.pi*h*t_(.16))*np.exp(-t_(.16)*18),-29,.3)
add(q(3)-2,whoosh(.3,300,4200),-15);add(q(3,'maghiwalay')-2,whoosh(.25,400,3600),-20);add(q(4)-1,whoosh(.2,400,3000),-24)
add(q(4,'harap')-3,whoosh(.7,150,2600),-14)
# mayor
add(q(5)-1,ding(),-19,-.2);add(q(5,'madali')-2,whoosh(.2,400,3600),-23);h=q(5,'hatiin')-1
for f in range(h,q(6)-4,22):add(f+9,clang(.25),-27,.1);add(f+9,thud(),-17,.1)
for w,p in((1,-.5),(2,.5)):
    f=q(6,'isa',w);add(f+8,boing(),-19,p)
    for k in range(3):add(f+12+k*4,step(),-20,p)
    add(f+16,ding(),-24,p)
add(q(6,'isa',3)+5,wobble(.5),-21)
# silence
s=q(7)
for f in range(s-16,q(8)-10,15):add(f,cricket(),-23,(-.5,.5)[f//15%2])
add(s+12,drip(.8),-19,.2);add(q(7,'buong')+2,whoosh(1.1,150,1300),-20,.2)
# idea
g=q(8,'ngumiti');add(g-1,pop_(),-17);add(g+9,spark(),-15,.2)
add(q(9,'isa')-1,pop_(),-14,.3);p=q(9,'para')-1;add(p,whoosh(.35,300,4200),-16)
for i,d in enumerate((4,8,12)):add(p+d,pop_(),-19,(-.6,-.2,.3)[i])
d=q(9,'tig-dalawa');add(d,ding(),-17,-.3);add(d+4,ding(),-18,.3)
add(q(10)-1,sniff(),-22,-.2);b=q(10,'para')-1;m=b+max(14,q(10,'matapos')-b+4);add(m-6,whoosh(.18,300,2500),-20);add(m,thud(),-8);add(m,boom(),-13)
# months go by
a=q(11);n=q(11,'nasa')-2-a;u=n/4
for i in range(3):add(a+int(i*u+u*.35),paper(),-15,(-.2,.2,-.2)[i])
add(a+int(3*u),paper(.2),-20);b=a+n;add(b,whoosh(.6,150,2400),-17);add(b+4,ding(),-22,.4)
for f in range(b+10,q(12)-4,24):add(f,beep(),-31,.5)
# clinic
f=q(12);add(f,poof(),-15);add(f+2,spark(),-19);b=q(12,'buntis')-1;add(b,pop_(),-17,-.2)
for i in range(3):add(b+9+i*9,step(),-22,.3)
f=q(13);add(f,poof(),-16)
for k in range(1,5):
    y=f+round(k*13.09)
    if y<q(13,'apat'):add(y,thud(),-19)
add(q(13,'apat')+1,ding(),-18);b=q(13,'maghihiwalay')-1;add(b,whoosh(.25,400,4000),-22)
for f in range(b+4,q(14)-3,8):add(f,step(),-22,-.2)
# the screen
add(q(14,'napatitig')-2,wobble(.45),-22);b=q(14,'ultrasound')-3;add(b,whoosh(.4,200,2600),-17)
for f in range(b+5,q(15)-3,18):add(f,beep(),-25)
b=q(15,'kambal')-4
for f in range(b+1,q(16)-3,9):add(f,beep(),-28)
add(b+4,pop_(),-10);add(b+4,boom(),-12);add(b+10,spark(),-19,.3)
add(q(16)+1,pop_(),-15,-.4);add(q(16,'apat'),pop_(),-13,.4);b=q(16,'lima')-1;add(b,boom(),-6);add(b,whoosh(.45,250,4500),-12);add(b+3,clang(.8,.3),-22)
# the turn, the slipper
f=q(17)
for k in range(3):add(f+8+k*13,creak(.42),-21,(-.2,0,.2)[k])
b=q(17,'lolo')-6;add(b,boom(),-15);add(b+18,drip(.9),-19)
f=q(18,'dagdagan');add(f,pop_(),-20,.2);h=q(19)-5
for k in range(3):add(h-13+k*4,whoosh(.16,400+k*180,4200),-17+k*2,-.6+k*.25)
add(h,slap(),-3,-.1);add(h,clang(.7,.3),-15);add(h,thud(),-6)
a=q(19);add(a,whoosh(.35,250,4200),-14);add(a+3,boing(),-16)
for k in range(4):add(a+16+k*9,bird(2),-25,(-.4,.4)[k%2])
# five
a=q(20);add(a-1,poof(),-20);l=q(20,'lima')-34
for i in range(5):add(l+i*7,pop_(),-18+i*.7,(-.5,.1,.5,-.3,.3)[i])
add(q(20,'i-comment')+1,pop_(),-18,.3);add(q(20,'mag-follow')-6,whoosh(.25,300,3600),-22);add(q(20,'susunod')-4,poof(),-16);add(q(20,'susunod')-2,spark(),-21)
# keep the voice clear
g=np.ones(sfxkit.N)
for w in J['words']:g[max(0,int((w['s']-.05)*sr)):int((w['e']+.05)*sr)]=.45
k=int(.12*sr);h=np.hanning(k);sfxkit.out[:]*=np.convolve(g,h/h.sum(),'same')[:,None]
finish(sys.argv[1])
