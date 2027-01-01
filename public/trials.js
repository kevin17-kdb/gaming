import {football} from './football.js'
import {runner} from './actor.js'
import {group,box,ball,hoop,cyl,spire,batch,label,shadow,v} from './geometry.js'
import {trials,newTrial,kick,stepTrial,sampleTrace} from './trial-rules.js'

const gold='!#ffbd45',chalk='!#fffae7'
function ring(parent,color,x,y,z,r,width){
 const o=hoop(parent,color,x,y,z,r,width)
 o.rotation.x=-Math.PI/2
 return o
}
function court(root){
 const paint=group(root)
 for(let j=0;j<10;j++)for(let i=0;i<10;i++)box(paint,j%2?'#297b60':'#257154',2*i-9,.009,j*2-9,2,.022,2)
 for(const i of [-1,1]){
  box(paint,chalk,i*9.94,.04,0,.07,.025,20)
  box(paint,chalk,0,.04,i*9.94,20,.025,.07)
  box(paint,chalk,i*3.95,1.3,-9.85,.14,2.6,.14)
  box(paint,chalk,i*5.4,.04,-8,.07,.025,4)
 }
 box(paint,chalk,0,.04,-6,10.8,.025,.07)
 box(paint,chalk,0,.04,0,20,.025,.07)
 ring(root,chalk,0,.06,0,2.4,.04)
 box(paint,chalk,0,2.6,-9.85,8,.15,.15)
 for(let i=-12;i<=12;i++)box(paint,'#b2cacc',i*.32,1.3,-10.55,.02,2.6,.02)
 for(let i=1;i<9;i++)box(paint,'#b2cacc',0,i*.29,-10.55,7.8,.022,.022)
 batch(paint)
 const goalie=runner(root,'#ffd499','fair',1,true),keeper=goalie.root
 keeper.position.z=-9;keeper.rotation.y=Math.PI
 const aim=group(root)
 for(let i=1;i<7;i++)cyl(aim,gold,0,.065,-i*.48,.11,.025)
 const {orb,skin}=football(root)
 return (s,dt,cam,p)=>{
  const dx=s.ball.x-p.x,dz=s.ball.z-p.z
  aim.visible=Math.hypot(dx,dz)<=2.15
  aim.position.set(s.ball.x,0,s.ball.z)
  aim.rotation.y=Math.atan2(-dx,-dz)
  keeper.position.x=s.keeper
  keeper.rotation.z=Math.cos(s.time*(1.5+s.round*.45))*.12
  goalie.pose(dt,0,0,0,s.time,true,false,false,true)
  orb.position.set(s.ball.x,0,s.ball.z)
  skin.rotation.x+=dt*s.ball.vz/.178;skin.rotation.z-=dt*s.ball.vx/.178
 }
}
function course(root,s){
 const ringWave=s.mode===2?ring(root,'!#ff4130',0,.22,0,1,.018):null
 if(ringWave){
  cyl(root,'#353155',0,.1,0,2,.2)
  for(let j=1;j<=3;j++)ring(root,'!#ff6947',0,.21,0,.28*j,.045)
  for(let j=2;j<=10;j+=2)ring(root,'#7188a6',0,.035,0,j,.028)
 }else{
  const lines=group(root)
  let a=v(0,0,8)
  for(const [x,z] of s.route){
   const b=v(x,0,z),yaw=Math.atan2(b.x-a.x,b.z-a.z)
   for(let i=.5;i<a.distanceTo(b);i+=1.35){
    const p=a.clone().lerp(b,i/a.distanceTo(b))
    box(lines,'#ffefc1',p.x,.025,p.z,.12,.035,.7).rotation.y=yaw
   }
   a=b
  }
  batch(lines)
 }
 const marker=group(root),gem=group(marker,0,1.6,0)
 ring(marker,gold,0,.08,0,s.mode===0?1.6:1.2,.08)
 if(s.mode===0){
  for(let i=0;i<12;i++){
   const a=i*Math.PI/6
   cyl(marker,gold,Math.cos(a)*1.6,.4,Math.sin(a)*1.6,.06,.8)
  }
  spire(gem,gold,0,0,0,.7,.78).rotation.x=Math.PI
 }else{
  for(let i=0;i<5;i++){
   const tip=group(gem);tip.rotation.z=i*2*Math.PI/5
   spire(tip,gold,0,.27,0,.45,.68)
  }
 }
 const upcoming=ring(root,chalk,0,.07,0,1,.045)
 const sign=label(marker,'NEXT',0,2.65,0,1.7)
 return (s,dt,cam)=>{
  const point=s.route[s.score],next=s.route[s.score+1]
  marker.visible=!!point;upcoming.visible=!!next
  if(point)marker.position.set(point[0],0,point[1])
  if(next)upcoming.position.set(next[0],0,next[1])
  sign.quaternion.copy(cam.quaternion)
  gem.rotation.y+=dt*2;gem.position.y=1.5+.15*Math.sin(s.time*4)
  if(ringWave)ringWave.scale.set(s.ring,s.ring,Math.min(6,s.ring))
 }
}
export function trialScene(session,match,finish){
 const {mode,round,seat}=match
 const s=newTrial(mode,round),root=group(session.root),bike=mode===0
 const draw=mode===1?court(root):course(root,s)
 const p=session.pos,actor=session.me
 session.view.classList.add('trial')
 session.tilt=session.pitch=bike?.35:mode===1?.495:.54
 session.radius=session.zoom=bike?4.3:mode===1?4.15:5.2
 p.set(0,0,bike?8:mode===1?4.88:7)
 actor.saddle=bike;session.ride.visible=bike
 session.ride.position.copy(p)
 let ghost,cursor=0
 if(bike&&match.count===2){
  if(!seat)match.trace=[{time:0,x:p.x,z:p.z}]
  else{
   ghost=group(root)
   ring(ghost,'!#59edff',0,.15,0,.75,.08)
   label(ghost,'P1',0,1.7,0,1.3,'#59edff')
  }
 }
 const title=trials[mode][0]
 $('.mission').innerHTML=`<small>ROUND ${round+1} / 3 · P${seat+1}</small><h2>${title}</h2><div id="trialTime"></div><div id="callout" aria-live="polite"></div>`
 const watch=$('#trialTime'),call=$('#callout')
 const hint=['W / S throttle · A / D steer · V map','Move behind the ball · E to shoot · V map','Collect stars · Space to jump · V map'][mode]
 $('.controlLegend').textContent=hint
 $('#hop').hidden=bike
 $('#motor').hidden=true
 if(mode===1){
  $('#hop').textContent='Kick'
  $('#hop').onclick=()=>session.use()
 }
 let windup=0
 const pin=v()
 const scoreName=['gates','goals','stars'][mode]
 function update(dt){
  if(s.over)return
  if(windup>0){
   windup-=dt
   const b=s.ball,dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz)
   if(d>.75){
    const distance=Math.min(dt*6,d-.75)
    p.x+=distance*dx/d;p.z+=distance*dz/d
   }
   if(actor.root)actor.root.rotation.y=Math.atan2(-dx,-dz)
   if(windup<=0&&kick(s,p))tone(170,.09)
  }
  const prior=s.score,lives=s.lives
  for(let t=dt;t>0&&!s.over;t-=1/120)stepTrial(s,p,actor.y,Math.min(t,1/120))
  if(s.score>prior){
   tone(750)
   if(mode===1){p.set(s.ball.x,0,4.88);actor.vel.set(0,0,0);session.floorTarget=null;session.orbit=0}
  }
  if(s.lives<lives)tone(115,.28)
  if(bike&&match.count===2){
   if(!seat){
    if(s.over||s.time-match.trace.at(-1).time>=.05)match.trace.push({time:s.time,x:p.x,z:p.z})
   }else{
    const sample=sampleTrace(match.trace,s.time,cursor)
    cursor=sample.cursor
    ghost.position.set(sample.x,0,sample.z)
    ghost.children[1].quaternion.copy(session.camera.quaternion)
    ghost.visible=s.time<match.trace.at(-1).time
   }
  }
  draw(s,dt,session.camera,p)
  if(mode===1)pin.set(s.ball.x,0,s.ball.z)
  else if(!s.over)pin.set(s.route[s.score][0],0,s.route[s.score][1])
  const bearing=Math.atan2(pin.x-p.x,p.z-pin.z)+(session.top?0:session.yaw)
  const arrow='↑↗→↘↓↙←↖'[(Math.round(bearing*4/Math.PI)+8)%8]
  const reading=`${arrow}  ${s.score}/${s.goal} ${scoreName}   ·   ${Math.max(0,Math.ceil(s.limit-s.time))}s${mode===2?'   ·   '+'♥'.repeat(s.lives):''}`
  if(watch.textContent!==reading)watch.textContent=reading
  const text=s.feedback||[ghost?'Gold gates · cyan follows P1':'Follow the gold gates',Math.hypot(p.x-s.ball.x,p.z-s.ball.z)<2.15?'E or Kick · aim along the dots':'Move closer to the ball','Jump the red ring'][mode]
  if(call.textContent!==text)call.textContent=text
  if(s.over)finish(s)
 }
 return {root,targets:[],pin,update,shoot(){
  if(mode!==1||windup>0||s.over)return
  if(Math.hypot(s.ball.x-p.x,s.ball.z-p.z)>2.15){kick(s,p);return}
  actor.kick?.();windup=.235
 }}
}
