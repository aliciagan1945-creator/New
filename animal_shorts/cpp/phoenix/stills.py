# Scene pictures with labels and captions, 4 at a time. stills.py film titles mont.ttf OUTDIR [scene numbers...]
import subprocess as sp,sys,os
C="""in a fire,|take off.|feathers burn first,|just an arm.|silver hairs|bounce heat away,|silver ant.|smoke fills|with every breath.|hold its breath|elephant seal,|almost two hours.|keeps burning,|turns to ash.|a fireproof bird|can't even fly.|let the feathers burn,|all grow back|actually happens.|a few feathers|its whole coat|in weeks.|walk into a fire,|fly back out.|glowing in the dark,|hunters follow|the flames to die,|one arrow|stops its heart.|a wood frog freezes|stops completely.|starts beating again.|that heart,|only a pause.|a little older.|to its cells.|One jellyfish,|a young one.|a pile of ashes.|start to move.|This is the phoenix.|in the comments.""".split('|')
assert len(C)==42
film,tit,font,d=sys.argv[1:5];n=[int(x) for x in sys.argv[5:]] or list(range(1,43));os.makedirs(d,exist_ok=True);P=[]
for k in range(4):
    q=n[k::4]
    if q:P.append((q,k,sp.Popen([film,f'{d}/{k}.rgb',f'{d}/{k}.txt','960','8',','.join('%d:.8'%i for i in q)],env=dict(os.environ,OMP_NUM_THREADS='1'))))
Z=960*540*3
for q,k,p in P:
    assert p.wait()==0;L=open(f'{d}/{k}.txt',encoding='latin-1').read().split('F ')[1:];b=open(f'{d}/{k}.rgb','rb')
    for i,s in enumerate(q):
        open(f'{d}/a.rgb','wb').write(b.read(Z));l=L[i].split('\n',1);open(f'{d}/a.txt','w',encoding='latin-1').write('F 0 %d\n'%s+l[1]);open(f'{d}/c.txt','w').write('-9 99 %s\n'%C[s-1])
        sp.run([tit,f'{d}/a.rgb',f'{d}/a.txt',f'{d}/c.txt',font,'960','0','1',f'{d}/b.rgb'],check=True);sp.run(f'ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 540x960 -i {d}/b.rgb {d}/scene_{s:02d}.png',shell=True,check=True)
    b.close();os.remove(f'{d}/{k}.rgb');os.remove(f'{d}/{k}.txt')
for f in 'a.rgb','a.txt','b.rgb','c.txt':os.remove(f'{d}/{f}')
