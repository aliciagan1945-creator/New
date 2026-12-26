# encode clean + captioned MP4s from hd/*.jpg. Pass a voice file to add narration: python3 finish.py voice.mp3
import subprocess,sys,json,glob,re
E=json.load(open('cues.json'))[-1]['e'];f=sorted(glob.glob('hd/*.jpg'));N=round(E*30);assert len(f)==N,(len(f),N)
open('list.txt','w').write(''.join(f"file '{x}'\nduration 0.0333333333\n" for x in f))
grade="eq=contrast=1.04:saturation=1.06:gamma=1.04,colorbalance=rs=.015:bs=-.02:rh=.015:bh=-.015,vignette=PI/6.5,noise=alls=3:allf=t"
sub="subtitles=captions.ass"
def ts(t):h,m,r=t.split(':');return f'{int(h)}:{m}:{r.replace(",",".")[:-1]}'
ass="""[Script Info]
PlayResX: 1080
PlayResY: 1920
WrapStyle: 0
[V4+ Styles]
Format: Name,Fontname,Fontsize,PrimaryColour,OutlineColour,BackColour,Bold,Outline,Shadow,Alignment,MarginL,MarginR,MarginV,BorderStyle,Encoding
Style: C,Liberation Sans,78,&H00FFFFFF,&H00100B08,&H80000000,-1,7,2,2,110,110,470,1,1
[Events]
Format: Layer,Start,End,Style,Text
"""
for b in open('captions.srt').read().strip().split('\n\n'):
    n,t,x=b.split('\n');a,z=t.split(' --> ');ass+=f"Dialogue: 0,{ts(a)},{ts(z)},C,{{\\fad(40,0)}}{x}\n"
open('captions.ass','w').write(ass)
au=['-i','sfx.wav'];mp='1:a'
flt=f"[0:v]{grade},format=yuv420p,split[a][b];[b]{sub}[c]"
if len(sys.argv)>1:au+=['-i',sys.argv[1]];flt+=";[1:a]volume=.35[s];[2:a]aresample=48000,apad[v];[s][v]amix=2:duration=first:normalize=0,asplit[x][y]"
else:flt+=";[1:a]asplit[x][y]"
enc=['-r','30','-c:v','libx264','-preset','medium','-crf','19','-c:a','aac','-b:a','192k','-movflags','+faststart','-frames:v',str(N)]
subprocess.run(['ffmpeg','-y','-v','error','-f','concat','-safe','0','-i','list.txt',*au,'-filter_complex',flt,'-map','[a]','-map','[x]',*enc,'clean.mp4','-map','[c]','-map','[y]',*enc,'captioned.mp4'],check=True)
