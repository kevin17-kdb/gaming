import './public/worlds.js'
export const worldLengths=worlds.map(()=>18)
const range=n=>Array.from({length:n},(_,i)=>i)
const mod=(x,m)=>(x%m+m)%m
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b)
const dirs=['↑','→','↓','←']
const steps=[[0,-1],[1,0],[0,1],[-1,0],[1,1],[-1,1],[-1,-1],[1,-1]]
const seq=(n,fn)=>range(n).map(fn)
const physical=[0,1,2,4,11,12,14]
function walk(b,pos,d,count=1){
 const [dx,dy]=steps[d],w=b.w
 for(let h=0;h<count;h++){
  const x=pos%w+dx,y=Math.floor(pos/w)+dy
  if(x<0||x>=w||y<0||y>=w||b.walls.includes(x+y*w))break
  pos=x+y*w
 }
 return pos
}
// The same transitions construct reachable targets and execute player moves.
export function transition(b,i){
 const {f,k,now:a,w}=b
 const [p,q]=a
 if(f===0){
  let heading=mod(q+i-1,4)
  let pos=i===1||k===1?walk(b,p,heading,k===2?2:1):p
  if(k===3&&i===1)heading=(heading+2)%4
  if(k===4)pos=walk(b,pos,2)
  return [pos,heading]
 }
 if(f===1){
  const who=i>>2,d=i%4
  const next=walk(b,a[who],d),other=a[1-who]
  if(next===a[who])return a
  const dx=Math.abs(next%w-other%w),dy=Math.abs(Math.floor(next/w)-Math.floor(other/w))
  if(k===0&&dx+dy>3||k===2&&dx*dy||k===3&&Math.max(dx,dy)>1)return a
  const partner=k===1?a[who]:k===4&&next===other?walk(b,other,d):other
  if(next===partner)return a
  return who?[partner,next]:[next,partner]
 }
 if(f===2){
  let next=walk(b,p,(i+q)%4,k===2?3:w)
  const reflected=next+w-1-2*(next%w)
  if(k===3&&!b.walls.includes(reflected))next=reflected
  if(k===4)next=walk(b,next,2)
  return [next,k===1?(q+1)%4:0]
 }
 if(f===4){
  const [from,to]=b.routes[i]
  if(!a[from].length)return a
  const piles=a.map(v=>[...v])
  const block=piles[from].splice(-1-(k===3?1:0))
  if(k===4)piles[to].unshift(...block)
  else piles[to].push(...block)
  return piles
 }
 const next=[...a],j=(i+1)%4,left=(i+3)%4,opp=(i+2)%4
 if(f===11){
  if(!a[i]||k===3&&a[i]<2)return a
  const amount=[1,Math.min(2,a[i]),a[i],2,Math.ceil(a[i]/2)][k]
  next[i]-=amount
  for(let z=0;z<amount;z++)next[k===2?(j+z)%4:k===3&&z===1?left:k===4?opp:j]++
 }
 if(f===12){
  if(k===0){next[i]++;next[j]--}
  if(k===1)for(let t=0;t<4;t++)next[t]+=t===i?2:-1
  if(k===2)next[i]+=a[left]
  if(k===3){next[i]=a[j]+1;next[j]=a[i]}
  if(k===4){next[i]*=2;next[opp]++}
  return next.map(v=>mod(v,10))
 }
 if(f===14){
  if(k===0){next[i]++;next[j]--}
  if(k===1){next[i]+=2;next[opp]++}
  if(k===2)return next.map((v,z)=>mod(v+(i===z?0:1),12))
  if(k===3){next[i]=a[j]+1;next[j]=a[i]}
  if(k===4){next[i]=-a[i];next[j]+=2}
  return next.map(v=>mod(v,12))
 }
 return next
}
function machine(b,r,mix,size){
 const {f,k}=b
 if(f<3){
  b.w=7
  b.options=f===0?['Turn left','Forward','Turn right']:f===1?['A','B'].flatMap(v=>dirs.map(d=>v+' '+d)):dirs
  b.now=f===1?[23,24]:[24,0]
  b.walls=mix(range(49).filter(i=>![9,16,17,22,23,24,25,30,31].includes(i))).slice(0,8+size)
 }else if(f===4){
  b.routes=range(4).flatMap(i=>range(4).filter(j=>i!==j&&(k!==1||j===(i+1)%4)&&(k!==2||Math.abs(i-j)===1)).map(j=>[i,j]))
  b.options=b.routes.map(([i,j])=>(i+1)+' → '+(j+1))
  const crates=mix('ABCDEFGH'.split(''))
  b.now=seq(4,i=>crates.slice(i*2,i*2+2))
 }else{
  b.now=seq(4,()=>r(5)+2)
  b.options=['A','B','C','D']
 }
 const start=b.now
 let best=[],goal
 for(let attempt=0;attempt<10;attempt++){
  b.now=start
  const history=[start],moves=[]
  for(let j=0;j<size+2;j++){
   const choices=mix(range(b.options.length))
   const i=choices.find(v=>!history.some(h=>equal(h,transition(b,v))))
   if(i===undefined)break
   b.now=transition(b,i);history.push(b.now);moves.push(i)
  }
  if(moves.length>best.length){best=moves;goal=b.now}
  if(best.length===size+2)break
 }
 b.secret.route=best;b.goal=goal;b.now=start
}
function flood(b,color){
 const {w,k}=b,a=[...b.now],seen=new Set([k===1?Math.floor(a.length/2):0])
 if(k===2)seen.add(a.length-1)
 const start=a[[...seen][0]]
 for(const p of seen){
  const x=p%w,y=Math.floor(p/w)
  const offsets=k===4?[...steps.slice(0,4),[-2,0],[2,0]]:steps.slice(0,k===1?8:4)
  for(const [dx,dy] of offsets){
   if(k!==3&&(x+dx<0||x+dx>=w||y+dy<0||y+dy>=w))continue
   const h=mod(y+dy,w)*w+mod(x+dx,w)
   if(a[h]===start)seen.add(h)
  }
 }
 for(const p of seen)a[p]=color
 return [a,seen.size]
}
function paint(b,r,size){
 b.w=5+Math.floor(size/3);b.options=['◆','●','▲','■']
 b.now=seq(b.w*b.w,()=>r(4));if(b.k===2)b.now[b.now.length-1]=b.now[0]
 b.secret.route=[]
 const orig=b.now
 while(new Set(b.now).size>1){
  const best=range(4).map(i=>{
   const [a]=flood(b,i)
   return {i,a,count:flood({...b,now:a},i)[1]}
  }).sort((a,c)=>c.count-a.count)[0]
  b.now=best.a;b.secret.route.push(best.i)
 }
 b.limit=b.secret.route.length+2;b.now=orig
}
function jump(b,d,reverse=false){
 const {k,pos,targets,w}=b
 if(d>=4&&k!==2&&k!==1||d<4&&k===1)return null
 const distance=k===3||k===4?3:2
 const middle=reverse?distance-(k===4?2:1):k===4?2:1
 const dx=steps[d][0],dy=steps[d][1]
 let target
 for(let t=1;t<=distance;t++){
  const x=pos%w+dx*t,y=Math.floor(pos/w)+dy*t
  if(x<0||x>=w||y<0||y>=w)return null
  const p=x+w*y
  if(t===middle)target=p
  if(targets.includes(p)!==(t===middle&&!reverse))return null
 }
 return {pos:pos+(dx+dy*w)*distance,targets:reverse?[...targets,target]:targets.filter(v=>v!==target)}
}
function hunt(b,mix,size){
 b.options=[...dirs,'↘','↙','↖','↗'];b.w=9
 let best=[]
 for(let a=0;a<15;a++){
  const v={...b,pos:40,targets:[]},moves=[]
  for(let j=0;j<size;j++){
   const d=mix(range(8)).find(i=>jump(v,i,true))
   if(d===undefined)break
   Object.assign(v,jump(v,d,true))
   moves.unshift([2,3,0,1,6,7,4,5][d])
  }
  if(moves.length>best.length){best=moves;b.pos=v.pos;b.targets=v.targets}
  if(best.length===size)break
 }
 b.secret.route=best
}
function puzzle(b,r,mix,size){
 const {f,k,secret}=b
 let route=[],files
 if(f===5){
  const a=seq(size,()=>r(10)),c=seq(size,()=>r(10))
  files=[a.join(' '),c.join(' ')]
  b.options=range(k===4?2:10)
  route=a.map((v,i)=>[(v+c[i])%10,Math.max(v,c.at(-i-1)),Math.abs(v-c[i]),i%2?Math.max(v,c[i]):Math.min(v,c[i]),Number(v%2===c[i]%2)][k])
 }
 if(f===6){
  const w=b.w=size>6?8:6
  b.now=seq(w*w,()=>r(2));b.options=range(w*w)
  b.fixed=[];b.goal=[...b.now]
  for(let i=0;i<w*w;i++){
   const x=i%w,y=Math.floor(i/w)
   if([0,3].includes(k)?x<w/2:y<w/2)b.fixed.push(i)
   else{
    const source=[i+w-1-2*x,i-w*w/2,(w-y-1)*w+x,w*w-1-i,i-w*w/2][k]
    b.goal[i]=b.now[source]^(k===4?1:0)
    if(b.goal[i]!==b.now[i])route.push(i)
   }
  }
  if(!route.length){b.now[w*w-1]^=1;route.push(w*w-1)}
 }
 if(f===7){
  b.options=mix('Mira Ari Nia Sam Kian Elle Bea Xiu'.split(' '))
  const match=v=>[ [3,5,6].includes(v),v===0,v===7,v===1,v===5 ][k]
  const masks=mix(range(8).filter(v=>!match(v)))
  masks.splice(r(8),0,mix(range(8).filter(match))[0])
  const reports=seq(3,i=>'Report '+(i+1)+' — '+mix(b.options.filter((v,j)=>masks[j]&(1<<i))).join(', '))
  files=[reports[0]+' / '+reports[1],reports[2]]
  route=[masks.findIndex(match)]
 }
 if(f===8){
  const w=b.w=6+Math.floor(size/4),cells=range(w*w)
  const target=r(cells.length)
  const distance=(i,j)=>{
   const x=Math.abs(i%w-j%w),y=Math.abs(Math.floor(i/w)-Math.floor(j/w))
   return [x+y,Math.max(x,y),x*x+y*y,x+2*y,Math.min(x,w-x)+Math.min(y,w-y)][k]
  }
  let left=cells;b.sensors=[]
  for(const i of mix(cells.filter(v=>v!==target))){
   const d=distance(target,i)
   const keep=left.filter(j=>distance(j,i)===d)
   if(keep.length===left.length)continue
   left=keep;b.sensors.push([i,d])
   if(left.length===1)break
  }
  b.options=cells;route=[target]
  files=[0,1].map(h=>b.sensors.map(([i,d],j)=>j%2===h?'Sensor '+(j+1)+' = '+d:'').filter(Boolean).join(' · '))
  b.sensors=b.sensors.map(([i])=>i)
 }
 if(f===10){
  b.options=mix(['Flour','Berries','Honey','Rice','Lime','Cocoa','Pear','Ginger','Tea','Salt']).slice(0,Math.min(size+1,9))
  let clues=[]
  route=mix(range(b.options.length))
  if(k<2){
   clues=mix(route.slice(1).map((v,i)=>b.options[route[i]]+' before '+b.options[v]))
   if(k===1)route.reverse()
  }else{
   const values=new Set()
   const items=b.options.map((v,i)=>{
    let x,y,z
    do{x=1+r(20);y=1+r(12);z=[0,0,x,x+y,x*y][k]}while(values.has(z))
    values.add(z);clues.push(v+' '+x+(k===2?'':k===3?' + '+y:' × '+y));return {z,i}
   })
   route=items.sort((a,c)=>k===4?c.z-a.z:a.z-c.z).map(v=>v.i)
  }
  files=[0,1].map(i=>clues.filter((_,j)=>j%2===i).join(' / '))
 }
 if(f===15){
  b.options=range(7).map(i=>i+1)
  const tune=seq(size>6?12:9,i=>k===1&&i%2===0?0:1+r(7))
  if(k===3)tune[2]=tune[1]
  b.score=tune.map(v=>v||'–').join(' ')
  if(k===0)route=tune.map(v=>v%7+1)
  if(k===1)route=tune.filter((_,i)=>i%2)
  if(k===2)route=tune.map((_,i)=>tune[i+2-2*(i%3)])
  if(k===3)route=tune.filter((v,i)=>v!==tune[i-1])
  if(k===4){
   tune.sort((a,c)=>a-c)
   while(tune.length)route.push(route.length%2?tune.pop():tune.shift())
  }
  route=route.map(v=>v-1)
 }
 secret.files=files;secret.route=route
}
function scale(b){
 const result=[[],[]]
 b.path.forEach((v,i)=>result[v].push(b.weights[i]))
 return result.map(a=>{
  if(!a.length)return 0
  const largest=Math.max(...a)
  if(b.k===3)return largest+a.length
  if(b.k===4)return largest-Math.min(...a)
  return a.reduce((s,x)=>s+[x,x*x,x%2?3*x:x][b.k],0)
 })
}
function rival(b,left,memo={}){
 if(!left)return {win:[2,3].includes(b.k)}
 if(memo[left])return memo[left]
 const legal=b.options.filter(i=>i<=left)
 const move=legal.find(i=>!rival(b,left-i,memo).win)
 return memo[left]={win:!!move,move:move||legal.at(-1)}
}
function rally(k,x,y){return [x>y,x<y,x>y&&x<=y+2,Math.abs(x-5)<Math.abs(y-5),x%2!==y%2][k]}
export function worldSetup(s,r,shuffle){
 const f=Math.floor((s.game-101)/5),k=(s.game-101)%5,size=4+Math.floor(s.level/4),mix=a=>shuffle(a,r)
 const b=s.board={f,k,turn:s.level%s.players.length,path:[],secret:{},errors:0}
 if(physical.includes(f))machine(b,r,mix,size)
 else if(f===3)paint(b,r,size)
 else if(f===9)hunt(b,mix,size)
 else if(f===13){
  b.options=['Left','Right'];b.weights=seq(size+2,()=>1+r(15))
  b.path=mix(seq(b.weights.length,i=>i%2));b.goal=scale(b);b.secret.route=b.path;b.path=[]
 }else if(f===16){
  const count=k===4?6:Math.min(10,size+2)
  b.secret.deck=mix(seq(count,i=>{
   const v=i+1
   return [[v,v],[v,21-v],[2*v-1,4*v-2],[String.fromCharCode(65+i),v],[v,v+6]][k].map(label=>({label,i}))
  }).flat())
  b.options=range(count*2);b.found=[];b.open=[]
  b.secret.route=range(count).flatMap(i=>b.options.filter(j=>b.secret.deck[j].i===i))
 }else if(f===17){
  b.options=[[1,2,3],[1,3,4],[1,2],[1,2,5],[1,4,6]][k]
  b.left=10+size+r(14)
  while(!rival(b,b.left).win)b.left++
  let x=b.left;b.secret.route=[]
  while(x){
   const z=rival(b,x).move;b.secret.route.push(b.options.indexOf(z));x-=z
   if(x)x-=rival(b,x).move
  }
 }else if(f===18){
  b.options=[1,2,3,4,5]
  b.waves=seq(size+2,()=>({values:mix([1,2,3,4,5]),wind:1+r(4)}))
  b.secret.route=b.waves.map(({values:v,wind})=>[v.indexOf(5),(v[0])%5,v.indexOf(1),5-v[0],(v[0]-1+wind)%5][k])
 }else if(f===19){
  b.options=mix([1,2,3,4,5,6,7,8,9])
  b.rivals=mix([...b.options]);b.wins=0
  function assign(todo,used,needed){
   if(needed<=0)return used.concat(todo)
   if(todo.length<needed)return null
   for(const x of todo){
    const ok=rally(k,b.options[x],b.rivals[used.length])
    if(!ok&&needed===todo.length)continue
    const answer=assign(todo.filter(v=>v!==x),[...used,x],needed-Number(ok))
    if(answer)return answer
   }
  }
  b.required=k===3?7:8;b.secret.route=assign(range(9),[],b.required)
 }else puzzle(b,r,mix,size)
}
export function worldView(s,id){
 const {secret,...v}=s.board
 const {f,path}=v
 if(secret.files){v.file=secret.files[id%2];v.role=id%2?'B':'A'}
 if([5,10,15].includes(f))v.length=secret.route.length
 if(s.phase==='play'&&v.turn===id){
  if(physical.includes(f))v.preview=v.options.map((_,i)=>transition(v,i))
  if(f===3)v.preview=v.options.map((_,i)=>{
   const [next]=flood(v,i)
   return next.flatMap((c,j)=>c!==v.now[j]?[j]:[])
  })
  if(f===13)v.preview=v.options.map((_,i)=>scale({...v,path:[...v.path,i]}))
 }
 if(f===6)delete v.goal
 if(f===9)v.legal=range(8).filter(i=>jump(v,i))
 if(f===13)v.totals=scale(v)
 if(f===16)v.cards=secret.deck.map(({label},i)=>v.open.includes(i)||v.found.includes(i)?label:'?')
 if(f===18){v.wave=v.waves[path.length];v.count=v.waves.length;delete v.waves}
 return v
}
export function worldAction(s,id,a,setup){
 const b=s.board,{f,k,options,path,secret}=b,x=a.x
 if(id!==b.turn)return false
 if(a.type==='restart'){
  const m=s.moves;setup(s);s.moves=m+1;return true
 }
 if(a.type==='tip'&&![5,7,8,10,15,16,18].includes(f)){
  const onRoute=equal(path,secret.route.slice(0,path.length))
  s.note=onRoute?'A move on one solution is highlighted.':'Restart to use the guided route.'
  if(onRoute)b.tip=secret.route[path.length]
  s.moves++;return true
 }
 if(a.type!=='pick'||!Number.isInteger(x)||x<0||x>=options.length||b.lost)return false
 let done=false,note=''
 if(physical.includes(f)){
  const next=transition(b,x)
  if(equal(next,b.now))return false
  b.now=next;done=equal(next,b.goal)
 }else if(f===3){
  const [next]=flood(b,x)
  if(equal(next,b.now))return false
  b.now=next;done=new Set(next).size===1
  b.lost=!done&&path.length+1===b.limit
 }else if(f===6){
  if(b.fixed.includes(x))return false
  b.now[x]^=1;done=equal(b.now,b.goal)
 }else if(f===9){
  const step=jump(b,x);if(!step)return false
  Object.assign(b,step);done=!b.targets.length
  b.lost=!done&&!range(8).some(i=>jump(b,i))
 }else if(f===13){
  path.push(x)
  if(path.length===b.weights.length){done=equal(scale(b),b.goal);b.lost=!done}
 }else if(f===16){
  if(b.found.includes(x)||b.open.length===1&&b.open.includes(x))return false
  if(b.open.length===2)b.open=[]
  b.open.push(x)
  if(b.open.length===2){
   if(secret.deck[b.open[0]].i===secret.deck[x].i){
    b.found.push(...b.open);b.open=[];done=b.found.length===options.length
   }else{b.errors++;note='Miss. Both cards turn over on the next pick.'}
  }
 }else if(f===17){
  if(options[x]>b.left)return false
  b.left-=options[x]
  const avoid=k===2||k===3
  if(!b.left){done=!avoid;b.lost=avoid}
  else{
   const move=rival(b,b.left).move
   b.left-=move;note='Rival took '+move+'.'
   if(!b.left){done=avoid;b.lost=!avoid}
  }
 }else if(f===18){
  if(x!==secret.route[path.length])b.errors++
  b.lost=b.errors>=3;done=!b.lost&&path.length+1===b.waves.length
 }else if(f===19){
  if(path.includes(x))return false
  if(rally(k,options[x],b.rivals[path.length]))b.wins++
  if(path.length===8){done=b.wins>=b.required;b.lost=!done}
 }else{
  if(f===10&&path.includes(x))return false
  path.push(x)
  if(path.length===secret.route.length){
   done=equal(path,secret.route)
   if(!done){b.errors++;path.length=0;note='That answer missed. Compare clues and try again.'}
  }
 }
 if(![5,7,8,10,13,15].includes(f))path.push(x)
 if(path.length>500)path.splice(0,100)
 b.turn=(id+1)%s.players.length;s.moves++;delete b.tip
 s.note=b.lost?({
  3:'Out of colour changes with more than one colour left.',
  9:'No legal jump reaches the remaining targets.',
  13:'All cargo was assigned but the two totals missed their targets.',
  17:(k===2||k===3)?'You took the last piece. Leave it to the rival.':'The rival took the last piece. You need to take it yourself.',
  18:'Three waves breached the defence. Read the lane rule before choosing.',
  19:'You won '+b.wins+' rallies and needed '+b.required+'.'
 })[f]:note
 if(done)s.phase='won'
 return true
}
