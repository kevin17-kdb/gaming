export const trials=[
 ['Harbour Run','Motorcycle','Drive through the gold checkpoints in order. Use W to accelerate, S to reverse and A or D to steer. On touch, push the stick forward and lean left or right. The cyan marker replays player one’s ride in a duel.'],
 ['Street Striker','Football','Run up to the ball and press E or Kick. Stand behind it to aim along the gold dots. Beat the moving keeper. Each goal resets the ball at a new angle.'],
 ['Aftershock','Survival','Collect the glowing stars. Jump over expanding red rings with Space or Jump. Each hit costs a heart. Run with WASD or the touch stick.']
]
const courses=[
 [[0,3],[0,-6],[6,-8],[9,-2],[7,6],[0,8],[-7,7],[-9,0],[-6,-7],[0,-8]],
 [[0,3],[4,-3],[1,-9],[-6,-7],[-8,1],[-3,6],[4,8],[9,3],[6,-4],[0,-7],[-5,0],[0,7]],
 [[0,3],[-4,-2],[-8,-7],[-2,-9],[6,-7],[8,0],[4,7],[-3,8],[-8,4],[-5,-2],[1,-3],[7,1],[5,8],[0,8]]
]
const stars=[[0,3],[4,2],[6,-4],[1,-7],[-5,-5],[-6,1],[-2,6],[5,6],[7,0],[2,-4],[-4,-1],[-7,6]]
export function newTrial(mode,round){
 const route=mode===0?courses[round]:stars.slice(0,6+round*2).map(([x,z])=>[round===1?-x:x,z])
 return {mode,round,route,score:0,time:0,limit:[45,45,50][mode],goal:mode===1?3+round:route.length,lives:3,
  ball:{x:0,z:4,vx:0,vz:0},keeper:0,ring:0,pulse:0,hit:false,over:false,won:false,points:0,feedback:'',until:0}
}
function say(s,text){
 s.feedback=text;s.until=s.time+1.05
}
export function kick(s,p){
 const b=s.ball,dx=b.x-p.x,dz=b.z-p.z,d=Math.hypot(dx,dz)
 if(s.mode!==1||s.over)return false
 if(d>2.15){say(s,'Get closer to the ball');return false}
 b.vx=d>.1?dx/d*17:0;b.vz=d>.1?dz/d*17:-17
 say(s,'Shot!');return true
}
export function stepTrial(s,p,y,dt){
 if(s.over)return
 s.time+=dt
 if(s.time>=s.until)s.feedback=''
 if(s.mode===1){
  const b=s.ball
  s.keeper=Math.sin(s.time*(1.5+s.round*.45))*2.8
  b.x+=b.vx*dt;b.z+=b.vz*dt
  b.vx*=Math.exp(-.43*dt);b.vz*=Math.exp(-.43*dt)
  if(Math.abs(b.x)>9.6){b.x=Math.sign(b.x)*9.6;b.vx*=-.78}
  if(b.z>9.6){b.z=9.6;b.vz*=-.78}
  if(b.z<=-8.65&&b.vz<0&&Math.abs(b.x-s.keeper)<1.14){
   b.vz*=-.75;b.z=-8.6;say(s,'Saved!')
  }
  if(b.z<=-9.7){
   if(Math.abs(b.x)<3.65){
    s.score++;say(s,'Goal!')
    Object.assign(b,{x:[0,-2,2][s.score%3],z:4,vx:0,vz:0})
   }else{b.z=-9.65;b.vz*=-.78;say(s,'Off the wall')}
  }
 }else{
  const [x,z]=s.route[s.score]
  if(Math.hypot(p.x-x,p.z-z)<(s.mode===0?1.65:1.25)){
   s.score++;say(s,s.mode===0?'Gate cleared':'Star collected')
  }
  if(s.mode===2){
   const speed=3.4+s.round*.65,cycle=Math.floor(s.time*speed/16)
   if(cycle!==s.pulse){s.pulse=cycle;s.hit=false}
   s.ring=s.time*speed%16
   if(!s.hit&&Math.abs(Math.hypot(p.x,p.z)-s.ring)<.38&&y<.34){
    s.hit=true;s.lives--;say(s,'Hit! Jump over the ring')
   }
  }
 }
 s.won=s.score>=s.goal&&s.lives>0
 s.over=s.won||s.time>=s.limit||s.lives<=0
 if(s.over)s.points=s.score*100+(s.won?Math.max(0,Math.ceil(s.limit-s.time)):0)+(s.mode===2?s.lives*5:0)
}

export function recordTurn(match,points){
 match.totals[match.seat]+=points
 match.seat=(match.seat+1)%match.count
 if(!match.seat)match.round++
 if(match.round<3)return ''
 if(match.count===1)return 'Series complete'
 const [a,b]=match.totals
 return a===b?'Draw':'Player '+(a>b?1:2)+' wins'
}

// The second rider can compare pace against a compact replay of the first run.
export function sampleTrace(trace,time,cursor){
 while(cursor+1<trace.length&&trace[cursor+1].time<=time)cursor++
 const a=trace[cursor],b=trace[cursor+1]
 if(!b)return {cursor,...a}
 const f=Math.max(0,(time-a.time)/(b.time-a.time))
 return {cursor,x:a.x+(b.x-a.x)*f,z:a.z+(b.z-a.z)*f}
}
