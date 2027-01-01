import {deal,cardAct,tableView,tableLengths} from './cards.js'
import {council,choose,advance} from './campaign.js'
import {transition,worldLengths,worldSetup,worldView,worldAction} from "./world-engine.js"
import {investigate} from "./investigate.js"
import {pilot,stages,createArcade,arcadeView,arcadeAction} from "./arcade.js"
import {chapters,cases,sketches} from './story.js'
export const lengths=[96,cases.length,12,40,32,...stages,...worldLengths,...tableLengths,48,48,48]
function random(seed){
 let x=seed|0
 return n=>{x=(Math.imul(x,1664525)+1013904223)>>>0;return Math.floor(x/4294967296*n)}
}
function shuffle(a,r){
 for(let i=a.length-1;i>0;i--){const j=r(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const range=n=>Array.from({length:n},(_,i)=>i)
export function setup(s){
 const {game:g,level:l,seed,players}=s,n=players.length,r=random(seed*10007+l*113+g)
 s.votes={};s.phase='play';s.moves=0;s.note=''
 const b=s.board={}
 if(g>=storyStart){s.run={story:g-storyStart,chapter:0,history:[]};return council(s)}
 if(g>=201)return deal(s)
 if(g>=101)return worldSetup(s,r,shuffle)
 if(g>=5)return createArcade(s,r,shuffle)
 if(g===0){
  const w=b.w=11+2*Math.min(6,Math.floor(l/12)),map=b.map=range(w*w).fill(0)
  function carve(i){
   map[i]=1
   for(const d of shuffle([1,-1,w,-w],r)){
    const j=i+d*2
    if(j>w&&j<w*(w-1)&&Math.abs(j%w-i%w)<=2&&!map[j]){map[i+d]=1;carve(j)}
   }
  }
  carve(w+1)
  b.pos=range(n).map(()=>w+1);b.exit=w*w-w-2
  const free=shuffle(range(map.length).filter(i=>map[i]&&i!==b.exit&&i!==w+1),r)
  b.lights=range(n).map(()=>free.pop());b.found=range(n).fill(false)
  b.story=chapters[Math.floor(l/8)]
  b.switches=l%8>=3?[free.pop(),free.pop()]:[]
  b.open=!b.switches.length
 }else if(g===1){
  const names=shuffle('Vale Moss Reyes Quinn Lin Finch Noor Kaur Silva Bell Dunn Hart'.split(' '),r).slice(0,8)
  const colors=shuffle(['red','blue','green','gold'],r)
  b.people=names.map((name,i)=>[name,colors[i%4],i<4?'east':'west',i%2?'late':'early'])
  const a=b.people[r(8)]
  b.answer=a[0];b.story=cases[l]
  b.clues=[['A security still places the subject at the '+a[2]+' entrance.','The timestamp falls in the '+a[3]+' shift.'],['A thread on the latch matches a '+a[1]+' coat.','A witness confirms the '+a[2]+' entrance.']]
  b.people=shuffle(b.people,r)
  if(l>=8)investigate(b,l,r,shuffle)
  b.keys=range(n).map(()=>shuffle('0123456789'.split(''),r))
  b.codes=range(n).map(()=>range(3+l%3).map(()=>r(10)))
  b.unlocked=range(n).fill(false)
 }else if(g===2){
  b.artist=l%n;b.word=shuffle([...sketches],random(seed))[l];b.guessLengths=b.word.split(' ').map(w=>w.length);b.attempts=0;b.lines=[];b.guesses=[]
 }else if(g===3){
  const w=b.w=4+Math.floor(l/10)
  b.tiles=range(w*w).fill(0)
  const seen=new Set()
  function wire(i){
   seen.add(i)
   for(const [d,m,k] of shuffle([[1,2,8],[-1,8,2],[w,4,1],[-w,1,4]],r)){
    const j=i+d
    if(j>=0&&j<w*w&&Math.abs(i%w-j%w)<=1&&!seen.has(j)){
     b.tiles[i]|=m;b.tiles[j]|=k;wire(j)
    }
   }
  }
  wire(0);b.solution=[...b.tiles]
  b.tiles=b.tiles.map(t=>rotate(t,r(4)));power(b)
 }else{
  const w=b.w=6+Math.floor(l/8)
  b.traps=shuffle(range(w*w).filter(i=>i>w+1&&i!==w*w-1),r).slice(0,w+Math.floor(l/3))
  b.pos=0;b.mark=[];b.turn=0;b.revealed=[0];b.lives=3
  // Keep a winding safe path to the vault.
  let p=0
  while(p<w*w-1){
   p+=p%w===w-1?w:p>=w*(w-1)?1:r(2)?1:w
   b.traps=b.traps.filter(x=>x!==p)
  }
 }
}
function rotate(t,k){return ((t<<k)|(t>>(4-k)))&15}
export function power(b){
 const {tiles:t,w}=b,lit=new Set([0])
 for(const i of lit)for(const [d,m,k] of [[1,2,8],[-1,8,2],[w,4,1],[-w,1,4]]){
  const j=i+d
  if(Math.abs(i%w-j%w)<=1&&(t[i]&m)&&(t[j]&k))lit.add(j)
 }
 b.lit=[...lit]
}
export function view(s,id){
 if(s.game>=201&&s.board)return {...s,players:s.players.map(p=>p.name),board:s.game>=storyStart?{...s.board}:tableView(s,id),id}
 if(s.game>=5&&s.board){
  const board=s.game>=101?worldView(s,id):arcadeView(s,id)
  if(canRescue(s,id))board.offerRescue=rescue(s.board).beacons.length>0
  return {...s,players:s.players.map(p=>p.name),board,id}
 }
 const {answer,proof,clues,keys,codes,word,traps,solution,...b}=s.board||{}
 if(clues){
  b.story=b.story.slice(0,3)
  b.clues=b.unlocked[id]?clues[id%2]:[]
  b.discovered=b.searches?.[id]||[]
  b.findings=b.discovered.map(i=>i===2?b.story[2]:clues[id%2][i])
  b.key=keys[(id+1)%keys.length]
  b.code=codes[id]
 }
 if(word&&b.artist===id)b.word=word
 if(word)b.hint=word.replace(/[a-z]+/g,w=>w.slice(0,Math.floor(b.attempts/3))+ '·'.repeat(Math.max(0,w.length-Math.floor(b.attempts/3))))
 if(traps)b.scans=range(b.w*b.w).map(i=>i%s.players.length===id||b.revealed.includes(i)?traps.filter(j=>Math.abs(i%b.w-j%b.w)<=1&&Math.abs(Math.floor(i/b.w)-Math.floor(j/b.w))<=1).length:null)
 return {...s,players:s.players.map(p=>p.name),board:b,id}
}
function canRescue({game:g,phase,board:b},id){
 return phase==='play'&&(g>=29&&g<=36||g>=101&&g<=115)&&b.turn===id&&!b.path.length&&!b.rescue
}
// Select reachable pickups from a simulation, keeping the route itself private.
function occupied(b){
 return b.pos??(b.f===1?b.now:[b.now[0]])
}
function rescue(b){
 const route=b.secret.route??b.secret.answer
 const sim={...b,path:[]},visited=new Set()
 for(const i of route){
  if(b.pos)sim.pos=pilot(sim,i)
  else sim.now=transition(sim,i)
  sim.path.push(i)
  for(const cell of occupied(sim))if(!occupied(b).includes(cell))visited.add(cell)
 }
 const cells=[...visited]
 const beacons=cells.length<=3?cells:[cells[0],cells[Math.floor(cells.length/2)],cells.at(-1)]
 return {beacons,fuel:route.length}
}
export function act(s,id,a){
 const b=s.board,n=s.players.length,g=s.game,x=a.x,w=b?.w
 if(a.type==='chat'&&typeof x==='string'&&x.trim()){
  s.chat.push([id,x.trim().slice(0,220)]);s.chat=s.chat.slice(-40);return true
 }
 if(a.type==='start'&&s.phase==='lobby'&&id===0&&n>=2){setup(s);return true}
 if(s.phase==='council'&&a.type==='choose')return choose(s,id,x,setup)
 if(a.type==='next'&&s.phase==='won'&&id===0){
  if(s.run){advance(s,setup);return true}
  if(++s.level===lengths[g])s.phase='end';else setup(s)
  return true
 }
 if(a.type==="continue"&&s.phase==="end"&&g===1&&s.level===8&&id===0){setup(s);return true}
 if(s.phase==='failed'&&a.type==='restart'&&id===0){
  setup(s)
  if(b.rescue)s.board.rescue=rescue(s.board)
  return true
 }
 if(s.phase!=='play')return false
 if(g>=201)return cardAct(s,id,a)
 if(g>=5){
  if(a.type==='rescue'&&canRescue(s,id)){
   const run=rescue(b)
   if(!run.beacons.length)return false
   b.rescue=run;s.moves++;s.note='Rescue run started. Land on each gold beacon before docking.'
   return true
  }
  const accepted=(g>=101?worldAction:arcadeAction)(s,id,a,setup)
  if(accepted&&b.rescue&&a.type==='pick'){
   const r=b.rescue
   r.beacons=r.beacons.filter(i=>!occupied(b).includes(i))
   r.fuel--
   if(s.phase==='won'&&r.beacons.length)s.phase='play'
   if(s.phase==='won')s.note='All beacons recovered with '+r.fuel+' fuel left.'
   else if(!r.fuel){b.lost=true;s.note='Out of fuel. Recover the gold beacons and dock in the same run.'}
   else s.note=r.beacons.length?'Land on the remaining gold beacons.':'All clear. Return to the dock.'
  }
  if(accepted&&s.board.lost&&s.phase==='play')s.phase='failed'
  return accepted
 }
 const win=()=>{s.phase='won'}
 if(g===0&&a.type==="walk"&&Array.isArray(x)&&x.length&&x.length<=w*w){
  let pos=b.pos[id]
  if(!x.every(d=>[1,-1,w,-w].includes(d)&&b.map[pos+=d]))return false
  for(const d of x){act(s,id,{type:"move",x:d});if(s.phase==="won")break}
  return true
 }
 if(g===0&&a.type==='move'&&[1,-1,w,-w].includes(x)){
  const j=b.pos[id]+x
  if(!b.map[j])return false
  b.pos[id]=j
  if(j===b.lights[id])b.found[id]=true
  if(b.switches.every(p=>b.pos.includes(p)))b.open=true
  if(b.open&&b.found.every(Boolean)&&b.pos.every(p=>p===b.exit))win()
 }else if(g===1&&a.type==='inspect'&&[0,1,2].includes(x)){
  b.searches??=s.players.map(()=>[])
  if(b.searches[id].includes(x))return false
  b.searches[id].push(x)
  if(b.searches[id].length===3)b.unlocked[id]=true
 }else if(g===1&&a.type==='decode'){
  if(x!==b.codes[id].map(i=>b.keys[id][i]).join(''))return false
  b.unlocked[id]=true
 }else if(g===1&&b.exhibits&&b.unlocked.every(Boolean)&&a.type==="file"&&Number.isInteger(x)&&b.exhibits[x]){
  b.filed[id]=x
 }else if(g===1&&b.unlocked.every(Boolean)&&a.type==='vote'&&b.people.some(p=>p[0]===x)){
  s.votes[id]=x
  s.note=Object.keys(s.votes).length===n?'Votes differ. Compare the evidence and vote again.':''
  if(s.players.every((_,i)=>s.votes[i]===x)){
   if(b.exhibits&&!s.players.every((_,j)=>b.filed[j]===b.proof)){s.note="Check the seal and ink. Everyone must file the matching exhibit, then vote again.";s.votes={}}
   else if(x===b.answer){s.note=b.story[3];win()}
   else{s.note=x+' has a verified alibi. Compare your files again.';s.votes={}}
  }
 }else if(g===2&&id===b.artist&&a.type==='line'&&Array.isArray(x)&&x.length>=5&&x.length<=801&&x.length%2&&x.every(v=>Number.isFinite(v)&&v>=0&&v<=1000)&&b.lines.length<350){
  b.lines.push(x)
 }else if(g===2&&id===b.artist&&a.type==='undo')b.lines.pop()
 else if(g===2&&id!==b.artist&&a.type==='guess'&&typeof x==='string'){
  const clean=t=>t.toLowerCase().replace(/[^a-z ]/g,'').split(/ +/).filter(v=>v&&!['a','the','an','in','with','on','at'].includes(v)).sort().join(' ')
  if(!clean(x))return false
  b.attempts++;b.guesses.unshift(x.slice(0,70));b.guesses=b.guesses.slice(0,5)
  if(clean(x)===clean(b.word)){s.note=b.word;win()}
  else if(b.attempts>=12){s.phase='failed';s.note='Twelve guesses used. Try drawing a different part of the scene first.'}
  else s.note='Try again · '+(12-b.attempts)+' guesses left.'
 }else if(g===3&&a.type==='rotate'&&Number.isInteger(x)&&x>=0&&x<w*w&&x%n===id){
  b.tiles[x]=rotate(b.tiles[x],1);power(b)
  if(b.lit.length===w*w)win()
 }else if(g===4&&Number.isInteger(x)&&x>=0&&x<w*w&&a.type==='mark'){
  b.mark=b.mark.includes(x)?b.mark.filter(i=>i!==x):[...b.mark,x]
 }else if(g===4&&a.type==='step'&&id===b.turn&&Number.isInteger(x)&&x>=0&&x<w*w&&[1,w].includes(Math.abs(b.pos-x))&&Math.abs(b.pos%w-x%w)<=1){
  b.turn=(b.turn+1)%n
  if(b.traps.includes(x)){
   if(!b.mark.includes(x))b.mark.push(x)
   if(!--b.lives){s.phase='failed';s.note='Three alarms tripped. Compare the two sets of readings before moving.'}else s.note='Alarm triggered. The team stayed put. Avoid that marked square.'
  }else{
   s.note='';b.pos=x;if(!b.revealed.includes(x))b.revealed.push(x)
   if(x===w*w-1)win()
  }
 }else return false
 s.moves++;return true
}
