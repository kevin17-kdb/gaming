import {hoop,spire,group,box,ball,limb,stone,cyl,shadow,clamp,damp,batch} from './geometry.js'
const dark='#101624',cloth='#253149',belt='#5c3b31',trim='#d49d57',white='#dce1df'
export function runner(scene,color,theme='rail'){
 const detective=theme==='suite'
 const root=group(scene),shade=shadow(root,1.28),body=group(root,0,.92),chest=group(body),head=group(chest,0,.68)
 const coat=({suite:'#785238',orbit:'#eee2c9',grove:'#4d7960',citadel:'#70405d',fair:'#b53846',winter:'#cb542b',foundry:'#ad6326',port:'#386e95',atelier:'#bb863d',clock:'#805537'})[theme]||'#254457',boot='#181d28',gear=group(chest)
 // Model faces down local negative Z. Body, knees, feet and elbows pivot independently.
 ball(gear,dark,0,.03,0,.42,.27,.32)
 limb(gear,coat,0,.32,0,.48,.69,.34)
 ball(gear,coat,0,.49,0,.58,.27,.36)
 cyl(gear,belt,0,.11,0,.49,.095,.38)
 box(gear,trim,0,.11,-.199,.115,.069,.028)
 for(const sign of [-1,1]){
  box(gear,dark,sign*.165,.355,-.148,.056,.45,.048).rotation.z=-sign*.16
  box(gear,belt,sign*.234,.12,.025,.102,.151,.18)
  box(gear,trim,sign*.27,.14,.025,.038,.022,.15)
 }
 // Canvas dispatch pack with two leather straps and a luminous identity strip.
 box(gear,'#172130',0,.35,.193,.38,.46,.19)
 box(gear,cloth,0,.39,.289,.33,.32,.055)
 box(gear,belt,0,.22,.297,.31,.13,.05)
 for(const s of [-1,1])box(gear,'#ba8351',s*.124,.35,.318,.034,.39,.021)
 box(gear,'!'+color,0,.43,.327,.167,.036,.014)
 box(gear,'#bb895c',0,.34,.327,.1,.075,.016)
 cyl(gear,color,0,.595,0,.445,.122,.384)
 const scarf=group(chest,.153,.55,.205)
 box(scarf,color,0,-.24,.085,.087,.54,.025).rotation.x=-.31
 limb(head,dark,0,.105,-.012,.335,.414,.36)
 ball(head,'#161c29',0,.09,-.145,.314,.179,.13)
 box(head,'!'+color,0,.11,-.206,.228,.036,.021)
 if(detective){
  cyl(head,'#291f20',0,.227,0,.61,.038,.54)
  cyl(head,'#35272a',0,.316,0,.388,.185,.363)
  cyl(head,belt,0,.268,0,.399,.058,.379)
 }else if(theme==='orbit'){
  ball(head,coat,0,.132,.04,.53,.53,.48)
  ball(head,'#2a263d',0,.125,-.147,.455,.333,.27)
  hoop(head,'!'+color,0,.122,-.196,.194,.017).scale.y=.74
  for(const sign of [-1,1]){
   cyl(gear,white,sign*.155,.362,.277,.138,.45)
   cyl(gear,'#dd7935',sign*.155,.39,.277,.14,.092)
   cyl(head,dark,sign*.252,.132,0,.158,.052).rotation.z=Math.PI/2
  }
  box(gear,white,0,.38,.33,.23,.38,.086)
  box(gear,'!'+color,0,.421,.382,.15,.078,.014)
 }else if(theme==='grove'||theme==='port'){
  spire(head,theme==='grove'?'#d69d55':'#bd8e61',0,.302,0,.825,.27)
  cyl(head,'#65372b',0,.179,0,.831,.028)
  cyl(head,color,0,.25,0,.606,.028)
  for(let j=0;j<3;j++)cyl(gear,'#886744',-.175+j*.06,.46,.313,.031,.7).rotation.z=.34
 }else if(theme==='winter'||theme==='fair'||theme==='atelier'){
  ball(head,coat,0,.22,.02,.447,.36,.443)
  cyl(head,white,0,.211,0,.459,.096)
  ball(head,theme==='atelier'?dark:color,0,.411,.02,.111)
  for(const sign of [-1,1])ball(head,white,sign*.187,.074,0,.125,.174,.19)
 }else if(theme==='citadel'||theme==='clock'){
  ball(head,'#718293',0,.183,.04,.444,.436,.412)
  box(head,trim,0,.22,-.16,.41,.057,.113)
  for(let j=0;j<8;j++)ball(head,'#af2937',0,.41-j*j*.003,j*.042-.076,.074,.158,.13)
  for(const sign of [-1,1])ball(gear,'#b9925b',sign*.282,.54,0,.282,.19,.32)
 }else{
  ball(head,coat,0,.19,.03,.426,.4,.42)
  box(head,coat,0,.222,-.165,.36,.05,.155).rotation.x=.15
  for(const s of [-1,1]){
   ball(head,dark,s*.186,.118,.01,.082,.19,.16)
   box(head,color,s*.23,.13,0,.01,.082,.042)
  }
 }
 batch(gear);batch(head)
 const joints=[]
 for(const sign of [-1,1]){
  const hip=group(body,sign*.121,0,0),knee=group(hip,0,-.42),foot=group(knee,0,-.39)
  limb(hip,cloth,0,-.21,0,.204,.534,.227)
  box(hip,'#333e50',sign*.082,-.235,.044,.08,.158,.15)
  limb(knee,dark,0,-.2,0,.158,.47,.178)
  ball(knee,'#384051',0,-.02,-.067,.17,.201,.102)
  cyl(knee,belt,0,-.31,0,.185,.089)
  limb(foot,boot,0,-.012,-.053,.184,.192,.314)
  box(foot,'#917258',0,-.086,-.049,.19,.05,.326)
  const shoulder=group(chest,sign*.283,.497,0),elbow=group(shoulder,0,-.31)
  limb(shoulder,coat,0,-.126,0,.187,.445,.201)
  cyl(shoulder,color,0,-.158,0,.198,.051)
  limb(elbow,dark,0,-.135,0,.149,.387,.166)
  cyl(elbow,sign===1?trim:color,0,-.216,0,.17,.042)
  ball(elbow,belt,0,-.323,-.013,.151,.203,.156)
  joints.push({hip,knee,foot,shoulder,elbow,sign})
 }
 let cycle=0,weight=0,lean=0,reach=0,low=0
 function pose(dt,speed,y,vertical,time,crouch=false,action=false){
  const drive=clamp(speed/3,0,1),run=clamp((speed-3)/3,0,1)
  weight=damp(weight,drive,12,dt);lean=damp(lean,run,7,dt)
  low=damp(low,Number(crouch),11,dt)
  reach=damp(reach,Number(action),16,dt)
  cycle+=dt*(speed*1.64+2.7)*weight
  const airborne=clamp(y*4,0,1)
  shade.scale.setScalar(1.28+y*.4);shade.material.opacity=1-.6*airborne
  body.position.y=.92+y+Math.sin(cycle*2+.25)*.032*weight+.009*Math.sin(time*2.7)-.29*low
  chest.rotation.x=-.055-.25*lean-.36*low-.17*reach
  chest.rotation.y=.155*Math.sin(cycle)*weight-.27*reach
  chest.rotation.z=.035*Math.cos(cycle)*weight
  head.rotation.x=-chest.rotation.x*.8+.025*Math.sin(time*2.1)
  head.rotation.y=-chest.rotation.y*.8
  scarf.rotation.x=-.27-weight*.77+.13*Math.sin(time*7)
  for(const j of joints){
   const swing=Math.sin(cycle)*j.sign*weight,bend=Math.max(0,-Math.cos(cycle)*j.sign)*weight
   j.hip.rotation.x=.09+swing*(.47+.32*lean)+.23*bend+.96*low+airborne*(j.sign===1?.95:.18)
   j.knee.rotation.x=-.18-bend*(.65+.62*lean)-1.37*low-airborne*(vertical>0?.86:.47)
   j.foot.rotation.x=-.64*(j.hip.rotation.x+j.knee.rotation.x)
   j.shoulder.rotation.x=-swing*(.57+.24*lean)-.12-.31*lean+(j.sign===1?1.25*reach:0)
   j.shoulder.rotation.z=j.sign*(.097+airborne*.8)
   j.elbow.rotation.x=.34+lean*.83+weight*.29+.28*reach
  }
 }
 return {root,pose}
}
