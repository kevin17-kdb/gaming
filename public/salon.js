function salonCover(i,cls){
 if(i>=storyStart)return `<div class="${cls} novel" style="background-image:linear-gradient(0deg,#030818ce,transparent),url(/${[6,3,0][i-storyStart]}.webp)"><em>VOLUME 0${i-storyStart+1}</em></div>`
 const k=i-201
 return `<div class="${cls} tableCover" style="--h:${[159,257,193,208,342,162,116,10,234,356,231,35,200,270,5,179,345,12,212,25,183,20,287,224][k]}"><i>${'A823Q754J9K7A363JQ2K56KQ'[k]}${'♠♥♦♣'[k%4]}</i><i>${'K745J982AQ3K464Q97A3785A'[k]}${'♥♠♣♦'[k%4]}</i></div>`
}
function storyPanel(el,s){
 const r=s.run,[name,desc,left,right,chapters,endings]=serials[r.story]
 const over=s.phase==='end'
 const [title,line,a,b]=chapters[Math.min(11,r.chapter)]
 const prior=r.history.at(-1),lead=r.plan.length===0
 el.innerHTML=`<div class="novelPanel" style="--image:url(/${[6,3,0][r.story]}.webp)">
 <section><small>${name}　/　${over?'EPILOGUE':'CHAPTER '+(r.chapter+1)+' OF 12'}</small>
 <h1>${over?[left,right][r.ending]:title}</h1><p>${over?endings[r.ending]:line}</p>
 ${prior&&!over?'<p class="faint">Last chapter　·　'+aftershocks[r.story][r.chapter-1][prior[1]]+'</p>':''}
 ${over?'<button class="primary" onclick="home()">Return to arcade</button>':`<b>${lead?'Opening route · P'+(s.board.turn+1):'First choice · '+[a,b][r.plan[0]]+'　/　P'+(s.board.turn+1)+' chooses the final route'}</b>
 <p class="faint">${lead?'Your route sets the first two missions.':'Back your partner or change course for the last two missions.'}</p>
 ${[a,b].map((v,i)=>`<button class="route" ${s.id===s.board.turn?'':'disabled'} onclick="send('choose',${i})">${v}<small>${[left,right][i]}</small></button>`).join('')}`}
 </section></div>`
}
function renderTable(el,s){
 const {id,board:b,phase,players,level,points}=s
 const live=phase==='play',mine=b.turn===id,k=b.k
 const [name,rules]=tables[k],symbols='♠♥♦♣',palette=['#234167','#b83a4c','#de8536','#12756d']
 const command=(x,label,cls='')=>`<button class="${cls}" onclick="send('card','${x}')">${label}</button>`
 const card=(c,action='',tag='')=>{
  const suit=Math.floor(c/13),pip=symbols[suit],rank=c%13===9?'10':'A23456789TJQK'[c%13]
  const hidden=c===-1||c==null
  const n=c%13+1
  const marks=n<2||n>10||k===1?'<i>'+pip+'</i>':'<em class="pips">'+Array.from({length:n},(_,i)=>'<u style="left:'+(i===n-1&&n%2?50:i%2?70:30)+'%;top:'+(i===n-1&&n%2?50:Math.floor(n/2)===1?50:22+56*Math.floor(i/2)/(Math.floor(n/2)-1))+'%">'+pip+'</u>').join('')+'</em>'
  const face=hidden?'':`<span>${rank}</span>${marks}<span>${rank}</span>`
  const design=`<span class="pasteboard ${hidden?'back':''} ${k===1&&!hidden?'prism':''}" style="--ink:${palette[suit]||'#10334b'}">${face}${tag?'<small>'+tag+'</small>':''}</span>`
  return c===null?'<span class="vacant"></span>':action?command(action,design,'dealCard'):design
 }
 const valid=new Set(b.choices.map(([x])=>x)),direct=[1,2,5,8,9,10,11,12,18,19,20,22].includes(k)&&!(k===10&&b.bid[id]===null)
 const row=b.row.map((c,i)=>card(c,k===13&&valid.has(String(i))?String(i):'',k===13?i+1:'')).join('')
 const hand=b.hand.map((c,i)=>card(c,direct&&valid.has(String(c))?String(c):'',k===6?i+1:'')).join('')
 const title=live?(mine?'Your move':esc(players[1-id])+' is playing'):'Round complete'
 const buttons=b.choices.filter(([x])=>k!==13&&(!direct||!b.hand.some(c=>String(c)===x)))
 const status=[k===22?(b.row[0]<13||b.row[0]>=39?'Low wins · suit first':'High wins · suit first'):'',k===0?'Dealer stands on 17':'',k===13?'Find pairs':'',b.trump>=0?(k===1||k===2?'Active ':'Trump ')+symbols[b.trump]:'',k===10?'Bids '+b.bid.map(n=>n??'–').join(' / '):'',k===23?'Dial '+b.bank+' / 25':b.bank?'At stake '+b.bank:'',b.stock&&![13,19,9,10,16].includes(k)?b.stock+' left':'',b.last.length?'Last '+b.last.map(c=>'A23456789TJQK'[c%13]+symbols[Math.floor(c/13)]).join(' '):''].filter(Boolean)
 el.innerHTML=`<section class="salon">
 <header><div><small>TABLE ${String(k+1).padStart(2,'0')}　 /　 ROUND ${level+1} OF 7</small><h2>${name}</h2></div>
 <div class="tally">${players.map((p,i)=>`<span>${esc(p)} <strong>${points[i]}</strong></span>`).join('')}</div>
 <button class="outline" onclick="showRules()">Rules</button></header>
 <div class="felt">
 <div class="opponent"><small>${esc(players[1-id])}　·　${b.other.length} cards</small><div class="row">${b.other.map(c=>card(c)).join('')}</div></div>
 <div class="river">${k===0?'<small>Dealer</small>':''}<div class="row ${k===13?'memory':''}">${b.dealer?b.dealer.map(c=>card(c)).join(''):''}${b.top!=null?card(b.top):''}${b.drawn!=null?card(b.drawn):''}${b.prize!=null?card(b.prize):''}${row}${k===7?b.last.map(c=>card(c)).join(''):''}</div>
 <small>${status.join('　·　')}</small></div>
 <div class="mine"><b>${title}${b.total!=null?'　·　'+b.total:''}</b>
 <div class="row ${k===6?'golf':''}">${hand}</div></div></div>
 <section class="decisions"><div class="tableNote">${esc(s.note)||(!live?'':mine?(direct?'Play a highlighted card or choose an action.':k===13?'Turn over a card.':rules):'Waiting for your partner…')}${live&&[3,7,8,9,10,13,14,17,19,22,23].includes(k)?'　·　Round '+b.score.join(' / '):''}</div>
 <div class="moves">${live?buttons.map(([x,v])=>command(x,v)).join(''):id===0?`<button onclick="send('next')">${level===6?'Series result':'Deal next round'} →</button>`:'Waiting for the host'}</div></section></section>`
}
function showRules(){
 const [title,rules]=tables[state.board.k]
 modal(`<h2>${title}</h2><p>${rules}</p><p>Seven rounds. ${[0,21].includes(state.board.k)?'Scores accumulate each round.':'Win for two series points, draw for one.'} No real money or bets.</p><button class="primary" onclick="dlg.close()">Back to table</button>`)
}
