// Room HUD, real-time feedback and on-device party controls.
let sound,muted=false,lastTone=0,casePanel='search',caseKey='',lastSpot=-1
function tone(hz=440,length=.16){
 if(muted||!sound||sound.state!=='running')return
 const o=sound.createOscillator(),v=sound.createGain(),t=sound.currentTime
 o.frequency.value=hz;o.type='sine';v.gain.setValueAtTime(.001,t)
 v.gain.exponentialRampToValueAtTime(.06,t+.012)
 v.gain.exponentialRampToValueAtTime(.001,t+length)
 o.connect(v).connect(sound.destination);o.start(t);o.stop(t+length)
}
function activateAudio(){
 if(!window.AudioContext)return
 sound??=new AudioContext()
 if(sound.state==='suspended')sound.resume()
}
if(typeof window!=='undefined'){
 document.addEventListener('pointerdown',activateAudio,{once:true})
 document.addEventListener('keydown',e=>{
  if(!state||dlg.open||e.target.closest?.('input, select, textarea')||$('.handoff'))return
  if(e.key==='Escape'){document.body.classList.remove('talking');if(!document.body.classList.contains('roaming')&&state.game===1&&state.phase==='play')caseTab('search')}
  if(e.key.toLowerCase()==='c')chatPanel()
  if(!document.body.classList.contains('roaming')&&state.game===1&&state.phase==='play'&&casePanel==='search'&&/^[123]$/.test(e.key))inspectSpot(+e.key-1)
 })
}
function toggleSound(btn){activateAudio();muted=!muted;btn.textContent=muted?'Sound off':'Sound on';tone(620)}
function fullScreen(){
 if(document.fullscreenElement)document.exitFullscreen()
 else document.documentElement.requestFullscreen?.().catch(()=>notify('Fullscreen is unavailable here.'))
}
function leaveStage(){
 if(!document.body)return
 document.body.classList.remove('playing','talking','noir')
 if(document.fullscreenElement)document.exitFullscreen()
 caseKey=''
}
function toolbar(s){
 return `<div class="hud">
 <button class="exit" onclick="home()" aria-label="Leave game">${icon('left')} <span>Arcade</span></button>
 <strong>${games[s.run?storyStart+s.run.story:s.game][0]}</strong><span id="identity"></span>
 <div class="space"></div><button class="helpPlay" aria-label="How to play" onclick="howToPlay()">?<span> How to play</span></button><button onclick="toggleSound(this)">${muted?'Sound off':'Sound on'}</button>
 <button onclick="fullScreen()" aria-label="Fullscreen" title="Fullscreen" class="expand">⛶</button>
 ${s.local||s.bot?'':`<button onclick="invite()" title="Copy invite">${icon('join')} <span>${s.code}</span></button>`}
 <button id="talk" onclick="chatPanel()">${icon('people')} <span>Party</span></button></div>`
}
function chatPanel(){
 document.body.classList.toggle('talking')
 $('#talk').classList.remove('unread')
 if(document.body.classList.contains('talking'))$('#chat input').focus()
}
function privateTurn(s){
 return s.game>=201||[1,2,4].includes(s.game)||s.board.file||s.board.study||s.game>=37&&s.game<=52
}
function chooseEnvironment(g,b){
 if(g<5)return [0,7,6,1,3][g]
 return (g<101?[2,4,0,1,7,7,2,6,5,0,7,4]:[3,0,1,5,4,7,2,7,5,0,6,1,5,4,2,3,7,4,3,4])[b.f]??0
}
function sprite(n){
 return `<span class="piece" aria-hidden="true" style="background-position:${n%4*100/3}% ${Math.floor(n/4)*100/3}%"></span>`
}
function present(s,old){
 if(!document.body)return
 const {game:g,board:b,id,phase,players:p}=s,stage=$('#stage')
 const body=document.body,playing=phase==='play',noir=g===1&&playing
 body.classList.add('playing');body.classList.toggle('noir',noir)
 if(!old){
  window.scrollTo(0,0)
  $('aside').insertAdjacentHTML('afterbegin','<button class="close" onclick="chatPanel()">×</button>')
  $('.room').insertAdjacentHTML('afterbegin','<canvas id="atmosphere"></canvas>')
  particles($('#atmosphere'))
 }
 if(old&&s.chat.at(-1)?.[0]!==id&&JSON.stringify(old.chat)!==JSON.stringify(s.chat)&&!body.classList.contains('talking'))$('#talk').classList.add('unread')
 if(old&&(old.phase!==phase||old.id!==id)&&document.querySelector('#playGuide'))dlg.close()
 if(old&&old.game===g&&old.id===id&&old.phase===phase&&old.level===s.level&&old.moves===s.moves&&playing)return
 $('.hud strong').textContent=games[s.run?storyStart+s.run.story:g][0]
 if(s.bot)document.querySelector('.hud button[onclick="invite()"]')?.remove()
 const sameSeat=s.local&&playing&&[0,1,2,3].includes(g)
 $('#identity').innerHTML=`<span style="color:${colors[id]}">P${id+1} · ${esc(p[id])}</span>${sameSeat?`<button class="pass" onclick="send('pass',${(id+1)%p.length})">Pass to P${(id+1)%p.length+1} →</button>`:''}`
 stage.dataset.game=g;stage.dataset.phase=phase
 const env=g>=201?0:chooseEnvironment(g,b)
 $('.room').style.setProperty('--world','url(/env'+env+'.webp)')
 $('.room').style.setProperty('--accent',['#ffdd98','#92ebff','#ffca77','#ff96ac','#f6ce82','#86ffde','#ffca92','#f0ce91'][env])
 if(playing&&!noir&&g<201)decorate(stage,s,old)
 if(phase==='won'&&old?.phase!=='won'){
  setTimeout(()=>tone(659,.35),140);setTimeout(()=>tone(987,.65),300)
 }
 if(s.local&&playing&&privateTurn(s)&&(!old||old.id!==id||old.phase!=='play')){
  body.classList.remove('talking')
  const shield=document.createElement('dialog');shield.className='handoff'
  shield.innerHTML=`<b>Private turn</b><h2>Pass to player ${id+1}</h2><p>${esc(p[id])}, open your view when the screen is yours.</p><button class="primary">Show my view</button>`
  shield.oncancel=e=>e.preventDefault()
  shield.querySelector('button').onclick=()=>{shield.close();shield.remove()}
  body.append(shield);shield.showModal()
 }
}
function particles(canvas){
 if(!canvas||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const c=canvas.getContext('2d'),pts=Array.from({length:85},()=>[Math.random(),Math.random(),Math.random()])
 let last=0
 function frame(t){
  if(!canvas.isConnected)return
  requestAnimationFrame(frame)
  if(document.body.classList.contains('roaming'))return
  if(t-last<36)return
  last=t
  if(canvas.width!==canvas.clientWidth||canvas.height!==canvas.clientHeight){canvas.width=canvas.clientWidth;canvas.height=canvas.clientHeight}
  const w=canvas.width,h=canvas.height
  c.clearRect(0,0,w,h)
  for(const [x,y,z] of pts){
   c.fillStyle='rgba(255,222,160,'+(.27+.24*Math.sin(t*.001+z*20))+')'
   c.beginPath();c.arc(x*w+Math.sin(t*.0003+y*8)*22,(1+y-(t*(z+1)*.000022)%1)%1*h,.4+z*1.55,0,7);c.fill()
  }
 }
 frame(0)
}
function caseTab(tab){
 if(globalThis.roam?.is3D()&&tab==="search"){globalThis.roam.panel(false);return}
 casePanel=tab;lastSpot=-1;investigateScene($('#stage'),state)
}
async function inspectSpot(i){
 const here=state
 if(here?.game!==1||here.phase!=='play')return
 lastSpot=i
 if(!here.board.discovered.includes(i))await send('inspect',i)
 else investigateScene($('#stage'),here)
 tone(294,.45)
}
function caseArt(n){
 if(n===0)return 'background-image:url(/suite.webp)'
 return n<8?'background-image:url(/'+[5,6,6,7,7,5,8,8][n]+'.webp)':sheet(4,n-7)
}
function investigateScene(el,s){
 const {board:b,id,level:l,code,players:p}=s
 const identity=code+'-'+l+'-'+id
 if(caseKey!==identity){caseKey=identity;casePanel='search';lastSpot=-1}
 const done=b.unlocked[id],all=b.unlocked.every(Boolean)
 const coords=l===0?[[15,59],[89,49],[53,81]]:[[19,55],[76,41],[55,68]]
 const labels=l===0?['Sealed letter','Silk scarf','Violin case']:['Witness trace','Scene record',b.item||'Incident report']
 const visible=b.discovered||[],selected=visible.indexOf(lastSpot)
 const scene=caseArt(l)
 const clues=done?b.clues:b.findings
 let focus=''
 if(casePanel==='search'){
  focus=`<div class="location" style="${scene}">
   <div class="film"></div>
   <div class="brief"><b>Case ${String(l+1).padStart(2,'0')} / 32</b><h1>${b.story[0]}</h1><p>${b.story[1]}</p></div>
   ${coords.map(([x,y],i)=>`<button class="spot ${visible.includes(i)||done?'found':''}" style="left:${x}%;top:${y}%" onclick="inspectSpot(${i})" aria-label="Inspect ${labels[i]}"><span>${visible.includes(i)||done?'✓':'+'}</span><small>${labels[i]}</small></button>`).join('')}
   ${selected>=0?`<div class="discovery"><button class="close" onclick="caseTab('search')">×</button>
   <div class="loupe" style="${scene};${l<8?'background-size:420% auto;background-position:'+coords[lastSpot].join('% ')+'%':''}"></div>
   <div><b>${labels[lastSpot]}</b><p>${b.findings[selected]}</p><button onclick="caseTab('${done?'notes':'search'}')">${done?'Open notebook':'Keep searching'} →</button></div></div>`:''}
  </div>`
 }else if(casePanel==='notes'){
  focus=`<section class="casebook"><b>Detective ${id+1} · Private notebook</b><h2>${b.story[2]}</h2>
   ${clues.length?clues.map(v=>`<p>${v}</p>`).join(''):'<p>Search the scene for evidence first.</p>'}
   <p>${all?'Compare notes and agree on a suspect.':'Waiting for '+b.unlocked.flatMap((v,i)=>v?[]:['P'+(i+1)]).join(', ')+' to finish searching.'}</p>
   ${exhibitPanel(b,id)}
   <button class="primary" onclick="caseTab('${all?'suspects':'search'}')">${all?'View suspects':'Back to scene'} →</button></section>`
 }else{
  focus=`<section class="lineup"><b>Case ${l+1} · Identification</b><h2>${b.story[2]}</h2>
  <p>${!all?'Every player must finish searching.':b.exhibits&&b.filed[id]===undefined?'File your exhibit in the notebook.':'Choose a portrait. Your team must agree.'}</p>
  <div class="portraits">${b.people.map(([name,...facts],i)=>{
   const j=(i+l*3)%16,votes=Object.values(s.votes).filter(v=>v===name).length
   return `<button class="mug ${s.votes[id]===name?'accused':''}" ${!all||b.exhibits&&b.filed[id]===undefined?'disabled':''} onclick="send('vote','${name}')"><span style="background-position:${j%4*100/3}% ${Math.floor(j/4)*100/3}%"></span><strong>${name} ${votes?'· '+votes+' ✓':''}</strong><small>${facts.join(' · ')}</small></button>`
  }).join('')}</div><p class="verdict">${esc(s.note)}</p></section>`
 }
 el.innerHTML=`<div class="investigation">${focus}</div><div class="caseDock">
 <div><b>${done?'Scene secured':'Find the evidence'}</b><small>${done?'Compare notes with your partner':(3-visible.length)+' traces left · inspect the glowing markers'}</small></div>
 ${['search','notes','suspects'].map((v,i)=>`<button class="${casePanel===v?'chosen':''}" onclick="caseTab('${v}')">${['Scene','Notebook','Suspects'][i]}</button>`).join('')}</div>`
}
function decorate(el,s,old){
 const {game:g,board:b}=s
 if(g===2&&old?.phase==='play'&&old.id===s.id&&old.level===s.level&&el.querySelector('.objective')){
  el.querySelector('.objective .roundGuide').innerHTML=guideContent(s)
  return
 }
 const grid=el.querySelector('.board'),keys=el.querySelector('.keys')
 const details=document.createElement('section')
 details.className='objective'
 const top=el.querySelector(':scope > b')
 const title=el.querySelector(':scope > h2')
 const rules=el.querySelector(':scope > p:not(.entry,[role])')
 const turn=el.querySelector('.turn')
 if(top)details.append(top)
 if(title)details.append(title)
 if(turn)details.append(turn)
 if(rules)details.append(rules)
 if(g===0&&el.querySelector('p'))details.append(el.querySelector('p'))
 if(g===4&&el.querySelector('button.outline'))details.append(el.querySelector('button.outline'))
 if(s.players.length>1&&g!==2)details.insertAdjacentHTML('beforeend',`<div class="roster">${s.players.map((v,i)=>`<span style="--tone:${colors[i]}">${i+1} · ${esc(v)} ${s.id===i?'(you)':''} ${b.found?.[i]?'✓':''}</span>`).join('')}</div>`)
 const game=document.createElement('section')
 game.className='tabletop'
 game.append(...Array.from(el.childNodes))
 el.append(details,game)
 if(grid){
  const family=g>=101?'w'+b.f:g>=5?'a'+b.f:'base'+g
  grid.dataset.family=family
  const cells=[...grid.children]
  for(const [i,cell] of cells.entries()){
   let n=-1,replace=false
   const text=cell.textContent.trim()
   if(cell.classList.contains('rock'))n=10
   if(family==='a0'&&b.tiles[i]){n=5;replace=true}
   if(family==='a2'&&i===b.path.at(-1)&&b.k!==7&&b.k!==4){n=8;replace=true}
   if(family==='a3'&&b.pos.includes(i))n=b.pos[0]===i?8:9
   if(family==='a8'&&b.path.includes(i)){n=12;replace=true}
   if(family==='a9'&&b.path.includes(i)){n=5;replace=true}
   if(family==='a11'&&b.owners[i]>=0)n=[0,1,3,2][b.owners[i]]
   if(family==='w0'&&i===b.now[0]){n=8;cell.style.setProperty('--spin',b.now[1]*90+'deg');replace=true}
   if(family==='w1'&&b.now.includes(i))n=b.now[0]===i?8:9
   if(family==='w2'&&i===b.now[0]){n=11;replace=true}
   if(family==='w3'){n=b.now[i];replace=true}
   if(family==='w6'&&b.now[i]){n=cell.classList.contains('dock')?3:1;replace=true}
   if(family==='w9'&&(b.pos===i||b.targets.includes(i))){n=b.pos===i?14:15;replace=true}
   if(g===4&&(b.pos===i||i===cells.length-1)){n=i===b.pos?14:6;replace=true}
   if(n>=0){
    if(replace){
     cell.setAttribute('aria-label',text+' · '+(i+1))
     for(const node of [...cell.childNodes])if(node.nodeName!=='SMALL')node.remove()
    }
    let piece=sprite(n)
    if(family==='a3'&&n!==10)piece=artPiece('fleet',b.k*2+b.pos.indexOf(i))
    if(family==='w0'&&n===8)piece=artPiece('fleet',[16,16,17,18,19][b.k])
    if(family==='w1'&&n!==10)piece=artPiece('fleet',20+b.k)
    cell.insertAdjacentHTML('afterbegin',piece)
    if(!replace&&text)cell.classList.add('token')
   }
   if(g===3)cell.setAttribute('aria-label','Rotate junction '+(i+1)+' · player '+(i%s.players.length+1))
  }
 }
 if(grid)movePieces(grid,old,s)
 if(keys){
  if(g>=101&&[10,11,12,14,15].includes(b.f)){
   const index={10:5,11:10,12:0,14:15,15:20}[b.f]+b.k
   details.insertAdjacentHTML('afterbegin','<div class="badgeArt">'+artPiece('workshop',index)+'</div>')
  }
  if(g>=101&&b.f===3)[...keys.children].forEach((v,i)=>v.insertAdjacentHTML('afterbegin',sprite(i)))
  if(g>=101&&b.f===16)[...keys.children].forEach((v,i)=>{if(b.cards[i]==='?'){v.innerHTML=sprite(7);v.setAttribute('aria-label','Reveal card '+(i+1))}})
  if(g>=101&&[11,12,14].includes(b.f))instruments(s,keys)
  if(g>=101&&b.f===19)keys.classList.add('hand')
  if(g>=101&&b.f===15)keys.classList.add('piano')
  if(g>=101&&b.f===17)keys.insertAdjacentHTML('beforebegin',`<div class="hoard">${Array.from({length:b.left},(_,i)=>sprite((b.k+i)%4)).join('')}</div>`)
  if(g>=101&&b.f===18){
   const v=b.wave.values
   keys.classList.add('lanes')
   ;[...keys.children].forEach((button,i)=>button.insertAdjacentHTML('afterbegin',`<span class="wave" style="--height:${v[i]*16+12}%">${sprite(b.k===1?15:8)}</span>`))
  }
  if(g>=5&&g<101&&[4,7,10].includes(b.f)||g>=101&&[7,10].includes(b.f))keys.classList.add('hand')
 }
 if(g===0)mazeControls(b,s.id)
 if(g===2){
  const canvas=$('#paper')
  if(b.artist===s.id){
   game.querySelectorAll('.circle').forEach((v,i)=>{
    v.classList.toggle('brushOn',ink===i)
    v.addEventListener('click',()=>game.querySelectorAll('.circle').forEach((t,j)=>t.classList.toggle('brushOn',j===i)))
   })
  }
 }
 mountGuide(details,game,s)
}
function instruments(s,keys){
 const {now,goal,f}=s.board
 const cap=f===14?12:f===12?10:now.reduce((a,b)=>a+b)
 keys.classList.add('dials')
 Array.from(keys.children).forEach((key,i)=>{
  const v=now[i],target=goal[i]
  key.insertAdjacentHTML('afterbegin',f===14?
   `<span class="clock"><span style="transform:rotate(${30*target}deg)"></span><span style="transform:rotate(${30*v}deg)"></span></span>`:
   `<span class="glass"><span style="height:${100*v/cap}%"></span><strong style="bottom:${target*100/cap}%"></strong></span>`)
 })
}
function mazeControls(b,id){
 const cv=$('#maze')
 cv.onpointerdown=e=>{
  const r=cv.getBoundingClientRect(),dx=(e.clientX-r.left)*860/r.width-430,dy=(e.clientY-r.top)*720/r.height-28
  const unit=680/b.w,x=Math.floor((dx/.588+dy/.479)/(2*unit)),y=Math.floor((dy/.479-dx/.588)/(2*unit))
  if(x<0||y<0||x>=b.w||y>=b.w)return
  const dest=y*b.w+x,pos=b.pos[id]
  if(!b.map[dest])return notify('Tap a raised path tile.')
  const queue=[pos],from=new Map([[pos,null]])
  for(const v of queue){
   if(v===dest)break
   for(const step of [-1,1,-b.w,b.w])if(b.map[v+step]&&!from.has(v+step)){from.set(v+step,v);queue.push(v+step)}
  }
  if(!from.has(dest))return
  const route=[]
  for(let v=dest;v!==pos;v=from.get(v))route.unshift(v-from.get(v))
  if(route.length)send('walk',route)
 }
}
function artPiece(atlas,num){
 return `<span class="piece" aria-hidden="true" style="background-image:url(/${atlas}.webp);background-size:506% 506%;background-position:${num%5*25}% ${Math.floor(num/5)*25}%"></span>`
}
function movePieces(grid,old,s){
 if(!old||old.game!==s.game||old.level!==s.level||old.phase!=='play'||matchMedia('(prefers-reduced-motion: reduce)').matches)return
 const b=s.board,prior=old.board,w=b.w
 function slide(from,to){
  if(!Number.isInteger(from)||!Number.isInteger(to)||from===to)return
  const el=grid.children[to]?.querySelector('.piece')
  if(!el)return
  const x=(from%w-to%w)*(grid.children[0].offsetWidth+3)
  const y=(Math.floor(from/w)-Math.floor(to/w))*(grid.children[0].offsetHeight+3)
  el.parentElement.style.zIndex='3'
  const anim=el.animate([{transform:`translate(${x}px,${y}px) rotate(var(--spin,0deg))`},{transform:'translate(0,0) rotate(var(--spin,0deg))'}],{duration:280,easing:'ease-out'})
  anim.onfinish=()=>{el.parentElement.style.zIndex=''}
 }
 if(s.game===4||s.game>=101&&b.f===9)slide(prior.pos,b.pos)
 if(s.game>=5&&s.game<101&&b.f===3)b.pos.forEach((v,i)=>slide(prior.pos[i],v))
 if(s.game>=101&&b.f<=2){
  slide(prior.now[0],b.now[0])
  if(b.f===1)slide(prior.now[1],b.now[1])
 }
 if(s.game===3){
  b.tiles.forEach((v,i)=>{
   if(v!==prior.tiles[i])grid.children[i].querySelector('svg').animate([{transform:'rotate(-90deg)'},{transform:'rotate(0deg)'}],170)
  })
 }
}
