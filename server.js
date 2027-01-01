import {botMove} from './bot.js'
import {createServer} from 'node:http'
import {DatabaseSync} from 'node:sqlite'
import {randomBytes,randomInt} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {act,view,lengths} from './engine.js'

const db=new DatabaseSync(process.env.DB||'rooms.sqlite')
db.exec('CREATE TABLE IF NOT EXISTS rooms (code TEXT PRIMARY KEY, state TEXT, updated INTEGER)')
const save=db.prepare('INSERT OR REPLACE INTO rooms VALUES(?,?,?)')
const get=db.prepare('SELECT state FROM rooms WHERE code=?')
const assets=new Map(readdirSync('public').map(f=>['/'+f,readFileSync('public/'+f)]))
const rooms=new Map(),limits=new Map()
const motion=new WeakMap(),lastBot=new WeakMap()
setInterval(()=>{
 limits.clear()
 for(const [key,s] of rooms)if(Date.now()-s.active>600000)rooms.delete(key)
 db.prepare('DELETE FROM rooms WHERE updated < ?').run(Date.now()-30*86400000)
},60000).unref()
function addBot(s){
 s.bot=true
 s.players.push({name:'Nova · Bot',token:randomBytes(24).toString('hex')})
 return act(s,0,{type:'start'})
}
createServer(async(req,res)=>{
 const path=req.url.split('?')[0].replace(/^\/$/,'/index.html')
 res.setHeader('X-Content-Type-Options','nosniff')
 if(req.method==='GET'&&assets.has(path)){
  res.setHeader('Content-Type',({'html':'text/html; charset=utf-8',css:'text/css',js:'text/javascript',webp:'image/webp'})[path.split('.').pop()])
  return res.end(assets.get(path))
 }
 const send=(obj,status=200)=>{
  res.writeHead(status,{'Content-Type':'application/json','Cache-Control':'no-store'})
  res.end(JSON.stringify(obj))
 }
 const fail=error=>send({error},400)
 if(path!='/api'||req.method!=='POST'||req.headers['content-type']!=='application/json')return send({},404)
 const ip=req.socket.remoteAddress,count=1+(limits.get(ip)||0)
 limits.set(ip,count)
 if(count>6000)return send({error:'Slow down and try again shortly.'},429)
 try{
  let data=''
  req.setEncoding('utf8')
  for await(const part of req){data+=part;if(data.length>20000)return fail('Request too large.')}
  const a=JSON.parse(data)
  let {code,token,game,seed,type}=a,s,dirty=false
  const name=String(a.name||'').trim().slice(0,18)||'Guest'
  if(type==='create'){
   if(!Number.isInteger(game)||!lengths[game]||!Number.isInteger(seed)||seed<1||seed>256)return fail('Invalid campaign.')
   if(game>=201&&[3,4].includes(a.local))return fail('This game needs two seats.')
   if(a.bot&&game===2)return fail('Brush Rush needs another human artist.')
   do{code=randomBytes(4).toString('hex').toUpperCase()}while(get.get(code))
   const level=game===1&&[8,14,20,26].includes(a.startLevel)?a.startLevel:0
   s={game,seed,code,level,players:[],phase:'lobby',chat:[],rev:0}
  }else{
   if(!/^[A-F0-9]{8}$/.test(code))return fail('Enter the eight-character room code.')
   s=rooms.get(code)||JSON.parse(get.get(code)?.state||'null')
   if(!s)return fail('Room not found or expired.')
   // Rooms saved by earlier builds could remain in play with a disabled board.
   if(s.phase==='play'&&s.board?.lost){
    s.phase='failed';s.note='No moves remain. Retry this stage with the same team.';dirty=true
   }
  }
  let id=s.players.findIndex(p=>p.token===token)
  if(type==="pose"){
   if(id<0||s.local||s.bot||s.phase!=="play"||s.level!==a.level)return fail("Inactive seat.")
   const sample=a.x
   if(!Array.isArray(sample)||![6,8].includes(sample.length)||!sample.every(v=>Number.isFinite(v)&&Math.abs(v)<128))return fail("Invalid movement.")
   const frames=motion.get(s)||[]
   frames[id]={sample,t:Date.now(),level:s.level};motion.set(s,frames)
   return send(frames.map(f=>f&&f.level===s.level&&Date.now()-f.t<3000?f.sample:null))
  }
  if(id<0){
   if(!['create','join'].includes(type)||s.phase!=='lobby'||s.players.length>=(s.game>=201?2:4))return fail('Room locked. Reconnect with the original browser.')
   token=randomBytes(24).toString('hex');id=s.players.push({token,name})-1;dirty=true
   if(type==='create'&&a.bot===true){
    addBot(s)
   }else if(type==='create'&&[2,3,4].includes(a.local)){
    s.local=true;s.seat=0
    while(s.players.length<a.local)s.players.push({name:'Player '+(s.players.length+1),token:randomBytes(24).toString('hex')})
    act(s,0,{type:'start'})
   }
  }else if(type==='addBot'&&id===0&&s.phase==='lobby'&&s.players.length===1&&s.game!==2){
   dirty=addBot(s)
  }else if(s.local){
   if(type==='pass'&&s.game<5&&s.phase==='play'&&Number.isInteger(a.x)&&s.players[a.x]){
    s.seat=a.x;dirty=true
   }else if(type!=='pass'&&type!=='poll'&&type!=='join'&&a.seat===s.seat&&a.rev===s.rev){
    dirty=act(s,['play','council'].includes(s.phase)?s.seat:0,a)
   }
  }else if(s.bot&&type==='poll'){
   if(Date.now()-(lastBot.get(s)||0)>340){
    lastBot.set(s,Date.now());dirty=botMove(s)
   }
  }else if((s.game>=201||s.bot&&s.board?.turn===1)&&type!=='join'&&type!=='poll'&&type!=='chat'&&a.rev!==s.rev)return send({...view(s,id),token,total:lengths[s.game]})
  else dirty=act(s,id,a)
  if(s.local){
   const b=s.board
   if(s.phase==='council')s.seat=b.turn
   else if(s.phase!=='play')s.seat=0
   else if(b.study)s.seat=b.ready.includes(s.seat)?s.players.findIndex((_,i)=>!b.ready.includes(i)):s.seat
   else if(Number.isInteger(b.turn))s.seat=b.turn
   else if(!s.moves&&type!=='pass'&&type!=='join')s.seat=b.artist??0
   id=s.seat
  }
  if(s.bot&&s.phase==='play'){
   const b=s.board,clue=s.game===1&&b.unlocked[1]?b.clues[1].join(' '):b.secret?.files?.[1]
   if(clue&&s.novaClue!==clue){
    s.novaClue=clue;s.chat.push([1,String(clue)]);s.chat=s.chat.slice(-40)
   }
  }
  s.active=Date.now()
  if(dirty){s.rev++;save.run(code,JSON.stringify(s),s.active)}
  rooms.set(code,s)
  send(type==='poll'&&s.rev===a.rev?{}:{...view(s,id),token,total:lengths[s.game]})
 }catch{fail('Unable to process request.')}
}).listen(Number(process.env.PORT||3000),function(){console.log(this.address().port)})
