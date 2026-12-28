# effects on the frames of main.js (30 fps) under the voice; no music. Run: python3 sfx.py voice.mp3 -> mix.wav
from sfxkit import *
import sys
start(2583/30)
def step(w):t=t_(.13);return bp(nz(.13),350,2600 if w else 1500)*np.exp(-t*34)+.8*np.sin(2*np.pi*88*t)*np.exp(-t*38)
def creak(d=.75):t=t_(d);f=210+170*t/d+30*np.sin(2*np.pi*5*t);x=np.sign(np.sin(2*np.pi*np.cumsum(f)/sr))*(.5+.5*np.sin(2*np.pi*np.cumsum(34-20*t)/sr))**3;return fade(bp(x,300,2600),.03,.2)
def rub(d=.5):t=t_(d);n=nz(d)[:len(t)];return fade((bp(n,160,1300)+.35*bp(n,1800,4200))*(.55+.45*np.sin(2*np.pi*17*t))*np.sin(np.pi*t/d)**.6,.02,.06)
def boom():t=t_(1.1);return np.sin(2*np.pi*np.cumsum(95*np.exp(-t*7)+34)/sr)*np.exp(-t*3.4)+.3*bp(nz(1.1),70,900)*np.exp(-t*9)
def pencil(d=.3):t=t_(d);return fade(bp(nz(d)[:len(t)],2200,7000)*(.5+.5*np.sin(2*np.pi*13*t)),.02,.08)
def flap():t=t_(.22);return bp(nz(.22),120,1800)[:len(t)]*np.exp(-t*16)*np.minimum(1,t*300)+.6*np.sin(2*np.pi*110*t)*np.exp(-t*24)
def ring():t=t_(.9);return fade(np.sin(2*np.pi*1046*t)*(np.sin(2*np.pi*16*t)>0)*.6+np.sin(2*np.pi*1318*t)*(np.sin(2*np.pi*16*t)<=0)*.6,.01,.1)
def cricket():t=t_(.3);return fade(np.sin(2*np.pi*4300*t)*(np.sin(2*np.pi*34*t)>0)*.5,.02,.05)
def whirr(d=1.6):t=t_(d);return fade(bp(nz(d)[:len(t)],900,5200)*(np.sin(2*np.pi*22*t)>.4),.05,.1)
# weather: quiet barangay -> storm -> under the shed roof -> storm -> thins out as the world turns to paper
wind_bed([(0,0),(205,0),(230,.5),(285,1),(370,.45),(820,.5),(860,1),(1690,1),(1840,0),(2583,0)],-30)
rain_bed([(0,0),(284,0),(292,1),(358,1),(378,.62),(815,.62),(845,.95),(1690,.9),(1770,.5),(1845,0),(2583,0)],-25)
# room
add(8,creak(.5),-25,.2);add(26,whoosh(.18,600,4000),-24,-.3);add(30,poof(),-20,.2);add(62,creak(.4),-26);add(108,boing(),-16);add(114,whoosh(.12,700,4500),-26,.3)
for f in(80,92,100,170,180,222,232):add(f,step(0),-20,.2 if f%4 else -.2)
add(200,tick(),-14,.2);add(203,creak(),-15,.1);add(222,thud(),-18,.3)
# he asks, nobody answers
for f in range(216,284,11):add(f,step(0),-25,-.3)
add(248,cricket(),-24,.4);add(262,cricket(),-24,-.4)
add(284,thunder(2.6),-7);add(287,splash(),-14)
for i,f in enumerate(range(294,366,8)):add(f,step(1),-13,(-.25,.25)[i%2]);add(f,splash(),-18,(-.3,.3)[i%2])
# shed
for f in range(392,480,17):add(f,drip(.8+.05*(f%5)),-24,.4)
add(404,poof(),-20,.2)
for f in(500,516,532):add(f,whoosh(.16,500,3500),-23,.2);add(f+6,creak(.25),-24,.2)
add(540,flap(),-15,.1);add(543,ding(),-23)
for i,f in enumerate((600,624,648,672)):add(f,thunder(1.5),-11);add(f-9,whoosh(.4,200,2600),-17,(-.4,.4)[i%2])
add(701,thunder(2.4),-7);add(706,wobble(.6),-26);add(797,tick(),-12,.2);add(799,whoosh(.25,400,4000),-15,.3);add(806,ding(),-20)
for i,f in enumerate((818,830,842,854)):add(f,step(1),-15,(-.25,.25)[i%2])
# the sky goes dark; the eraser
add(860,thunder(2.8),-6);add(890,thunder(1.8),-10);add(930,whoosh(.45,200,3200),-9);add(933,thunder(1.6),-9)
add(954,whoosh(.6,90,1500),-8);add(978,boom(),-3);add(978,thunder(1.4),-9);add(1008,boom(),-6);add(1026,boom(),-8);add(1040,boom(),-7)
for i,f in enumerate(range(1066,1284,15)):add(f,rub(.5),-8 if f<1166 else -9,(-.5,.5)[i%2]);add(f+2,boom(),-10)
add(1128,clang(.6),-10);add(1146,boom(),-5);add(1166,whoosh(.5,300,3600),-9)
for i,f in enumerate(range(1184,1318,6)):add(f,step(1),-15,(-.25,.25)[i%2])
add(1212,clang(.5),-9,-.5);add(1240,rub(.7),-6);add(1258,poof(),-16);add(1284,whoosh(.35,300,4000),-11,.4);add(1302,whoosh(.5,200,4500),-8)
# the shoot
add(1318,sniff(),-20,-.3);add(1332,whirr(2.2),-19,.2);add(1332,clang(1.6,.3),-20,.1);add(1346,ding(),-21);add(1405,boing(),-20,-.2);add(1427,clang(1.9,.25),-13);add(1474,poof(),-15);add(1476,boom(),-7)
for i,f in enumerate(range(1484,1686,7)):add(f,step(1),-16,(-.25,.25)[i%2])
add(1514,whoosh(.45,200,4200),-9)
for i,f in enumerate(range(1518,1590,14)):add(f,rub(.5),-6,(-.5,.5)[i%2]);add(f,boom(),-8)
for f in(1532,1548,1562,1574):add(f,poof(),-15,.2)
add(1582,whoosh(.4,200,4200),-10);add(1592,ding(),-18)
# Rita
add(1692,poof(),-22);add(1702,whoosh(.2,400,3600),-20,.2)
for f in range(1722,1840,20):add(f,rub(.45),-18,(-.6,.6)[f%40>19])
add(1745,tick(),-15);add(1754,flap(),-8);add(1790,whoosh(.35,300,3000),-18);add(1806,ding(),-18);add(1882,spark(),-17);add(1925,spark(),-19)
# drawn into a photograph, then home
for f in range(1950,2012,9):add(f,pencil(),-19,(-.3,.3)[f%2])
add(2030,ding(),-20);add(2050,whoosh(.8,150,1800),-17)
bed([(0,0),(2060,0),(2110,1),(2484,1),(2510,0),(2583,0)],st(200,900),-40)
for f in(2110,2150,2234,2330,2400,2446):add(f,bird(3),-25,(-.5,.5)[f%4==2])
add(2112,poof(),-20);add(2136,poof(),-22);add(2158,spark(),-19)
for f in(2190,2202,2214):add(f,step(0),-19,.4)
add(2224,tick(),-16);add(2336,poof(),-19);add(2362,whoosh(.2,300,2200),-24);add(2398,whoosh(.2,500,4000),-22,.3);add(2408,ring(),-23,.3);add(2438,tick(),-13,.3);add(2440,ring(),-23,.3)
# it has found him
add(2484,thunder(2.2),-8);add(2496,whoosh(.6,90,1500),-9);add(2512,boom(),-4);add(2526,spark(),-15);add(2530,boom(),-6);add(2540,spark(),-15);add(2562,rub(.6),-8)
# keep the voice clear: a deeper dip than sfxkit's own while he speaks
import json,sfxkit
W=json.load(open('t.json'))['words'];g=np.ones(sfxkit.N)
for w in W:g[max(0,int((w['s']-.05)*sr)):int((w['e']+.05)*sr)]=.52
k=int(.12*sr);h=np.hanning(k);sfxkit.out[:]*=np.convolve(g,h/h.sum(),'same')[:,None]
finish(sys.argv[1])
