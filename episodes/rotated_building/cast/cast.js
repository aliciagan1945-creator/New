import * as T from 'three'
import {FBXLoader} from 'three/addons/loaders/FBXLoader.js'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
const q=new URLSearchParams(location.search),W=+q.get('w')||720,H=+q.get('h')||1280
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setSize(W,H);document.body.append(R.domElement)
R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.05
const S=new T.Scene();S.environment=new T.PMREMGenerator(R).fromScene(new RoomEnvironment()).texture;S.environmentIntensity=.35
const tl=new T.TextureLoader()
const tex=async(u,srgb)=>{const t=await tl.loadAsync(u);if(srgb)t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
export async function load(name){
  const d='m/'+name+'/',o=await new FBXLoader().loadAsync(d+'a.fbx')
  const info=[]
  const cache={}
  const mk=async m=>{const k=/opacity/i.test(m.name)?'opacity':/head/i.test(m.name)?'head':'body';info.push(m.name)
    if(cache[k])return cache[k]
    if(k=='opacity')return cache[k]=new T.MeshStandardMaterial({map:await tex(d+'opacity_color.png',1),alphaTest:.35,side:T.DoubleSide,roughness:.7})
    const color=window.recolor?.[name]?.[k]||d+k+'_color.png'
    return cache[k]=new T.MeshStandardMaterial({map:await tex(color,1),normalMap:await tex(d+k+'_normal.png'),roughness:k=='head'?.62:.85})}
  const ms=[];o.traverse(m=>{if(m.isMesh)ms.push(m)})
  for(const m of ms){m.material=Array.isArray(m.material)?await Promise.all(m.material.map(mk)):await mk(m.material);m.castShadow=m.receiveShadow=true;m.frustumCulled=false}
  const b={};o.traverse(x=>{if(x.isBone)b[x.name]=x})
  o.scale.setScalar(.01);o.updateMatrixWorld(true)
  return {o,b,info}
}
// aim bone toward world direction (child is next joint)
export function aim(b,c,dir){b.updateWorldMatrix(true,true);const p=b.getWorldPosition(new T.Vector3()),e=c.getWorldPosition(new T.Vector3()).sub(p).normalize()
  const r=new T.Quaternion().setFromUnitVectors(e,dir.clone().normalize()),w=b.getWorldQuaternion(new T.Quaternion()).premultiply(r),pw=b.parent.getWorldQuaternion(new T.Quaternion()).invert();b.quaternion.copy(pw.multiply(w));b.updateWorldMatrix(false,true)}
window.api={T,S,R,load,aim,W,H,tex};window.loaded=true
