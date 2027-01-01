import test from 'node:test'
import assert from 'node:assert/strict'
import {act,setup,view} from './engine.js'
import {cardBot,blackjack,deadwood,poker} from './cards.js'
import {botMove} from './bot.js'
const room=game=>({game,players:[{name:'A'},{name:'B'}],level:0,seed:1,phase:'lobby',chat:[]})
test('Card values and hand ordering',()=>{
 assert.equal(blackjack([0,13,8]),21)
 assert.equal(deadwood([0,1,2,3,6,19,32]),0)
 assert(poker([0,9,10,11,12])>poker([1,14,27,40,0]))
})
for(let k=0;k<tables.length;k++)test(tables[k][0]+' completes a seven-round series',()=>{
 const s=room(k+201)
 setup(s)
 for(let i=0;i<7;i++){
  const v=view(s,0).board
  assert(!v.hands&&!v.captures&&!Array.isArray(v.stock))
  assert(!act(s,1-s.board.turn,{type:'card',x:'hit'}))
  assert(!act(s,s.board.turn,{type:'card',x:'-99'}))
  while(s.phase==='play'){
   const t=s.board.turn
   assert(view(s,t).board.choices.length,'No actions on move '+s.moves)
   assert(t===1?botMove(s):act(s,0,{type:'card',x:cardBot(s)}))
   assert(s.moves<=400)
  }
  assert.equal(s.phase,'won')
  assert(act(s,0,{type:'next'}))
 }
 assert.equal(s.phase,'end')
})
test('All campaign branches initialize each of their 48 missions',()=>{
 for(const g of [storyStart,storyStart+1,storyStart+2])for(const x of [0,1]){
  const s=room(g)
  setup(s)
  for(let c=0;c<12;c++){
   assert.equal(s.phase,'council')
   for(let p=0;p<2;p++)assert(act(s,s.board.turn,{type:'choose',x}))
   for(let n=0;n<4;n++){
    assert.equal(s.phase,'play')
    assert(view(s,0).board)
    assert.equal(s.run.step,n)
    s.phase='won'
    assert(act(s,0,{type:'next'}))
   }
  }
  assert.equal(s.phase,'end')
  assert.equal(s.run.ending,x)
 }
})
test('Expansion bots take a legal opening turn',()=>{
 for(let game=5;game<=200;game++){
  const s=room(game);s.level=1;setup(s)
  if(s.board.study)act(s,0,{type:'ready'})
  if(s.board.turn===1)assert(botMove(s),game)
 }
})

// Play every mission, including the physical maze and heist, on both story routes.
function walk(b,start,goal,free){
 const q=[start],prev=new Map([[start,null]])
 for(const p of q)for(const n of [p-1,p+1,p+b.w,p-b.w]){
  if(n>=0&&n<b.w*b.w&&Math.abs(p%b.w-n%b.w)<=1&&free(n)&&!prev.has(n)){q.push(n);prev.set(n,p)}
 }
 assert(prev.has(goal))
 const route=[]
 for(let p=goal;p!==start;p=prev.get(p))route.unshift(p)
 return route
}
function complete(s){
 const {game:g,board:b}=s
 const human=(type,x)=>assert(act(s,0,{type,x}),[g,type,x])
 if(g===0){
  const go=goal=>{for(const p of walk(b,b.pos[0],goal,j=>b.map[j]))human('move',p-b.pos[0])}
  go(b.lights[0]);if(!b.open)go(b.switches[0])
  for(let i=0;i<b.w*b.w*3&&botMove(s);i++);
  assert(b.open)
  go(b.exit)
 }else if(g===3){
  for(let i=0;i<b.tiles.length&&s.phase==='play';i+=2)while(s.phase==='play'&&b.tiles[i]!==b.solution[i])human('rotate',i)
  for(let i=0;i<300&&botMove(s);i++);
 }else if(g===4){
  while(s.phase==='play'){
   if(b.turn)assert(botMove(s))
   else human('step',walk(b,b.pos,b.w*b.w-1,n=>!b.traps.includes(n))[0])
  }
 }else{
  const route=b.secret.answer||b.secret.route
  for(const x of g<101&&b.f===4?[route[0],route[0]]:route){
   if(s.phase==='won')break
   if(b.turn)assert(botMove(s),[g,s.level,x])
   else human('pick',x)
  }
 }
 assert.equal(s.phase,'won',[g,s.level])
}
for(const g of [storyStart,storyStart+1,storyStart+2])test('Play through both paths of '+serials[g-storyStart][0],()=>{
 for(const x of [0,1]){
  const s=room(g);setup(s)
  for(let c=0;c<12;c++){
   for(let p=0;p<2;p++)assert(act(s,s.board.turn,{type:'choose',x}))
   for(let n=0;n<4;n++){complete(s);assert(act(s,0,{type:'next'}))}
  }
  assert.equal(s.phase,'end')
 }
})
