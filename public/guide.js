// Instructions depend on the visible seat. Nothing here reads a solution or a partner's hand.
const expeditionGuides=[
 ['Clear the whole grid or trigger the special finish.','Tap a switch. The outlined tiles flip together.'],
 ['Put the numbers in order, left to right, then top to bottom.','Select a tile to rearrange its group. Preview the change before committing.'],
 ['Reach the numbered flags in order. Never revisit a landing.','Move from the marker to a highlighted square.'],
 ['Park both craft on their matching A and B rings.','Choose an arrow and check where both craft will land.'],
 ['All players must vote for the same correct answer.','Read your private file aloud, compare the other file and select your answer.'],
 ['Rebuild the sequence from the two files after they disappear.','Read the digits in their original positions. Each player presses Ready.'],
 ['Make the current number equal the target. Only the last two digits count.','Pick one operation. The next player continues from your result.'],
 ['Hit the target using exactly the requested number of items.','Select one unused value. The order matters for some recipes.'],
 ['Place the full quota without breaking the spacing rule.','Place one piece in a highlighted square. Striped tiles are blocked.'],
 ['Cover every square before you run out of pieces.','Place an emitter. Crossed squares need coverage but cannot hold a piece.'],
 ['Reconstruct the word from the two private files.','Compare the files and enter one letter at a time. Reusing letters is allowed.'],
 ['Claim every free tile. Highest banked total after twelve matches wins.','Claim one empty square. Compare the score changes before choosing.']
]
const journeyGuides=[
 ['Reach the gold dock facing its arrow.','Turn or move forward. Compare your heading with the destination.'],
 ['Put A and B on the matching docks simultaneously.','Choose a traveller and a direction. Watch how the link affects the other traveller.'],
 ['Land on the gold star, matching the compass if shown.','Choose a thrust direction. The probe may slide beyond the first square.'],
 ['Make the board one colour before the changes run out.','Pick a different symbol to recolour the connected region.'],
 ['Match every stack to its target, reading bottom to top.','Pick a source and destination. The last letter in a stack is on top.'],
 ['Submit the complete decoded sequence in order.','Compare the files and choose one digit per turn.'],
 ['Copy the fixed pattern onto the editable half using the stated transformation.','Tap a free tile to switch it on or off. Gold tiles cannot change.'],
 ['Identify the one suspect who satisfies the reports.','Compare both private files before selecting a name.'],
 ['Find the square that fits every sensor reading.','Count from the numbered sensors. Tap the location, not the sensor.'],
 ['Jump over every target without getting stranded.','Choose a legal jump. You must land on an empty tile.'],
 ['Put all the items in the correct sequence.','Share both lists, then choose one unused item per turn.'],
 ['Match all four target levels.','Select the tank to pump from. The order wraps from D to A.'],
 ['Match all four populations. Values wrap between 0 and 9.','Choose the colony to change. D is immediately before A.'],
 ['Assign every parcel and match both totals.','Send the bracketed parcel left or right.'],
 ['Match all four target times on a twelve-hour dial.','Press a clock. A follows D, and 12 represents zero.'],
 ['Play the complete transformed score.','Read the score and press one piano key per turn.'],
 ['Clear all the matching pairs.','Reveal one card and remember its position. Your partner reveals the next one.'],
 ['Beat the automatic rival using the final-piece rule.','Choose how many to take. The rival responds after every choice.'],
 ['Survive all waves with fewer than three misses.','Pick a lane using the current threat. Lane 1 follows lane 5.'],
 ['Meet the win quota across nine rallies.','Play one unused card against the bracketed rival card.']
]
const originals=[
 ['Collect every player’s crystal, activate the plates together and gather at the portal.','Follow your colour on the radar. Walk onto the matching crystal.'],
 ['Find three traces each, compare notes and agree on the culprit.','Search the desks and centre table. Sweep the UV light and hold on a print.'],
 ['A partner must guess the drawing within twelve attempts.','The artist draws at the easel. Everyone else submits guesses in Studio.'],
 ['Power every tile from the upper-left junction.','Rotate a junction with your colour dot. Join the wire ends edge to edge.'],
 ['Reach the vault before three alarms go off.','Move one square horizontally or vertically. Each number counts traps in the surrounding 3×3 area.']
]
function instructions(g){
 if(g<5)return originals[g]
 if(g<101)return expeditionGuides[(g-5)>>3]
 if(g<201)return journeyGuides[Math.floor((g-101)/5)]
 if(g<storyStart)return ['Score more points than your opponent over seven rounds.',tables[g-201][1]]
 return ['Finish twelve chapters of four missions each. Your choices decide the ending.','One player sets the opening route. The other chooses the closing route. The lead alternates each chapter.']
}
function nextStep(s){
 const {game:g,id,board:b,players:p}=s
 if(s.phase==='failed')return s.note
 if(s.phase!=='play')return instructions(g)[1]
 if(g===0){
  if(!b.found[id])return 'Walk onto your own crystal. Its colour matches your player number.'
  if(!b.open)return 'One player on each gold plate at the same time. Stay there until the gate opens.'
  if(b.pos[id]!==b.exit)return 'Follow the white dot and enter the portal.'
  return 'Wait inside the portal for '+p.filter((_,j)=>b.pos[j]!==b.exit).join(', ')+'.'
 }
 if(g===1){
  if(!b.unlocked[id])return (3-b.discovered.length)+' traces left. Inspect the gold markers, then hold the UV light over each print.'
  if(!b.unlocked.every(Boolean))return 'Your search is complete. '+(s.local?'Pass the screen to the next detective.':'Wait for the other searches and share your notes in Party.')
  if(b.exhibits&&b.filed[id]==null)return 'Open Notebook. Compare the seal and ink, then file your exhibit.'
  if(s.note)return s.note
  if(s.votes[id])return 'You voted for '+s.votes[id]+'. Everyone must agree. '+(s.local?'Pass to the next detective.':'Compare votes in Suspects.')
  return 'Open Notebook → Suspects. Compare clues and vote for the same person.'
 }
 if(g===2)return b.artist===id?'Draw at the easel.'+(s.local?' Pass the screen when the sketch is ready.':''):'Open Studio to send your guess. '+(12-b.attempts)+' attempts left.'
 if(g===3)return 'Rotate tiles with your colour dot. '+(s.local?'Pass to switch colours.':'Start near the lit wires.')
 if(b.study)return b.ready.includes(id)?'Ready. Waiting for the other players.':'Remember your digits before pressing Ready. The gaps belong to your partner.'
 if(b.turn!=null&&b.turn!==id)return 'Waiting for P'+(b.turn+1)+' · '+p[b.turn]+'. '+(b.file?'Share your file while they choose.':s.bot?'Nova will move automatically.':'')
 if(g===4)return 'Move from the helmet to an adjacent square. Avoid marked alarms. Use the board to switch to Mark.'
 if(g>=201){
  const labels=b.choices.map(a=>a[1])
  if(!labels.length)return 'Waiting for the result.'
  if(b.k===0)return b.total>=21?'Stand to settle the hand.':'Hit draws a card. Stand ends your turn. Stay at 21 or below.'
  if(b.k===13)return 'Turn over a face-down card to find its matching rank.'
  if([5,12,20].includes(b.k))return labels.includes('Draw stock')?'Draw from the stock or take the top discard.':'Select a highlighted card to discard.'
  if(b.k===10&&b.bid[id]===null)return 'Bid how many tricks you expect to win.'
  if(b.k===22)return 'Choose a secret bid. Match the suit first, then check whether high or low wins.'
  if(b.k===23)return 'Choose a signed card below. Each action shows the resulting dial position.'
  if(labels.length===1)return 'Only legal action · '+labels[0]
  return ['','Match the top colour or number. Pick the new colour below for an ace.','Match rank or suit. Choose a suit below when playing an eight.','Ask for a rank from your own hand.','Take a hidden card by position.','','Draw first, then swap or flip a numbered spot.','Reveal the next two cards.','Follow suit if possible. Watch the face-up prize.','Avoid winning hearts and the queen of spades.','Follow suit if you can. Spades are trumps.','Start a suit with a seven or extend its open ends.','','','Choose a capture or placement from the list below.','Choose the card to trade and the one to receive.','Choose a trade below or keep your hand.','Predict the next rank or bank your streak.','Play a highlighted card or take the pile if blocked.','Follow suit and aim for three or four tricks.','','Check or raise. Match a raise or concede.'][b.k]||instructions(g)[1]
 }
 if(b.rescue?.beacons.length)return 'Land on every gold beacon, then dock before fuel runs out.'
 if(b.finish?.available)return 'Use '+b.finish.name+' to finish now, or keep playing for a blackout.'
 if(g<101&&b.f===2)return 'Move to a lit landing. Your next flag is '+(b.reached+1)+'.'
 if(g<101&&b.f===5)return 'Combine the files from memory. Enter digit '+(b.path.length+1)+' of '+b.limit+'.'
 if(g<101&&b.f===3&&b.k===2)return 'Move craft '+(b.path.length%2?'B':'A')+' using one arrow.'
 if(g>=101&&b.f===9)return 'Available jumps · '+b.legal.map(i=>b.options[i]).join('  ')
 if(b.file)return (s.bot?'Open Party for Nova’s file. ':'Share your file with your teammate. ')+instructions(g)[1]
 return instructions(g)[1]
}
function progressText(s){
 const {board:b,game:g,players}=s
 if(g===0)return b.found.filter(Boolean).length+'/'+players.length+' crystals · '+b.pos.filter(i=>i===b.exit).length+'/'+players.length+' at gate'
 if(g===1)return b.discovered.length+'/3 traces · '+Object.keys(s.votes).length+'/'+players.length+' votes'
 if(g===2)return b.lines.length+' strokes · '+(12-b.attempts)+' guesses left'
 if(g===3)return b.lit.length+'/'+b.tiles.length+' powered'
 if(g===4)return b.lives+' alarms left · '+b.revealed.length+' safe tiles'
 if(g>=201)return 'Round '+(s.level+1)+' of 7'
 if(b.rescue)return b.rescue.fuel+' fuel · '+b.rescue.beacons.length+' beacons left'
 const n=b.path.length,w=b.w
 if(g<101)switch(b.f){
  case 0:return b.tiles.filter(Boolean).length+' lights on'
  case 1:return b.tiles.filter((t,i)=>t===b.goal[i]).length+'/'+b.tiles.length+' in place'
  case 2:return b.reached+'/'+b.targets.length+' flags'
  case 3:return b.pos.filter((t,i)=>t===b.goal[i]).length+'/2 docked'
  case 4:return Object.keys(s.votes).length+'/'+players.length+' votes'
  case 5:if(b.study)return b.ready.length+'/'+players.length+' ready'
  case 10:return n+'/'+b.limit+' entered'
  case 6:return b.value+' → '+b.goal
  case 7:return n+'/'+b.limit+' chosen · '+b.value+' → '+b.goal
  case 8:return n+'/'+b.limit+' placed'
  case 9:return b.lit.length+'/'+(w*w)+' covered · '+(b.limit-n)+' left'
  case 11:return b.owners.filter(x=>x===-1).length+' tiles left'
 }
 switch(b.f){
  case 0:return ['North','East','South','West'][b.now[1]]+' · target '+['North','East','South','West'][b.goal[1]]
  case 1:return b.now.filter((t,i)=>t===b.goal[i]).length+'/2 docked'
  case 2:return 'Target row '+(1+Math.floor(b.goal[0]/w))+' · column '+(1+b.goal[0]%w)
  case 3:return (b.limit-n)+' changes left'
  case 4:case 11:case 12:case 14:return b.now.filter((t,i)=>JSON.stringify(t)===JSON.stringify(b.goal[i])).length+'/4 matched'
  case 5:case 10:case 15:return n+'/'+b.length+' entered'
  case 6:return b.fixed.length+' fixed squares · '+b.now.filter(Boolean).length+' lit'
  case 9:return b.targets.length+' targets left'
  case 13:return n+'/'+b.weights.length+' parcels'
  case 16:return b.found.length/2+'/'+b.cards.length/2+' pairs'
  case 17:return b.left+' remaining'
  case 18:return 'Wave '+(n+1)+'/'+b.count+' · '+(3-b.errors)+' lives'
  case 19:return b.wins+'/'+b.required+' wins · '+(9-n)+' cards'
  default:return b.errors+' misses'
 }
}

function introGuide(g){
 const [goal,move]=instructions(g)
 return `<div class="roundGuide"><strong>Goal</strong> ${esc(goal)}${g>=201&&g<storyStart?'':'<p><strong>First move</strong> '+esc(move)+'</p>'}</div>`
}
function howToPlay(){
 const s=state,g=s.game
 const controls=g>=201?'Select a highlighted card or a legal action below your hand.':document.body.classList.contains('roaming')?
 'Move with WASD or the stick. Drag to look around. Use E near an object or tap it. V switches the map. Q opens the interactive panel. Escape returns to the scene.':
 'Tap the board or use the controls beside it. Highlighted hints show one move on a solution route.'
 modal(`<section id="playGuide"><h2>${games[g][0]}</h2><p>${games[g][2]}</p>${introGuide(g)}
 ${s.phase==='play'?`<h3>Your next action</h3><p>${esc(nextStep(s))}</p><p>${controls}</p>
 <p>${s.local?'Use Pass when shown. Otherwise turns change automatically.':s.bot?'Nova takes its own turns. Check Party for shared clues.':'Use Party to compare clues with your teammates.'}</p>`:''}
 <button class="primary" onclick="dlg.close()">Got it</button></section>`)
}
function guideContent(s){
 const f=s.board.finish
 const offer=s.board.offerRescue
 return `<strong>${esc(progressText(s))}</strong><div>${esc(nextStep(s))}</div>${offer?`<button onclick="send('rescue')">Rescue run</button> Collect beacons with limited fuel.`:''}${f?`<div class="altWin">${f.name} · ${f.rule}</div>${f.available&&s.id===s.board.turn?`<button onclick="send('finish')">Finish · ${f.name}</button>`:''}`:''}`
}
function guideHUD(s,session){
 let box=$('#walkthrough')
 if(!box){
  box=document.createElement('div');box.id='walkthrough';box.className='roundGuide'
  $('.mission').append(box)
 }
 box.innerHTML=guideContent(s)
 const open=document.createElement('button')
 open.textContent=['Open map','Notebook','Studio'][s.game]||'Open board'
 open.onclick=()=>session.showTask()
 box.append(open)
 if($('#stage .tools button[onclick*="tip"]')){
  const hint=document.createElement('button')
  hint.textContent='Show move'
  hint.onclick=()=>{session.showTask();send('tip')}
  box.append(hint)
 }
}
function mountGuide(details,game,s){
 const {board:b,game:g}=s
 const box=document.createElement('div')
 box.className='roundGuide'
 box.innerHTML=guideContent(s)
 details.insertBefore(box,details.querySelector('.roster'))
 if(b.rescue)for(const i of b.rescue.beacons)game.querySelector('.board').children[i].classList.add('beaconTile')
 if(!b.preview)return
 const grid=game.querySelector('.board'),world=g>=101,f=b.f
 const affected=world?f===3:[0,1,9].includes(f)
 const moving=world?f<3:f===3
 const out=document.createElement('div')
 out.setAttribute('aria-live','polite')
 const toggle=document.createElement('button')
 toggle.type='button'
 let previewOnly=false
 function reset(){
  grid?.querySelectorAll('.forecast').forEach(e=>e.classList.remove('forecast'))
  out.textContent=previewOnly?'Tap to inspect. Switch back to Play to make a move.':'Hover or focus to preview a move.'
  toggle.textContent=previewOnly?'Back to play':'Preview only'
  toggle.setAttribute('aria-pressed',String(previewOnly))
 }
 toggle.onclick=()=>{previewOnly=!previewOnly;reset()}
 box.append(toggle,out);reset()
 for(const button of game.querySelectorAll('button[onclick]')){
  const match=button.getAttribute('onclick').match(/^send\('pick',(\d+)\)/)
  if(!match||button.disabled)continue
  const v=b.preview[Number(match[1])]
  if(v==null)continue
  if(affected&&!v.length||world&&!affected&&f!==13&&JSON.stringify(v)===JSON.stringify(b.now)){
   button.disabled=true;continue
  }
  function forecast(){
   reset()
   if(moving||affected){
    const cells=affected||world&&f===1||!world?v:[v[0]]
    for(const i of cells)grid?.children[i]?.classList.add('forecast')
    out.textContent=affected?cells.length+' affected tiles':cells.map((i,j)=>'AB'[j]+' → row '+(1+Math.floor(i/b.w))+', col '+(1+i%b.w)).join(' · ')+(world&&(f===0||f===2&&b.k===1)?' '+['↑','→','↓','←'][v[1]]:'')
   }else if(world)out.textContent='After move · '+v.map(t=>Array.isArray(t)?t.join('')||'–':t).join(' / ')
   else out.textContent=f===11?'Score change · '+(v>0?'+':'')+v:'Result · '+v
  }
  button.addEventListener('focus',forecast)
  button.addEventListener('pointerenter',forecast)
  button.addEventListener('pointerleave',()=>{if(!previewOnly)reset()})
  button.addEventListener('click',e=>{
   if(previewOnly){e.preventDefault();e.stopImmediatePropagation();forecast()}
  },true)
 }
}
