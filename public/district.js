import {lounge,sconces} from './suite.js'
import {shrubs} from './greenery.js'
import {skyDome,ridges} from './weather.js'
import {landmarks,setting} from './landmarks.js'
import {T,group,box,ball,stone,cyl,spire,hoop,batch,seedRandom,label,glow,shadow,v} from './geometry.js'
const metal='#283448',iron='#141c30',brass='#d19854',oak='#763f2c',cream='#e6c998'
export function district(root,s,env,extent){
 const noir=s.game===1,maze=s.game===0
 const random=seedRandom(s.seed*700+s.level*35+s.game+1)
 const title=games[s.game][0],theme=setting(s.game,title)
 const night=['suite','orbit','rail','clock','foundry'].includes(theme),garden=['grove','citadel','atelier','winter','fair'].includes(theme)
 const land=group(root),motion=[],blocks=[]
 const accent=['#ffc979','#73e2ff','#ffb14f','#ff708d','#ff9d5d','#64ffd1','#ffedbd','#ffbb62'][env]
 const glowCol='!'+accent
 const dusk=theme==='winter'?'#bee2f5':theme==='foundry'?'#883423':theme==='orbit'?'#221736':theme==='port'?'#a3d6db':night?'#314467':garden?'#e6b196':'#ec9169'
 root.fog=new T.FogExp2(dusk,theme==='orbit'?.004:night?.014:.011)
 root.background=new T.Color(dusk)
 motion.push(skyDome(root,theme,dusk,night))
 const hemi=new T.HemisphereLight(night?0xadccff:0xfff3d9,0x716587,night?1.22:1.46)
 root.add(hemi)
 const key=new T.DirectionalLight(night?0xa9cfff:0xffd193,night?1.95:3.1)
 key.position.set(-12,17,-25);key.castShadow=true;root.add(key)
 const radius=Math.min(32,extent+7)
 Object.assign(key.shadow.camera,{left:-radius,right:radius,top:radius,bottom:-radius,near:.1,far:86})
 key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.0006;key.shadow.normalBias=.024
 const fill=new T.DirectionalLight(0xc3e3ff,.46);fill.position.set(3,5,7);root.add(fill)
 function lamp(x,z,h=3){
  cyl(land,iron,x,h/2,z,.092,h);cyl(land,metal,x,.25,z,.31,.5)
  cyl(land,brass,x,h-.16,z,.35,.13)
  cyl(land,glowCol,x,h+.11,z,.28,.47)
  spire(land,metal,x,h+.48,z,.62,.34)
  glow(root,x,h+.11,z,accent,1.9)
 }
 function stop(x,z,w,d,h=2){
  blocks.push({x,z,w:w/2,d:d/2,h})
 }
 const bush=shrubs(root)
 const foliage=seedRandom(s.seed*311+42)
 function tree(x,z,h){
  const stem=group(land,x,0,z)
  cyl(stem,oak,0,h*.33,0,.077*h,h*.66)
  for(let i=0;i<11;i++){
   const angle=2.4*i,spread=h*(.28-.016*i)
   const branch=group(stem,0,h*(.35+i*.042),0)
   branch.rotation.y=angle
   const limb=cyl(branch,oak,spread*.48,h*.094,0,.029*h,Math.hypot(spread,h*.19))
   limb.rotation.z=-Math.atan2(spread,h*.19)
   const col=(theme==='winter'?['#98aeb6','#b4c7ca','#ecf0ee']:env===0?['#964121','#b6652a','#e8a849']:['#244c3a','#456132','#788742'])[i%3]
   bush.add(col,x+Math.cos(angle)*spread,h*(.59+.042*i),z-Math.sin(angle)*spread,h*.31,h*.49,h*.33,angle)
  }
 }
 const outside=group(root)
 if(['port','orbit'].includes(theme)){
  // Keep the sea and orbital horizons clear.
 }else if(!garden){
  // Each building has its own silhouette and lit office windows.
  for(let i=0;i<115;i++){
   const a=i*2.4,dist=extent+10+random()*76,x=Math.cos(a)*dist,z=Math.sin(a)*dist
   const h=10+random()**2*48,w=3+random()*7,d=3+random()*6
   const tower=group(outside,x,-16,z);tower.rotation.y=Math.atan2(-x,-z)
   box(tower,['#202c48','#324161','#3e4565','#1b2944'][i%4],0,h/2,0,w,h,d)
   box(tower,metal,0,h+.52,0,w*.72,1.2,d*.62)
   if(i%3===0){
    cyl(tower,metal,0,h+2,0,.12,4)
    ball(tower,'!#ff424f',0,h+4,0,.19)
    box(tower,glowCol,0,h-.45,0,w+.02,.12,d+.02)
   }
   for(let j=1;j<h-1;j+=1.28){
    if(random()<.25)continue
    const light=random()<.55?'!#ffd29c':'!#9bb9ea'
    const split=random()*.35
    box(tower,light,-w*split,j,d/2+.014,w*(.84-split*2),.17,.04)
    if(i%2===0)box(tower,light,w/2+.012,j,0,.03,.18,d*.77)
   }
  }
 }else{
  ridges(root,extent,theme==='winter')
  for(let i=0;i<36;i++){
   const a=i*2.4,r=extent+7+random()*7
   tree(Math.sin(a)*r,Math.cos(a)*r,5+random()*7)
  }
 }
 batch(outside);outside.traverse(o=>{o.castShadow=false;o.receiveShadow=false})
 const e=extent
 box(land,metal,0,-.68,0,e*2+1,1.28,e*2+1)
 function railing(x,z,rot){
  const rail=group(land,x,0,z);rail.rotation.y=rot
  for(let i=-e;i<=e;i+=2)box(rail,iron,i,.52,0,.1,1.05,.1)
  for(const y of [.25,.55,.99])box(rail,y>.8?brass:metal,0,y,0,e*2,.063,.07)
 }
 function room(){
  for(let j=-e;j<e;j++)for(let i=-e;i<e;i+=4)box(land,(j+i)%3?oak:'#623625',i+2,-.05,j+.5,3.98,.1,.985)
  box(land,'#682735',0,.008,0,8,.02,7)
  for(const sgn of [-1,1]){
   box(land,brass,0,.024,sgn*3.24,7.6,.01,.05)
   box(land,brass,sgn*3.75,.024,0,.05,.01,6.5)
   box(land,'#3c2430',sgn*e,2.7,0,.3,5.4,2*e)
   for(let z=-e;z<=e;z+=2)box(land,'#ac7546',sgn*(e-.21),2.6,z,.19,5.2,.14)
   for(let j=0;j<7;j++){
    const x=sgn*(e-.3-j*.31)
    cyl(land,j%2?'#812236':'#581c35',x,2.9,-e+.32,.49,5.8)
   }
   lounge(land,sgn*2.2)
   stop(sgn*2.2,-2.5,3.2,1.3,1.4)
   const x=sgn*5.3
   box(land,oak,x,.49,-.2,1.65,.98,2.8)
   box(land,'#ba7341',x,1,-.2,1.8,.1,2.95)
   stop(x,-.2,1.8,3,1.1)
   cyl(land,brass,x,1.58,-1.1,.1,1)
   spire(land,'!#ffbf63',x,2.07,-1.1,.95,.75,.95)
   glow(root,x,1.93,-1.1,'#ff953f',3.5)
   const lamp=new T.PointLight(0xffa349,19,8);lamp.position.set(x,2,-.8);root.add(lamp)
   for(let j=0;j<9;j++)box(land,'#fff6db',x,1.08+j*.011,.15,.5,.012,.35).rotation.y=random()*.34
   const frame=group(land,sgn*6.72,2.64,2.5)
   box(frame,brass,0,0,0,.14,2,3.1);box(frame,metal,-sgn*.08,0,0,.04,1.78,2.9)
   for(let j=0;j<12;j++)box(frame,j%2?brass:cream,-sgn*.12,random()-.5,random()*2.4-1.2,.05,.35,.18)
  }
  box(land,'#332334',0,2.7,e,2*e,5.4,.25)
  box(land,oak,0,1.7,e-.22,2.2,3.4,.24)
  for(let i=-e;i<=e;i+=1.4)box(land,iron,i,2.7,-e,.106,5.4,.12)
  for(let y of [.5,2.6,5])box(land,iron,0,y,-e,2*e,.1,.12)
  for(const z of [-2,2])box(land,brass,0,5.13,z,e*2,.09,.12)
  for(let i=0;i<90;i++){
   const drop=box(root,'!#91bbdc',(random()-.5)*14,0,-7.3-random()*1.8,.012,.2,.012)
   const y=random()*6;motion.push(t=>drop.position.y=6-(y+t*5)%6)
  }
  for(const x of [-1.08,1.08])for(const z of [-.47,.47]){
   cyl(land,'#352018',x,.32,z,.114,.64)
   for(const y of [.089,.54])cyl(land,'#ac7d41',x,y,z,.144,.06)
   ball(land,'#643c2b',x,.42,z,.142,.14,.142)
  }
  box(land,'#502a1b',0,.55,0,2.36,.17,1.13)
  box(land,brass,0,.629,0,2.51,.024,1.24)
  box(land,'#aa7247',0,.68,0,2.6,.09,1.34);stop(0,0,2.6,1.34,.8)
  const violin=group(land,0,.8,0);violin.rotation.y=.32
  const contour=new T.Shape()
  contour.moveTo(-.8,0)
  contour.bezierCurveTo(-.8,.26,-.53,.34,-.35,.24)
  contour.bezierCurveTo(-.42,.15,-.18,.09,-.17,.2)
  contour.bezierCurveTo(.05,.28,.19,.16,.19,0)
  contour.bezierCurveTo(.19,-.16,.05,-.28,-.17,-.2)
  contour.bezierCurveTo(-.18,-.09,-.42,-.15,-.35,-.24)
  contour.bezierCurveTo(-.53,-.34,-.8,-.26,-.8,0)
  for(const [y,depth,col,scale] of [[-.054,.119,'#6d2411',1],[.066,.009,'#32191a',1.01],[.078,.006,'#bf5721',.982]]){
   const geo=new T.ExtrudeGeometry(contour,{depth,bevelSegments:3,bevelSize:.006,bevelThickness:.004})
   const m=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,roughness:.36}))
   m.userData.temporary=m.material.userData.owned=true;m.rotation.x=-Math.PI/2;m.position.y=y;m.scale.setScalar(scale);m.castShadow=true;violin.add(m)
  }
  box(violin,'#241823',.34,.106,0,1.04,.023,.086)
  box(violin,'#572b16',.54,.048,0,.79,.085,.125)
  cyl(violin,'#8a3819',.93,.05,0,.168,.136)
  cyl(violin,brass,.93,.121,0,.085,.012)
  ball(violin,iron,-.64,.104,.13,.27,.036,.172)
  box(violin,iron,-.61,.107,0,.27,.04,.09)
  box(violin,cream,-.31,.116,0,.022,.047,.158)
  for(let i=0;i<4;i++){
   const sign=i%2?1:-1
   box(violin,cream,.08,.14,(i-1.5)*.019,1.45,.004,.004)
   const x=.57+i*.081
   cyl(violin,iron,x,.06,sign*.09,.019,.14).rotation.x=Math.PI/2
   ball(violin,iron,x,.06,sign*.155,.059,.053,.034)
  }
  for(const sign of [-1,1]){
   for(let j=-8;j<=8;j++)cyl(violin,iron,-.312+j*.012,.09,sign*(.112+.022*Math.sin(j*.4)),.017,.008)
   for(const j of [-8,8])cyl(violin,iron,-.312+j*.012,.091,sign*(.112+.022*Math.sin(j*.4)),.035,.008)
  }
 }
 if(noir){
  room();sconces(root,land);for(const x of [-4.08,4.08])stop(x,-6.48,3,.7)
 }
 else{
  if(theme==='port'){
   const grain=seedRandom(45)
   for(let j=0;j<e*5;j++){
    let x=-e
    while(x<e-.01){
     const w=Math.min(e-x,x===-e?1.5+grain()*3:4.6+grain()*1.6)
     const z=-e+.2+j*.4
     box(land,['#82553b','#936948','#8e6344','#7b543d'][Math.floor(grain()*4)],x+w*.5,-.05,z,w-.014,.1,.387)
     if(w>.4)for(const k of [.09,w-.09])cyl(land,iron,x+k,.002,z,.032,.008)
     x+=w
    }
   }
  }else for(let i=-e;i<e;i+=2)for(let j=-e;j<e;j+=2){
   box(land,theme==='winter'?((i+j)%4?'#99b7ce':'#a5c3d5'):(theme==='grove'||theme==='port'||theme==='atelier')?((i+j)%4?'#8b5b3a':'#75452f'):(i+j)%4?'#384553':'#414c59',i+1,-.05,j+1,1.985,.1,1.985)
  }
  for(let i=0;i<4;i++){
   railing([0,e,0,-e][i],[e,0,-e,0][i],i*Math.PI*.5)
   const a=i*Math.PI*.5
   lamp((e-1)*Math.sign(Math.cos(a+.7)),(e-1)*Math.sign(Math.sin(a+.7)))
  }
  for(const sgn of [-1,1]){
   for(let j=-e+3;j<e-1;j+=5){
    const x=sgn*(e-1)
    box(land,metal,x,.39,j,1.5,.8,2.5);stop(x,j,1.5,2.5)
    if(garden)tree(x,j,3+random()*2)
    else{
     box(land,iron,x,1,j,1.27,.64,2.34)
     for(let k=-3;k<=3;k++)box(land,glowCol,x-sgn*.65,1,j+k*.3,.05,.35,.054)
    }
   }
  }
 }
 if(maze){
  const {map,w}=s.board,step=3.3,half=(w-1)*.5
  map.forEach((path,i)=>{
   const x=(i%w-half)*step,z=(Math.floor(i/w)-half)*step
   if(path){
    box(land,'#393834',x,.014,z,step,.025,step)
    for(let row=-1;row<=1;row++)for(let col=-1;col<=1;col++){
     const slab=box(land,['#938672','#817a68','#786f62'][Math.floor(foliage()*3)],x+col*1.1,.028,z+row*1.1,1.08,.038,1.08)
     slab.rotation.y=(foliage()-.5)*.018
    }
    for(let j=0;j<15;j++){
     const leaf=stone(land,['#995123','#d1903e','#7f5627'][j%3],x+foliage()*3-.1-1.4,.061,z+foliage()*3-1.5,.065,.015,.13)
     leaf.rotation.y=foliage()*6.28
    }
    return
   }
   const h=1.25+random()*.44
   box(land,'#475564',x,h/2,z,step,h,step);box(land,'#859071',x,h,z,step,.18,step)
   box(land,brass,x,h-.17,z,step+.04,.05,step+.04)
   for(let j=0;j<14;j++){
    const angle=j*2.4,r=1.51*Math.sqrt((j+1)/14)
    bush.add(['#446331','#50693a','#839546'][j%3],x+Math.sin(angle)*r,h+.13,z+Math.cos(angle)*r,1,.8,1,angle)
   }
   if(random()<.19)tree(x,z,2.4)
   stop(x,z,step,step,h)
  })
 }
 if(theme==='atelier'){
  stop(0,0,5.3,.32)
  for(const sign of [-1,1]){stop(sign*9.6,0,1.4,21);stop(sign*7.6,-5,8.8,.75)}
 }
 const updateScene=landmarks(root,s,e,theme,accent,title)
 motion.push(updateScene)
 bush.build()
 batch(land)
 return {theme,blocks,key,update:t=>motion.forEach(fn=>fn(t))}
}
