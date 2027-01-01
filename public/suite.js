import {T,group,cyl,box,ball,glow,v} from './geometry.js'
import {surface} from './surfaces.js'

// Deform a subdivided fabric box into rounded upholstery with inset buttons.
function cushion(parent,x,y,z,w,h,d,r,tufts=false){
 const geometry=new T.BoxGeometry(w,h,d,tufts?96:12,tufts?32:8,8)
 const points=geometry.attributes.position,point=v(),center=v(),inner=v(w/2-r,h/2-r,d/2-r)
 const low=inner.clone().negate(),colors=[]
 for(let i=0;i<points.count;i++){
  point.fromBufferAttribute(points,i)
  center.copy(point).clamp(low,inner)
  point.sub(center).normalize().multiplyScalar(r).add(center)
  let color=.9
  if(tufts&&point.z>0){
   const u=point.x/.34,v=point.y/.23
   const a=Math.abs(Math.sin(Math.PI*(u+v))),b=Math.abs(Math.sin(Math.PI*(u-v)))
   const fold=Math.exp(-a*9)+Math.exp(-b*9)
   point.z+=.038*(a*b)-.018*fold
   color=1-.25*fold
  }
  points.setXYZ(i,point.x,point.y,point.z)
  colors.push(color,color,color)
 }
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));geometry.computeVertexNormals()
 const mat=surface('fabric').clone()
 mat.roughness=.57;mat.vertexColors=true;mat.color.set(tufts?'#843344':'#76273a')
 // Maps belong to the shared fabric cache.
 mat.userData={upholstery:true}
 const m=new T.Mesh(geometry,mat)
 m.position.set(x,y,z);m.userData.temporary=true;m.castShadow=m.receiveShadow=true
 parent.add(m)
}
export function lounge(land,x){
 const sofa=group(land,x,0,-2.5)
 box(sofa,'#43201e',0,.275,0,3.12,.22,1.13)
 cushion(sofa,0,.83,-.46,3.16,1.21,.34,.12,true)
 for(let i=-1;i<=1;i++)cushion(sofa,.92*i,.51,.115,.91,.29,.88,.104)
 for(let i=-7;i<=7;i++)for(let j=-1;j<=1;j++){
  const offset=Math.abs(i%2)*.115
  ball(sofa,'#502127',i*.17,.83+j*.23+offset,-.31,.045)
 }
 for(const side of [-1,1]){
  for(const z of [-.43,.43])cyl(sofa,'#a7834f',side*1.39,.13,z,.094,.26)
  cushion(sofa,side*1.45,.627,.02,.33,.79,1.26,.15)
  cyl(sofa,'#864450',side*1.45,.99,.02,.31,1.28).rotation.x=Math.PI/2
  for(let i=0;i<12;i++){
   const angle=i*Math.PI/6
   ball(sofa,'#bb895d',side*1.45+.119*Math.cos(angle),.99+.119*Math.sin(angle),.663,.027)
  }
 }
}
export function sconces(root,land){
 for(const sign of [-1,1]){
  const x=sign*3.94
  cyl(land,'#604630',x,.05,-2.59,.58,.1)
  cyl(land,'#c4a06c',x,1.09,-2.59,.052,2.17)
  const lamp=new T.Mesh(new T.CylinderGeometry(.26,.46,.58,36),new T.MeshBasicMaterial({color:0xffdc97}))
  lamp.userData.temporary=true;lamp.material.userData.owned=true
  lamp.position.set(x,2,-2.59);root.add(lamp)
  for(let i=0;i<24;i++){
   const a=i*Math.PI/12
   const rod=cyl(land,'#b18c56',x+.36*Math.cos(a),2,-2.59+.36*Math.sin(a),.009,.617)
   rod.quaternion.setFromUnitVectors(v(0,1,0),v(-.2*Math.cos(a),.58,-.2*Math.sin(a)).normalize())
  }
  glow(root,x,2,-2.58,'#ffac68',2.1)
  const light=new T.PointLight(0xffab5e,5.2,5)
  light.position.set(x,1.82,-2.36);root.add(light)
 }
}
