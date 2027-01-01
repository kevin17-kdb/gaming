function coverStyle(i){
 if(i>=201)return 'background:#101c20'
 if(i>=101)return sheet(Math.floor((i-101)/25),(i-101)%25)
 if(i<5)return 'background-image:url(/'+i+'.webp)'
 const v=i-5
 return `background-image:url(/set${v>>4}.webp);background-size:404% 404%;background-position:${.4+v%4*33.07}% ${.4+(v>>2)%4*33.07}%`
}
function cover(i,cls='mini'){if(i>=201)return salonCover(i,cls);return `<div class="${cls}" style="${coverStyle(i)}"></div>`}
function winners(s){
 const top=Math.max(...s.points)
 return s.players.map((v,i)=>s.points[i]===top?'P'+(i+1)+' '+esc(v):'').filter(Boolean).join(' & ')+' · '+top+' points'
}
function drawArcade(el,s,head){
 const {board:b,game:g,id,players:p}=s
 const {f,k,w,turn,tiles,path,options,limit}=b
 const active=turn===id&&!b.study
 const turnLabel=b.study?'Study your file':active?'Your turn':'Waiting for P'+(turn+1)+' · '+esc(p[turn])
 const intro=[
 'Turn every light off. Each lantern is a light that is on.',
 'Sort in reading order, starting at 1.',
 'Reach numbered flags in order without revisiting landings. Highlighted squares are legal moves.',
 'Bring A to the red dock and B to the blue dock. Rocks block movement.',
 'Share files A and B, then vote in turn. Everyone must agree.',
 'Memorise your digits. Once everyone is ready, combine both files from memory and enter one digit per turn.',
 'Match the target. Only the last two digits are kept, so −1 becomes 99.',
 'Choose exactly '+limit+' items, one per turn. Each item can be used once.',
 'Place '+limit+' pieces together. Striped tiles are blocked. Highlighted squares show legal placements.',
 'Cover all squares with at most '+limit+' pieces. Crosses need coverage but cannot hold pieces.',
 'Share the two files. Type the recovered word by choosing one letter per turn. Letters can repeat.',
 'Take turns claiming a free tile. Once the board fills, scores carry into the next match. Striped tiles are blocked. Highest total wins.'
 ]
 const status=`<div class="turn" style="--tone:${colors[turn]}">${turnLabel}</div>`
 let info='',play='',controls=''
 if([6,7].includes(f))info=`<div class="meter">${b.value} <span>→</span> ${b.goal}</div>`
 if(b.file)info+=`<div class="file"><b>Private file ${b.role}</b><div>${esc(b.file)}</div></div>`
 if(f===2)info=`<b>Flags ${b.reached} / ${b.targets.length}</b>`
 if(f===3)info=`<p>Last command · ${options[path.at(-1)]||'—'} ${k===2?' · Next '+(path.length%2?'B':'A'):''}</p>`
 if(f===8||f===9)info=`<b>Pieces ${path.length} / ${limit} ${f===9?' · Covered '+b.lit.length+' / '+w*w:''}</b>`
 if(f===11)info=`<div class="ranking">${p.map((v,j)=>`<span style="color:${colors[j]}">P${j+1} · ${b.scores[j]} pts (+${s.points[j]} banked)</span>`).join('')}</div>`
 if([5,7,10].includes(f)&&!b.study)info+=`<p class="entry">${Array.from({length:limit},(_,i)=>options[path[i]]??'＿').join(' ')}</p>`
 function btn(i,label,disabled=false,cls='',style=''){
  return `<button class="${cls} ${b.tip===i?'hint':''}" style="${style}" ${!active||disabled?'disabled':''} onclick="send('pick',${i})" aria-label="${i+1} · ${esc(label)}">${label}</button>`
 }
 if(w){
  const cells=Array.from({length:w*w},(_,i)=>{
   if(f===0)return btn(i,tiles[i]?'✦':'·',false,tiles[i]?'lamp':'')
   if(f===1)return btn(i,tiles[i]||' ',!tiles[i],b.goal[i]===tiles[i]?'lit':'')
   if(f===2){
    const flag=b.targets.indexOf(i),here=i===path.at(-1)
    let text=here?'◆':flag>=b.reached?'⚑'+(flag+1):path.includes(i)?'×':''
    if(k===4&&(!path.includes(i)||here))text+=(text?' · ':'')+tiles[i]
    if(k===7)text+=['●','▲','■'][tiles[i]]
    return btn(i,text,!b.legal.includes(i),here?'here':b.legal.includes(i)?'legal':path.includes(i)?'spent':'',k===7?'color:'+colors[tiles[i]]:'')
   }
   if(f===3){
    const a=b.pos[0]===i,c=b.pos[1]===i,goal=b.goal.indexOf(i)
    return `<div class="ship ${b.rocks.includes(i)?'rock':''}" style="--ring:${['#ff7777','#76ddff'][goal]||'transparent'}">${goal<0?'':'<small>'+('AB'[goal])+'</small>'}${a?'<strong>A</strong>':''}${c?'<em>B</em>':''}</div>`
   }
   if((f===8||f===11)&&b.rocks.includes(i))return '<div class="ship rock"></div>'
   if(f===8)return btn(i,path.includes(i)?'♟':'',!b.legal.includes(i),path.includes(i)?'lamp':b.legal.includes(i)?'legal':'spent')
   if(f===9)return btn(i,path.includes(i)?'✦':b.rocks.includes(i)?'×':'',path.includes(i)||b.rocks.includes(i),b.lit.includes(i)?'lit':'')
   const owner=b.owners[i]
   return btn(i,owner>=0?'P'+(owner+1):[4,7].includes(k)?tiles[i]:'·',owner>=0,owner>=0?'claimed':'',owner>=0?'--tone:'+colors[owner]:'')
  })
  play=`<div class="board arcade" style="--w:${w}">${cells.join('')}</div>`
 }
 if(b.study){
  play=`<button class="primary" ${b.ready.includes(id)?'disabled':''} onclick="send('ready')">Ready · ${b.ready.length} / ${p.length}</button>`
 }else if(options.length){
  play+=`<div class="keys">${options.map((v,i)=>btn(i,v+(f===4&&Object.values(s.votes).includes(i)?' · '+Object.values(s.votes).filter(t=>t===i).length:''),f===7&&path.includes(i),s.votes[id]===i?'lit':'')).join('')}</div>`
 }
 if(active&&f!==11)controls=`<div class="tools"><button onclick="send('restart')">Restart stage</button>${[4,5,10].includes(f)?'':`<button onclick="send('tip')">Show move</button>`}</div>`
 el.innerHTML=head+`<h2>${games[g][1]}</h2><p>${games[g][2]} ${intro[f]}</p>${status}${info}${play}<p role="status">${esc(s.note)}</p>${controls}`
}
