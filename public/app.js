const $=q=>document.querySelector(q),main=$('main'),dlg=$('dialog')
const games=[
 ['Beyond the Veil','Story adventure','Cross a fractured world, awaken ancient gates and find your way home together.','12 chapters · 96 crossings'],
 ['Room 309','Detective','One missing violinist. Two private case files. Follow a trail of forged evidence through a rain-soaked city.','32 connected cases'],
 ['Brush Rush','Drawing','Sketch impossible scenes while your crew tries to read your mind. The brush changes hands each round.','12 rounds'],
 ['Orbital Drift','Puzzle','A solar storm has severed the station grid. Rotate your own circuits to bring every module back online.','40 grids'],
 ['Silent Pact','Strategy','Take turns crossing a roof wired with alarms. Combine your private scans to reach the vault unseen.','32 floors']
]
games.push(...arcadeTitles,...worlds,...tables.map(([name,rule])=>[name,'Cards',rule,'7 rounds']),...serials.map(([name,desc])=>[name,'Story',desc,'12 chapters · 48 missions']))
const paths={
 search:'M17 17l5 5 M19 10.5a8.5 8.5 0 1 1-17 0 8.5 8.5 0 1 1 17 0',
 people:'M2 21v-2a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v2 M12 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M16 3q6 4 0 8 M18 14q4 1 4 7',
 heart:'M12 21 3 12C-3 4 7-1 12 6 17-1 27 4 21 12Z',
 left:'M15 5 8 12l7 7',right:'M9 5l7 7-7 7',close:'M5 5l14 14M19 5 5 19',
 play:'M6 4v16l14-8Z',plus:'M12 3v18M3 12h18',join:'M13 3h8v18h-8M3 12h13m-5-5 5 5-5 5',
 star:'M12 1Q13 11 23 12Q13 13 12 23Q11 13 1 12Q11 11 12 1Z'}
const icon=(k,f=false)=>`<svg width="19" height="19" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9" fill="${f?'currentColor':'none'}" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`
const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
let hero=0,filter='All games',lib=false,state,timer,epoch=0,notice,ink=0,flag=false
const read=k=>JSON.parse(localStorage.getItem(k)||'{}')
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v))
const user=()=>localStorage.nick||'Guest'
function notify(m){if(dlg.open){let err=dlg.querySelector('.error');if(!err){err=document.createElement('p');err.className='error';dlg.append(err)}err.textContent=m;return}$('output').textContent=m;clearTimeout(notice);notice=setTimeout(()=>$('output').textContent='',3200)}
$('#search').innerHTML=icon('search')+'<span>Find a game</span>'
$('#join').insertAdjacentHTML('afterbegin',icon('join'))
function avatar(){$('#profile').textContent=user()[0].toUpperCase()}
avatar()
function modal(html){
 dlg.innerHTML=`<button class="close" aria-label="Close" onclick="dlg.close()">${icon('close')}</button>`+html
 dlg.showModal()
}
function profileDialog(){
 modal(`<h2>Your profile</h2><form><label>Display name<input required maxlength="18" value="${esc(user())}"></label><button class="primary">Save name</button></form><p>Applies to new rooms on this device.</p>`)
 $('dialog form').onsubmit=e=>{e.preventDefault();localStorage.nick=$('dialog input').value.trim();avatar();dlg.close()}
}
const localEvents=[
 ['Harbour Run','Motorcycle racing','Race through the gold gates'],
 ['Street Striker','Football','Beat the moving keeper'],
 ['Aftershock','Survival','Jump the shockwaves']
]
function startEvent(i){
 if(globalThis.roam)return roam.trialMenu(i)
 import('/roam.js').then(()=>roam.trialMenu(i)).catch(()=>notify('3D could not load. Refresh and try again.'))
}
function eventShelf(){
 return `<section class="localGames"><div class="railHead"><h2>In motion</h2><small>3D games for one or two on this device</small></div>
 <div class="events">${localEvents.map(([title,kind,desc],i)=>`<button onclick="startEvent(${i})"><span class="eventArt art${i}"></span><span class="eventCopy"><small>${kind}</small><strong>${title}</strong><span>${desc}</span></span>${icon('right')}</button>`).join('')}</div></section>`
}
function home(l=false){
 globalThis.roam?.end()
 leaveStage();state=null;epoch++;clearTimeout(timer);lib=l;dlg.close();history.replaceState(null,'','/')
 $('#discover').className=l?'':'active';$('#library').className=l?'active':''
 main.innerHTML=l?'<h2>Continue playing</h2><div id="recent"></div><h2>Saved games</h2><div class="grid"></div>':`<section id="hero"></section>${eventShelf()}<div class="bar"><h2>Browse games <small id="count"></small></h2><div id="filters"></div></div><div class="grid"></div>`
 if(l){
 $('#recent').innerHTML=Object.entries(read('rooms')).reverse().map(([c,r])=>`<button class="outline" onclick="connect('${c}')">${games[r.game][0]} · ${c} ${icon('right')}</button>`).join('')||'<p>Your rooms will appear here.</p>'
 }else slide(0)
 cards()
}
function art(i){return `background-image:linear-gradient(90deg,#06090fe8,#080a1066 40%,transparent 72%),linear-gradient(0deg,#06091077,transparent 35%),url(/${i}.webp)`}
function slide(d){
 hero=(hero+d+5)%5
 let [name,genre,,size]=games[hero]
 $('#hero').style.backgroundImage=`url(/${hero}.webp)`
 const subtitles=['Find your flame. Cross the ruins together. Neither of you can open the final gate alone.','A violinist vanished during the blackout. You each hold a different piece of the story.','One player draws. Everyone else has twelve guesses to work out what’s on the canvas.','Repair a broken station. You can only rotate the circuits marked with your colour.','Your partner can see alarms you can’t. Talk each other across the roof to the vault.']
 $('#hero').innerHTML=`<div class="lead">
 <div class="feature">${genre} <i></i> ${size.split(' · ')[0]}</div>
 <h1>${name}</h1><p>${subtitles[hero]}</p>
 <div class="actions"><button class="primary" onclick="details(${hero})">${icon('play',true)} Play now</button>${heart(hero)}<span class="partySize">${icon('people')} 2–4</span></div></div>
 <div class="featureList">${games.slice(0,5).map(([n],i)=>`<button class="${i===hero?'chosen':''}" aria-label="Show ${n}" aria-pressed="${i===hero}" onclick="slide(${i-hero})"><img src="/${i}.webp" alt=""><span>${n}</span></button>`).join('')}</div>`
}
function heart(i){return `<button aria-label="Save ${games[i][0]}" aria-pressed="${!!read('saved')[i]}" class="circle" onclick="favorite(${i})">${icon('heart',read('saved')[i])}</button>`}
function favorite(i){
 let f=read('saved');f[i]=!f[i];save('saved',f);if(!lib)slide(0);cards()
}
function category(k){filter=k;cards();$('.bar').scrollIntoView({behavior:'smooth'})}
function cards(){
 if(!lib){
  const tabs=['All games','By gameplay','Cards','Story','Bots','Detective','New']
  const more=[...new Set(games.map(g=>g[1]))].filter(k=>!tabs.includes(k)).sort()
  $('#filters').innerHTML=tabs.map(k=>`<button class="${filter===k?'selected':''}" onclick="filter='${k}';cards()">${k}</button>`).join('')+
   '<select aria-label="More genres" onchange="filter=this.value;cards()"><option value="All games">More genres</option>'+more.map(k=>`<option ${filter===k?'selected':''}>${k}</option>`).join('')+'</select>'
 }
 const visible=[storyStart,201,storyStart+1,202,storyStart+2,1,101,136,146,181,191,106,166,21,37,93,2,3,4,0,...games.map((_,i)=>i).filter(i=>i>=5&&i<storyStart&&i!==201&&i!==202&&![21,37,93,101,136,146,181,191,106,166].includes(i))].filter(i=>lib?read('saved')[i]:filter==='All games'||(filter==='Bots'&&i!==2||filter==='New'&&i>=201)||filter==='By gameplay'&&(i<5||i>=201||(i<101?(i-5)%8:(i-101)%5)===0)||games[i][1].startsWith(filter))
 if(!lib)$("#count").textContent=visible.length+(filter==='By gameplay'?' picks · one per puzzle family':' titles')
 $(".grid").innerHTML=visible.map(i=>`<article><button class="card" onclick="details(${i})"><div class="cover">${cover(i,"tileart")}<span>${icon('people')} ${i>=201?'2':'2–4'}</span></div><strong>${games[i][0]}</strong><small>${games[i][1]}</small></button>${heart(i)}</article>`).join('')||'<p>Tap a heart to save a game.</p>'
}
function findGames(){
 modal('<h2>Search games</h2><input type="search" placeholder="Title or genre"><div id="results"></div>')
 const input=$('dialog input')
 input.oninput=()=>$('#results').innerHTML=localEvents.map((g,i)=>[...g,'3D local'].join(' ').toLowerCase().includes(input.value.toLowerCase())?`<button onclick="dlg.close();startEvent(${i})"><span class="mini art${i}"></span>${g[0]}</button>`:'').join('')+games.map((g,i)=>g.join(' ').toLowerCase().includes(input.value.toLowerCase())?`<button onclick="details(${i})">${cover(i)}${g[0]}</button>`:'').join('')||'<p>No matching games.</p>'
 input.oninput()
}
function details(i){
 const [name,genre,desc,size]=games[i]
 modal(`${cover(i,"poster")}<h2>${name}</h2><b>${size} · ${i>=201?'2':'2–4'} players</b><p>${desc}</p>${introGuide(i)}<form><label>Display name<input maxlength="18" required value="${esc(user())}"></label>${i===1?'<label>Start investigation<select id="caseStart"><option value="0">01 · Room 309</option><option value="8">09 · The Salt Letter</option><option value="14">15 · Icebound</option><option value="20">21 · A Museum of Rain</option><option value="26">27 · Platform Minus One</option></select></label>':''}<label ${i>=201&&i<storyStart?'hidden style="display:none"':''}>World number · 1–256<input type="number"  min="1" max="256" required value="${1+Math.floor(Math.random()*256)}"></label><label>How are you playing?<select id="mode">${i===2?'':'<option value="-1">Play with Nova · bot</option>'}<option value="0">Online · invite friends</option><option value="2">Share this screen · 2 players</option>${i>=201?'':'<option value="3">Share this screen · 3 players</option><option value="4">Share this screen · 4 players</option>'}</select></label><button class="primary">▶ Play</button></form>`)
 $('dialog form').onsubmit=e=>{e.preventDefault();connect('',i,+$('dialog input[type=number]').value,Number($('#caseStart')?.value||0),Number($('#mode').value))}
}
function roomDialog(c=''){
 modal(`<h2>Join room</h2><form><label>Display name<input required maxlength="18" value="${esc(user())}"></label><label>Room code<input id="code" required maxlength="8" placeholder="8 characters" value="${esc(c)}"></label><button class="primary">Join room</button></form>`)
 $('dialog form').onsubmit=e=>{e.preventDefault();connect($('#code').value.trim().toUpperCase())}
}
async function request(a){
 const r=await fetch('/api',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(a)})
 const data=await r.json();if(data.error)throw Error(data.error);return data
}
async function connect(code,game,seed,startLevel=0,local=0){
 if(dlg.open&&$('dialog input')){localStorage.nick=$('dialog input').value.trim();avatar()}
 const run=++epoch
 try{
 const s=await request({type:code?'join':'create',name:user(),game,seed,code,startLevel,bot:local===-1,local:local===-1?0:local,token:read('rooms')[code]?.token})
 if(run!==epoch)return
 dlg.close();save('rooms',{...read('rooms'),[s.code]:{game:s.run?storyStart+s.run.story:s.game,token:s.token}})
 history.replaceState(null,'','/?room='+s.code)
 state=null;render(s);if(!s.local)poll(run)
 }catch(e){notify(e.message);if(state)poll(run)}
}
async function poll(run){
 if(epoch!==run)return
 await send('poll')
 if(epoch===run)timer=setTimeout(()=>poll(run),450)
}
let sending=Promise.resolve()
function send(type,x){
 if(type==='poll')return transmit(type,x)
 const session=epoch,seat=state?.id,level=state?.level
 sending=sending.then(()=>{if(session===epoch&&state?.id===seat&&state?.level===level)return transmit(type,x)})
 return sending
}
async function transmit(type,x){
 const run=epoch
 if(!state)return
 try{
 let {token,code,rev}=state,s=await request({token,code,rev,type,x,seat:state.id})
 if(run!==epoch||!state)return
 if(s.rev>state.rev){if(type!=='poll')tone(s.phase==='won'?880:440);render(s)}
 else if(type!=='poll'&&type!=='chat')notify(state.phase==='play'?'Move unavailable. '+nextStep(state):'Waiting for the host.')
 }catch(e){notify(e.message)}
}
const colors=['#c3ff61','#6bdfff','#ffbd65','#fa90ee']
function render(s){
 const before=state
 paintRoom(s)
 present(s,before)
 globalThis.roam?.sync(s,before)
}
function paintRoom(s){
 const fresh=!state,old=state
 state=s
 const {id,game:g,players:p,phase,board:b,level:l,code}=s
 if(fresh){
 main.innerHTML=`${toolbar(s)}<div class="room"><section id="stage"></section><aside><b>Party</b><div id="party"></div><b>Room chat</b><div id="messages"></div><form id="chat"><input aria-label="Message" maxlength="220" placeholder="Send a message…" required><button class="primary">Send</button></form></aside></div>`
 $('#chat').onsubmit=e=>{e.preventDefault();send('chat',$('#chat input').value);$('#chat').reset()}
 }
 $('#party').innerHTML=p.map((v,i)=>`<p style="color:${colors[i]}">${i+1} · ${esc(v)} ${i===id?'(you)':''} ${i===0?'♛':''} ${b.found?.[i]||b.unlocked?.[i]?'✓':''}</p>`).join('')
 let m=$('#messages')
 m.innerHTML=s.chat.map(([i,v])=>`<p><strong style="color:${colors[i]}">${esc(p[i])}</strong> ${esc(v)}</p>`).join('')
 m.scrollTop=m.scrollHeight
 if(!fresh&&old.game===g&&old.id===id&&old.phase===phase&&old.level===l&&old.moves===s.moves&&phase==='play')return
 let el=$('#stage')
 el.classList.toggle('salonStage',g>=201&&phase!=='lobby')
 if(g>=storyStart&&phase!=='lobby')return storyPanel(el,s)
 if(g>=201&&g<storyStart&&['play','won'].includes(phase))return renderTable(el,s)
 el.style=g<5?art(g).replace('90deg','0deg'):coverStyle(g)
 const next=(type,label)=>id===0?`<button class="primary" onclick="send('${type}')">${label} ${icon('right')}</button>`:'Waiting for the host…'
 if(phase==='lobby'){
 el.innerHTML=`<div class="lobby"><b>PRIVATE ROOM · ${p.length}/${g>=201?2:4} ${g===1?"· CASE "+(l+1):""}</b><h1>${code}</h1><p>Share this code with your crew. Each player needs a separate browser or device. Starting locks the party.</p>${p.length>1?next('start','Start game'):g!==2?next('addBot','Add Nova and start'):'Waiting for another player…'}</div>`;return
 }
 if(phase==='failed'){
  el.innerHTML=`<div class="lobby"><b>${s.run?'MISSION '+(s.run.step+1):'STAGE '+(l+1)+' / '+s.total}</b><h2>Round failed</h2><p>${esc(s.note)}</p><div class="roundGuide">${esc(instructions(g)[0])}</div>${next('restart','Retry this round')} <button class="outline" onclick="home()">Leave game</button></div>`
  return
 }
 if(phase==='end'){
 if(g>=201){el.innerHTML='<div class="lobby"><h2>Series complete</h2><p>'+winners(s)+'</p><button class="primary" onclick="home()">Back to arcade</button></div>';return}
 if(g===1&&l===8){el.innerHTML=`<div class="lobby"><h2>New files arrived</h2><p>Four more investigations are available.</p>${next('continue','Open case nine')}</div>`;return}
 el.innerHTML=`<div class="lobby"><h2>Campaign complete</h2><p>${['Time flows again. On the beach, a third lantern flickers to life.','The ledger is open. Room 309 is full of music again.','The gallery is complete.','Power restored. Welcome home, crew.','The vault is yours.'][g]??(s.points?winners(s):'All stages cleared by your team.')}</p><button class="primary" onclick="home()">Discover games</button></div>`;return
 }
 if(phase==='won'&&s.run){
  el.innerHTML=`<div class="lobby"><b>${serials[s.run.story][0]}</b><h2>Mission ${s.run.step+1} of 4 complete</h2><p>Chapter ${s.run.chapter+1} · ${serials[s.run.story][4][s.run.chapter][0]}</p><p>${s.run.step===3?aftershocks[s.run.story][s.run.chapter][s.run.plan[1]]:missionNames[g]+' · '+serials[s.run.story][4][s.run.chapter][2+s.run.plan[s.run.step<2?0:1]]}</p>${next('next','Continue')}</div>`;return
 }
 if(phase==='won'){
 el.innerHTML=`<div class="lobby"><h2>${['Gate restored','Case solved','You guessed it','Station online','Vault reached'][g]??(s.points?'Match finished':'Stage cleared')}</h2><p>${s.note?esc(s.note)+' · ':''}${l+1} / ${s.total} complete</p>${next('next',l+1===s.total?'Finish':'Start '+(g===1?'case ':g===2?'round ':'stage ')+(l+2))}</div>`;return
 }
 if(g>=5)el.style=coverStyle(g)+";background-color:#12171df0;background-blend-mode:multiply";else el.style.backgroundImage='linear-gradient(#090c12cf,#090c12eb),url(/'+g+'.webp)'
 const head=`<b>${['Crossing','Case','Round','Grid','Floor'][g]??(s.points?'Match':'Stage')} ${l+1} / ${s.total} · World ${s.seed}</b>`
 const w=b.w,grid=c=>`<div class="board" style="--w:${w}">${c.join('')}</div>`
 if(g>=101)return journey(el,s,head)
 if(g>=5)return drawArcade(el,s,head)
 if(g===0){
 el.innerHTML=head+`<h2>${b.story[0]}</h2><p>${b.story[1]}</p><p>Collect your matching flame. ${b.open?'':'Stand on both plates ▣ together. '}Everyone must reach ◎. Tap a path to walk, or use WASD.</p>
 <canvas id="maze" width="860" height="720"></canvas><div class="actions pad">${[-1,-w,w,1].map((d,i)=>`<button onclick="send('move',${d})">${'↖↗↙↘'[i]}</button>`).join('')}</div>`
 drawMaze(b,id,l)
 }else if(g===1){
 investigateScene(el,s)
 }else if(g===2){
 const artist=b.artist===id
 if(fresh||old.id!==id||old.phase!==phase||old.level!==l){
 el.innerHTML=head+`<h2>${artist?'Draw '+b.word:'Guess player '+(b.artist+1)+'’s scene'}</h2><p>${artist?'Draw without letters. Release each stroke to share it.':'Word lengths · '+b.guessLengths.join(' / ')}</p><canvas id="paper" width="1000" height="600"></canvas>`+(artist?`<div class="actions">${paints.map((v,i)=>`<button aria-label="Ink ${i}" style="background:${v}" class="circle" onclick="ink=${i}"></button>`).join('')}<button onclick="send('undo')">Undo</button></div>`:'<form id="guess"><input placeholder="Your guess" required><button class="primary">Guess</button></form>')+'<p id="guesses"></p>'
 if(!artist)$('#guess').onsubmit=e=>{e.preventDefault();send('guess',$('#guess input').value);$('#guess').reset()}
 paper(artist)
 }
 $('#guesses').textContent=(12-b.attempts)+' guesses left · '+b.hint+'    '+b.guesses.join(' · ')
 redraw()
 }else if(g===3){
 el.innerHTML=head+`<h2>Restore the grid</h2><p>Connect every wire to the top left power source. Tap tiles with your colour dot to rotate clockwise. ${b.lit.length} / ${w*w} powered.</p>`+grid(b.tiles.map((v,i)=>`<button ${i%p.length!==id?'disabled':''} style="--c:${colors[i%p.length]}" class="tile ${b.lit.includes(i)?'lit':''}" onclick="send('rotate',${i})"><svg viewBox="0 0 40 40"><path stroke="currentColor" stroke-width="4" d="${['V0','H40','V40','H0'].map((d,k)=>v&(1<<k)?'M20 20'+d:'').join(' ')}"/><circle cx="20" cy="20" r="5" fill="currentColor"/></svg></button>`))
 }else{
 el.innerHTML=head+`<h2>${b.turn===id?'Your move':'Player '+(b.turn+1)+' moves'} · ${b.lives} lives</h2><p>Move the helmet one square horizontally or vertically toward the chest. Numbers count alarms in the surrounding 3×3 area, including the square itself. Share hidden readings. ${s.note}</p><button class="outline" onclick="flag=!flag;this.textContent=flag?'Mode · Mark':'Mode · Move'">Mode · ${flag?'Mark':'Move'}</button>`+grid(b.scans.map((v,i)=>`<button class="${b.revealed.includes(i)?'lit':''}" onclick="${b.turn===id&&Math.abs(i%w-b.pos%w)+Math.abs(Math.floor(i/w)-Math.floor(b.pos/w))===1?`send(flag?'mark':'step',${i})`:`flag?send('mark',${i}):notify('${b.turn===id?'Choose a square next to the helmet.':'Wait for your turn to move.'}')`}" >${i===b.pos?'◆':i===w*w-1?'◎':b.mark.includes(i)?'⚑':v??'?'}</button>`))
 }
}
async function invite(){
 try{await navigator.clipboard.writeText(location.href);notify('Invite link copied')}catch{modal('<h2>Share invite</h2><input readonly value="'+esc(location.href)+'">');$('dialog input').select()}
}
document.onkeydown=e=>{
 if(document.body.classList.contains('roaming')||document.querySelector('.handoff')||state?.game!==0||state.phase!=='play'||dlg.open||e.target.tagName==='INPUT')return
 let w=state.board.w,x={ArrowLeft:-1,ArrowRight:1,ArrowUp:-w,ArrowDown:w,a:-1,d:1,w:-w,s:w}[e.key]
 if(x){e.preventDefault();send('move',x)}
}
function drawMaze(b,id,l){
 const c=$('#maze').getContext('2d'),w=b.w,t=680/w
 const xy=i=>[i%w*t,Math.floor(i/w)*t]
 // Shared isometric projection for tile corners, actors and pointer hit testing.
 c.setTransform(.588,.479,-.588,.479,430,28)
 const hue=(164+l*9)%360
 for(let layer=24;layer>=0;layer--)b.map.forEach((v,i)=>{
  if(!v)return
  const [x,y]=xy(i)
  if(layer){
   c.fillStyle=`hsl(${hue},25%,${13+(24-layer)*.76+Math.sin(i)*4}%)`
   c.fillRect(x+layer,y+layer,t-1,t-1)
   return
  }
  const gradient=c.createLinearGradient(x,y,x+t,y+t)
  gradient.addColorStop(0,`hsl(${hue},32%,${61+i%7}%)`)
  gradient.addColorStop(1,`hsl(${hue},32%,${24+i%9}%)`)
  c.fillStyle=gradient;c.fillRect(x,y,t-1,t-1)
  c.strokeStyle='#142b3299';c.lineWidth=1.3;c.strokeRect(x+2,y+2,t-5,t-5)
  for(const [d,x1,y1,x2,y2] of [[-1,0,0,0,t],[1,t,0,t,t],[-w,0,0,t,0],[w,0,t,t,t]]){
   if(b.map[i+d])continue
   c.strokeStyle='#efce87';c.lineWidth=2.4
   c.beginPath();c.moveTo(x+x1,y+y1);c.lineTo(x+x2,y+y2);c.stroke()
  }
  for(let z=1;z<=22;z++){
   c.fillStyle=z%2?'#fff2':'#0002'
   c.fillRect(x+Math.abs(Math.sin(i*73+z))*t,y+Math.abs(Math.cos(i+z*7))*t,t*.046,t*.023)
  }
 })

 const floor=document.createElement('canvas')
 floor.width=860;floor.height=720
 floor.getContext('2d').drawImage(c.canvas,0,0)
 c.resetTransform()
 const unit=t*.73
 function at(i,paint){
  const [x,y]=xy(i)
  c.save()
  c.translate(430+(x-y)*.588,28+(x+y+t)*.479)
  c.scale(unit,unit)
  paint()
  c.restore()
 }
 function orb(x,y,r,color){
  c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 function frame(now){
  if(!c.canvas.isConnected)return
  if(document.body.classList.contains('roaming')){requestAnimationFrame(frame);return}
  const time=now/700
  c.clearRect(0,0,860,720);c.drawImage(floor,0,0)
  for(let k=1;k<=80;k++){
   c.globalAlpha=.35+.32*Math.sin(k+time)
   orb(430+380*Math.sin(52*k+time*.015),700-(k*93+time*9)%680,1.6,'#ffeda3')
  }
  c.globalAlpha=1
  at(b.exit,()=>{
   c.shadowBlur=16;c.shadowColor=c.strokeStyle=b.open?'#ffedab':'#ff917c'
   c.lineWidth=.07
   for(let i=0;i<2;i++){
    c.beginPath();c.ellipse(0,-.22,.38-i*.09,.51-i*.09,0,time+i*3,time+i*3+5.65);c.stroke()
   }
  })
  b.switches.forEach(i=>at(i,()=>{
   c.strokeStyle=b.open?'#86ffaa':'#ffc45f';c.lineWidth=.06;c.rotate(Math.PI/4)
   c.strokeRect(-.27,-.27,.54,.54);c.strokeRect(-.15,-.15,.30,.30)
  }))
  b.lights.forEach((v,i)=>{if(!b.found[i])at(v,()=>{
   c.translate(0,Math.sin(time*2+i)*.08-.18)
   c.shadowBlur=22;c.shadowColor=colors[i]
   c.rotate(Math.PI/4);c.fillStyle=colors[i];c.fillRect(-.19,-.19,.38,.38)
   c.fillStyle='white';c.fillRect(-.065,-.065,.13,.13)
  })})
  b.pos.forEach((v,i)=>at(v,()=>{
   const group=b.pos.map((p,k)=>p===v?k:-1).filter(k=>k>=0)
   if(group.length>1){
    c.translate((group.indexOf(i)-(group.length-1)/2)*.47,0);c.scale(.77,.77)
   }
   orb(0,.1,.23,'#0006')
   c.translate(0,.025*Math.sin(time*3+i))
   c.shadowBlur=10;c.shadowColor=colors[i]
   c.fillStyle=colors[i];c.beginPath();c.moveTo(0,-.48)
   c.lineTo(.27,.1);c.lineTo(-.26+Math.sin(time)*.06,.1);c.fill()
   orb(0,-.39,.235,colors[i]);c.shadowBlur=0;orb(.02,-.37,.17,'#15232a')
   orb(-.048,-.38,.029,'white');orb(.088,-.38,.029,'white')
   if(i===id){
    c.fillStyle='white';c.beginPath();c.moveTo(0,-.7);c.lineTo(-.13,-.87);c.lineTo(.13,-.87);c.fill()
   }
  }))
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)requestAnimationFrame(frame)
 }
 frame(performance.now())
}
const paints=['#182033','#ff516e','#ffad22','#279968','#375eee','#ac52d2']
let redraw
function paper(artist){
 const canvas=$('#paper'),c=canvas.getContext('2d')
 let stroke
 function line([color,...coords]){
 c.beginPath();c.lineWidth=7;c.lineCap=c.lineJoin='round';c.strokeStyle=paints[color]
 for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
 c.stroke()
 }
 redraw=()=>{c.clearRect(0,0,1000,600);state.board.lines.forEach(line);if(stroke)line(stroke)}
 if(!artist)return
 function point(e){
 if(!stroke||stroke.length>=801)return
 let r=canvas.getBoundingClientRect()
 stroke.push(...[e.clientX-r.left,e.clientY-r.top].map(x=>Math.max(0,Math.min(1000,Math.round(x*1000/r.width)))))
 redraw()
 }
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);stroke=[ink];point(e)}
 canvas.onpointermove=point
 canvas.onpointerup=e=>{point(e);if(stroke)send('line',stroke);stroke=null}
}
const initial=new URLSearchParams(location.search).get('room')
home()
if(initial){if(read('rooms')[initial])connect(initial);else roomDialog(initial)}
