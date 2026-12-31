import test from 'node:test'
import assert from 'node:assert/strict'
import {setup,act,view,lengths} from './engine.js'

function route(w,start,target,free){
 const queue=[start],prev=new Map([[start,null]])
 for(const i of queue){
  if(i===target)break
  for(const d of [-1,1,w,-w]){
   const j=i+d
   if(j>=0&&j<w*w&&Math.abs(i%w-j%w)<=1&&!prev.has(j)&&free(j)){
    prev.set(j,i);queue.push(j)
   }
  }
 }
 assert(prev.has(target))
 const path=[]
 for(let i=target;i!==start;i=prev.get(i))path.unshift(i)
 return path
}
for(const n of [2,3,4])for(const game of [0,1,2,3,4])test('Complete game '+game+' for '+n+' players',()=>{
 const s={game,level:0,seed:231+n,players:Array.from({length:n},(_,i)=>({name:'p'+i,token:'private'})),phase:'lobby'}
 const play=(id,type,x)=>assert(act(s,id,{type,x}),type)
 assert(!act(s,1,{type:'start'}))
 play(0,'start')
 for(let l=0;l<lengths[game];l++){
  const b=s.board,w=b.w,v=view(s,0)
  assert.equal(s.level,l)
  assert(!JSON.stringify(v.players).includes('private'))
  if(game===0){
   const walk=(id,end)=>route(w,b.pos[id],end,j=>b.map[j]).forEach(j=>play(id,'move',j-b.pos[id]))
   b.lights.forEach((j,id)=>walk(id,j))
   b.switches.forEach((j,id)=>walk(id,j))
   s.players.forEach((_,id)=>walk(id,b.exit))
  }else if(game===1){
   assert(!v.board.answer&&!v.board.keys&&!v.board.clues.length)
   assert(!act(s,0,{type:'vote',x:b.answer}))
   s.players.forEach((_,id)=>{
    const key=view(s,(id+n-1)%n).board.key
    play(id,'decode',view(s,id).board.code.map(k=>key[k]).join(''))
   })
   if(l>=8){
    for(let id=0;id<n;id++)play(id,"file",b.proof)
    for(let id=0;id<n;id++)play(id,"vote",b.answer)
   }else{
   const hints=[...view(s,0).board.clues,...view(s,1).board.clues].join(' ')
   const result=b.people.filter(([name,...facts])=>facts.every(f=>hints.includes(' '+f+' ')))
   assert.equal(result.length,1)
   s.players.forEach((_,id)=>play(id,'vote',result[0][0]))
   }
  }else if(game===2){
   const id=(b.artist+1)%n
   assert(!view(s,id).board.word)
   play(b.artist,'line',[0,10,10,20,20])
   play(id,'guess',b.word)
  }else if(game===3){
   assert(!v.board.solution)
   assert(!act(s,1,{type:'rotate',x:0}))
   for(let i=0;i<w*w;i++){
    for(let k=0;k<4&&b.tiles[i]!==b.solution[i]&&s.phase==='play';k++)play(i%n,'rotate',i)
   }
  }else{
   assert(!v.board.traps)
   for(const j of route(w,0,w*w-1,j=>!b.traps.includes(j)))play(b.turn,'step',j)
  }
  assert.equal(s.phase,'won')
  play(0,'next')
 }
 assert.equal(s.phase,'end')
})
test('All numbered worlds have reachable maze exits and safe heist routes',()=>{
 for(let seed=1;seed<=256;seed++)for(const game of [0,4])for(let level=0;level<lengths[game];level++){
  const s={seed,game,level,players:[{},{}]}
  setup(s)
  const {w,map,exit,traps}=s.board
  if(game===0)route(w,w+1,exit,j=>map[j])
  else route(w,0,w*w-1,j=>!traps.includes(j))
 }
})
