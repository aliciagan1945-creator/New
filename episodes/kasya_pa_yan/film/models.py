# raw Rocketbox downloads -> m/<name>/{a.fbx,body_color.png,...}
import glob,os,shutil,sys
from concurrent.futures import ProcessPoolExecutor as P
from PIL import Image
def go(f):
    n,k=os.path.basename(f)[:-4].split('__');k='_'.join(k.split('_')[-2:])
    try:i=Image.open(f);i.load()
    except Exception as e:return f'BAD {f} {e}'
    if max(i.size)>1024:i.thumbnail((1536,1536) if 'body_color' in k or 'head_color' in k else (1024,1024))
    os.makedirs('m/'+n,exist_ok=True);i.save(f'm/{n}/{k}.png')
if __name__=='__main__':
    for f in glob.glob('raw/*.fbx'):
        n,k=os.path.basename(f).split('__')
        if n=='Animations':shutil.copy(f,'a/'+k.replace('.max',''))
        else:os.makedirs('m/'+n,exist_ok=True);shutil.copy(f,f'm/{n}/a.fbx')
    with P(4) as p:print([x for x in p.map(go,[f for f in glob.glob('raw/*.tga') if 'spec' not in f]) if x])
