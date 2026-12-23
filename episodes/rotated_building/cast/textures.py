import glob,os
from PIL import Image
for m in ['Business_Female_03','Business_Male_02','Business_Male_04','Delivery_Male_01','Business_Female_02','Business_Male_06']:
    b='/home/user/microsoft/microsoft-rocketbox/Assets/Avatars/Professions/'+m
    o='m/'+m;os.makedirs(o,exist_ok=True)
    for f in glob.glob(b+'/Textures/*.tga'):
        k='_'.join(os.path.basename(f)[:-4].split('_')[-2:]);i=Image.open(f);print(m,os.path.basename(f),i.size,i.mode)
        if max(i.size)>2048:i.thumbnail((2048,2048))
        i.save(f'{o}/{k}.png')
    open(o+'/a.fbx','wb').write(open(f'{b}/Export/{m}.fbx','rb').read())
