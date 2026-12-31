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
  for(const file of ['/', '/app.js','/style.css','/0.webp'])assert((await fetch(url+file)).ok)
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
