"""Video time <-> game time. The first character and the cyclist get a moderate slow motion (55 %)."""
import json,os,numpy as np
T0,T1=-2.4,30.0
_t=np.arange(T0,T1+1,1e-3)
def _s(a,b):x=np.clip((_t-a)/(b-a),0,1);return x*x*(3-2*x)
_r=1-.45*_s(.3,.6)*(1-_s(1.14,1.38))-.45*_s(14.2,14.45)*(1-_s(14.8,15.02))   # playback rate
_v=np.concatenate([[0],np.cumsum(1e-3/_r)[:-1]])
def video(t):return np.interp(t,_t,_v)
def game(v):return np.interp(v,_v,_t)
def rate(t):return np.interp(t,_t,_r)
FRAMES=int(video(T1)*30)
if __name__=="__main__":
    g=[game(i/30) for i in range(FRAMES)];json.dump([[round(float(x),5),round(float(rate(x)),4)] for x in g],open(os.path.join(os.path.dirname(os.path.abspath(__file__)),"times.json"),"w"));print(FRAMES,FRAMES/30,video(0),video(1.54))
