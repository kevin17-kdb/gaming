import {act} from './engine.js'
import {cardBot} from './cards.js'
function path(w,start,goal,ok){
 const q=[start],prev=new Map([[start,null]])
 for(const i of q){
  if(i===goal)break
  for(const j of [i+1,i-1,i+w,i-w])if(j>=0&&j<w*w&&Math.abs(i%w-j%w)<=1&&!prev.has(j)&&ok(j)){
   q.push(j);prev.set(j,i)
  }
 }
 if(!prev.has(goal))return []
 const result=[]
 for(let p=goal;p!==start;p=prev.get(p))result.unshift(p)
 return result
}
// Co-op assists use the same action validator as a human. Puzzle companions
// know the generated route. Competitive cards use separate policies.
export function botMove(s){
 const b=s.board,g=s.game
 const move=(type,x)=>act(s,1,{type,x})
 if(s.phase==='council'&&b.turn===1)return move('choose',s.run.plan[0]??s.level%2)
 if(s.phase!=='play')return false
 if(g>=201)return b.turn===1&&move('card',cardBot(s))
 if(g===0){
  const dest=!b.found[1]?b.lights[1]:!b.open?(b.switches.find(j=>j!==b.pos[0])):b.exit
  const next=path(b.w,b.pos[1],dest,j=>b.map[j])[0]
  return next!=null&&move('move',next-b.pos[1])
 }
 if(g===1){
  if(!b.unlocked[1])return move('inspect',b.searches?.[1]?.length||0)
  if(!b.unlocked[0])return false
  if(b.exhibits&&b.filed[1]!==b.proof)return move('file',b.proof)
  return !!s.votes[0]&&s.votes[1]!==b.answer&&move('vote',b.answer)
 }
 if(g===3){
  const i=b.tiles.findIndex((tile,i)=>i%2===1&&b.solution[i]!==tile)
  return i>=0&&move('rotate',i)
 }
 if(b.study)return !b.ready.includes(1)&&move('ready')
 if(b.turn!==1)return false
 if(g===4){
  const next=path(b.w,b.pos,b.w*b.w-1,j=>!b.traps.includes(j))[0]
  return next!=null&&move('step',next)
 }
 if(g<101&&b.f===11){
  const cells=b.owners.flatMap((owner,j)=>owner===-1?[j]:[])
  return move('pick',cells.sort((a,z)=>b.tiles[z]-b.tiles[a])[0])
 }
 const route=b.secret.route||b.secret.answer
 const n=b.path.length-(g<101&&b.f===2?1:0)

 if(g>=101&&b.f===16){
  const first=b.open.length===1?b.open[0]:-1
  return move('pick',route.find(i=>!b.found.includes(i)&&i!==first&&(first<0||b.secret.deck[first].i===b.secret.deck[i].i)))
 }
 if(route?.[n]!=null&&move('pick',route[n]))return true
 for(let i=0;i<(b.options.length||b.w*b.w);i++)if(move('pick',i))return true
 s.phase='failed';s.note='Nova has no legal move. Retry the round and choose another route.';return true
}
