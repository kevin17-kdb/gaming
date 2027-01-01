import {T,v,panel,painted,clear,group,clamp,seedRandom} from './geometry.js'

// Focus the existing camera on a work surface. All picking happens in world coordinates.
export function detail(session,spot,finish){
 const paint=spot===-1
 const {root,s,view,camera}=session
 const canvas=view.querySelector('canvas'),ray=new T.Raycaster()
 const bits=group(root),controls=document.createElement('div')
 controls.className='detailBar'
 const instruction=document.createElement('strong')
 controls.append(instruction)
 function button(text,fn){
  const el=document.createElement('button');el.textContent=text
  el.onclick=fn;controls.append(el);return el
 }
 let stroke,done=false,progress=0,active=false
 const seed=seedRandom(35791*s.seed+163*s.level+571*s.id+spot*1747)
 const pos=paint?v(0,2.12,.15):v([-5.3,5.3,0][spot],spot===2?.733:1.185,spot===2?0:.28)
 const distance=paint?3.95:spot===2?1.73:1.49
 const plane=new T.Plane(paint?v(0,0,1):v(0,1,0),paint?-pos.z:-pos.y)
 const target=pos.clone().add(v(spot===2?(seed()-.5)*1.34:seed()*.39-.37,0,(spot===2?.49:.36)*(seed()>.5?1:-1)))
 let finger,beam,light
 if(paint){
  instruction.textContent=s.board.word
  paints.forEach((col,i)=>{
   const b=button('',()=>{ink=i;controls.querySelectorAll('.pigment').forEach(o=>o.classList.toggle('selected',o===b))})
   b.setAttribute('aria-label','Ink '+(i+1));b.className='pigment'+(ink===i?' selected':'');b.style.background=col
  })
  button('Undo',()=>send('undo'))
 }else{
  instruction.textContent='Sweep the surface with UV light. Hold over the print.'
  const mat=painted((c,w,h)=>{
   c.lineWidth=3.2;c.strokeStyle='#d9fffb'
   for(let k=1;k<=19;k++){
    c.beginPath()
    for(let j=0;j<150;j++){
     const a=j*.042,r=k*5.2+Math.sin(3*a+.18*k)*4
     c.lineTo(w/2+Math.cos(a)*r*.8+Math.sin(a*2)*4,h/2+r*Math.sin(a))
    }
    c.stroke()
   }
  },256,256)
  finger=panel(bits,mat,target.x,target.y+.006,target.z,.195,.225)
  finger.rotation.x=-Math.PI/2
  const uv=painted((c,w,h)=>{
   const g=c.createRadialGradient(128,128,3,128,128,128)
   g.addColorStop(0,'#9aabff66');g.addColorStop(.69,'#6159ffbb');g.addColorStop(.74,'#bbfaffbb');g.addColorStop(1,'#6e3afa00')
   c.fillStyle=g;c.fillRect(0,0,w,h)
  },256,256)
  uv.blending=T.AdditiveBlending
  beam=panel(bits,uv,pos.x,pos.y+.003,pos.z,.54,.54)
  beam.rotation.x=-Math.PI/2
  light=new T.PointLight(0x7345ff,1.6,.88);bits.add(light)
 }
 button('Back',()=>session.leaveDetail())
 view.classList.add('focused');view.append(controls)
 session.keys.clear();session.floorTarget=null;session.cursor.visible=false
 const start=camera.position.clone(),rotation=camera.quaternion.clone()
 let elapsed=0
 function point(event){
  const rect=canvas.getBoundingClientRect()
  ray.setFromCamera({x:2*(event.clientX-rect.left)/rect.width-1,y:1-2*(event.clientY-rect.top)/rect.height},camera)
  return ray.ray.intersectPlane(plane,v())
 }
 function input(event,type){
  if(done||elapsed<.42)return
  const p=point(event)
  if(paint){
   if(type==='cancel'){stroke=null;redraw();session.layout.refresh();return}
   if(type==='down'&&p&&Math.abs(p.x)<=2.56&&Math.abs(p.y-pos.y)<=1.54)stroke=[ink]
   if(!stroke)return
   if(p&&stroke.length<801){
    const x=clamp(Math.round((p.x/5.12+.5)*1000),0,1000)
    const y=clamp(Math.round((.5-(p.y-pos.y)/3.08)*600),0,600)
    stroke.push(x,y)
    const ctx=document.querySelector('#paper').getContext('2d')
    ctx.beginPath();ctx.strokeStyle=paints[stroke[0]];ctx.lineWidth=7;ctx.lineCap='round'
    ctx.moveTo(stroke.at(-4)??x,stroke.at(-3)??y);ctx.lineTo(x,y)
    if(stroke.length>=5)ctx.stroke()
    session.layout.refresh()
   }
   if(type==='up'){if(stroke.length>=5)send('line',stroke);stroke=null}
  }else{
   if(type==='down')active=true
   if(type==='up'||type==='cancel')active=false
   if(p)beam.position.set(p.x,pos.y+.003,p.z)
  }
 }
 function update(dt){
  elapsed+=dt
  const t=clamp(elapsed/.42,0,1),k=t*t*(3-2*t)
  const off=Math.max(distance,(paint?5.55:spot===2?2.65:1.72)/camera.aspect)
  camera.position.copy(pos).add(paint?v(0,0,off):v(0,off,.015))
  camera.lookAt(pos);camera.quaternion.slerp(rotation,1-k);camera.position.lerp(start,1-k)
  if(paint||done)return
  const d=beam.position.distanceTo(target)
  light.position.copy(beam.position);light.position.y+=.27
  finger.material.opacity=clamp(1.65-d*4,.035,1)
  progress=clamp(progress+dt*(active&&d<.185?1.9:-2),0,1)
  instruction.textContent=progress?'Lifting print  ·  '+Math.floor(progress*100)+'%':d<.185?'Print found  ·  Press and hold':d<.45?'Trace nearby  ·  Move closer':'Sweep with UV light  ·  Hold on the print'
  if(progress>=1){done=true;tone(710);session.leaveDetail();finish()}
 }
 return {input,update,dispose(){
  if(stroke){redraw();session.layout.refresh()}
  view.classList.remove('focused');controls.remove();bits.removeFromParent();clear(bits)
 }}
}
