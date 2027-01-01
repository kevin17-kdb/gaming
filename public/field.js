import {T,group,box,ball,stone,hoop,cyl,spire,label,batch,clear,v,glow,panel} from './geometry.js'
const gold='#ffca62',aqua='#5eeaff',pad='#243847',off='#3a4350'
const accent=['#bef46a','#58d9ff','#ffbd68','#f98cf2']
export const spacing=1.65,mazeSize=3.3
export function place(i,w,side=spacing){
 return v((i%w-(w-1)/2)*side,0,(Math.floor(i/w)-(w-1)/2)*side)
}
export function field(scene,s,ui){
 const {game:g,board:b,id}=s,root=group(scene),props=group(root)
 const targets=[],moving=[]
 let refresh=()=>{}
 const node=(p,name,run,reach=1.27)=>{
  const o=group(props,p.x,.04,p.z)
  const data={p,name,run,reach,o}
  if(run)targets.push(data)
  return o
 }
 function jewel(p,col,y=.74){
  const gem=group(root,p.x,y,p.z)
  spire(gem,col,0,.14,0,.59,.32)
  spire(gem,col,0,-.18,0,.59,.37).rotation.x=Math.PI
  hoop(gem,'!'+col,0,0,0,.31,.024).rotation.x=Math.PI/2
  glow(gem,0,0,0,col,1.6)
  moving.push(t=>{gem.rotation.y=t;gem.position.y=y+Math.sin(t*2+p.x)*.09})
 }
 function beacon(p,name,i,run){
  node(p,name,run,2.15)
  const y=i===2?1.32:1.75
  const marker=group(root,p.x,y,p.z)
  const c=b.discovered.includes(i)?aqua:gold
  hoop(marker,'!'+c,0,0,0,.19,.022)
  ball(marker,'!'+c,0,0,0,.072)
  glow(marker,0,0,0,c,1.1)
  moving.push((t,cam)=>{marker.quaternion.copy(cam.quaternion);marker.position.y=y+.09*Math.sin(t*2+i)})
 }
 function command(item,i,n,z){
  const cols=Math.min(6,n),row=Math.floor(i/cols),count=Math.min(cols,n-cols*row)
  const x=(i%cols-(count-1)/2)*2.26
  const p=v(x,0,z+row*2.05),name=item.title||item.textContent.trim()||String(i+1)
  const col=item.disabled?'#758397':item.classList.contains('hint')?gold:aqua
  const o=node(p,name,item.disabled?null:()=>item.click(),1.37)
  cyl(o,off,0,.09,0,1.74,.18);cyl(o,'!'+col,0,.2,0,1.62,.08)
  cyl(o,pad,0,.271,0,1.62,.084)
  label(root,name,x,.34,p.z,1.56,col,true)
  if(!item.disabled){
   const tag=label(root,name,x,1.07,p.z,1.52,'#ffffff')
   moving.push((t,c)=>tag.quaternion.copy(c.quaternion))
  }
 }
 if(g===0){
  b.lights.forEach((i,j)=>{if(!b.found[j])jewel(place(i,b.w,mazeSize),accent[j],1.07)})
  for(const i of b.switches){
   const p=place(i,b.w,mazeSize)
   cyl(props,b.open?'!#60ffb0':'!#ffc759',p.x,.065,p.z,2,.1)
   cyl(props,pad,p.x,.14,p.z,1.63,.09)
   label(props,'PLATE',p.x,.2,p.z,1.4,gold,true)
  }
  const exit=place(b.exit,b.w,mazeSize)
  for(let j=0;j<3;j++){
   const ring=hoop(root,b.open?'!#8dfcef':'!#ff6f5b',exit.x,1.36,exit.z,1.08+j*.1,.044)
   moving.push(t=>ring.rotation.y=t*.82+j*.49)
  }
  glow(root,exit.x,1.32,exit.z,aqua,3.5)
 }else if(g===1){
  const names=s.level===0?['Desk letter','Witness papers','Violin']:['Witness trace','Scene record',b.item||'Incident report']
  ;[-5.25,5.25,0].forEach((x,i)=>beacon(v(x,0,i===2?0:.25),names[i],i,()=>ui.inspect(i)))
 }else if(g===2){
  const o=node(v(0,0,0),b.artist===id?'Paint':'Guess',ui.panel,2.8)
  for(const x of [-1.9,1.9])box(o,'#b18148',x,1.65,0,.16,3.4,.2)
  box(o,'#9a6b43',0,2.08,0,5.32,3.27,.2)
  const map=new T.CanvasTexture(document.querySelector('#paper'));map.colorSpace=T.SRGBColorSpace
  refresh=()=>{map.needsUpdate=true}
  const mat=new T.MeshBasicMaterial({map,side:T.DoubleSide});mat.userData.owned=true
  box(o,'#fffaf1',0,2.08,.12,5.13,3.09,.03)
  panel(root,mat,0,2.12,.15,5.12,3.08)
  mat.transparent=true
  label(root,'STUDIO',0,3.98,0,2)
 }else{
  const grid=document.querySelector('#stage .board')
  const items=Array.from(document.querySelectorAll('#stage .keys button'))
  const w=b.w||0
  if(grid)Array.from(grid.children).forEach((cell,i)=>{
   const p=place(i,w),x=p.x,z=p.z,cls=cell.classList
   const enabled=cell.tagName==='BUTTON'&&!cell.disabled
   let text=cell.textContent.trim()
   const aria=cell.getAttribute('aria-label')
   if(!text&&aria&&g!==3)text=aria.split(' · ').at(-1)
   if(g===4)text=b.pos===i?'YOU':i===w*w-1?'VAULT':b.mark.includes(i)?'⚑':String(b.scans[i]??'?')
   if(g>=101&&b.f===8&&b.sensors.includes(i))text='S'+(b.sensors.indexOf(i)+1)
   const on=cls.contains('lit')||cls.contains('legal')||cls.contains('lamp')
   const color=cls.contains('hint')||cls.contains('dock')||cls.contains('lamp')?gold:on?'#4cfdbe':enabled?aqua:'#526374'
   const title=g===3?'Rotate':g===4?()=>(ui.flag()?'Mark':'Step')+' '+text:(text||'Tile')+' · '+(i+1)
   const o=node(p,title,enabled?()=>cell.click():null,1.24)
   box(o,'#101923',0,.02,0,1.6,.1,1.6)
   box(o,'!'+color,0,.092,0,1.54,.054,1.54)
   box(o,on?'#14645f':pad,0,.14,0,1.45,.06,1.45)
   if(g===3){
    const wire=b.lit.includes(i)?'!#79ffee':'#8297ab'
    cyl(o,wire,0,.238,0,.42,.12)
    ;[[0,-1],[1,0],[0,1],[-1,0]].forEach(([dx,dz],j)=>{
     if(b.tiles[i]&(1<<j))box(o,wire,dx*.4,.22,dz*.4,dx?.85:.128,.07,dz?.85:.128)
    })
    cyl(o,'!'+accent[i%s.players.length],-.57,.23,-.57,.17,.12)
    return
   }
   if(cls.contains('rock'))stone(o,'#526077',0,.43,0,1.28,.85,1.18)
   if(cls.contains('lamp')||cls.contains('here')||cls.contains('claimed'))jewel(p,cls.contains('claimed')?accent[b.owners[i]]:gold)
   if(g>=101&&b.f===3){
    const col=['#ff5478','#66bdff','#ffcb37','#23e0ac'][b.now[i]]
    cyl(o,'!'+col,0,.21,0,1.3,.11)
    text=['◆','●','▲','■'][b.now[i]]
   }
   if(g>=101&&b.f===6&&b.now[i])cyl(o,'!'+(cls.contains('dock')?gold:aqua),0,.225,0,.83,.14)
   if(g>=101&&b.f===9){
    if(b.pos===i)text='YOU'
    if(b.targets.includes(i))spire(o,'#eb3948',0,.62,0,.75,.92)
   }
   if(g>=101&&b.f<3||g>=5&&g<101&&b.f===3){
    const positions=g>=101?b.now:b.pos,qty=g>=101&&b.f!==1?1:2
    text=''
    for(let j=0;j<qty;j++){
     const col=j===0?'#ff7656':'#72dfff'
     if(b.goal[j]===i){
      hoop(o,'!'+col,0,.22,0,.57,.056).rotation.x=Math.PI/2
      text=g>=101&&b.f===0?['↑','→','↓','←'][b.goal[1]]:j?'B':'A'
     }
     if(positions[j]===i){
      const jet=group(o,0,.58,0)
      if(g>=101&&b.f===0)jet.rotation.y=-positions[1]*Math.PI/2
      spire(jet,col,0,0,0,.53,1.22).rotation.x=-Math.PI/2
      box(jet,col,0,0,.13,1.16,.095,.29)
      ball(jet,ironColor(),0,.128,0,.26,.24,.48)
      ball(jet,'!'+col,0,0,.58,.18)
     }
    }
   }
   if(b.rescue?.beacons.includes(i))jewel(p,gold)
   if(g===4&&i===w*w-1)box(o,'#c68832',0,.5,0,.95,.61,.66)
   if(text&&text!=='·')label(root,text,x,.36,z,1.35,'#ffffff',true)
  })
  if(b.study){
   const ready=document.querySelector('#stage .tabletop>.primary')
   if(ready)command(ready,0,1,0)
  }
  items.forEach((item,i)=>command(item,i,items.length,grid?w*spacing/2+1.1:-(Math.ceil(items.length/6)-1)*1.04))
 }
 batch(props)
 return {targets,root,refresh,update:(t,cam)=>moving.forEach(f=>f(t,cam)),dispose(){clear(root);root.removeFromParent()}}
}
function ironColor(){return '#162637'}

