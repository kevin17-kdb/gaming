import {test} from 'node:test'
import assert from 'node:assert/strict'
import {setup,view,act,lengths} from './engine.js'

test('One hundred titles with separate instructions',()=>{
 assert.equal(new Set([...arcadeTitles,...worlds].map(v=>v[0])).size,196)
 assert.equal(new Set(worlds.map(v=>v[2])).size,100)
})
for(let game=101;game<201;game++)test(worlds[game-101][0],()=>{
 for(const count of [2,3,4]){
  const s={game,level:0,seed:[0,0,1,153,256][count],players:Array.from({length:count},()=>({name:'Partner'}))}
  setup(s)
  for(let stage=0;stage<lengths[game];stage++){
   const b=s.board,route=b.secret.route
   assert(route?.length,[game,count,stage])
   assert(!view(s,0).board.secret)
   assert(!act(s,(b.turn+1)%count,{type:'pick',x:route[0]}))
   for(const x of route){
    if(s.phase==='won')break
    assert(act(s,b.turn,{type:'pick',x}),[game,count,stage,x])
   }
   assert.equal(s.phase,'won',[game,count,stage])
   assert(act(s,0,{type:'next'}))
  }
  assert.equal(s.phase,'end')
 }
})
test('Completed legacy detective rooms can continue without replaying case eight',()=>{
 const s={game:1,level:8,phase:'end',seed:123,players:[{name:'A'},{name:'B'}]}
 assert(act(s,0,{type:'continue'}))
 assert.equal(s.level,8)
 assert.equal(s.phase,'play')
 for(const id of [0,1]){
  const b=view(s,id).board
  assert(!b.proof&&!b.answer&&!b.clues.length)
  assert.equal(b.story.length,3)
  const other=view(s,1-id).board
  assert(act(s,id,{type:'decode',x:b.code.map(i=>other.key[i]).join('')}))
 }
 for(const id of [0,1])act(s,id,{type:'vote',x:s.board.answer})
 assert.equal(s.phase,'play')
})

// Solve the six investigation formats using only the visible roster and the two unlocked files.
test('Every new case identifies one suspect and one exhibit for every world',()=>{
 for(let level=8;level<32;level++)for(let seed=1;seed<=256;seed++){
  const s={game:1,level,seed,players:[{},{}]}
  setup(s)
  s.board.unlocked.fill(true)
  const a=view(s,0).board,b=view(s,1).board
  const [one,seal]=a.clues,[two,ink]=b.clues
  const shifts=['dawn','noon','dusk','night']
  const suspects=a.people.filter(([name,side,time,badge,tag])=>{
   const num=Number(badge.slice(3))
   switch((level-8)%6){
    case 0:return one.includes(' '+side+' ')&&two.includes('after '+shifts[(shifts.indexOf(time)+3)%4]+'.')
    case 1:return one.includes(name)&&!two.includes(name)
    case 2:return one.match(/[0-9]+/g).map(Number).includes(num)&&!two.includes(side)
    case 3:return one.includes(name)&&two.includes(name)
    case 4:return one.includes(num%2?'odd':'even')&&two.split('day. ')[1].slice(0,-1).split(', ').includes(tag)
    case 5:return one.includes('pair '+Math.ceil(num/2)+' ')&&!two.endsWith(' '+tag+'.')
   }
  })
  assert.deepEqual(suspects.map(v=>v[0]),[s.board.answer])
  const exhibits=a.exhibits.filter(text=>{
   const [row,col]=text.split(' · ')
   return seal.includes(row)&&ink.includes(col)
  })
  assert.deepEqual(exhibits,[a.exhibits[s.board.proof]])
 }
})
