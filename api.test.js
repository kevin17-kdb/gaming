import {spawn} from 'node:child_process'
import test from 'node:test'
import assert from 'node:assert/strict'
import {mkdtempSync,rmSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {once} from 'node:events'
test('Room privacy, membership, chat, assets and restart',async()=>{
 const dir=mkdtempSync(tmpdir()+'/tandem-')
 let child,url
 async function boot(){
  child=spawn(process.execPath,['server.js'],{env:{...process.env,PORT:'0',DB:dir+'/test.sqlite'}})
  const [out]=await once(child.stdout,'data')
  url='http://127.0.0.1:'+String(out).trim()
 }
 async function post(a){
  return (await fetch(url+'/api',{method:'POST',body:JSON.stringify(a),headers:{'Content-Type':'application/json'}})).json()
 }
 async function stop(){child.kill();await once(child,'exit')}
 try{
  await boot()
  const alone=await post({type:'create',game:201,seed:1})
  const paired=await post({type:'addBot',code:alone.code,token:alone.token,rev:alone.rev})
  assert.equal(paired.bot,true);assert.equal(paired.phase,'play')
  assert((await post({type:'join',code:paired.code})).error)
  const hero=await post({type:'create',game:201,seed:97})
  const guest=await post({type:'join',code:hero.code,name:'Partner'})
  assert.equal(guest.id,1)
  assert((await post({type:'join',code:hero.code})).error)
  const host=await post({type:'start',code:hero.code,token:hero.token,rev:guest.rev})
  const away=await post({type:'poll',code:hero.code,token:guest.token})
  assert.deepEqual(away.board.other,[-1,-1]);assert.deepEqual(host.board.other,[-1,-1])
  assert.equal(away.board.dealer[1],-1)
  assert(!away.board.choices.length)
  const play={type:'card',x:'stay',rev:host.rev,code:host.code,token:host.token}
  const first=await post(play)
  assert.equal(first.board.turn,1)
  assert.equal((await post(play)).moves,first.moves)
  await stop();await boot()
  assert.deepEqual((await post({type:'join',code:hero.code,token:guest.token})).board.hand,away.board.hand)
  const nova=await post({type:'create',game:201,seed:97,bot:true})
  const stand=await post({...play,token:nova.token,code:nova.code,rev:nova.rev})
  assert.equal(stand.board.turn,1)
  const reply=await post({type:'poll',code:nova.code,token:nova.token,rev:stand.rev})
  assert.equal(reply.moves,2)
  assert((await post({type:'create',game:2,seed:3,bot:true})).error)
  let story=await post({type:'create',game:225,seed:12,local:2})
  for(const seat of [0,1]){
   assert.equal(story.id,seat)
   story=await post({type:'choose',code:story.code,token:story.token,seat,rev:story.rev,x:seat})
  }
  assert.equal(story.phase,'play')
  assert.deepEqual(story.run.plan,[0,1])
  for(const game of [0,1,2,3,4,5,45,101,126,181,200]){
   const session=await post({type:'create',game,seed:23,local:2})
   assert.equal(session.phase,'play')
   assert.equal(session.players.length,2)
   const {code,token}=session
   assert((await post({type:'join',code})).error)
   let s=session
   async function play(type,x){
    s=await post({code,token,seat:s.id,rev:s.rev,type,x})
    assert(!s.error)
   }
   if(game<=3){
    await play('pass',1);assert.equal(s.id,1)
    await play('pass',0);assert.equal(s.id,0)
   }
   if(game===1){
    for(let i=0;i<3;i++)await play('inspect',i)
    assert(s.board.unlocked[0])
    await play('pass',1)
    assert(!s.board.findings.length)
    for(let i=0;i<3;i++)await play('inspect',i)
    assert(s.board.unlocked.every(Boolean))
   }
   if(game===0){
    const {map,w,pos}=s.board
    const step=[1,w].find(d=>map[pos[0]+d])
    await play('walk',[step])
    assert.equal(s.board.pos[0],pos[0]+step)
   }
   if(game===2){
    const word=s.board.word
    await play('line',[2,2,3,4,5])
    await play('pass',1)
    assert(!s.board.word)
    await play('guess',word)
    assert.equal(s.phase,'won')
   }
   if(game===3){
    await play('rotate',0);await play('pass',1);await play('rotate',1)
    assert.equal(s.moves,2)
   }
   if(game===45){
    await play('ready');assert.equal(s.id,1)
    await play('ready');assert(!s.board.study)
   }
   if([5,126,181,200].includes(game)){
    await play('pick',0);assert.equal(s.id,1)
   }
  }
  for(const file of ['/', '/app.js','/style.css','/0.webp','/three.module.js','/field.js','/roam.js','/district.js','/actor.js','/geometry.js','/roam.css','/detail.js','/landmarks.js','/signals.js'])assert((await fetch(url+file)).ok)
  assert.equal((await fetch(url+'/rooms.sqlite')).status,404)
  for(const game of [0,1,2,3,4,5,13,21,29,37,45,53,61,69,77,85,100,...Array.from({length:20},(_,i)=>101+i*5),200]){
   const {code,token}=await post({type:'create',game,seed:42,startLevel:14})
   assert(code&&token)
   const guest=await post({type:'join',code,name:'Two'})
   assert.equal(guest.id,1)
   const host=await post({type:'start',code,token})
   assert.equal(host.phase,'play')
   assert.equal(host.level,game===1?14:0)
   assert((await post({type:'join',code})).error)
   if(game===0){
    const sample={type:'pose',code,token,level:0,x:[1,2,.3,.45,3,0]}
    assert((await post({...sample,token:'unknown'})).error)
    assert((await post({...sample,level:1})).error)
    assert((await post({...sample,x:[1,2]})).error)
    assert.deepEqual(await post(sample),[sample.x])
    const second={...sample,token:guest.token,x:[2,4,0,0,0,0,3.5,-4.2]}
    assert.deepEqual(await post(second),[sample.x,second.x])
    assert.deepEqual(await post({type:'poll',code,token,rev:host.rev}),{})
   }
   const other=await post({type:'chat',code,token:guest.token,x:'hello'})
   assert(!JSON.stringify(other).includes(token))
   if(game===2)assert(host.board.word&&!other.board.word)
   if(game>=5){assert(!host.board.secret&&!other.board.secret);assert(!JSON.stringify(other).includes('secret'))}
   await stop();await boot()
   const restored=await post({type:'join',code,token})
   assert.deepEqual(restored.board,host.board)
   assert.deepEqual(restored.chat,[[1,'hello']])
  }
 }finally{if(child.exitCode===null&&!child.killed)await stop();rmSync(dir,{recursive:true})}
})
