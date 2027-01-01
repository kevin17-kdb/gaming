import {surface} from './surfaces.js'
import * as T from './three.module.js'
export {T}
export const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
export const clamp=T.MathUtils.clamp
export const mix=(a,b,t)=>a+(b-a)*t
export const damp=(a,b,rate,dt)=>mix(a,b,1-Math.exp(-rate*dt))
export function seedRandom(seed){return ()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)}
const cube=new T.BoxGeometry(),drum=new T.CylinderGeometry(.5,.5,1,16),orb=new T.SphereGeometry(.5,14,10),rock=new T.DodecahedronGeometry(.55),cone=new T.CylinderGeometry(.08,.5,1,10),tube=new T.CapsuleGeometry(.5,1,5,12)
const basic=new T.MeshBasicMaterial(),solid=new T.MeshStandardMaterial({roughness:.75,metalness:.12})
const mats=new Map()
export function material(col){
 if(col?.isMaterial)return col
 if(!mats.has(col)){
  const m=(typeof col==='string'&&col.startsWith('!')?basic:solid).clone()
  m.color.set(String(col).replace('!',''));mats.set(col,m)
 }
 return mats.get(col)
}
export function group(p,x=0,y=0,z=0){
 const o=new T.Group();o.position.set(x,y,z);p.add(o);return o
}
function unit(geo){
 return (p,col,x,y,z,w,h=w,d=w)=>{
  const type=col==='#297b60'||col==='#257154'?'turf':geo===cube&&w>.45&&d>.35&&h<.25?(d<.4||w>3.8||col==='#aa7247'||col==='#ba7341'?'oak':'paving'):''
  let mat=material(col)
  if(type&&!mat.isMeshBasicMaterial){
   const key=type+col
   if(!mats.has(key)){
    const textured=surface(type).clone()
    textured.color.copy(mat.color)
    mats.set(key,textured)
   }
   mat=mats.get(key)
  }
  const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d)
  o.receiveShadow=true;o.castShadow=!o.material.isMeshBasicMaterial;p.add(o);return o
 }
}
export const box=unit(cube),cyl=unit(drum),ball=unit(orb),stone=unit(rock),spire=unit(cone)
export function limb(p,col,x,y,z,w,h,d){
 return unit(tube)(p,col,x,y,z,w,h*.5,d||w)
}
export function hoop(p,col,x,y,z,r,thickness=.04){
 const o=new T.Mesh(new T.TorusGeometry(r,thickness,6,42),material(col))
 o.position.set(x,y,z);p.add(o);o.userData.temporary=true;return o
}
// Bake repeated architecture into a few GPU draws. Leave moving objects independent.
export function batch(root){
 root.updateWorldMatrix(true,true)
 const inv=root.matrixWorld.clone().invert(),sets=new Map(),remove=[]
 root.traverse(o=>{
  if(!o.isMesh||o.userData.temporary||(o.material.map&&!o.material.userData.surface)||o.material.transparent||o.isInstancedMesh)return
  const key=o.geometry.uuid+o.material.type+(o.material.userData.surface||"")
  if(!sets.has(key))sets.set(key,[])
  sets.get(key).push(o)
 })
 for(const objects of sets.values()){
  if(objects.length<2)continue
  const first=objects[0],m=new T.InstancedMesh(first.geometry,first.material.userData.surface?surface(first.material.userData.surface):first.material.isMeshBasicMaterial?basic:solid,objects.length)
  m.castShadow=first.castShadow;m.receiveShadow=true
  objects.forEach((o,i)=>{m.setMatrixAt(i,new T.Matrix4().multiplyMatrices(inv,o.matrixWorld));m.setColorAt(i,o.material.color);remove.push(o)})
  root.add(m)
 }
 for(const o of remove)o.removeFromParent()
}
export function clear(root){
 root.traverse(o=>{
  if(o.isInstancedMesh)o.dispose()
  if(o.userData.temporary)o.geometry.dispose()
  if(o.material?.userData?.upholstery)o.material.dispose()
  if(o.material?.userData?.owned){o.material.map?.dispose();o.material.dispose()}
 })
 root.clear()
}
export function painted(draw,width=512,height=256){
 const canvas=document.createElement('canvas')
 canvas.width=width;canvas.height=height;draw(canvas.getContext('2d'),width,height)
 const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4
 const m=new T.MeshBasicMaterial({map,transparent:true,side:T.DoubleSide,depthWrite:false})
 m.userData.owned=true;return m
}
const quad=new T.PlaneGeometry()
export function panel(parent,mat,x,y,z,w,h){
 const o=new T.Mesh(quad,mat);parent.add(o);o.position.set(x,y,z);o.scale.set(w,h,1);return o
}
export function label(p,txt,x,y,z,w=1.45,color='#ffedb1',flat=false){
 const mat=painted((c,width,height)=>{
  c.textAlign='center';c.textBaseline='middle';c.font='bold 88px sans-serif'
  c.lineWidth=11;c.strokeStyle='#071019';c.strokeText(txt,width/2,height/2,width-15)
  c.fillStyle=color;c.fillText(txt,width/2,height/2,width-15)
 },320,112)
 const o=panel(p,mat,x,y,z,w,w*.35)
 if(flat)o.rotation.x=-Math.PI/2
 return o
}
export function shadow(p,r=1){
 const mat=painted((ctx,w,h)=>{
  const g=ctx.createRadialGradient(w/2,h/2,0,w/2,h/2,w*.5)
  g.addColorStop(0,'#030710a8');g.addColorStop(1,'#05081200')
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
 },64,64)
 const sh=panel(p,mat,0,.018,0,r,r);sh.rotation.x=-Math.PI/2;return sh
}
export function glow(p,x,y,z,color,size){
 const m=painted((c,w,h)=>{
  const g=c.createRadialGradient(w/2,h/2,0,w/2,h/2,w/2)
  g.addColorStop(0,color+'ba');g.addColorStop(.26,color+'36');g.addColorStop(1,color+'00')
  c.fillStyle=g;c.fillRect(0,0,w,h)
 },64,64)
 m.blending=T.AdditiveBlending
 const mat=new T.SpriteMaterial({map:m.map,transparent:true,blending:T.AdditiveBlending,depthWrite:false})
 mat.userData.owned=true
 const o=new T.Sprite(mat);o.position.set(x,y,z);o.scale.set(size,size,1);p.add(o);m.dispose()
 return o
}
