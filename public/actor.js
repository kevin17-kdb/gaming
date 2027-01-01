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
export function runner(scene,color,theme='rail',i=0,sport=false){
 const root=group(scene),shade=shadow(root,1.28),body=group(root,0,.92),chest=group(body),head=group(chest,0,.674,-.036)
 const skin=['#b87957','#d4a17c','#82513b','#c28965'][i],hair=['#191516','#472917','#21171a','#251917'][i]
 const cloth=i%2?'#25303b':'#232835',leather='#392922',boot='#201e20',trim='#bd9865'
 const coat=sport?(i===1?'#f67d30':'#146687'):i%2?'#7c3941':({suite:'#83573a',orbit:'#b9bfc4',grove:'#395948',citadel:'#543948',fair:'#404961',winter:'#aa502d',foundry:'#916338',port:'#3a566d',atelier:'#945930',clock:'#72503b'})[theme]||'#284453'
 const gear=group(chest)
 rings(gear,coat,[[-.068,.21,.168],[-.043,.212,.166],[.025,.207,.159],[.094,.184,.141],[.12,.194,.143],[.155,.181,.143],[.18,.185,.14],[.265,.174,.138],[.369,.207,.145,-.006],[.431,.219,.145,-.009],[.49,.21,.12],[.54,.17,.099],[.575,.088,.094],[.576,.002,.002]])
 rings(gear,skin,[[.51,.079,.077],[.592,.063,.065],[.666,.06,.073,-.02],[.713,.054,.069,-.016]])
 rings(gear,coat,[[.5,.126,.11],[.579,.103,.101],[.608,.098,.097],[.609,.069,.069]])
 if(sport){
  box(gear,'#f3e5cd',0,.354,.147,.055,.19,.012)
  box(gear,'#f3e5cd',-.022,.435,.147,.076,.032,.012)
  for(const side of [-1,1])box(gear,'#f3e5cd',side*.17,.41,.105,.027,.172,.014).rotation.z=-side*.32
 }else{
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
 }
 const helmet=group(head)
 ball(helmet,'#141820',0,.117,.016,.26,.29,.292)
 ball(helmet,'#2c4350',0,.09,-.052,.252,.163,.256)
 ball(helmet,'#0e151b',0,.022,-.034,.24,.082,.265)
 for(const side of [-1,1]){
  ball(helmet,'#8c9da2',side*.122,.097,-.01,.019,.056,.053)
  box(helmet,'#dbc299',side*.047,.142,.151,.017,.062,.009).rotation.x=-.22
 }
 batch(helmet);helmet.visible=false;helmet.removeFromParent()
 portrait(head,i,skin,hair)
 batch(head);head.add(helmet);batch(gear)
 const joints=[]
 for(const sign of [-1,1]){
  const hip=group(body,sign*.094,0,0),knee=group(hip,0,-.42),foot=group(knee,0,-.39)
  rings(hip,cloth,[[-.47,.04,.045],[-.429,.072,.081],[-.385,.071,.081],[-.36,.079,.083],[-.32,.077,.082],[-.18,.091,.11],[-.08,.098,.118],[.005,.099,.126],[.071,.09,.102]])
  rings(knee,sport?'#eee9dc':cloth,[[-.365,.06,.064],[-.336,.076,.076],[-.31,.065,.07],[-.279,.071,.08],[-.16,.078,.09,.012],[-.053,.071,.074],[0,.074,.083],[.046,.062,.066]])
  rings(foot,boot,[[-.098,.067,.142,-.051],[-.068,.07,.145,-.052],[-.043,.067,.135,-.052],[0,.063,.102,-.023],[.052,.066,.067],[.093,.072,.071],[.099,.002,.002]])
  rings(foot,'#4f4036',[[-.105,.001,.001],[-.104,.068,.147,-.054],[-.084,.071,.146,-.054]])
  if(sport){
   cyl(knee,coat,0,-.12,0,.16,.033,.19)
   cyl(knee,coat,0,-.17,0,.159,.014,.19)
  }
  const shoulder=group(chest,sign*.211,.474,0),elbow=group(shoulder,0,-.31)
  rings(shoulder,coat,[[-.363,.039,.048],[-.316,.065,.068],[-.287,.072,.077],[-.264,.064,.072],[-.241,.073,.076],[-.172,.077,.082],[-.081,.081,.09],[-.01,.08,.095],[.04,.07,.075],[.066,.04,.051],[.078,.002,.002]])
  cyl(shoulder,color,0,-.138,0,.16,.027,.177)
  rings(elbow,coat,[[-.274,.05,.053],[-.266,.057,.059],[-.237,.057,.057],[-.226,.054,.056],[-.203,.063,.063],[-.087,.071,.075],[0,.067,.068],[.049,.042,.043]])
  ball(elbow,skin,0,-.308,0,.062,.137,.095)
  ball(elbow,skin,-.022*sign,-.334,-.044,.035,.082,.028).rotation.x=.37
  for(let k=0;k<4;k++)ball(elbow,skin,-.008*sign,-.384,.022*k-.031,.025,.081-Math.abs(k-1)*.009,.023).rotation.z=-.24*sign
  batch(elbow);joints.push({hip,knee,foot,shoulder,elbow,sign})
 }
 let strike=0
 function kick(){strike=.47}
 let cycle=0,weight=0,lean=0,reach=0,low=0
 function pose(dt,speed,y,vertical,time,crouch=false,action=false,mounted=false,guard=false){
  helmet.visible=mounted
  strike=Math.max(0,strike-dt)
  const volley=Math.sin(Math.PI*strike/.47)
  const push=Math.max(0,Math.sin((.47-strike)*Math.PI/.19))*Number(strike>.28)
  const drive=clamp(speed/3,0,1),run=clamp((speed-3)/3,0,1)
  weight=damp(weight,drive,12,dt);lean=damp(lean,run,7,dt)
  low=damp(low,Number(crouch),11,dt)
  reach=damp(reach,Number(action),16,dt)
  cycle+=dt*(speed*1.42+6.2)*Math.min(1,speed/.8)
  const airborne=clamp(y*4,0,1)
  shade.scale.setScalar(1.28+y*.4);shade.material.opacity=1-.6*airborne
  shade.visible=!mounted
  body.position.z=mounted?.126:0
  body.position.y=mounted?.759+.003*Math.sin(time*27):.912+y+(.022*Math.cos(2*cycle)-.054)*weight+.003*Math.sin(time*2.7)-.24*low
  body.rotation.y=mounted?0:.085*Math.sin(cycle)*weight
  body.position.x=mounted?0:.027*Math.cos(cycle)*weight-.045*volley
  chest.rotation.x=-.055-.25*lean-.36*low-.17*reach
  chest.rotation.y=.155*Math.sin(cycle)*weight-.27*reach
  chest.rotation.z=.025*Math.cos(cycle)*weight
  if(mounted)chest.rotation.set(-.49,0,0)
  if(guard)chest.rotation.set(-.25,0,0)
  head.rotation.x=-chest.rotation.x*.8+.025*Math.sin(time*2.1)
  head.rotation.y=-chest.rotation.y*.8
  for(const j of joints){
   const swing=Math.sin(cycle)*j.sign*weight
   const phase=cycle+(j.sign<0?Math.PI:0)
   const lift=Math.max(0,-Math.cos(phase))*weight
   // Two-link leg solve. The supporting sole follows the floor while the
   // opposite foot moves forward through the recovery arc.
   const z=Math.sin(phase)*(.28+.14*lean)*weight
   const drop=body.position.y-y-.106-lift*(.157+.14*lean)
   const d=clamp(Math.hypot(z,drop),.04,.80999)
   const hip=Math.atan2(-z,drop)+Math.acos(clamp((.42**2+d*d-.39**2)/(.84*d),-1,1))
   const knee=Math.acos(clamp((.42**2+.39**2-d*d)/(2*.42*.39),-1,1))-Math.PI
   j.hip.rotation.x=hip*(1-airborne)+airborne*(j.sign===1?1.07:.21)
   j.knee.rotation.x=knee*(1-airborne)-airborne*(vertical>0?1.15:.68)
   if(j.sign===1){j.hip.rotation.x+=1.26*volley-.87*push;j.knee.rotation.x-=.62*push}
   j.foot.rotation.x=-(j.hip.rotation.x+j.knee.rotation.x)-.38*lift
   j.hip.position.x=j.sign*(mounted?.204:guard?.178:.094)
   j.hip.rotation.z=j.sign*(guard?.27:0)
   j.shoulder.rotation.x=-swing*(.57+.24*lean)-.12-.31*lean+(j.sign===1?1.25*reach:0)
   j.shoulder.rotation.z=j.sign*(.086+airborne*.8)
   j.elbow.rotation.x=.34+lean*.83+weight*.29+.28*reach
   if(mounted){
    j.hip.rotation.x=1.18;j.knee.rotation.x=-1.91;j.foot.rotation.x=.66
    j.shoulder.rotation.set(1.23,0,j.sign*.116)
    j.elbow.rotation.x=1.21
   }else if(guard){
    j.shoulder.rotation.set(.18,0,j.sign*(1.19+.1*Math.sin(time*5)))
    j.elbow.rotation.x=.26
   }
  }
 }
 return {root,pose,kick}
}
