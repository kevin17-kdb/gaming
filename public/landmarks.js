import {seaSurface} from './weather.js'
import {T,box,stone,group,ball,hoop,cyl,spire,glow,batch,painted,panel,seedRandom} from './geometry.js'

export function setting(game,title){
 if(game<5)return ['grove','suite','atelier','orbit','rail'][game]
 for(const [name,test] of [
  ['winter',/polar|snow|whiteout|winter|frozen|penguin|frost|white ridge|husky/i],
  ['fair',/carousel|balloon|sugar|vanishing|cat concierge|pigeon|snack|mask market|match point|rally|tourney|harp|puppet|card conjurer|peacock/i],
  ['foundry',/caldera|ash revival|firebreak|ember|foundry|critical mass|titan march|flare squadron|scrap|brood heat|copper|thunder|steam elevator/i],
  ['orbit',/astr|planet|star|orbit|moon|meteor|solar|comet|galactic|space|eclipse|horizon|lunar|vacuum/i],
  ['port',/dead man|beacon keepers|compass|silk route|whale|sea |salmon|ship|sushi|reef|wave|tide|drown|lockmaster|wake|pier|pressure|abyss|mariana|spillway|dam |coral|harbor|corsair|pirate/i],
  ['clock',/glass|mirror manor|lost tesserae|secret|infinite stacks|double lock|oracle|dust twins|prism|gold|hatch|time|minute|clock|dial|hour|gear|tomorrow|watchmaker|loop/i],
  ['citadel',/samurai|shrine|dojo|ronin|raven|stone lantern|jade|riddle|tiger|fort|fort|knight|king|imperial|castle|temple|chapel|dragon|bastion|crown|shield|oath|vault|cathedral|dynasty/i],
  ['grove',/owl|hare|cat |wolf|rhino|keeper|lantern|flower|bloom|garden|tree|bamboo|panda|orch|cherry|canopy|grove|butterfly|forest|vine|spore|honey|frog|feather/i],
  ['rail',/dust freight|rearview|final lap|static|launch|arena|alley|metro|rail|circuit|night|line|express|signal|radio|code|neon|alley/i]
 ])if(test.test(title))return name
 return ['clock','rail','grove','citadel','orbit','port'][game%6]
}
export function landmarks(root,s,e,theme,accent,title){
 const rand=seedRandom(973*s.game+73*s.level+s.seed)
 const staticSet=group(root),moves=[]
 const gold='#bc874e',ink='#1e293a',cream='#f5dfa5',lit='!'+accent,tau=Math.PI*2
 const flat=(m,x,y,z,w,h)=>{const q=panel(staticSet,m,x,y,z,w,h);q.rotation.x=-Math.PI/2;return q}
 const still=matchMedia('(prefers-reduced-motion: reduce)').matches
 if(theme==='suite'){
  // Persian rug, hand-cut parquet, brass clock, books and writing supplies.
  const rug=flat(painted(c=>{
   c.fillStyle='#642033';c.fillRect(0,0,1024,896)
   for(let i=0;i<8;i++){
    const n=9+i*5;c.lineWidth=i%3===0?5:1;c.strokeStyle=i%2?'#dda969':'#30192a';c.strokeRect(n,n,1024-2*n,896-2*n)
   }
   c.translate(512,448)
   for(let i=-6;i<=6;i++)for(let j=-5;j<=5;j++){
    c.save();c.translate(i*70,j*70);c.rotate(Math.PI/4)
    for(let n=2;n<21;n+=5){c.strokeStyle=n%2?'#a85a44':'#963642';c.strokeRect(-n,-n,n*2,n*2)}
    c.restore()
   }
   for(let i=0;i<32;i++){
    c.rotate(tau/32);c.strokeStyle='#dca85e';c.lineWidth=2
    c.beginPath();c.moveTo(0,238);c.bezierCurveTo(90,120,-70,126,0,30);c.bezierCurveTo(70,126,-90,120,0,238);c.stroke()
   }
  },1024,896),0,.039,0,8,7)
  const original=rug.material
  rug.material=new T.MeshStandardMaterial({map:original.map,roughness:.95})
  rug.material.userData.owned=true;rug.receiveShadow=true;original.dispose()
  for(const sign of [-1,1]){
   const x=sign*5.3
   for(let i=0;i<5;i++){
    const z=-.26+i*.033
    box(staticSet,['#323642','#782433','#294940'][i%3],x+.48,1.13+i*.102,z,.49,.094,.68).rotation.y=.1*i
    box(staticSet,cream,x+.48,1.13+i*.102,z,.5,.054,.59).rotation.y=.1*i
   }
   cyl(staticSet,'#1c2337',x-.54,1.15,-.46,.18,.2)
   for(let i=0;i<4;i++)cyl(staticSet,gold,x-.54+i*.028,1.37,-.46,.018,.48).rotation.z=.35-i*.14
   for(let i=0;i<5;i++)box(staticSet,gold,x,1.184,.04+i*.046,.35,.005,.006)
   cyl(staticSet,'#a42324',x-.1,1.193,.256,.095,.013)
   for(let i=0;i<11;i++){
    const a=i*tau/11
    cyl(staticSet,gold,x+Math.sin(a)*.37,2.05,-1.1+Math.cos(a)*.37,.015,.75)
   }
   for(let k=0;k<3;k++)box(staticSet,gold,x,.23+k*.29,1.205,.32,.05,.04)
  }
  for(let j=0;j<3;j++){
   const z=-6.48
   for(let i=0;i<36;i++){
    if(i>=9&&i<27)continue
    const h=.35+.34*rand(),x=-5.3+i*.303
    box(staticSet,['#303546','#752733','#285051','#8d5843'][i%4],x,1.07*j+h*.5,z,.28,h,.58)
    box(staticSet,gold,x,1.07*j+h*.33,z+.298,.23,.024,.02)
   }
   for(const x of [-4.08,4.08])box(staticSet,'#502d23',x,j*1.07-.04,z,3,.1,.7)
  }
 }else if(theme==='orbit'){
  const planet=group(root,-10,6,-42)
  planet.rotation.z=-.26
  const stripes=painted((c,w,h)=>{
   const colors=['#533255','#d26746','#ffbf80','#da8667','#f4a97d','#773e5d']
   for(let i=0;i<h;){
    const width=rand()*19+1
    c.fillStyle=colors[Math.floor(rand()*colors.length)];c.fillRect(0,i,w,width+1);i+=width
   }
  },512,512)
  const globe=ball(planet,cream,0,0,0,23)
  globe.material=new T.MeshStandardMaterial({map:stripes.map,roughness:.95});globe.material.userData.owned=true;stripes.dispose()
  for(let i=0;i<14;i++){
   const ring=hoop(planet,i%4?'!#cc9873':'!#fff1be',0,0,0,14+i*.44,i%3?.08:.22);ring.rotation.x=1.33
  }
  const station=group(root,9,4,-22)
  for(let i=0;i<8;i++){
   const arm=group(station);arm.rotation.z=i*tau/8
   box(arm,ink,0,2.6,0,.17,5.2,.4)
   box(arm,'#8395a5',0,5,0,2,1.05,1.3)
   box(arm,lit,0,5,.68,1.5,.1,.08)
  }
  hoop(station,cream,0,0,0,5,.21);hoop(station,lit,0,0,0,4.4,.05)
  batch(station);moves.push(t=>station.rotation.z=.09*t)
  for(let i=0;i<680;i++){
   const a=rand()*tau,d=48+rand()*55
   box(staticSet,'!#ffeacb',Math.cos(a)*d,rand()*52-2,Math.sin(a)*d,.045+rand()*.13,.085,.075)
  }
 }else if(theme==='fair'){
  const wheel=group(root,4,6,-e-8)
  for(const r of [2,8.2,8.7])hoop(wheel,r===8.2?'!#f87a60':lit,0,0,0,r,.096)
  const cabins=[]
  for(let i=0;i<16;i++){
   const spoke=group(wheel);spoke.rotation.z=i*tau/16
   box(spoke,cream,0,4,0,.1,8,.1)
   for(let j=1;j<=7;j++)ball(spoke,lit,0,j,.1,.16)
   const cabin=group(root)
   box(cabin,['#d33d59','#407dc9','#ee903b','#228f7f'][i%4],0,-.66,0,1.58,.73,1.18)
   box(cabin,'!#ffde9a',0,-.18,0,1.38,.52,1)
   spire(cabin,gold,0,.31,0,1.87,.56)
   batch(cabin);cabins.push(cabin)
  }
  batch(wheel)
  moves.push(t=>{
   wheel.rotation.z=t*.14
   cabins.forEach((c,i)=>{
    const a=wheel.rotation.z+i*tau/16
    c.position.set(4-8.2*Math.sin(a),6+8.2*Math.cos(a),-e-7.35)
   })
  })
  for(let i=0;i<14;i++){
   const a=rand()*tau,r=27+rand()*20
   const basket=group(root,Math.cos(a)*r,0,Math.sin(a)*r)
   ball(basket,['#ec5965','#f8b43f','#67c3b5'][i%3],0,3.35,0,4,5,4)
   cyl(basket,cream,0,3.3,0,4.03,.53)
   box(basket,gold,0,0,0,1,.7,1)
   for(const x of [-.4,.4])box(basket,ink,x,.7,0,.05,1.5,.05)
   batch(basket);moves.push(t=>basket.position.y=i*.87+Math.sin(t*.6+i))
  }
 }else if(theme==='winter'){
  for(let i=0;i<130;i++){
   const a=i*2.4,r=e+2+rand()*25,x=r*Math.sin(a),z=r*Math.cos(a),h=2+rand()*8
   cyl(staticSet,'#594234',x,1,z,.43,2)
   for(let k=0;k<3;k++){
    spire(staticSet,'#1c544d',x,1+h*(.24+k*.18),z,h*(.57-k*.09),h*.56)
    spire(staticSet,'#e4f3fc',x,1.32+h*(.24+k*.18),z,h*(.55-k*.09),h*.55)
   }
  }
 }else if(theme==='foundry'){
  for(let i=0;i<23;i++){
   const a=i*tau/23,r=e+3+rand()*10,h=rand()*13+2
   const x=Math.cos(a)*r,z=Math.sin(a)*r
   cyl(staticSet,ink,x,h/2-2,z,2.5,h+4)
   for(let j=0;j<5;j++)cyl(staticSet,j%2?'!#ff6226':gold,x,h-.62*j,z,2.64,.19)
   spire(staticSet,'!#ffab35',x,h+.38,z,2.14,1.45)
   glow(staticSet,x,h+.55,z,'#ff5310',5)
  }
  const flare=new T.PointLight(0xff5624,90,24);flare.position.set(0,3,-e);root.add(flare)
  moves.push(t=>flare.intensity=96+14*Math.sin(5*t)+8*Math.sin(13*t))
 }else if(theme==='clock'){
  for(let k=-1;k<=1;k++){
   const engine=group(root,k*11,k?4:6,-e-7)
   engine.scale.setScalar(k?.78:1.23)
   for(let j=0;j<3;j++)hoop(engine,j===1?lit:gold,0,0,0,3.5+j*.33,j===1?.045:.25)
   for(let j=0;j<48;j++){
    const tooth=group(engine);tooth.rotation.z=j*tau/48
    box(tooth,gold,0,4.44,0,.33,.6,.36)
    box(tooth,j%4?cream:lit,0,3,0,.12,j%4?.29:.8,.25)
    if(j%6===0)box(tooth,ink,0,1.75,0,.24,3.5,.26)
   }
   ball(engine,gold,0,0,0,1.42)
   batch(engine);moves.push(t=>engine.rotation.z=(k?1:-1)*t*.12)
  }
 }else if(theme==='port'){
  moves.push(seaSurface(root))
  for(let j=0;j<9;j++){
   const boat=group(root,rand()*110-55,-1.8,-e-9-rand()*46)
   const sail=j%3?'#f2e5d4':'#a34434'
   ball(boat,ink,0,0,0,8,1.65,2.6)
   ball(boat,cream,0,.38,0,7.9,1.05,2.51)
   box(boat,cream,-.4,.97,0,2.35,.7,1.6)
   box(boat,ink,-.4,1,0,2.41,.33,1.61)
   cyl(boat,gold,0,4,0,.09,10)
   for(const sign of [-1,1]){
    const side=group(boat);side.rotation.y=sign*.17
    const geo=new T.BufferGeometry()
    const positions=[],idx=[]
    for(let i=0;i<=20;i++){
     const t=i/20
     positions.push(.11*sign,8.77-t*7,0,sign*(.11+t*(sign===1?3.55:2.95)),8.77-t*7.25,Math.sin(t*3.14)*.74)
     if(i){const k=i*2;idx.push(k-2,k-1,k,k-1,k+1,k)}
    }
    geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setIndex(idx);geo.computeVertexNormals()
    const cloth=new T.Mesh(geo,new T.MeshStandardMaterial({color:sign===1?sail:cream,side:T.DoubleSide}))
    cloth.userData.temporary=true;cloth.material.userData.owned=true;side.add(cloth)
   }
   box(boat,lit,-.62,8.8,0,1.2,.3,.03)
   batch(boat)
   const yaw=rand()*1.3-.65
   moves.push(t=>{boat.rotation.set(.07*Math.cos(t+j),yaw,.045*Math.sin(t+j));boat.position.y=.13*Math.sin(t*.85+j)-1.82})
  }
 }else if(theme==='rail'){
  for(const sign of [-1,1]){
   const z=sign*(e+5)
   box(staticSet,ink,0,2,z,115,.6,3)
   box(staticSet,lit,0,2,z-sign*1.51,115,.07,.07)
   for(let j=-6;j<=6;j++)box(staticSet,ink,j*9,-4,z,.96,12,1)
   const train=group(root,0,3.5,z)
   for(let i=-2;i<=2;i++){
    const x=i*7.6
    box(train,'#d5c3aa',x,0,0,7.36,2.32,2.2);box(train,'#ac3931',x,-.71,0,7.4,.55,2.27)
    for(let j=-2;j<=2;j++)box(train,j%2?lit:'!#ffd8a3',x+j*1.3,.19,-sign*1.12,1.06,.85,.04)
    box(train,ink,x,1.19,0,5,.36,1.6)
   }
   batch(train);moves.push(t=>train.position.x=sign*((t*5+41)%112-56))
  }
 }else if(theme==='citadel'){
  for(let i=0;i<20;i++){
   const a=i*tau/20,r=e+12,x=r*Math.sin(a),z=r*Math.cos(a),h=5+rand()*10
   cyl(staticSet,'#757286',x,h/2-3,z,5,h+6)
   spire(staticSet,'#61374a',x,h+2.4,z,6,5)
   for(let j=0;j<7;j++)box(staticSet,lit,x+2.49*Math.sin(j*tau/7),h-1,z+2.49*Math.cos(j*tau/7),.29,1.6,.3)
   box(staticSet,'#d29a53',x,h+4.95,z,.09,3,.09);box(staticSet,'#b22531',x+1,h+5.8,z,2,1,.13)
  }
 }else if(theme==='atelier'){
  for(const sign of [-1,1]){
   for(let j=-3;j<=3;j++){
    const x=sign*9.6,z=j*3
    const f=group(staticSet,x,2,z);f.rotation.y=-sign*1.32
    box(f,gold,0,0,0,2.9,4,.21);box(f,cream,0,0,.12,2.7,3.8,.08)
    for(let i=0;i<14;i++)ball(f,['#ba4340','#e2991c','#44768a','#1d3036'][i%4],rand()*1.4-.7,rand()*2-1,.2+i*.015,.3+rand(),1.5,.025).rotation.z=rand()*3
   }
   for(let j=0;j<12;j++){
    const x=sign*(3.6+j*.73),h=2+rand()*6
    cyl(staticSet,['#cc5e42','#dd9b33','#519088'][j%3],x,h*.5,-5, .72,h)
    spire(staticSet,cream,x,h+.62,-5,.72,1.24)
    spire(staticSet,ink,x,h+1.26,-5,.22,.42)
   }
  }
 }
 if(!['suite','grove'].includes(theme)||s.game>4){
  const mat=painted((c,w,h)=>{
   c.textAlign='center';c.fillStyle=accent;c.font='900 84px sans-serif'
   c.fillText(title.toUpperCase(),w/2,97,w-35)
   c.fillRect(15,116,w-30,3)
  },1024,128)
  flat(mat,0,.018,-e+2,10,1.25)
 }
 batch(staticSet)
 staticSet.traverse(o=>{if(theme==='orbit'||theme==='port')o.castShadow=false})
 const dust=group(root)
 const count=theme==='suite'?44:99
 const flecks=Array.from({length:count},()=>{
  const petal=theme==='grove',size=petal?.093:theme==='winter'?.076:.031
  const o=box(dust,petal?'!#ffb391':theme==='winter'?'!#ffffff':theme==='foundry'?'!#ff7325':lit,(rand()-.5)*e*2,rand()*8,(rand()-.5)*e*2,size,size*.7,size*.3)
  return {o,x:o.position.x,y:o.position.y}
 })
 const inst=new T.InstancedMesh(flecks[0].o.geometry,flecks[0].o.material,count)
 dust.clear();dust.add(inst)
 return t=>{
  if(still)t=0
  moves.forEach(fn=>fn(t))
  flecks.forEach(({o,x,y},i)=>{
   o.position.y=(y+8+(theme==='foundry'?t*1.44:-(t*.57)%8))%8
   o.position.x=x+Math.sin(i+t*.8)*.68
   o.rotation.set(i+t,i+t*1.1,t*.7+i);o.updateMatrix();inst.setMatrixAt(i,o.matrix)
  })
  inst.instanceMatrix.needsUpdate=true
 }
}
