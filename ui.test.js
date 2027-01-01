import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {createContext,runInContext} from 'node:vm'
import {setup,act,view,lengths} from './engine.js'

// Exercise HTML templates with a minimal document, without requiring a browser.
test('Catalog and every expansion board expose playable controls',()=>{
 const nodes={}
 const context=createContext({
  document:{querySelector:q=>nodes[q]??={style:{},classList:{toggle(){}},close(){},showModal(){},insertAdjacentHTML(){}}},
  history:{replaceState(){}},location:{search:''},localStorage:{getItem(){}},URLSearchParams,clearTimeout
 })
 for(const file of ['worlds','journeys','catalog','boards','tables','serials','salon','play','guide','app'])runInContext(readFileSync('public/'+file+'.js','utf8'),context)
 assert.match(nodes.main.innerHTML,/Harbour Run/)
 assert.match(nodes['#hero'].innerHTML,/Beyond the Veil/)
 context.slide(1)
 assert.match(nodes['#hero'].innerHTML,/Room 309/)
 assert.equal(nodes['.grid'].innerHTML.match(/<article>/g).length,228)
 for(let game=5;game<201;game++){
  if(game>=101)assert(existsSync('public/atlas'+Math.floor((game-101)/25)+'.webp'))
  if(game<101)assert(existsSync('public/set'+((game-5)>>4)+'.webp'))
  const s={game,level:0,players:[{name:'One'},{name:'Two'}],chat:[],seed:135,total:lengths[game]}
  setup(s)
  context.details(game)
  assert(nodes.dialog.innerHTML.includes([...arcadeTitles,...worlds][game-5][0]))
  function draw(){
   context.render(structuredClone(view(s,s.board.turn)))
   const html=nodes['#stage'].innerHTML
   assert(!html.includes('undefined'),game)
   return html
  }
  if(s.board.study){
   assert(draw().includes('Ready'))
   for(const id of [0,1])act(s,id,{type:'ready'})
  }
  const markup=draw()
  assert(markup.includes('Your turn'))
  const x=game>=101?s.board.secret.route[0]:s.board.f===11?0:s.board.secret.answer[0]
  assert(markup.includes("onclick=\"send('pick',"+x+")\""))
  assert(act(s,s.board.turn,{type:'pick',x}))
  draw()
 }
})
