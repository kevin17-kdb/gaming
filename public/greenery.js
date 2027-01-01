import {T,seedRandom} from './geometry.js'

// A cluster contains actual folded leaf faces. Instance clusters in world
// space to avoid one draw call per plant.
let cluster
const leaves=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide})
function canopy(){
 if(cluster)return cluster
 const random=seedRandom(42),vertices=[],indices=[],colors=[]
 for(let i=0;i<62;i++){
  const a=2.4*i,r=Math.sqrt(random())*.52,y=random()*.54+.23*(1-r)-.38
  const x=r*Math.cos(a),z=r*Math.sin(a),length=.16+random()*.2,width=.06+random()*.084
  const j=vertices.length/3,dx=Math.cos(a),dz=Math.sin(a)
  vertices.push(x,y,z,x+dx*length*.5-dz*width,y+.09,z+dz*length*.5+dx*width,
   x+dx*length,y+random()*.32-.14,z+dz*length,x+dx*length*.5+dz*width,y+.06,z+dz*length*.5-dx*width)
  indices.push(j,j+1,j+2,j,j+2,j+3)
  const tone=.5+y*.69+random()*.38
  for(const v of [.58,.9,1.38,1])colors.push(tone*v,tone*v,tone*v*.83)
 }
 cluster=new T.BufferGeometry()
 cluster.setAttribute('position',new T.Float32BufferAttribute(vertices,3));cluster.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 cluster.setIndex(indices);cluster.computeVertexNormals()
 return cluster
}
export function shrubs(root){
 const list=[]
 return {
  add(color,x,y,z,w,h,d,rotation=0){
   const o=new T.Object3D()
   o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=rotation;o.updateMatrix()
   list.push([o.matrix,new T.Color(color)])
  },
  build(){
   if(!list.length)return
   const mesh=new T.InstancedMesh(canopy(),leaves,list.length)
   list.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,color)})
   mesh.receiveShadow=true;mesh.castShadow=true;root.add(mesh)
  }
 }
}
