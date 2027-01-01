import test from 'node:test'
import assert from 'node:assert/strict'
import {newTrial,kick,stepTrial,recordTurn} from './public/trial-rules.js'

test('Only the next gate counts, and a finished run freezes the score',()=>{
 for(let round=0;round<3;round++){
  const s=newTrial(0,round)
  stepTrial(s,{x:0,z:-6},0,.01)
  assert.equal(s.score,0)
  for(const [x,z] of s.route)stepTrial(s,{x,z},0,1)
  assert(s.won&&s.over)
  const points=s.points
  stepTrial(s,{x:0,z:3},0,100)
  assert.equal(s.points,points)
 }
})
test('The keeper saves, shots score inside the posts, and unreachable kicks do nothing',()=>{
 const s=newTrial(1,0)
 assert(!kick(s,{x:5,z:6}))
 assert(kick(s,{x:0,z:6}))
 for(let i=0;i<160;i++)stepTrial(s,{},0,1/120)
 assert.equal(s.score,1)
 assert.equal(s.ball.x,-2)
 s.ball={x:0,z:-8.6,vx:0,vz:-10};s.time=0
 stepTrial(s,{},0,.01)
 assert(s.ball.vz>0)
 assert.equal(s.score,1)
 s.ball={x:6,z:-9.65,vx:0,vz:-10}
 stepTrial(s,{},0,.01)
 assert.equal(s.score,1)
 assert(s.ball.vz>0)
})
test('A jump clears the shockwave. Each wave costs at most one life.',()=>{
 const s=newTrial(2,0),p={x:3.4,z:0}
 for(let i=0;i<240;i++)stepTrial(s,p,1,1/120)
 assert.equal(s.lives,3)
 for(let i=0;i<600;i++)stepTrial(s,p,0,1/120)
 assert.equal(s.lives,2)
 for(let i=0;i<1400;i++)stepTrial(s,p,0,1/120)
 assert(s.over&&!s.won)
 assert.equal(s.lives,0)
})
test('Each course times out and both seats get three turns before a result',()=>{
 for(const mode of [0,1,2]){
  const s=newTrial(mode,0)
  for(let i=0;i<520;i++)stepTrial(s,{x:9,z:9},1,.1)
  assert(s.over&&!s.won)
 }
 const m={totals:[0,0],round:0,seat:0,count:2}
 for(let i=0;i<5;i++){
  assert.equal(m.seat,i%2)
  assert.equal(recordTurn(m,100),'')
 }
 assert.equal(recordTurn(m,101),'Player 2 wins')
 assert.equal(recordTurn({totals:[0],round:2,seat:0,count:1},0),'Series complete')
})

import {sampleTrace} from './public/trial-rules.js'
test('The second rider sees the first ride at the corresponding time',()=>{
 const trace=[{time:0,x:0,z:8},{time:1,x:0,z:3},{time:2,x:4,z:1}]
 assert.deepEqual(sampleTrace(trace,1.5,0),{cursor:1,x:2,z:2})
 assert.equal(sampleTrace(trace,3,1).cursor,2)
})

import {T,clear} from './public/geometry.js'
import {trialScene} from './public/trials.js'
test('All three scenes settle once and hand off a complete duel',()=>{
 const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get:(obj,key)=>obj[key]??(()=>{})})
 const nodes={}
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 globalThis.$=key=>nodes[key]??={}
 globalThis.tone=()=>{}
 for(let mode=0;mode<3;mode++){
  const match={mode,count:2,round:0,seat:0,totals:[0,0]}
  let finishes=0,verdict
  for(let turn=0;turn<6;turn++){
   const session={pos:new T.Vector3(),me:{vel:new T.Vector3()},root:new T.Scene(),camera:new T.PerspectiveCamera(),view:{classList:{add(){}}},ride:new T.Group(),yaw:0}
   const layout=trialScene(session,match,s=>{
    finishes++;verdict=recordTurn(match,s.points)
   })
   if(mode===1)layout.shoot()
   for(let i=0;i<650;i++)layout.update(.085)
   assert.equal(finishes,turn+1)
   session.root.updateMatrixWorld(true)
   session.root.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
   clear(session.root)
  }
  assert.equal(verdict,'Draw')
 }
})
