import {T,group,shadow,v} from './geometry.js'

// Truncate each edge of an icosahedron at its thirds for 12 pentagons
// and 20 hexagons. Project the stitched faces back onto the ball.
function shell(){
 const base=new T.IcosahedronGeometry(1,0),pos=base.attributes.position
 const data=[],colors=[],corners=new Map()
 function panel(polygon,color){
  const center=polygon.reduce((sum,p)=>sum.add(p),v()).normalize()
  for(let i=0;i<polygon.length;i++){
   const a=polygon[i],b=polygon[(i+1)%polygon.length]
   for(const p of [a,b,center]){
    const q=p.clone().lerp(center,.016).normalize()
    data.push(q.x,q.y,q.z)
    const c=p===center?color:color*.79
    colors.push(c,c,c*.96)
   }
  }
 }
 for(let n=0;n<pos.count;n+=3){
  const points=[0,1,2].map(j=>v().fromBufferAttribute(pos,n+j))
  const hex=[]
  for(let i=0;i<3;i++){
   const a=points[i],b=points[(i+1)%3],key=a.toArray().join()
   const p=a.clone().lerp(b,1/3).normalize()
   hex.push(p,a.clone().lerp(b,2/3).normalize())
   if(!corners.has(key))corners.set(key,{a,ring:[]})
   corners.get(key).ring.push(p)
  }
  panel(hex,.98)
 }
 for(const {a,ring} of corners.values()){
  const x=v().crossVectors(a,v(1,1,1)).normalize(),y=v().crossVectors(a,x)
  const angle=p=>Math.atan2(p.dot(y),p.dot(x))
  panel(ring.sort((p,q)=>angle(p)-angle(q)),.019)
 }
 base.dispose()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
 geo.setAttribute('normal',new T.Float32BufferAttribute(data,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 return geo
}
const panels=shell(),leather=new T.MeshStandardMaterial({vertexColors:true,roughness:.54,side:T.DoubleSide})
export function football(root){
 const orb=group(root),skin=new T.Mesh(panels,leather)
 skin.position.y=.209;skin.scale.setScalar(.178);skin.castShadow=skin.receiveShadow=true;orb.add(skin)
 shadow(orb,.57).position.y=.035
 return {orb,skin}
}
