import {group,ball,cyl,hoop,box,batch,shadow,v,glow} from './geometry.js'

export function bike(parent){
 const root=group(parent),frame=group(root),steel='#686f77',dark='#15171d',teal='#087883',bronze='#b49052'
 const wheels=[]
 const line=(o,col,start,end,w)=>{
  const a=v(...start),b=v(...end),m=a.clone().lerp(b,.5)
  const tube=cyl(o,col,m.x,m.y,m.z,w,a.distanceTo(b))
  tube.quaternion.setFromUnitVectors(v(0,1,0),b.sub(a).normalize())
  return tube
 }
 for(const z of [-.77,.76]){
  const wheel=group(root,0,.36,z),hub=group(wheel)
  wheels.push(wheel)
  const tire=hoop(wheel,'#17191a',0,0,0,.267,.096)
  tire.rotation.y=Math.PI/2;tire.castShadow=true
  for(let j=0;j<40;j++){
   const tread=group(hub);tread.rotation.x=j*Math.PI/20
   box(tread,'#262729',0,.358,0,.098,.012,.027).rotation.y=j%2?.32:-.32
   if(j%4===0)box(tread,steel,0,.102,0,.068,.202,.016).rotation.x=.09
  }
  line(hub,steel,[-.17,0,0],[.17,0,0],.076)
  for(const sign of [-1,1]){
   hoop(wheel,bronze,sign*.043,0,0,.184,.018).rotation.y=Math.PI/2
   hoop(wheel,steel,sign*.062,0,0,.129,.019).rotation.y=Math.PI/2
  }
  batch(hub)
  const shade=shadow(root,.78);shade.position.z=z
 }
 for(const sign of [-1,1]){
  const a=sign*.135
  line(frame,bronze,[a,.36,-.77],[a,1.16,-.514],.054)
  line(frame,steel,[a,.36,-.77],[a,.69,-.665],.065)
  line(frame,dark,[a,.36,.76],[a,.51,-.1],.083)
  line(frame,steel,[a,.39,.61],[a,.86,.32],.058)
  line(frame,teal,[a,.85,.52],[a,.42,-.13],.046)
  line(frame,teal,[a,.42,-.13],[a,1,-.52],.052)
  line(frame,steel,[a,.425,-.28],[a*1.82,.36,.23],.066)
  line(frame,steel,[a*1.82,.36,.23],[a*1.82,.56,.88],.128)
  line(frame,dark,[a*1.82,.56,.88],[a*1.82,.58,.94],.09)
  line(frame,dark,[a,1.22,-.56],[sign*.345,1.22,-.53],.048)
  line(frame,steel,[sign*.28,1.22,-.55],[sign*.39,1.4,-.62],.013)
  ball(frame,dark,sign*.39,1.4,-.62,.16,.096,.054)
  ball(frame,'#aec6cf',sign*.39,1.4,-.602,.149,.085,.029)
  ball(frame,'!#ff9336',sign*.172,.88,.77,.067,.053,.063)
 }
 line(frame,steel,[-.29,.4,-.06],[.29,.4,-.06],.04)
 line(frame,steel,[-.19,1.22,-.56],[.19,1.22,-.56],.04)
 ball(frame,teal,0,.889,-.324,.448,.386,.573)
 ball(frame,steel,0,.62,-.15,.46,.42,.54)
 for(let k=0;k<7;k++)box(frame,dark,0,.578+k*.03,-.23,.46,.017,.32)
 ball(frame,'#352622',0,.844,.225,.387,.162,.866)
 for(let j=0;j<9;j++)ball(frame,'#493632',0,.902,.08+j*.057,.345,.054,.065)
 ball(frame,teal,0,.85,.616,.302,.163,.465)
 ball(frame,'!#ff3824',0,.882,.812,.241,.065,.088)
 glow(root,0,.88,.89,'#ff3222',.43)
 cyl(frame,dark,0,1,-.705,.31,.16).rotation.x=Math.PI/2
 cyl(frame,'!#fff1ce',0,1,-.793,.26,.026).rotation.x=Math.PI/2
 box(frame,'#232730',0,.723,.888,.207,.129,.021).rotation.x=.27
 box(frame,'#c7bd9e',0,.72,.904,.182,.1,.01).rotation.x=.27
 batch(frame)
 root.userData.spin=distance=>{for(const wheel of wheels)wheel.rotation.x-=distance/.36}
 return root
}
