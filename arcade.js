import './public/catalog.js'
export const stages=arcadeTitles.map((_,i)=>i>=88?12:24)
const seq=n=>Array.from({length:n},(_,i)=>i)
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const mod=(x,n)=>(x%n+n)%n
function delta(i,j,w){
 const x=Math.abs(i%w-j%w),y=Math.abs(Math.floor(i/w)-Math.floor(j/w))
 return [x,y,x+y,Math.max(x,y)]
}
function switchSet(i,j,w,k){
 const [x,y,d,m]=delta(i,j,w)
 return [!y&&x<=1,!x||Math.floor(j/w)===Math.floor(i/w)+1,x===y,j%w<=i%w&&Math.floor(j/w)<=Math.floor(i/w),m===1,!x||!y,!d||d===2,!d||x*y===2][k]
}
function permute(a,i,w,k){
 const wrap=(x,y)=>(i%w+x)%w+w*((Math.floor(i/w)+y)%w)
 const row=seq(w).map(x=>Math.floor(i/w)*w+x),col=seq(w).map(y=>i%w+y*w)
 let cycle=[row,col,[i,wrap(1,0),wrap(1,1),wrap(0,1)]][k]
 if(cycle)cycle.forEach((j,h)=>{if(h===0)cycle.last=a[cycle.at(-1)];const v=a[j];a[j]=cycle.last;cycle.last=v})
 if(k===3)a.splice(0,i+1,...a.slice(0,i+1).reverse())
 if(k===4)[a[i],a[0]]=[a[0],a[i]]
 if(k===5)a.push(...a.splice(i,1))
 if(k===6)for(const line of [row,col]){
  const vals=line.map(j=>a[j]).reverse()
  line.forEach((j,h)=>a[j]=vals[h])
 }
 if(k===7){const gap=a.indexOf(0);if(delta(i,gap,w)[2]===1)[a[i],a[gap]]=[0,a[i]]}
}
function land(b,i){
 const {w,k,path,tiles}=b,j=path.at(-1)
 if(b.targets&&b.targets.indexOf(i)>checkpoints(b))return false
 if(path.includes(i))return false
 const [x,y,d,m]=delta(i,j,w),axis=!x||!y,odd=path.length%2
 const step=Math.sign(i-j)*(x?1:w)
 if(k===6){
  for(let z=j+step;z!==i&&axis;z+=step)if(path.includes(z))return false
  const next=i+step
  return axis&&(next<0||next>=w*w||delta(i,next,w)[2]!==1||path.includes(next))
 }
 return [d===1&&(odd?!y:!x),x*y===2,!!x&&x===y&&m===1,odd?x*y===1:d===1,axis&&m===tiles[j],axis&&m<=2,false,m===1&&(path.length===1||tiles[i]!==tiles[j])][k]
}
export function pilot(b,i){
 const {w,k,rocks}=b
 function go(pos,dir,count=1){
  for(let h=0;h<count;h++){
   let next=pos+[-w,1,w,-1][dir]
   if(next<0||next>=w*w||delta(pos,next,w)[2]!==1||rocks.includes(next))break
   pos=next
  }
  return pos
 }
 let [a,c]=b.pos
 let x=k===2&&b.path.length%2?a:go(a,i,k===5?w:1)
 let y=[go(c,(4-i)%4),go(c,(i+1)%4),b.path.length%2?go(c,i):c,go(c,(i+2)%4,2),b.path.length?go(c,b.path.at(-1)):c,go(c,i),x===a?go(c,i):c,go(c,i)][k]
 return k===7?[y,x]:[x,y]
}
const operations=[['× 2','− 3'],['× 3','+ 7'],['× 2','× 2 + 1'],['Reverse','+ 13'],['÷ 2 ↓','+ 17'],['Square','+ 1'],['+ 5','100 − x'],['+ digit sum','+ 4']]
function brew(v,k,i){
 return mod([[2*v,v-3],[3*v,v+7],[2*v,2*v+1],[v%10*10+Math.floor(v/10),v+13],[Math.floor(v/2),v+17],[v*v,v+1],[v+5,100-v],[v+v%10+Math.floor(v/10),v+4]][k][i],100)
}
function total(b){
 const a=b.path.map(j=>b.tiles[j]),lo=Math.min(...a),hi=Math.max(...a)
 if(!a.length)return 0
 return b.k===5?lo*hi:b.k===6?hi-lo:a.reduce((v,x,i)=>[v+x,v+(i%2?-x:x),v*x%100,v+x*(i+1),v+x*(x%2?1:2),0,0,v+x*x][b.k],b.k===2?1:0)
}
function garden(b,i){
 const {path,w,k}=b
 if(b.rocks.includes(i))return false
 if(path.includes(i))return false
 if(!path.length)return true
 const ds=path.map(j=>delta(i,j,w))
 if(k<3||k===6)return ds.every(([x,y,d,m])=>[x*y&&x!==y,m>1,x*y,true,true,true,x*y!==2][k])
 if(k===3||k===4){
  const count=ds.filter(e=>e[2]===1).length
  return k===3?count>0:count===1
 }
 const has=(x,y)=>i%w+x>=0&&i%w+x<w&&path.includes(i+x+y*w)
 if(k===5)return [-1,1].every(x=>[-1,1].every(y=>!(has(x,0)&&has(0,y)&&has(x,y))))
 return ![-2,-1,0].some(z=>[0,1,2].every(h=>z+h===0||has(z+h,0))||[0,1,2].every(h=>z+h===0||has(0,z+h)))
}
function covers(b,i,j){
 const {k,w}=b,[x,y,d,m]=delta(i,j,w)
 return [d<=1,!x||!y,x===y,m<=1,!d||x*y===2,mod(j%w-i%w,w)<=1&&mod(Math.floor(j/w)-Math.floor(i/w),w)<=1,(!x||!y)&&d<=2,!x&&(y<=1||y===w-1)][k]
}
function covered(b){return seq(b.w*b.w).filter(i=>b.path.some(j=>covers(b,j,i)))}
function score(b,p){
 const {w,k,tiles,owners}=b,a=seq(w*w).filter(i=>owners[i]===p)
 let points=0
 if(k===3){
  for(let i=0;i<w;i++)for(const f of [j=>j%w===i,j=>Math.floor(j/w)===i]){
   const line=owners.filter((v,j)=>v>=0&&f(j))
   if(line.filter(v=>v===p).length>Math.max(0,...line.filter(v=>v!==p).map(v=>line.filter(x=>x===v).length)))points+=5
  }
  return points
 }
 if(k===7){
  const seen=new Set()
  for(const i of a)if(!seen.has(i)){
   let sum=0
   const group=new Set([i])
   for(const j of group){
    seen.add(j);sum+=tiles[j]
    for(const z of a)if(delta(j,z,w)[2]===1)group.add(z)
   }
   points=Math.max(points,sum)
  }
  return points
 }
 for(const i of a){
  const ds=a.filter(j=>j<i).map(j=>delta(i,j,w))
  const sides=ds.filter(d=>d[2]===1).length
  points+=[1+3*Number(i%w>0&&[i-1,i-w,i-w-1].every(j=>a.includes(j))),2*sides,4*ds.filter(([x,y])=>x*y===1).length,0,tiles[i]-4*sides,a.some(j=>delta(i,j,w)[2]===1)?0:3,1+5*ds.filter(([x,y])=>x*y===2).length,0][k]
 }
 return points
}
function evidence(b,r,mix){
 const names='Ada Ravi Noor Finn Rosa Max Jae Ines'.split(' '),pool=mix([...names]),a=r(10),c=r(10)
 let answer,files,choices=names
 switch(b.k){
 case 0:
  answer=pool[0];files=[mix(pool.slice(0,4)),mix([answer,...pool.slice(4)])];break
 case 1:
  answer=pool[7];files=[pool.slice(0,4),pool.slice(4,7)];break
 case 2:
  choices=seq(10);answer=(a+c)%10;files=[a,c];break
 case 3:{
  const row=names.map(()=>r(9)),copy=[...row],z=r(8)
  copy[z]=(copy[z]+1+r(8))%10;answer=names[z]
  files=[row,copy].map(line=>line.map((v,i)=>names[i]+' '+v));break
 }
 case 4:
  choices=seq(12).map(i=>i+1);answer=(a+c)%12+1;files=[(a+1)+' o’clock',c+' hours'];break
 case 5:{
  const dirs=['North','East','West','South'],colors=['red','gold']
  choices=dirs.flatMap(d=>colors.map(v=>d+' '+v))
  files=[dirs[r(4)],colors[r(2)]];answer=files.join(' ');break
 }
 case 6:{
  const copy=[...pool],z=r(7)
  answer=pool[z+1];copy.splice(z,2,answer,pool[z]);files=[pool,copy];break
 }
 case 7:{
  const rOffset=r(4),d=r(4)+3;answer=d*(2+r(4))
  choices=seq(12).map(i=>answer-2-rOffset+i)
  files=['Above '+(answer-d)+' and below '+(answer+d),'Divisible by '+d];break
 }
 }
 b.secret.files=files.map(v=>Array.isArray(v)?v.join(' · '):String(v))
 b.options=mix([...choices]);b.secret.answer=[b.options.indexOf(answer)]
}
const words='MOONLIGHT AFTERGLOW STARDUST WILDFIRE MIDNIGHT RAINSTORM NORTHWIND EVERGREEN FREEFALL HOURGLASS TREASURE BLACKBIRD DAYBREAK SHIPWRECK WATERFALL BLUEPRINT SKYWARD CITRUS EMERALD LANTERN THUNDER TORNADO SUNSHINE WILLOW CRYSTAL VOLCANO JASMINE MIRROR SEAFOAM RADIANT TUNNEL WHISPER'.split(' ')
function letters(b,r,mix,l,seed){
 const word=words[(l*7+seed+b.k)%words.length],chars=[...word],cut=3+r(3),left=word.slice(0,cut),right=word.slice(cut)
 const half=a=>[a.slice(0,cut),a.slice(cut)]
 const reverse=x=>[...x].reverse().join('')
 let files
 switch(b.k){
 case 0:files=[0,1].map(h=>chars.filter((_,i)=>i%2===h).join(''));break
 case 1:files=half(reverse(word));break
 case 2:files=[left,reverse(right)];break
 case 3:files=[left+'…'+right.slice(2),right.slice(0,2)];break
 case 4:case 5:{
  const dictionary='atlas amber breeze bay castle cloud dawn drift echo ember frost fern garden gold hill halo ice iris jade joy kite king lake lily moon mint night north oak ocean pine pearl queen quiet river rose sky sun tide tree urn unit veil vine water wind xray yard youth zen topaz delta pilot atom dream wolf star stone ash boat path arch gate gem loom storm song sand harbor beam road cave grass gulf flame tower lamp bell ship crown map root owl reed pool cliff cliffside lion swan dust rain crater light boat kite fern shore dusk'.toUpperCase().split(' ')
  files=half(chars.map(v=>{
   const opts=dictionary.filter(t=>t.at(b.k===4?0:-1)===v)
   return opts[r(opts.length)]||v
  })).map(a=>a.join(' · '));break
 }
 case 6:files=half(mix(chars.map((v,i)=>(i+1)+v))).map(a=>a.join(' · '));break
 case 7:files=half(chars.map(v=>String.fromCharCode(97+r(26))+v+String.fromCharCode(97+r(26)))).map(a=>a.join(''));break
 }
 b.secret.files=files;b.options=mix([...new Set([...chars,...'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').filter(()=>r(6)===0)])])
 b.secret.answer=chars.map(v=>b.options.indexOf(v))
}
function remember(b,r,mix,l){
 const digits=mix(seq(10)).slice(0,Math.min(10,6+Math.floor(l/5)))
 if(b.k===3)digits.splice(0,digits.length,...mix(seq(10)))
 const a=[...digits],out=[]
 while(a.length){out.push(a.shift());if(a.length)out.push(a.pop())}
 b.secret.answer=[digits,[...digits].reverse(),[...digits.filter((_,i)=>!(i%2)),...digits.filter((_,i)=>i%2)],digits.filter(i=>i%2===0),[...digits].sort(),[...digits.slice(1),digits[0]],out,digits.map(i=>9-i)][b.k]
 b.secret.files=[0,1].map(z=>digits.map((v,i)=>i%2===z?v:'_').join(' '))
 b.study=true;b.ready=[];b.options=seq(10)
}
export function createArcade(s,r,shuffle){
 const f=(s.game-5)>>3,k=(s.game-5)%8,l=s.level,t=Math.floor(l/6),n=s.players.length
 const mix=a=>shuffle(a,r)
 const w=[4+t,3+Math.floor(t/2),6+t,6+t,0,0,0,0,6+t,5+t,0,6][f]
 const all=seq(w*w),size=4+t*2
 const b=s.board={f,k,w,turn:l%n,path:[],secret:{},tiles:[],options:[],misses:0}
 if(f===0){
  b.tiles=all.map(()=>0)
  const moves=mix([...all]).slice(0,size)
  for(const i of moves)toggle(b,i)
  if(!b.tiles.some(Boolean)){toggle(b,0);moves.push(0)}
  b.secret.answer=moves
 }else if(f===1){
  b.tiles=all.map(i=>k===7?(i+1)%all.length:i+1)
  b.goal=[...b.tiles];b.secret.answer=[]
  for(let h=0;h<size*2||same(b.tiles,b.goal);h++){
   const i=k===7?mix(all.filter(i=>delta(i,b.tiles.indexOf(0),w)[2]===1))[0]:r(all.length)
   const old=[...b.tiles];permute(b.tiles,i,w,k)
   if(same(old,b.tiles))continue
   const inverse=k===7?[old.indexOf(0)]:[i]
   if(k===5){
    // To undo move-to-back, cycle every original item except the last one past it, then rotate.
    inverse.length=0
    for(let j=0;j<all.length-i-1;j++)inverse.push(i)
   }
   if(k<=2||k===6)while(true){
    const a=[...b.tiles];for(const v of inverse)permute(a,v,w,k)
    if(same(a,old))break
    inverse.push(i)
   }
   b.secret.answer.unshift(...inverse)
  }
 }else if(f===2){
  b.tiles=all.map(()=>k===4?1+r(3):r(3))
  let best=[]
  for(let h=0;h<50;h++){
   b.path=[r(all.length)]
   while(b.path.length<size+3){
    const choices=all.filter(i=>land(b,i))
    if(!choices.length)break
    b.path.push(choices[r(choices.length)])
   }
   if(b.path.length>best.length)best=b.path
   if(best.length===size+3)break
  }
  b.start=best.shift();b.path=[b.start];b.targets=best.filter((v,i)=>i===best.length-1||i%3===2)
  b.secret.answer=best
 }else if(f===3){
  b.rocks=mix(all.slice(1,-1)).slice(0,w+t)
  b.pos=[0,all.length-1];b.options=['↑','→','↓','←']
  for(let h=0;h<80;h++){
   b.pos=[0,all.length-1];b.path=[]
   for(let j=0;j<size+3;j++){const i=r(4);b.pos=pilot(b,i);b.path.push(i)}
   if(b.pos[0]!==0&&b.pos[1]!==all.length-1&&b.pos[0]!==b.pos[1])break
  }
  b.goal=b.pos;b.secret.answer=b.path;b.path=[];b.pos=[0,all.length-1]
 }else if(f===4)evidence(b,r,mix)
 else if(f===5)remember(b,r,mix,l)
 else if(f===6){
  b.options=operations[k];b.value=r(98)+1
  do{
   b.secret.answer=seq(size+1).map(()=>r(2))
   b.goal=b.secret.answer.reduce((v,i)=>brew(v,k,i),b.value)
  }while(b.value===b.goal)
 }else if(f===7){
  b.options=b.tiles=seq(10+t*2).map(()=>1+r(19))
  b.limit=4+t;b.path=mix(seq(b.tiles.length)).slice(0,b.limit);b.goal=total(b)
  b.secret.answer=b.path;b.path=[]
 }else if(f===8){
  b.rocks=mix([...all]).slice(0,w+t)
  let best=[]
  for(let h=0;h<30;h++){
   b.path=[]
   for(const j of mix([...all]))if(garden(b,j))b.path.push(j)
   if(best.length<b.path.length)best=b.path
  }
  b.secret.answer=best.slice(0,k===0?w:Math.ceil(best.length*.8))
  b.limit=b.secret.answer.length;b.path=[]
 }else if(f===9){
  b.rocks=mix([...all]).slice(0,t+2)
  const candidates=all.filter(i=>!b.rocks.includes(i))
  const missing=new Set(all)
  while(missing.size){
   let best=[],pick
   for(const i of mix([...candidates])){
    const hit=[...missing].filter(j=>covers(b,i,j))
    if(hit.length>best.length){pick=i;best=hit}
   }
   if(!best.length){const i=[...missing][0];b.rocks.splice(b.rocks.indexOf(i),1);candidates.push(i);continue}
   b.path.push(pick);best.forEach(j=>missing.delete(j))
  }
  b.limit=b.path.length;b.secret.answer=b.path;b.path=[]
 }else if(f===10)letters(b,r,mix,l,s.seed)
 else{
  b.rocks=mix([...all]).slice(0,(l%3)*n);b.owners=all.map(i=>b.rocks.includes(i)?-2:-1);b.tiles=all.map(()=>1+r(9));b.scores=seq(n).map(()=>0)
  s.points??=seq(n).map(()=>0)
 }
 if([4,5,10].includes(f))b.limit=b.secret.answer.length
}
function toggle(b,i){b.tiles=b.tiles.map((v,j)=>switchSet(i,j,b.w,b.k)?1-v:v)}
function checkpoints(b){
 let count=0
 for(const j of b.path)if(j===b.targets[count])count++
 return count
}
export function arcadeView(s,id){
 const {secret,...b}=s.board
 const {f,w,path}=b
 if(secret.files&&(f!==5||b.study)){
  b.file=secret.files[id%2];b.role=id%2?'B':'A'
 }
 if(f===2){b.reached=checkpoints(b);b.legal=seq(w*w).filter(i=>land(b,i))}
 if(f===7)b.value=total(b)
 if(f===8)b.legal=seq(w*w).filter(i=>garden(b,i))
 if(f===9)b.lit=covered(b)
 if(f===0)b.finish={name:finales[b.k][0],rule:finales[b.k][1],available:finale(b)}
 if(s.phase==='play'&&b.turn===id)b.preview=preview(b)
 if(b.tip===true&&secret.answer)b.tip=secret.answer[path.length-(f===2?1:0)]
 return b
}
export function arcadeAction(s,id,a,setup){
 const b=s.board,{w,path,f,k,secret}=b,n=s.players.length,i=a.x
 if(a.type==='ready'&&b.study&&!b.ready.includes(id)){
  b.ready.push(id);if(b.ready.length===n)b.study=false
  s.moves++;return true
 }
 if(id!==b.turn||b.study)return false
 if(a.type==='finish'&&f===0&&finale(b)){
  s.note=finales[k][0]+' activated.';s.phase='won';s.moves++;return true
 }
 if(a.type==='restart'&&f!==11){
  const moves=s.moves
  setup(s);s.moves=moves+1;return true
 }
 if(a.type==='tip'&&![4,5,10,11].includes(f)){
  const prefix=f===2?path.slice(1):path
  if(!same(prefix,secret.answer.slice(0,prefix.length)))s.note='Restart this stage to follow the guided route.'
  else{b.tip=true;s.note='The next move on one solution is highlighted.'}
  s.moves++;return true
 }
 if(a.type!=='pick'||!Number.isInteger(i)||i<0||i>=(b.options.length||w*w))return false
 let won=false
 if(f===0){
  toggle(b,i);won=b.tiles.every(v=>!v)
 }else if(f===1){
  const before=[...b.tiles]
  permute(b.tiles,i,w,k)
  if(same(before,b.tiles))return false
  won=same(b.tiles,b.goal)
 }else if(f===2){
  if(!land(b,i))return false
  path.push(i);won=checkpoints(b)===b.targets.length
 }else if(f===3){
  b.pos=pilot(b,i);won=same(b.pos,b.goal)
 }else if([4,5,10].includes(f)){
  if(f===4){
   s.votes[id]=i
   won=s.players.every((_,j)=>s.votes[j]===i)
   if(won&&secret.answer[0]!==i){
    s.votes={};b.misses++;s.note='That lead went cold. Compare both files again.';won=false
   }else s.note=!won&&Object.keys(s.votes).length===n?'Votes differ. Compare both files and vote again.':''
  }else{
   path.push(i)
   if(path.length===b.limit){
    won=same(path,secret.answer)
    if(!won){path.length=0;b.misses++;s.note='Sequence missed. Try again.'
     if(f===5){b.study=true;b.ready=[]}
    }
   }else s.note=''
  }
 }else if(f===6){
  b.value=brew(b.value,k,i);won=b.value===b.goal
 }else if(f===7){
  if(path.includes(i)||path.length>=b.limit)return false
  path.push(i);won=path.length===b.limit&&total(b)===b.goal
 }else if(f===8){
  if(!garden(b,i))return false
  path.push(i);won=path.length===b.limit
 }else if(f===9){
  if(path.includes(i)||b.rocks.includes(i)||path.length>=b.limit)return false
  path.push(i);won=covered(b).length===w*w
 }else{
  if(b.owners[i]!==-1)return false
  b.owners[i]=id;b.scores=seq(n).map(p=>score(b,p))
  won=b.owners.every(v=>v!==-1)
  if(won){
   s.points=s.points.map((v,j)=>v+b.scores[j])
   s.note='Round scores '+b.scores.join(' / ')+' · Overall '+s.points.join(' / ')
  }
 }
 if([0,1,3,6].includes(f)){
  path.push(i)
  if(path.length>500)path.splice(0,100)
 }
 if(![4,5,10,11].includes(f))s.note=''
 if(!won&&((f===2&&!seq(w*w).some(j=>land(b,j)))||(f===8&&!seq(w*w).some(j=>garden(b,j)))||([7,9].includes(f)&&path.length===b.limit))){
  b.lost=true
  s.note=({2:'The trail has no legal landing. Leave a route to each flag.',7:'All slots are filled but the total missed the target.',8:'There is no legal space for the remaining pieces.',9:'The last piece left some squares uncovered.'})[f]
 }
 b.turn=(b.turn+1)%n;delete b.tip;s.moves++
 if(won)s.phase='won'
 return true
}

// Optional alternate finishes. The generated all-dark route always stays valid.
export const finales=[
 ['Last train','Leave all lights on one horizontal line.'],
 ['Drain shaft','Concentrate the remaining lights in one column.'],
 ['Binary star','Leave exactly two lights on the same diagonal.'],
 ['Close the book','Confine the lights to the upper-left four squares.'],
 ['Last carriage','Leave just the four corners lit.'],
 ['Harmonic','Leave a mirror image across the vertical centre.'],
 ['Ember','Keep only the central tile or central four tiles lit.'],
 ['Fork','Leave exactly two lights a knight’s jump apart.']
]
function finale(b){
 const {k,w,tiles}=b
 const lit=tiles.flatMap((on,i)=>on?[i]:[])
 if(!lit.length)return false
 const [x,y]=delta(lit[0],lit[1]??lit[0],w)
 switch(k){
  case 0:return lit.every(i=>Math.floor(i/w)===Math.floor(lit[0]/w))
  case 1:return lit.every(i=>i%w===lit[0]%w)
  case 2:return lit.length===2&&x===y
  case 3:return lit.every(i=>i%w<2&&i<w*2)
  case 4:return lit.length===4&&[0,w-1,w*(w-1),w*w-1].every(i=>tiles[i])
  case 5:return lit.every(i=>tiles[i+w-1-2*(i%w)])
  case 6:return lit.every(i=>Math.max(Math.abs(i%w-(w-1)/2),Math.abs(Math.floor(i/w)-(w-1)/2))<=.5)
  case 7:return lit.length===2&&x*y===2
 }
}
function preview(b){
 const {f,k,w}=b
 if(f===0)return seq(w*w).map(i=>seq(w*w).filter(j=>switchSet(i,j,w,k)))
 if(f===1)return seq(w*w).map(i=>{
  const a=b.tiles.slice();permute(a,i,w,k)
  return a.flatMap((v,j)=>v!==b.tiles[j]?[j]:[])
 })
 if(f===3)return b.options.map((_,i)=>pilot(b,i))
 if(f===6)return b.options.map((_,i)=>brew(b.value,k,i))
 if(f===7)return b.options.map((_,i)=>total({...b,path:[...b.path,i]}))
 if(f===9)return seq(w*w).map(i=>seq(w*w).filter(j=>covers(b,i,j)))
 if(f===11){
  const prior=b.scores[b.turn]
  return b.owners.map((who,i)=>{
   if(who!==-1)return null
   const owners=b.owners.slice();owners[i]=b.turn
   return score({...b,owners},b.turn)-prior
  })
 }
}
