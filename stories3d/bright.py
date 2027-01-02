# python3 bright.py <film>: mean brightness and dark share of the shot stills
from PIL import Image; import glob,sys,numpy as np
v=[(np.asarray(Image.open(f).convert('L').resize((135,240)),float)/255) for f in sorted(glob.glob(f'/home/user/New/stories3d/out/{sys.argv[1]}/c_*.jpg'))]
print('mean',np.mean([x.mean() for x in v]).round(3),'dark share',np.mean([(x<.15).mean() for x in v]).round(2),' '.join('%.2f'%x.mean() for x in v))
