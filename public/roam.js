import {trialScene} from './trials.js'
import {trials,recordTurn} from './trial-rules.js'
import {signals} from './signals.js'
import {detail} from './detail.js'
import {T,v,clamp,damp,clear,group,box,ball,cyl,hoop,batch} from './geometry.js'
import {runner} from './actor.js'
import {district} from './district.js'
import {field,place,mazeSize,spacing} from './field.js'
const $=q=>document.querySelector(q),body=document.body
const enabled=()=>body.classList.contains('roaming')
let game,renderer,classic=false
const qualityLevels=['Auto','Ultra','Smooth']
let quality=Number(localStorage.renderQuality)||0
const direction=(x,z)=>Math.atan2(-x,-z)
function turn(a,b,k){return a+Math.atan2(Math.sin(b-a),Math.cos(b-a))*k}
function panel(on){
 body.classList.toggle('instruments',on)
 if(game){if(on)game.leaveDetail();game.keys.clear();game.floorTarget=null;game.stick={x:0,z:0};if(!on)game.resize()}
}
function end(){
 $('#perspective')?.remove()
 if(game){game.dispose();game=null}
 body.classList.remove('roaming','instruments')
}
function sync(s,old){
 if(s.game>=201||s.phase!=='play'){end();return}
 if(!$('#perspective')){
  const button=document.createElement('button')
  button.id='perspective'
  button.onclick=()=>{
   classic=!classic
   if(classic){end();if(state.game===1)caseTab('search')}
   sync(state)
  }
  $('.hud').insertBefore(button,$('#talk'))
 }
 $('#perspective').textContent=classic?'Try 3D':'Classic'
 if(classic)return
 try{
  if(!game||game.code!==s.code||game.s.game!==s.game||game.level!==s.level){
   if(game)game.dispose()
   game=null;body.classList.remove('instruments')
   renderer??=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance',alpha:false})
   renderer.shadowMap.enabled=true
   renderer.shadowMap.type=T.PCFSoftShadowMap
   game=new Session(s)
  }
  game.sync(s,old)
 }catch(e){
  console.error(e);classic=true;end();$('#roam')?.remove();sync(s)
  notify('3D unavailable. Classic controls are active.')
 }
}
function bike(parent){
 const m=group(parent)
 for(const z of [-.81,.81]){
  const tire=hoop(m,'#101118',0,.4,z,.31,.105);tire.rotation.y=Math.PI/2
  for(const x of [-.1,.1])hoop(m,'!#66edff',x,.4,z,.24,.022).rotation.y=Math.PI/2
  const center=cyl(m,'#202e41',0,.4,z,.43,.16);center.rotation.z=Math.PI/2
 }
 box(m,'#101927',0,.59,0,.44,.36,1.44)
 box(m,'#30bbd5',0,.79,-.34,.55,.41,.9).rotation.x=.24
 box(m,'#231e2b',0,.875,.28,.52,.15,.88)
 box(m,'!#ffe3a0',0,.82,-.824,.3,.11,.08)
 box(m,'!#ff3d4f',0,.85,.82,.38,.08,.04)
 box(m,'#152432',0,1.26,-.53,.97,.08,.06)
 for(const sign of [-1,1]){
  box(m,'#d3ad71',sign*.148,.8,-.65,.048,.92,.058).rotation.x=.34
  box(m,'#45546b',sign*.296,.43,.39,.115,.134,.82)
 }
 batch(m);return m
}
class Session{
 constructor(s){
  this.s=s;this.code=s.code;this.level=s.level
  this.root=new T.Scene()
  this.camera=new T.PerspectiveCamera(57,1,.065,280)
  this.keys=new Set();this.stick={x:0,z:0}
  this.events=new AbortController()
  this.view=document.createElement('div');this.view.id='roam'
  this.view.innerHTML=`<div class="mission"><small></small><h2></h2><p></p><div id="intel"></div></div>
  <canvas width="260" height="260" id="radar"></canvas>
  <div class="motionBar"><button id="ping" title="Mark a location for your party (P)">Ping</button><button id="eyes">POV</button><button id="lens">Map</button><button id="task">Rules</button><button id="motor">Ride</button><button id="hop">Jump</button></div>
  <button id="use"></button><div id="joy"><div></div></div>
  <div class="controlLegend">WASD · move　Shift · run　Space · jump　Drag · look　E · use　V · map</div>`
  $('.room').prepend(this.view);this.view.prepend(renderer.domElement)
  body.classList.add('roaming')
  this.maze=s.game===0;this.inside=s.game===1
  this.bound=this.maze?(s.board.w*mazeSize/2+.65):this.inside?7:Math.max(13,Math.ceil((s.board.w||0)*.83)+6)
  this.region=district(this.root,s,chooseEnvironment(s.game,s.board),this.bound)
  this.players=s.players.map((_,i)=>{
   const obj=runner(this.root,colors[i],this.region.theme,i)
   const spawn=this.maze?place(s.board.pos[i],s.board.w,mazeSize):this.inside?v((i-1)*1.24,0,4.15):v((i-1)*1.15,0,Math.min(this.bound-2,(s.board.w||0)*.825+5))
   obj.root.position.copy(spawn)
   return {...obj,y:0,vy:0,speed:0,vel:v(),saddle:false,lastCell:this.maze?s.board.pos[i]:null}
  })
  if(!this.maze&&!this.inside&&s.game!==2){
   this.ride=bike(this.root)
   this.ride.position.copy(this.players[0].root.position).add(v(-1.75,0,-.6))
  }else $('#motor').hidden=true
  this.yaw=this.maze&&s.board.map[s.board.w+2]?-Math.PI/2:this.maze?Math.PI:0;this.pitch=this.maze?.74:.31;this.zoom=this.inside?3.1:5.3
  if(this.maze)this.players.forEach(a=>a.root.rotation.y=this.yaw)
  this.top=false;this.now=performance.now();this.nextNet=0;this.network={}
  this.reach=0;this.floorTarget=null
  this.signals=signals(this.root,s.players,colors)
  this.cursor=hoop(this.root,'!#ffe3a3',0,.4,0,.79,.031)
  this.cursor.rotation.x=Math.PI/2
  this.orbit=this.yaw;this.tilt=this.pitch;this.radius=this.zoom;this.scale=1;this.average=.017
  this.attach()
  this.resize()
  this.frame=requestAnimationFrame(t=>this.tick(t))
 }
 dispose(){
  this.leaveDetail();this.events.abort();cancelAnimationFrame(this.frame);this.view.remove()
  this.root.traverse(o=>{if(o.isLight)o.shadow?.dispose()})
  clear(this.root);renderer.renderLists.dispose()
 }
 get me(){return this.players[this.s.id]}
 get pos(){return this.me.root.position}
 get paused(){return body.classList.contains('instruments')||body.classList.contains('talking')||!!$('dialog[open]')}
 resize(){
  const w=this.view.clientWidth||innerWidth,h=this.view.clientHeight||innerHeight
  const ratio=quality===1?Math.min(2,Math.max(1.25,devicePixelRatio),2560/w):quality===2?Math.min(.85,1120/w):Math.min(1.5,devicePixelRatio,1800/w)*this.scale
  renderer.setPixelRatio(ratio)
  renderer.shadowMap.enabled=quality!==2
  renderer.setSize(w,h,false)
  this.camera.aspect=w/h;this.camera.updateProjectionMatrix()
 }
 sync(s,old){
  this.s=s
  if(old&&old.level===s.level&&old.moves!==s.moves){
   if(this.maze&&s.board.found.some((v,i)=>v&&!old.board.found[i]))this.signals.pulse(this.pos)
   else if(this.acted&&this.acted.moves===old.moves)this.signals.pulse(this.acted.p)
   this.acted=null
  }
  if(old?.id!==s.id){
   this.pinging=false;$('#ping').textContent='Ping';this.leaveDetail();this.message='';this.follow=null;if(!old||s.game<3)panel(false)
   if(old)renderer.clear()
  }
  if(old&&old.code===s.code&&old.phase==='play'&&s.id===old.id&&old.moves===s.moves&&old.level===s.level&&this.layout)return
  this.layout?.dispose()
  this.layout=field(this.root,s,{flag:()=>flag,inspect:i=>this.inspect(i),panel:()=>s.board.artist===s.id?this.enterDetail(-1):this.showTask()})
  if(this.maze){
   const index=s.board.pos[s.id]
   if(!this.walking&&index!==this.me.lastCell){
    this.pos.copy(place(index,s.board.w,mazeSize));this.me.lastCell=index
   }
  }
  this.hud()
 }
 hud(){
  const {board:b,id,game:g,level,total,players}=this.s
  const turn=b.turn
  const stage=$('#stage')
  $('.mission small').textContent=(g===1?'CASE ':'STAGE ')+(level+1)+' / '+total+(turn!=null?'   ·   '+(turn===id?'YOUR TURN':'P'+(turn+1)+' TO PLAY'):'')
  $('.mission h2').textContent=g===1?b.story[0]:g===0?b.story[0]:games[g][0]
  const text=g===1?(b.unlocked[id]?'Compare your notes and identify the suspect.':(3-b.discovered.length)+' traces left. Search the desks and the central table.'):
   g===0?(!b.found[id]?'Find the crystal matching your colour.':!b.open?'Occupy both plates together.':'Meet your team at the portal.'):
   g===2?(b.artist===id?'Use the easel to draw '+b.word:'Inspect the painting and guess the scene.'):
   g===3?'Rotate your circuits to reconnect the station.':g===4?'Avoid traps. Step toward the vault.':games[g][2]
  if(this.s.run){
   const r=this.s.run
   $('.mission h2').textContent=missionNames[g]||games[g][0]
   $('.mission small').textContent='CH '+(r.chapter+1)+' / 12   ·   MISSION '+(r.step+1)+' / 4'+(turn!=null?' · '+(turn===id?'YOUR TURN':'P'+(turn+1)):'')
  }
  $('.mission p').textContent=this.s.run?serials[this.s.run.story][4][this.s.run.chapter][2+this.s.run.plan[this.s.run.step<2?0:1]]+' · '+text:text
  const info=[...stage.querySelectorAll('.tabletop>.file,.tabletop>.entry,.tabletop>.meter,.tabletop>.readout,.tabletop>.cargo,.tabletop>.ranking,.tabletop>b,.tabletop>p:not(:empty)')].map(n=>[...n.childNodes].map(child=>child.textContent.trim()).join(' ')).join('  •  ')
  $('#intel').textContent=this.maze?b.found.filter(Boolean).length+' / '+players.length+' crystals':g===1?this.message||'':info
  $('#task').textContent=this.inside?'Notebook':g===2?'Studio':'Board'
  $('#task').onclick=()=>this.showTask()
  guideHUD(this.s,this)
  if(this.inside&&body.classList.contains('instruments')&&casePanel==='search')panel(false)
 }
 enterDetail(i){
  if(this.top)this.map()
  this.detail=detail(this,i,()=>this.inspect(i,true))
 }
 leaveDetail(){
  this.detail?.dispose();this.detail=null
  this.follow=null
 }
 inspect(i,scanned=false){
  if(!scanned&&!this.s.board.discovered.includes(i))return this.enterDetail(i)
  const here=this.s.id
  inspectSpot(i).then(()=>{
   if(game!==this||!this.inside)return
   const b=this.s.board
   if(here!==this.s.id)return
   this.message=b.findings[b.discovered.indexOf(i)]||''
   this.hud()
  })
 }
 showTask(){
  if(this.s.trial)return $('#perspective').click()
  if(this.inside)caseTab('notes')
  panel(true)
 }
 attach(){
  const on=(obj,ev,fn)=>obj.addEventListener(ev,fn,{signal:this.events.signal})
  const canvas=renderer.domElement
  const preset=document.createElement('button')
  preset.id='quality';preset.textContent=qualityLevels[quality];preset.title='Graphics quality · click to cycle'
  $('#perspective').before(preset)
  preset.onclick=()=>{
   quality=(quality+1)%3;localStorage.renderQuality=quality
   this.scale=1;this.resize();preset.textContent=qualityLevels[quality]
   notify(['Auto · adaptive resolution','Ultra · higher pixel density','Smooth · lower resolution without dynamic shadows'][quality])
  }
  this.events.signal.addEventListener('abort',()=>preset.remove())
  on(window,'resize',()=>this.resize())
  on(window,'blur',()=>{this.keys.clear();this.stick={x:0,z:0}})
  on(window,'keydown',e=>{
   if(e.key==='Escape'&&!$('dialog[open]')){if(this.s.trial){e.preventDefault();$('#perspective').click();return}this.leaveDetail();panel(false);return}
   if(this.detail)return
   if(this.paused||e.target.closest?.('input,textarea,select'))return
   if(!['KeyW','KeyA','KeyS','KeyD','KeyE','KeyF','KeyQ','KeyV','KeyR','KeyP','ShiftLeft','ShiftRight','Space','ControlLeft','ArrowLeft','ArrowUp','ArrowDown','ArrowRight'].includes(e.code))return
   e.stopPropagation();e.preventDefault();this.keys.add(e.code)
   if(e.repeat)return
   if(e.code==='KeyE')this.use()
   if(e.code==='KeyV')this.map()
   if(!this.s.trial&&e.code==='KeyP')$('#ping').click()
   if(e.code==='KeyR')this.eyes()
   if(e.code==='KeyF')this.mount()
   if(e.code==='KeyQ')this.showTask()
   if(e.code==='Space')this.jump()
  })
  on(window,'keyup',e=>this.keys.delete(e.code))
  let drag=null
  on(canvas,'pointerdown',e=>{
   if(e.isTrusted)canvas.setPointerCapture(e.pointerId)
   if(this.detail)return this.detail.input(e,'down')
   drag={x:e.clientX,y:e.clientY,d:0}
  })
  on(canvas,'pointermove',e=>{
   if(this.detail)return this.detail.input(e,'move')
   if(!drag)return
   const dx=e.clientX-drag.x,dy=e.clientY-drag.y
   drag={x:e.clientX,y:e.clientY,d:drag.d+Math.abs(dx)+Math.abs(dy)}
   this.orbit-=dx*.0042;this.tilt=clamp(this.tilt+dy*.0036,this.first?-.95:.02,1.24)
  })
  on(canvas,'pointercancel',e=>{drag=null;this.detail?.input(e,'cancel')})
  on(canvas,'pointerup',e=>{
   if(this.detail)return this.detail.input(e,'up')
   if(drag&&drag.d<7)this.tap(e)
   drag=null
  })
  on(canvas,'wheel',e=>{if(!this.detail)this.radius=clamp(this.radius+e.deltaY*.003,1.8,10)})
  const joy=$('#joy')
  const steer=e=>{
   const r=joy.getBoundingClientRect()
   let x=(e.clientX-r.left-r.width*.5)/40,z=(e.clientY-r.top-r.height*.5)/40
   const m=Math.max(1,Math.hypot(x,z))
   const strength=clamp((Math.hypot(x,z)-.11)/.89,0,1)/Math.max(.001,Math.hypot(x,z))
   this.stick={x:x*strength,z:z*strength}
   joy.firstChild.style.transform=`translate(${35*x/m}px,${35*z/m}px)`
  }
  on(joy,'pointerdown',e=>{joy.setPointerCapture(e.pointerId);steer(e)})
  on(joy,'pointermove',e=>{if(joy.hasPointerCapture(e.pointerId))steer(e)})
  on(joy,'lostpointercapture',()=>{this.stick={x:0,z:0};joy.firstChild.style.transform=''})
  $('#ping').onclick=()=>{
   this.pinging=!this.pinging
   $('#ping').textContent=this.pinging?'Cancel':'Ping'
   if(this.pinging)notify('Tap the ground or map to mark a location for your team.')
  }
  $('#eyes').onclick=()=>this.eyes()
  $('#hop').onclick=()=>this.jump();$('#motor').onclick=()=>this.mount()
  $('#lens').onclick=()=>this.map();$('#use').onclick=()=>this.use()
  const close=document.createElement('button');close.id='resume3d';close.textContent='Return to world'
  close.onclick=()=>panel(false);this.view.after(close)
  this.events.signal.addEventListener('abort',()=>close.remove())
 }
 eyes(){
  if(this.top)this.map()
  this.first=!this.first;this.tilt=this.first?.12:this.maze?.74:.31
  $('#eyes').textContent=this.first?'Follow':'POV'
 }
 map(){this.top=!this.top;this.view.classList.toggle('overhead',this.top);$('#lens').textContent=this.top?'Follow':'Map'}
 tap(e){
  const r=renderer.domElement.getBoundingClientRect(),ray=new T.Raycaster()
  ray.setFromCamera({x:2*(e.clientX-r.left)/r.width-1,y:1-2*(e.clientY-r.top)/r.height},this.camera)
  const p=ray.ray.intersectPlane(new T.Plane(v(0,1,0),-.24),v())
  if(p)p.y=0
  if(this.pinging){
   if(!p||Math.max(Math.abs(p.x),Math.abs(p.z))>this.bound)return notify('Choose a point inside the play area.')
   this.signals.mark(this.s.id,p.x,p.z);$('#ping').click();return
  }
  if(this.inside||this.s.game===2){
   for(const obj of this.layout.targets){
    const center=obj.p.clone();center.y=this.inside?(obj.p.x?1.77:1.32):2.12
    if(ray.ray.distanceToPoint(center)<(this.inside?.52:1.85)){
     if(obj.p.distanceTo(this.pos)<obj.reach)this.use(obj)
     else this.floorTarget=obj
     return
    }
   }
  }
  if(!p)return
  const target=this.near(p,1.1)
  if(target&&target.p.distanceTo(this.pos)<target.reach){this.use(target);return}
  if(this.top&&target&&!this.inside){this.use(target);return}
  this.floorTarget=target||{p}
 }
 jump(){
  if(this.s.trial?.mode===1)return this.use()
  if(this.me.y<.02&&!this.me.saddle){this.me.vy=5.9;tone(185)}
 }
 mount(){
  if(this.s.trial)return
  if(!this.ride||this.me.y>0)return
  const a=this.me
  if(!a.saddle&&this.ride.position.distanceTo(this.pos)>2.6)return notify('Walk closer to the cyan bike.')
  if(this.players.some(o=>o!==a&&o.saddle))return notify('Bike in use')
  a.saddle=!a.saddle;a.speed=0;a.vel.set(0,0,0)
  if(a.saddle){this.pos.copy(this.ride.position);a.root.rotation.y=this.ride.rotation.y}
  else this.pos.x=clamp(this.pos.x+1,-this.bound+1,this.bound-1)
  this.floorTarget=null
 }
 near(point,max){
  let best
  for(const obj of this.layout.targets){
   const d=obj.p.distanceTo(point)
   if(d<Math.min(max,obj.reach)){best=obj;max=d}
  }
  return best
 }
 use(target=this.near(this.pos,3)){
  if(this.s.trial)return this.layout.shoot()
  if(!target||this.paused)return
  this.reach=performance.now()+350;this.floorTarget=null
  this.acted={p:target.p,moves:this.s.moves}
  target.run()
 }
 free(x,z){
  const m=this.s.trial?10.65:this.bound-.39
  if(Math.abs(x)>m||Math.abs(z)>m)return false
  return !this.region.blocks.some(o=>Math.abs(x-o.x)<o.w+.27&&Math.abs(z-o.z)<o.d+.27)
 }

 move(dt,t){
  this.yaw=turn(this.yaw,this.orbit,1-Math.exp(-dt*22))
  this.pitch=damp(this.pitch,this.tilt,22,dt);this.zoom=damp(this.zoom,this.radius,13,dt)
  const a=this.me,p=this.pos,k=this.keys
  let x=Number(k.has('KeyD')||k.has('ArrowRight'))-Number(k.has('KeyA')||k.has('ArrowLeft'))+this.stick.x
  let z=Number(k.has('KeyS')||k.has('ArrowDown'))-Number(k.has('KeyW')||k.has('ArrowUp'))+this.stick.z
  const running=this.s.trial?.mode===2||k.has('ShiftLeft')||k.has('ShiftRight')||Math.hypot(this.stick.x,this.stick.z)>.95
  const low=k.has('ControlLeft')
  let input=v(x,0,z).applyAxisAngle(v(0,1,0),this.top?0:this.yaw).clampLength(0,1)
  if(input.lengthSq())this.floorTarget=null
  if(this.floorTarget&&!a.saddle){
   const dest=this.floorTarget
   input.copy(dest.p).sub(p)
   if(input.length()<(dest.run?dest.reach*.87:.22)){
    if(dest.run)this.use(dest)
    this.floorTarget=null;input.set(0,0,0)
   }else input.normalize()
  }
  if(a.saddle){
   a.speed=damp(a.speed,-z*11,z?2.9:4,dt)
   a.root.rotation.y-=x*dt*2.45*clamp(Math.abs(a.speed)*.4,.28,1)*Math.sign(a.speed||1)
   a.vel.set(-Math.sin(a.root.rotation.y),0,-Math.cos(a.root.rotation.y)).multiplyScalar(a.speed)
   this.orbit=turn(this.orbit,a.root.rotation.y,1-Math.exp(-dt*3.6))
  }else{
   if(input.lengthSq()>.01)a.root.rotation.y=turn(a.root.rotation.y,direction(input.x,input.z),1-Math.exp(-14*dt))
   a.vel.lerp(input.multiplyScalar(low?1.25:running?5.95:2.78),1-Math.exp(-dt*(a.y>.01?4:input.lengthSq()>.01?11:18)))
  }
  const nx=p.x+a.vel.x*dt,nz=p.z+a.vel.z*dt
  if(this.free(nx,p.z))p.x=nx;else a.vel.x=0
  if(this.free(p.x,nz))p.z=nz;else a.vel.z=0
  if(this.maze){
   const b=this.s.board,i=Math.round(p.x/mazeSize)+(b.w-1)/2+(Math.round(p.z/mazeSize)+(b.w-1)/2)*b.w
   if(i!==a.lastCell&&!this.walking&&b.map[i]){
    const d=i-a.lastCell
    if([1,-1,b.w,-b.w].includes(d)){
     a.lastCell=i;this.walking=true
     const seat=this.s.id
     send('move',d).finally(()=>{
      this.walking=false
      const confirmed=this.s.board.pos[seat]
      if(confirmed!==a.lastCell){
       a.lastCell=confirmed;a.root.position.copy(place(confirmed,b.w,mazeSize))
      }
     })
    }else p.copy(place(a.lastCell,b.w,mazeSize))
   }
  }
  a.vy-=16.4*dt;a.y=Math.max(0,a.y+a.vy*dt)
  if(a.y===0)a.vy=0
  if(a.saddle){
   this.ride.position.set(p.x,0,p.z);this.ride.rotation.y=a.root.rotation.y
   this.ride.rotation.z=damp(this.ride.rotation.z,-clamp(x,-1,1)*clamp(a.speed/35,-.22,.29),8,dt)
   a.root.rotation.z=this.ride.rotation.z
   a.root.position.y=.23
  }else{a.root.position.y=0;a.root.rotation.z=0
   if(this.ride)this.ride.rotation.z=0
  }
  // Pose and movement are independent of the room's turn order.
  a.pose(dt,a.saddle?0:a.vel.length(),a.y,a.vy,t,low||a.saddle,performance.now()<this.reach||a.saddle)
  if(this.ride)$('#motor').textContent=a.saddle?'Exit bike':'Ride'
  const focus=this.near(p,3)
  this.cursor.visible=!!focus
  if(focus){
   this.cursor.position.set(focus.p.x,this.inside?1.11:.38,focus.p.z)
   this.cursor.scale.setScalar(1+.055*Math.sin(t*5))
  }
  const use=$('#use')
  use.hidden=!focus;use.textContent=focus?'E   ·   '+(typeof focus.name==='function'?focus.name():focus.name):''
 }
 look(dt){
  const b=this.s.board
  this.follow??=this.pos.clone()
  const p=this.follow.lerp(this.pos,1-Math.exp(-dt*12))
  const fov=this.top?57:57+Math.min(9,this.me.vel.length()*.86)
  this.camera.fov=damp(this.camera.fov,fov,8,dt)
  this.camera.updateProjectionMatrix()
  if(this.top){
   const size=this.s.trial?24:this.maze?b.w*mazeSize:this.inside?15:b.w?b.w*spacing+(this.s.game<=4?1:5):14
   this.camera.position.set(0,size*Math.max(1.09,1.13/this.camera.aspect),.01)
   this.camera.lookAt(0,0,0);return
  }
  if(this.first){
   const stride=Math.sin(this.stride||0)*.032
   const eye=this.keys.has('ControlLeft')?1.27:1.69
   this.eye=damp(this.eye??eye,eye,12,dt)
   this.camera.position.copy(this.pos).add(v(0,this.me.y+this.eye+stride,0))
   this.camera.rotation.set(-this.pitch,this.yaw,0,'YXZ')
   return
  }
  const height=this.me.y*.79+1.26,dist=this.zoom*(this.me.saddle?1.32:1)
  const pitch=this.maze?Math.max(.62,this.pitch):this.pitch
  const h=Math.cos(pitch)*dist
  const cam=this.camera.position
  cam.set(p.x+Math.sin(this.yaw)*h,height+Math.sin(pitch)*dist,p.z+Math.cos(this.yaw)*h)
  if(this.s.trial?.mode===1){cam.x+=1.65*Math.cos(this.yaw);cam.z-=1.65*Math.sin(this.yaw)}
  if(this.inside){cam.x=clamp(cam.x,-6.72,6.72);cam.z=clamp(cam.z,-6.53,6.54)}
  this.camera.lookAt(p.x,height,p.z)
 }
 net(ms){
  if(this.s.bot||this.s.local||this.netBusy||ms<this.nextNet)return
  const {code,token,level}=this.s,me=this.me
  this.nextNet=ms+110;this.netBusy=true
  request({code,token,level,type:'pose',x:[this.pos.x,this.pos.z,me.y,Math.atan2(Math.sin(me.root.rotation.y),Math.cos(me.root.rotation.y)),me.vel.length(),Number(me.saddle),...this.signals.packet(this.s.id)]})
  .then(r=>{this.network=r
   r.forEach((sample,i)=>{
    if(i!==this.s.id&&sample?.length===8)this.signals.mark(i,sample[6],sample[7])
   })}).catch(()=>{this.nextNet=ms+1800}).finally(()=>{this.netBusy=false})
 }
 radar(){
  const c=$('#radar').getContext('2d'),b=this.s.board
  c.clearRect(0,0,260,260)
  c.save();c.translate(130,130)
  const factor=117/this.bound;c.scale(factor,factor)
  if(this.maze){
   c.fillStyle='#758c92'
   b.map.forEach((v,i)=>{if(v){const p=place(i,b.w,mazeSize);c.fillRect(p.x-1.65,p.z-1.65,3.3,3.3)}})
  }else{
   c.fillStyle='#8ba3b0'
   this.region.blocks.forEach(r=>c.fillRect(r.x-r.w,r.z-r.d,2*r.w,2*r.d))
  }
  function dot(p,col,r=5){
   c.fillStyle=col;c.beginPath();c.arc(p.x,p.z,r/factor,0,7);c.fill()
  }
  if(this.maze){
   dot(place(b.exit,b.w,mazeSize),'#fff',8)
   b.lights.forEach((i,j)=>{if(!b.found[j])dot(place(i,b.w,mazeSize),colors[j],7)})
   b.switches.forEach(i=>dot(place(i,b.w,mazeSize),'#ffc273'))
  }else this.layout.targets.forEach(o=>dot(o.p,'#ffcd77',this.inside?7:3))
  if(this.s.trial)dot(this.layout.pin,'#ffc455',10)
  else if(this.ride)dot(this.ride.position,'#60e9f5')
  this.players.forEach((a,i)=>dot(a.root.position,colors[i],i===this.s.id?9:6))
  c.translate(this.pos.x,this.pos.z);c.rotate(-this.yaw)
  c.fillStyle='#ffffff';c.fillRect(-2/factor,-17/factor,4/factor,9/factor);c.restore()
 }
 tick(ms){
  if(game!==this)return
  this.frame=requestAnimationFrame(t=>this.tick(t))
  const raw=(ms-this.now)/1000,dt=clamp(raw,.001,.085),t=ms*.001
  if(!quality&&!this.paused&&raw>0&&raw<.3){
   this.average=damp(this.average,raw,2,dt)
   if(ms>(this.adaptAt||0)){
    const next=clamp(this.scale+(this.average>.026?-.1:this.average<.018?.05:0),.65,1)
    if(next!==this.scale){this.scale=next;this.resize()}
    this.adaptAt=ms+1700
   }
  }
  this.now=ms
  if(this.paused)return
  if(this.detail){
   this.players.forEach(a=>a.root.visible=false)
   this.layout.root.visible=!this.inside
   this.region.update(t);this.detail.update(dt);this.net(ms)
   renderer.render(this.root,this.camera);return
  }
  this.layout.root.visible=true
  this.move(dt,t);this.net(ms)
  const stride=this.stride||0
  this.stride=stride+dt*(this.me.saddle?0:this.me.vel.length()*2.55)
  if(this.me.y===0&&Math.floor(stride/Math.PI)!==Math.floor(this.stride/Math.PI))footfall(this.region.theme,this.me.vel.length())
  this.players.forEach((a,i)=>{
   if(i===this.s.id)return
   const sample=this.network[i]
   if(sample){
    const [x,z,y,rot,speed,mounted]=sample
    a.root.position.lerp(v(x,mounted?.23:0,z),1-Math.exp(-12*dt))
    a.root.rotation.y=turn(a.root.rotation.y,rot,dt*9)
    a.saddle=!!mounted
    if(mounted&&this.ride){this.ride.position.set(x,0,z);this.ride.rotation.y=rot}
    a.pose(dt,mounted?0:speed,y,0,t,a.saddle,a.saddle)
   }else{
    if(this.maze&&this.s.bot){
     const dest=place(this.s.board.pos[i],this.s.board.w,mazeSize)
     const delta=dest.sub(a.root.position),distance=delta.length()
     if(distance>.03){
      a.root.rotation.y=turn(a.root.rotation.y,direction(delta.x,delta.z),1-Math.exp(-dt*16))
      a.root.position.addScaledVector(delta,Math.min(1,dt*5.8/distance))
      a.pose(dt,5,0,0,t);return
     }
    }else if(this.maze&&a.lastCell!==this.s.board.pos[i]){
     a.lastCell=this.s.board.pos[i];a.root.position.copy(place(a.lastCell,this.s.board.w,mazeSize))
    }
    a.saddle=!!this.s.local&&a.saddle
    a.pose(dt,0,0,0,t,a.saddle,a.saddle)
   }
  })
  this.players.forEach(a=>{a.root.visible=a===this.me?(!this.first&&!this.top):a.root.position.distanceTo(this.pos)>.54&&!this.top})
  this.look(dt);this.region.update(t);if(this.s.trial)this.layout.update(dt);else this.layout.update(t,this.camera)
  this.signals.update(ms,this.camera);this.radar()
  renderer.render(this.root,this.camera)
 }
}
globalThis.roam={trialMenu,sync,end,panel,is3D:enabled}
if(state)sync(state)


function footfall(theme,speed){
 if(muted||!sound||sound.state!=='running')return
 const soft=['winter','grove','suite'].includes(theme)
 const t=sound.currentTime,osc=sound.createOscillator(),gain=sound.createGain()
 osc.type=soft?'sine':'triangle'
 osc.frequency.setValueAtTime((soft?105:164)+Math.random()*21,t)
 osc.frequency.exponentialRampToValueAtTime(42,t+.075)
 gain.gain.setValueAtTime(Math.min(.055,.011*speed),t)
 gain.gain.exponentialRampToValueAtTime(.0001,t+.099)
 osc.connect(gain).connect(sound.destination);osc.start(t);osc.stop(t+.1)
}

function trialMenu(mode){
 const [name,kind,rules]=trials[mode]
 modal(`<section class="startTrial"><b>${kind} / Local 3D</b><h2>${name}</h2><p>${rules}</p>
 <p>Three rounds. In a duel, take turns on the same device. Each objective earns 100 points. Finish early for a time bonus. Each surviving heart adds 5 points.</p>
 <button class="primary" id="duel">Two players</button> <button class="outline" id="solo">Solo</button></section>`)
 for(const [i,id] of ['solo','duel'].entries())$('#'+id).onclick=()=>runTurn({mode,count:i+1,round:0,seat:0,totals:Array(i+1).fill(0)})
}
function runTurn(match){
 const {mode,round,seat}=match
 dlg.close();end()
 body.classList.add('playing')
 main.innerHTML=`<div class="hud"><button onclick="home()">${icon('left')} Arcade</button><strong>${trials[mode][0]}</strong><span class="space"></span><button onclick="toggleSound(this)">${muted?'Sound off':'Sound on'}</button><button id="perspective">Pause</button></div><div class="room"></div>`
 const s={trial:match,game:[101,29,3][mode],board:{w:0,f:0},seed:108+round,level:round,players:['P'+(seat+1)],local:true,id:0}
 try{
  renderer??=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'})
  renderer.shadowMap.type=T.PCFSoftShadowMap
  game=new Session(s)
  game.layout=trialScene(game,match,result=>{
   const winner=recordTurn(match,result.points)
   const summary=match.totals.map((n,i)=>'P'+(i+1)+' · '+n+' pts').join('　 /　')
   const reason=result.won?'Course cleared':result.lives===0?'Out of hearts':'Time’s up'
   modal(`<section class="startTrial"><b>${reason} / Round ${round+1}</b><h2>${winner||'Player '+(seat+1)+' · '+result.points+' pts'}</h2>
    <p>${result.score} of ${result.goal} ${['gates','goals','stars'][mode]} · ${result.time.toFixed(1)} seconds</p>
    <p>${summary}</p>
    <button id="advanceTrial" class="primary">${winner?'Play again':match.count>1?'Pass to player '+(match.seat+1):'Start round '+(match.round+1)}</button>
    <button class="outline" onclick="home()">Arcade</button></section>`)
   $('dialog .close').onclick=()=>home()
   $('#advanceTrial').onclick=()=>winner?(dlg.close(),home(),trialMenu(mode)):runTurn(match)
   dlg.addEventListener('cancel',e=>{if($('#advanceTrial')){e.preventDefault();home()}},{once:true,signal:game.events.signal})
  })
  const pause=()=>{
   if(dlg.open)return
   game.keys.clear();game.stick={x:0,z:0}
   modal(`<h2>Paused</h2><p>${trials[mode][2]}</p><button class="primary" onclick="dlg.close()">Resume</button> <button class="outline" onclick="home()">Leave</button>`)
  }
  $('#perspective').onclick=pause
  window.addEventListener('blur',pause,{signal:game.events.signal})
 }catch(e){
  console.error(e);home();notify('This challenge needs WebGL 2. Try enabling graphics acceleration.')
 }
}
