import test from 'node:test'
import assert from 'node:assert/strict'
import {setup,view,act,lengths} from './engine.js'

test('Unique catalog entries and rules',()=>{
 assert.equal(lengths.length,101)
 for(const col of [0,2])assert.equal(new Set(arcadeTitles.map(g=>g[col])).size,96)
})
for(let game=5;game<lengths.length;game++)test(arcadeTitles[game-5][0],()=>{
 for(const n of [2,3,4]){
  const s={game,level:0,players:Array.from({length:n},()=>({name:'test',token:'private'})),seed:[0,0,1,117,256][n]}
  setup(s)
  for(let level=0;level<lengths[game];level++){
   const b=s.board,v=view(s,0).board
   assert(!v.secret)
   if(b.study)for(let id=0;id<n;id++)assert(act(s,id,{type:'ready'}))
   if(b.f===5)assert(!view(s,0).board.file)
   assert(!act(s,(b.turn+1)%n,{type:'pick',x:0}))
   const route=b.f===11?b.owners.map((_,i)=>i).filter(i=>b.owners[i]===-1):b.f===4?Array(n).fill(b.secret.answer[0]):b.secret.answer
   for(const x of route){
    if(s.phase==='won')break
    assert(act(s,b.turn,{type:'pick',x}),[game,n,level,x])
   }
   assert.equal(s.phase,'won',[game,n,level])
   assert(act(s,0,{type:'next'}))
  }
  assert.equal(s.phase,'end')
 }
})
