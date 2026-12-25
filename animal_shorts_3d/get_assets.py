# python3 get_assets.py boogeyman   -> downloads the models, textures, lighting and font that film uses (skips what is there)
import json,os,struct,subprocess,sys
from concurrent.futures import ThreadPoolExecutor
P=os.path.join(os.path.dirname(os.path.abspath(__file__)),sys.argv[1]);D=P+'/web/data/';A=json.load(open(P+'/assets.json'))
def get(u):
    r=subprocess.run(['curl','-sfL','--retry','5','--retry-delay','5','--max-time','170',u],capture_output=True)
    if r.returncode or not r.stdout:raise SystemExit(f'could not download {u} (curl {r.returncode})')
    return r.stdout
def save(u,p,fix=lambda b:b):
    if os.path.exists(p):return
    b=fix(get(u));os.makedirs(os.path.dirname(p),exist_ok=True);open(p+'.part','wb').write(b);os.replace(p+'.part',p)
api=lambda a:json.loads(get('https://api.polyhaven.com/files/'+a))
def plain(b):
    # three.js no longer reads the old specular-glossiness materials (they come out white), so turn them into standard ones
    X='KHR_materials_pbrSpecularGlossiness';n=struct.unpack('<I',b[12:16])[0];g=json.loads(b[20:20+n]);rest=b[20+n:]
    if X not in g.get('extensionsUsed',[]):return b
    for m in g.get('materials',[]):
        e=m.get('extensions',{}).pop(X,None)
        if e is None:continue
        p=m['pbrMetallicRoughness']={'metallicFactor':0,'roughnessFactor':1-.6*e.get('glossinessFactor',1),'baseColorFactor':e.get('diffuseFactor',[1,1,1,1])}
        if 'diffuseTexture' in e:p['baseColorTexture']=e['diffuseTexture']
    for k in('extensionsUsed','extensionsRequired'):
        if k in g:
            g[k]=[x for x in g[k] if x!=X]
            if not g[k]:del g[k]
    t=json.dumps(g,separators=(',',':')).encode();t+=b' '*(-len(t)%4)
    return b[:8]+struct.pack('<III',20+len(t)+len(rest),len(t),0x4E4F534A)+t+rest
def model(m):save(f"https://huggingface.co/datasets/allenai/objaverse/resolve/main/glbs/{m['shard']}/{m['id']}.glb",D+f"g/{m['id']}.glb",plain)
def ph(a):
    j=api(a)['gltf']['1k']['gltf'];save(j['url'],D+f'ph/{a}/{a}.gltf')
    for k,v in j['include'].items():save(v['url'],D+f'ph/{a}/{k}')
def hdr(a):save(api(a)['hdri']['1k']['hdr']['url'],D+f'ph/{a}.hdr')
def tex(t):
    a,k=t.rsplit('_',1);save(api(a)[{'diff':'Diffuse','nor':'nor_gl','rough':'Rough'}[k]]['1k']['jpg']['url'],D+f'tex/{t}.jpg')
with ThreadPoolExecutor(4) as e:
    J=[e.submit(f,x) for f,k in((model,'models'),(ph,'polyhaven_models'),(hdr,'polyhaven_hdris'),(tex,'textures')) for x in A[k]]
    J.append(e.submit(save,'https://raw.githubusercontent.com/google/fonts/main/ofl/poppins/Poppins-ExtraBold.ttf',D+'font/Poppins-ExtraBold.ttf'))
    for j in J:j.result()
print('done',len(J),'items')
