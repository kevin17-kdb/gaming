import test from 'node:test'
import assert from 'node:assert/strict'
import './public/catalog.js'
import './public/worlds.js'
import {T,clear} from './public/geometry.js'
import {district} from './public/district.js'
import {runner} from './public/actor.js'
import {setting} from './public/landmarks.js'
import {setup} from './engine.js'

test('Scene families build with finite transforms and an animated avatar',()=>{
 globalThis.games=[['Beyond the Veil'],['Room 309'],['Brush Rush'],['Orbital Drift'],['Silent Pact'],...arcadeTitles,...worlds]
 const canvasContext=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get:(obj,key)=>obj[key]??(()=>{})})
 globalThis.document={createElement:()=>({getContext:()=>canvasContext})}
 globalThis.matchMedia=()=>({matches:false})
 const seen=new Set()
 for(const [game,[title]] of games.entries()){
  const theme=setting(game,title)
  if(seen.has(theme))continue
  seen.add(theme)
  const s={game,seed:69,level:0,players:[{},{}]}
  setup(s)
  const scene=new T.Scene()
  const region=district(scene,s,0,game===1?7:13)
  const player=runner(scene,'#ff7744',theme)
  for(const t of [0,1,15]){
   region.update(t);player.pose(.03,3,0,0,t)
   scene.updateMatrixWorld(true)
   scene.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite),theme))
  }
  clear(scene);assert.equal(scene.children.length,0)
 }
 assert.equal(seen.size,11)
})
