import test from 'node:test'
import assert from 'node:assert/strict'
import vm from 'node:vm'
import fs from 'node:fs'
import {setup,act,view,lengths} from './engine.js'
import {botMove} from './bot.js'

function round(game,seed=21){
 const s={game,level:0,players:[{name:'One'},{name:'Two'}],chat:[],seed,total:lengths[game]}
 setup(s)
 return s
}
test('Every title explains its objective and both seats get valid prompts',()=>{
 const ctx=vm.createContext({})
 for(const name of ['worlds','catalog','tables','serials','guide'])vm.runInContext(fs.readFileSync('public/'+name+'.js','utf8'),ctx)
 for(let game=0;game<228;game++){
  const s=round(game),before=structuredClone(s)
  for(const id of [0,1]){
   const v=view(s,id),labels=[...ctx.instructions(game),ctx.nextStep(v)]
   if(s.phase==='play')labels.push(ctx.progressText(v))
   for(const value of labels){
    assert(value?.length>0,'Missing prompt for '+game)
    assert.doesNotMatch(value,/undefined|NaN|\[object Object\]/,String(game))
   }
   if(id!==v.board.turn)assert.equal(v.board.preview,undefined)
  }
  assert.deepEqual(s,before)
 }
})
test('All eight alternate patterns require the active player and advance the stage',()=>{
 for(const [k,tiles] of [[0,1],[1,5],[0,5],[0,4,5],[0,3,12,15],[1,2,4,7],[5,6,9,10],[0,6]].entries()){
  const s=round(5+k),b=s.board
  b.tiles.fill(0)
  assert.equal(act(s,b.turn,{type:'finish'}),false)
  tiles.forEach(i=>b.tiles[i]=1)
  assert(view(s,b.turn).board.finish.available)
  assert.equal(act(s,1-b.turn,{type:'finish'}),false)
  assert(act(s,b.turn,{type:'finish'}))
  assert.equal(s.phase,'won')
  assert(act(s,0,{type:'next'}))
  assert.equal(s.level,1)
 }
})
function retry(s){
 assert.equal(s.phase,'failed',String(s.game))
 assert(s.note)
 assert.equal(botMove(s),false)
 assert.equal(act(s,1,{type:'restart'}),false)
 assert.equal(act(s,0,{type:'next'}),false)
 assert(act(s,0,{type:'restart'}))
 assert.deepEqual(s,round(s.game,s.seed))
}
test('Twelve misses, three alarms, bad totals and missed waves end the round until host retry',()=>{
 const draw=round(2)
 for(let i=0;i<12;i++)assert(act(draw,1,{type:'guess',x:'wrong guess'}))
 retry(draw)
 const vault=round(4)
 vault.board.traps=[1]
 for(let i=0;i<3;i++)assert(act(vault,vault.board.turn,{type:'step',x:1}))
 retry(vault)
 for(const game of [61,166,191]){
  const s=round(game),b=s.board
  for(let i=0;i<12&&s.phase==='play';i++){
   const x=game===61?i:game===166?0:(b.secret.route[i]+1)%5
   assert(act(s,b.turn,{type:'pick',x}))
  }
  retry(s)
 }
})
test('Forecasts follow actual moves on the public board',()=>{
 for(const game of [5,13,29,53,61,93,101,106,111,116,121,156,161,166,171]){
  const s=round(game),b=s.board,id=b.turn,v=view(s,id).board
  const x=game===93?0:(b.secret.route||b.secret.answer)[0],prediction=v.preview[x]
  const before=structuredClone(v)
  assert(act(s,id,{type:'pick',x}))
  const after=view(s,id).board
  if([5,13,116].includes(game)){
   const cells=game===116?'now':'tiles'
   assert.deepEqual(prediction,before[cells].flatMap((t,i)=>t!==after[cells][i]?[i]:[]))
  }else if(game===93)assert.equal(prediction,after.scores[id]-before.scores[id])
  else assert.deepEqual(prediction,game===29?after.pos:game<101?after.value:game===166?after.totals:after.now,String(game))
 }
})
test('Rescue routes can finish within budget in all 23 navigation titles',()=>{
 for(let game=29;game<=115;game++){
  if(game>36&&game<101)continue
  for(const seed of [1,77,256]){
   const s=round(game,seed),b=s.board
   assert(!act(s,1-b.turn,{type:'rescue'}))
   assert(act(s,b.turn,{type:'rescue'}))
   assert(b.rescue.beacons.length)
   for(const x of b.secret.route??b.secret.answer){
    assert(act(s,b.turn,{type:'pick',x}))
    if(s.phase==='won')break
   }
   assert.equal(s.phase,'won',game+' / '+seed)
   assert.equal(b.rescue.beacons.length,0)
  }
 }
})
test('Burning all fuel stops play and retry restores the rescue',()=>{
 const s=round(29),b=s.board
 assert(act(s,b.turn,{type:'rescue'}))
 const initial=structuredClone(b.rescue)
 while(s.phase==='play')assert(act(s,b.turn,{type:'pick',x:0}))
 assert.equal(s.phase,'failed')
 assert(act(s,0,{type:'restart'}))
 assert.deepEqual(s.board.rescue,initial)
})
