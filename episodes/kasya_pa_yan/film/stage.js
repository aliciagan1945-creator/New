import {T,tex} from './lib.js'
export async function stage(w,h){const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(1);R.setSize(w,h);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.0
 const S=new T.Scene(),e=await tex('tx/sky.jpg',1);e.mapping=T.EquirectangularReflectionMapping;const pm=new T.PMREMGenerator(R);S.environment=pm.fromEquirectangular(e).texture;S.environmentIntensity=.55
 const hemi=new T.HemisphereLight(0xcfe6ff,0xc79a6b,1.1);S.add(hemi);const sun=new T.DirectionalLight(0xffe2b8,3.2);sun.castShadow=true;sun.shadow.mapSize.set(3072,3072);sun.shadow.bias=-.0004;sun.shadow.normalBias=.03;S.add(sun,sun.target)
 const sunAt=(x,y,z,s,d=[-.5,.8,.45])=>{sun.target.position.set(x,y,z);sun.position.set(x+d[0]*30,y+d[1]*30,z+d[2]*30);const c=sun.shadow.camera;c.left=-s;c.right=s;c.top=s;c.bottom=-s;c.near=1;c.far=70;c.updateProjectionMatrix()}
 const cam=new T.PerspectiveCamera(50,w/h,.05,300),look=(p,t,f=50,roll=0)=>{cam.fov=f;cam.position.set(...p);cam.up.set(Math.sin(roll),Math.cos(roll),0);cam.lookAt(...t);cam.updateProjectionMatrix()}
 return{R,S,hemi,sun,sunAt,cam,look}}
