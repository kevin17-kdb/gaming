import {group,hoop,spire,box,label,v,clamp} from './geometry.js'

// Shared world markers are ephemeral. They never transmit the name or content of a clue.
export function signals(root,players,colors){
 const marks=players.map((_,i)=>{
  const node=group(root),color=colors[i]
  hoop(node,'!'+color,0,.39,0,.53,.043).rotation.x=Math.PI/2
  const pin=spire(node,'!'+color,0,1.6,0,.32,.47);pin.rotation.x=Math.PI
  const tag=label(node,'P'+(i+1),0,2.08,0,.9,color)
  node.visible=false
  return {node,pin,tag,until:0}
 })
 function mark(i,x,z){
  const m=marks[i]
  if(!m.node.visible||m.node.position.distanceTo(v(x,0,z))>.15)tone(840,.13)
  m.node.position.set(x,0,z);m.until=performance.now()+6800;m.node.visible=true
 }
 const burst=group(root),sparks=[]
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let start=-10
 for(let i=0;i<15;i++){
  const a=i*2.4
  sparks.push({o:box(burst,i%2?'!#ffdd82':'!#adf8ff',0,0,0,.042,.124,.042),x:Math.sin(a),z:Math.cos(a),speed:2.7+i%4*.53})
 }
 burst.visible=false
 function pulse(p){
  if(reduced)return
  burst.position.copy(p);start=performance.now()
 }
 function update(ms,camera){
  const age=(ms-start)*.001
  burst.visible=start>=0&&age<.59
  if(burst.visible)for(const {o,x,z,speed} of sparks){
   o.position.set(x*age*1.8,.31+age*(speed-6*age),z*age*1.8)
   o.rotation.set(age*7,x,age*5);o.scale.y=.12*clamp(1-age*1.6,0,1)
  }
  for(const {node,pin,tag,until} of marks){
   node.visible=ms<until
   if(!node.visible)continue
   tag.quaternion.copy(camera.quaternion)
   if(!reduced)pin.position.y=1.64+.13*Math.sin(ms*.006)
  }
 }
 function packet(i){
  const m=marks[i]
  return performance.now()<m.until?[m.node.position.x,m.node.position.z]:[]
 }
 return {mark,update,packet,pulse}
}
