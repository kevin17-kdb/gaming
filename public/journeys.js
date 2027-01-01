function sheet(id,n){
 return `background-image:url(/atlas${id}.webp);background-size:510% 510%;background-position:${.25+(n%5)*24.87}% ${.25+(Math.floor(n/5)%5)*24.87}%`
}
function exhibitPanel(b,id){
 if(!b.exhibits||!b.unlocked.every(Boolean))return ''
 return `<div class="evidence"><b>Exhibit · ${b.item}</b><p>Share the seal and ink. Each investigator must file the same correct exhibit before the final vote.</p><div class="keys">${b.exhibits.map((v,i)=>`<button class="${b.filed[id]===i?'lit':''}" onclick="send('file',${i})">${v} ${b.filed[id]===i?'✓':''}</button>`).join('')}</div><small>Filed · ${Object.keys(b.filed).length} investigators</small></div>`
}
function journey(el,s,head){
 const {players,board:b,id,game}=s
 const {f,k,w,turn,path,options,now,goal}=b
 const active=id===turn&&!b.lost
 const di=['↑','→','↓','←']
 const rule=[
 'Match the gold dock and its heading. Start from the blue arrow. A striped tile is impassable.',
 'Move A and B into their matching gold docks. The labels above the pieces are the destinations.',
 'Reach the gold star.'+(k===1?' Match the target compass arrow as well as the star position. The current arrow shows where the up button sends you.':''),
 'Spread one colour over the entire board within the move budget.',
 'Recreate the manifest. Each pile reads from bottom to top, left to right.',
 'Compare private files A and B and enter one digit per turn.',
 'Gold cells are locked. Tap free tiles to switch them on or off until the design matches the rule.',
 'Compare the reports and select one suspect together.',
 'Compare sensor readings. Tap the hidden location. Sensors carry numbered labels.',
 'Move the helmet to defeat every dragon. Choose a valid jump direction.',
 'Share both sets of instructions and select one ingredient per turn, without repeats.',
 'Match the target quantities in all four tanks. Select a source. D feeds A.',
 'Match all four target counts. Population cycles from 9 to 0 and from 0 to 9. D sits before A.',
 'Assign each item in order to a side. Match both totals after the last item.',
 'Match four clocks on a 12-hour cycle. The next clock after D is A.',
 'Enter the new melody one note per turn. Complete the sequence to check it.',
 'Reveal one card per turn. Matched pairs stay open.',
 'The team shares one pile against an automatic rival. Choose how many to take.',
 'Three misses end a run. Choose a lane each wave. Lane 1 follows lane 5.',
 'Play each card once. The rival plays from left to right. Meet the win quota across nine rounds.'
 ][f]
 let panel='',board='',controls=''
 function key(x,title,off=false,cls=''){
  return `<button class="${cls} ${b.tip===x?'hint':''}" ${off||!active?'disabled':''} onclick="send('pick',${x})">${title}</button>`
 }
 const meter=(a,z)=>`<div class="readout"><span>Current <strong>${a}</strong></span><span>Target <strong>${z}</strong></span></div>`
 if(b.file)panel+=`<div class="file"><b>Your file · ${b.role}</b><div>${esc(b.file)}</div></div>`
 if(w){
  board=`<div class="board arcade journey" style="--w:${w}">${Array.from({length:w*w},(_,i)=>{
   if(f<3){
    if(b.walls.includes(i))return '<div class="ship rock"></div>'
    const token=f===1?['A','B'][now.indexOf(i)]:now[0]===i?(f===0?di[now[1]]:'◆'):''
    const dock=f===1?['A','B'][goal.indexOf(i)]:goal[0]===i?(f===0?di[goal[1]]:'★'):''
    return `<div class="ship ${dock?'dock':''}">${dock?'<small>'+dock+'</small>':''}${token||''}</div>`
   }
   if(f===3)return `<div class="ship hue${now[i]}">${options[now[i]]}</div>`
   if(f===6)return key(i,now[i]?'✦':'·',b.fixed.includes(i),b.fixed.includes(i)?'dock':now[i]?'lit':'')
   if(f===8)return key(i,b.sensors.includes(i)?b.sensors.indexOf(i)+1:'·',b.sensors.includes(i),b.sensors.includes(i)?'dock':'')
   if(f===9)return `<div class="ship">${i===b.pos?'◆':b.targets.includes(i)?'<strong>●</strong>':''}</div>`
  }).join('')}</div>`
 }
 if(f===2&&k===1)panel+=meter(di[now[1]],di[goal[1]])
 if(f===3)panel+=`<b>${b.limit-path.length} colour changes remaining</b>`
 if(f===4)panel+=now.map((v,i)=>`<div class="cargo"><b>${i+1}</b> ${meter(v.join(' ')||'—',goal[i].join(' ')||'—')}</div>`).join('')
 if([11,12,14].includes(f)){
  const show=v=>v.map((t,i)=>'ABCD'[i]+' '+(f===14&&!t?12:t)).join(' · ')
  panel+=meter(show(now),show(goal))
 }
 if(f===13)panel+=meter(b.totals.join(' / '),goal.join(' / '))+`<p>${b.weights.map((v,i)=>i===path.length?'<b>['+v+']</b>':i<path.length?'<s>'+v+'</s>':v).join(' · ')}</p>`
 if(f===15)panel+=`<p class="entry">${b.score}</p>`
 if(b.length)panel+=`<p class="entry">${Array.from({length:b.length},(_,i)=>options[path[i]]??'＿').join(' ')}</p>`
 if(f===16)panel+=`<b>${b.found.length/2} pairs found</b>`
 if(f===17)panel+=`<div class="meter">${b.left} left</div>`
 if(f===18){
  const v=b.wave.values
  panel+=`<p>Wave ${path.length+1} / ${b.count} · ${3-b.errors} lives</p><div class="entry">${k===0||k===2?v.join(' · '):'Launch lane '+v[0]+(k===4?' / wind +'+b.wave.wind:'')}</div>`
 }
 if(f===19)panel+=`<p>${b.wins} / ${b.required} wins needed</p><p class="entry">${b.rivals.map((v,i)=>i===path.length?'<b>['+v+']</b>':i<path.length?'<s>'+v+'</s>':v).join(' ')}</p>`
 if(![6,8].includes(f))controls=`<div class="keys ${f===16?'deck':''}">${options.map((v,i)=>{
   let off=(f===10||f===19)&&path.includes(i)||f===9&&!b.legal.includes(i)||f===17&&v>b.left||f===16&&(b.found.includes(i)||b.open.length===1&&b.open.includes(i))
   return key(i,f===16?b.cards[i]:v,off,f===3?'hue'+i:f===16&&b.found.includes(i)?'lit':'')
 }).join('')}</div>`
 el.innerHTML=head+`<h2>${games[game][1]}</h2><p>${games[game][2]} ${rule}</p>
 <div class="turn" style="--tone:${colors[turn]}">${id===turn?'Your turn':'P'+(turn+1)+' · '+esc(players[turn])+' to play'}</div>
 ${panel}${board}${controls}<p role="status">${esc(s.note)}</p>${turn===id?`<div class="tools"><button onclick="send('restart')">Restart stage</button>${b.lost||[5,7,8,10,15,16,18].includes(f)?'':`<button onclick="send('tip')">Show move</button>`}</div>`:''}`
}
