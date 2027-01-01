import {surface} from './surfaces.js'
const textiles=new Map()
import {T,group,box,ball,cyl,shadow,clamp,damp,batch,material,seedRandom} from './geometry.js'
import {coords,faces} from './portrait.js'

// Profile rings, expressed in metres from the moving joint.
function rings(parent,col,rows){
 const pos=[],idx=[],uv=[],n=18
 rows.forEach(([y,w,d,z=0],i)=>{
  for(let j=0;j<=n;j++){
   const angle=j*Math.PI*2/n
   pos.push(w*Math.cos(angle),y,z+d*Math.sin(angle))
   uv.push(j/n,y*2)
   if(!i||j===n)continue
   const a=(i-1)*(n+1)+j,b=a+1
   idx.push(a,a+n+1,b,b,a+n+1,b+n+1)
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setIndex(idx);geo.computeVertexNormals()
 geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 if(!textiles.has(col)){
  const m=surface('fabric').clone();m.color.set(col);textiles.set(col,m)
 }
 const o=new T.Mesh(geo,textiles.get(col));o.castShadow=o.receiveShadow=true
 o.userData.temporary=true;parent.add(o);return o
}
const portraits=[]
function portrait(parent,i,skin,hair){
 if(!portraits[i]){
  const geo=new T.BufferGeometry(),p=[],colors=[]
  for(let j=0;j<coords.length;j+=3){
   const x=coords[j]/10000,y=coords[j+1]/10000,z=coords[j+2]/10000
   p.push(-x*.111,(y-6.74)*.11,(.56-z)*.108)
   const lip=y>6.40&&y<6.57&&z>1.49&&Math.abs(x)<.29
   const brow=y>7.38&&y<7.46&&Math.abs(x)>.12&&Math.abs(x)<.57&&z>1.29
   const beard=i%2===0&&y<6.69&&z>1.07
   const c=new T.Color(lip?'#9d5950':brow?hair:skin)
   if(beard)c.lerp(new T.Color(hair),.49)
   colors.push(c.r,c.g,c.b)
  }
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.setIndex(faces);geo.computeVertexNormals()
  portraits[i]=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.7,side:T.DoubleSide}))
 }
 const mesh=portraits[i].clone();mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh)
 for(const side of [-1,1]){
  ball(parent,'#ebd8bf',side*.035,.055,-.081,.027,.021,.028)
  ball(parent,'#332620',side*.035,.055,-.096,.012,.011,.005)
 }
 const rnd=seedRandom(118+i)
 ball(parent,hair,0,.144,.019,.185,.143,.212)
 ball(parent,hair,0,.102,.066,.179,.18,.13)
 if(i%2)ball(parent,hair,0,.147,.14,.135,.131,.128)
 for(let j=0;j<85;j++){
  const a=j*2.4,r=Math.sqrt(rnd()),x=Math.cos(a)*.076*r,z=.015+Math.sin(a)*.081*r
  const strand=ball(parent,j%5?hair:i%2?'#673e27':'#332826',x,.203-.04*r*r,z,.031,.032+rnd()*.018,.084)
  strand.rotation.set(.33*Math.sin(a),.47,.28)
 }
 for(const side of [-1,1])ball(parent,hair,side*.075,.103,-.013,.029,.101,.078)
}
export function runner(scene,color,theme='rail',i=0){
 const root=group(scene),shade=shadow(root,1.28),body=group(root,0,.92),chest=group(body),head=group(chest,0,.674,-.036)
 const skin=['#b87957','#d4a17c','#82513b','#c28965'][i],hair=['#191516','#472917','#21171a','#251917'][i]
 const cloth=i%2?'#25303b':'#232835',leather='#392922',boot='#201e20',trim='#bd9865'
 const coat=i%2?'#7c3941':({suite:'#83573a',orbit:'#b9bfc4',grove:'#395948',citadel:'#543948',fair:'#404961',winter:'#aa502d',foundry:'#916338',port:'#3a566d',atelier:'#945930',clock:'#72503b'})[theme]||'#284453'
 const gear=group(chest)
 rings(gear,coat,[[-.068,.21,.168],[-.043,.212,.166],[.025,.207,.159],[.094,.184,.141],[.12,.194,.143],[.155,.181,.143],[.18,.185,.14],[.265,.174,.138],[.369,.207,.145,-.006],[.431,.219,.145,-.009],[.49,.21,.12],[.54,.17,.099],[.575,.088,.094],[.576,.002,.002]])
 rings(gear,skin,[[.51,.079,.077],[.592,.063,.065],[.666,.06,.073,-.02],[.713,.054,.069,-.016]])
 rings(gear,coat,[[.5,.126,.11],[.579,.103,.101],[.608,.098,.097],[.609,.069,.069]])
 box(gear,leather,0,.267,-.149,.012,.45,.011)
 for(let n=0;n<5;n++)ball(gear,trim,.016,.102+.083*n,-.153,.012)
 for(const sign of [-1,1]){
  box(gear,leather,sign*.125,.184,-.106,.103,.012,.021).rotation.z=.45*sign
  box(gear,leather,sign*.115,.39,-.128,.104,.009,.016)
 }
 const strap=box(gear,leather,0,.3,.147,.052,.598,.014);strap.rotation.z=-.54
 box(gear,trim,.079,.428,.156,.061,.057,.012).rotation.z=-.54
 const pouch=group(gear,-.105,.088,.133);pouch.rotation.z=.08
 box(pouch,leather,0,0,0,.213,.177,.076)
 box(pouch,'#67432f',0,.04,.039,.217,.081,.018)
 box(pouch,trim,0,-.005,.053,.031,.041,.01)
 box(pouch,color,.072,.044,.052,.045,.012,.008)
 portrait(head,i,skin,hair)
 batch(head);batch(gear)
 const joints=[]
 for(const sign of [-1,1]){
  const hip=group(body,sign*.094,0,0),knee=group(hip,0,-.42),foot=group(knee,0,-.39)
  rings(hip,cloth,[[-.47,.04,.045],[-.429,.072,.081],[-.385,.071,.081],[-.36,.079,.083],[-.32,.077,.082],[-.18,.091,.11],[-.08,.098,.118],[.005,.099,.126],[.071,.09,.102]])
  rings(knee,cloth,[[-.365,.06,.064],[-.336,.076,.076],[-.31,.065,.07],[-.279,.071,.08],[-.16,.078,.09,.012],[-.053,.071,.074],[0,.074,.083],[.046,.062,.066]])
  rings(foot,boot,[[-.098,.067,.142,-.051],[-.068,.07,.145,-.052],[-.043,.067,.135,-.052],[0,.063,.102,-.023],[.052,.066,.067],[.093,.072,.071],[.099,.002,.002]])
  rings(foot,'#4f4036',[[-.105,.001,.001],[-.104,.068,.147,-.054],[-.084,.071,.146,-.054]])
  const shoulder=group(chest,sign*.211,.474,0),elbow=group(shoulder,0,-.31)
  rings(shoulder,coat,[[-.363,.039,.048],[-.316,.065,.068],[-.287,.072,.077],[-.264,.064,.072],[-.241,.073,.076],[-.172,.077,.082],[-.081,.081,.09],[-.01,.08,.095],[.04,.07,.075],[.066,.04,.051],[.078,.002,.002]])
  cyl(shoulder,color,0,-.138,0,.16,.027,.177)
  rings(elbow,coat,[[-.274,.05,.053],[-.266,.057,.059],[-.237,.057,.057],[-.226,.054,.056],[-.203,.063,.063],[-.087,.071,.075],[0,.067,.068],[.049,.042,.043]])
  ball(elbow,skin,0,-.308,0,.062,.137,.095)
  ball(elbow,skin,-.022*sign,-.334,-.044,.035,.082,.028).rotation.x=.37
  for(let k=0;k<4;k++)ball(elbow,skin,-.008*sign,-.384,.022*k-.031,.025,.081-Math.abs(k-1)*.009,.023).rotation.z=-.24*sign
  batch(elbow);joints.push({hip,knee,foot,shoulder,elbow,sign})
 }
 let cycle=0,weight=0,lean=0,reach=0,low=0
 function pose(dt,speed,y,vertical,time,crouch=false,action=false){
  const drive=clamp(speed/3,0,1),run=clamp((speed-3)/3,0,1)
  weight=damp(weight,drive,12,dt);lean=damp(lean,run,7,dt)
  low=damp(low,Number(crouch),11,dt)
  reach=damp(reach,Number(action),16,dt)
  cycle+=dt*(speed*1.72+3.8)*weight
  const airborne=clamp(y*4,0,1)
  shade.scale.setScalar(1.28+y*.4);shade.material.opacity=1-.6*airborne
  body.position.y=.919+y+Math.sin(cycle*2+.25)*.032*weight+.009*Math.sin(time*2.7)-.29*low
  chest.rotation.x=-.055-.25*lean-.36*low-.17*reach
  chest.rotation.y=.155*Math.sin(cycle)*weight-.27*reach
  chest.rotation.z=.025*Math.cos(cycle)*weight
  head.rotation.x=-chest.rotation.x*.8+.025*Math.sin(time*2.1)
  head.rotation.y=-chest.rotation.y*.8
  for(const j of joints){
   const swing=Math.sin(cycle)*j.sign*weight,bend=Math.max(0,-Math.cos(cycle)*j.sign)*weight
   j.hip.rotation.x=.09+swing*(.47+.32*lean)+.23*bend+.96*low+airborne*(j.sign===1?.95:.18)
   j.knee.rotation.x=-.18-bend*(.65+.62*lean)-1.37*low-airborne*(vertical>0?.86:.47)
   j.foot.rotation.x=-.64*(j.hip.rotation.x+j.knee.rotation.x)
   j.shoulder.rotation.x=-swing*(.57+.24*lean)-.12-.31*lean+(j.sign===1?1.25*reach:0)
   j.shoulder.rotation.z=j.sign*(.086+airborne*.8)
   j.elbow.rotation.x=.34+lean*.83+weight*.29+.28*reach
  }
 }
 return {root,pose}
}
