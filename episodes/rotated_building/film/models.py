import glob,os,numpy as np
from PIL import Image,ImageFilter
import sys
R=sys.argv[1].rstrip('/')+'/'  # path to microsoft-rocketbox/Assets/Avatars
O='m/'
for m in ['Adults/Female_Adult_11','Adults/Female_Adult_15','Adults/Male_Adult_03','Professions/Business_Male_01']:
    n=m.split('/')[1];os.makedirs(O+n,exist_ok=True)
    for f in glob.glob(R+m+'/Textures/*.tga'):
        k='_'.join(os.path.basename(f)[:-4].split('_')[-2:])
        if k.split('_')[0] in('body','head','opacity') and ('color' in k or 'normal' in k): 
            i=Image.open(f);i.thumbnail((1024,1024));i.save(O+n+'/'+k+'.png')
    open(O+n+'/a.fbx','wb').write(open(f'{R}{m}/Export/{n}.fbx','rb').read())
