import test from 'node:test'
import assert from 'node:assert/strict'
import {T,clear} from './public/geometry.js'
import {cinema} from './public/cinema.js'
import {bike} from './public/motorcycle.js'
import {runner} from './public/actor.js'
import {football} from './public/football.js'

test('Film pass renders into a depth target, releases it for Smooth and survives resize',()=>{
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(57,1,.065,280)
 let target=null,pass=0,width=812,released=0
 const renderer={
  capabilities:{isWebGL2:true},extensions:{has:()=>true},
  getDrawingBufferSize:v=>v.set(width,512),
  setRenderTarget:t=>{target=t},
  render(s){
   if(target){
    assert.equal(target.width,width)
    assert(target.depthTexture)
    assert.equal(s,scene)
    target.addEventListener('dispose',()=>released++)
   }else if(s!==scene){
    assert.equal(s.children[0].material.uniforms.pixel.value.x,1/width)
    pass++
   }
  }
 }
 const film=cinema(renderer)
 film.render(scene,camera,true)
 width=1024
 film.render(scene,camera,true)
 film.render(scene,camera,false)
 assert.equal(pass,2);assert(released>=1)
 renderer.capabilities.isWebGL2=false
 film.render(scene,camera,true)
 assert.equal(pass,2)
 renderer.capabilities.isWebGL2=true
 renderer.render=()=>{throw Error('context lost')}
 assert.throws(()=>film.render(scene,camera,true),/context lost/)
 assert.equal(target,null)
 film.dispose()
})

test('Rider, goalkeeper, kicking player and rotating wheels keep finite transforms',()=>{
 const ctx=new Proxy({createRadialGradient(){return {addColorStop(){}}}},{get:(obj,key)=>obj[key]??(()=>{})})
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 const scene=new T.Scene(),ride=bike(scene),player=runner(scene,'#556677','port'),keeper=runner(scene,'#cc7444','fair',1,true)
 const {skin}=football(scene)
 assert.equal(skin.geometry.attributes.position.count,3*(12*5+20*6))
 const wheels=ride.children.filter(o=>o.isGroup&&o.position.y===.36)
 assert.equal(wheels.length,2)
 for(let i=0;i<180;i++){
  if(i===70)player.kick()
  ride.userData.spin(.12)
  player.pose(.016,i<60?0:5.95,i>130?.75:0,-1,i*.016,false,false,i<60)
  keeper.pose(.016,0,0,0,i*.016,true,false,false,true)
  scene.updateMatrixWorld(true)
  scene.traverse(o=>assert(o.matrixWorld.elements.every(Number.isFinite)))
 }
 assert(wheels.every(o=>o.rotation.x<0))
 clear(scene)
})
