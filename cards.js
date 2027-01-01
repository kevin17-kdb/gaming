import {randomInt} from 'node:crypto'
import './public/tables.js'
export const tableLengths=tables.map(()=>7)
const rank=c=>c%13+1,suit=c=>Math.floor(c/13),high=c=>rank(c)===1?14:rank(c)
const names='A23456789TJQK',suits='♠♥♦♣'
const face=c=>names[c%13]+suits[suit(c)]
const range=n=>Array.from({length:n},(_,i)=>i)
function shuffle(a){
 for(let i=a.length-1;i>0;i--){const j=randomInt(i+1);[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const sum=a=>a.reduce((x,y)=>x+y,0)
const value=c=>Math.min(rank(c),10)
export function blackjack(a){
 const n=sum(a.map(value));return n<=11&&a.some(c=>rank(c)===1)?n+10:n
}
function thirty(a){
 if(new Set(a.map(rank)).size===1)return 30.5
 return Math.max(...range(4).map(i=>sum(a.filter(c=>suit(c)===i).map(c=>rank(c)===1?11:value(c)))))
}
function golf(a){
 const v=c=>rank(c)===13?0:rank(c)===2?-2:value(c)
 return sum(range(3).map(i=>rank(a[i])===rank(a[i+3])?0:v(a[i])+v(a[i+3])))
}
export function deadwood(a){
 const memo=new Map()
 function best(mask){
  if(memo.has(mask))return memo.get(mask)
  const hand=a.filter((_,i)=>mask>>i&1)
  let cost=sum(hand.map(value))
  for(let m=mask;m;m=(m-1)&mask){
   const set=a.filter((_,i)=>m>>i&1)
   if(set.length<3)continue
   if(set.every(c=>rank(c)===rank(set[0]))||set.every(c=>suit(c)===suit(set[0]))&&Math.max(...set.map(rank))-Math.min(...set.map(rank))===set.length-1)cost=Math.min(cost,best(mask^m))
  }
  memo.set(mask,cost);return cost
 }
 return best((1<<a.length)-1)
}
export function poker(a){
 const r=a.map(high).sort((x,y)=>y-x),counts=r.map(n=>r.filter(i=>i===n).length)
 const order=[...new Set(r)].sort((x,y)=>counts[r.indexOf(y)]-counts[r.indexOf(x)]||y-x)
 const flush=a.every(c=>suit(c)===suit(a[0]))
 const straight=order.length===5&&(r[0]-r[4]===4?r[0]:r.join()==='14,5,4,3,2'?5:0)
 const n=Math.max(...counts),pair=counts.filter(c=>c===2).length
 const category=flush&&straight?8:n===4?7:n===3&&pair?6:flush?5:straight?4:n===3?3:pair===4?2:pair?1:0
 return [category,...range(5).map(i=>straight?(i?0:straight):order[i]||0)].reduce((p,v)=>p*15+v,0)
}
function rummy(hand){
 // Enumerate potential melds by rank and suited runs, then search disjoint subsets.
 const melds=[]
 for(let r=1;r<=13;r++){
  const ids=hand.flatMap((c,i)=>rank(c)===r?[i]:[])
  if(ids.length>=3){
   const m=sum(ids.map(i=>1<<i))
   melds.push([m,0])
   if(ids.length===4)for(const bit of ids)melds.push([m^(1<<bit),0])
  }
 }
 for(const c of hand){
  let m=1<<hand.indexOf(c)
  for(let t=c+1;suit(t)===suit(c)&&hand.includes(t);t++){
   m|=1<<hand.indexOf(t)
   if(t>=c+2)melds.push([m,1])
  }
 }
 const cache=new Map()
 function search(mask,runs){
  if(!mask)return runs>=2?0:1
  const key=mask*8+runs
  if(cache.has(key))return cache.get(key)
  const bit=mask&-mask
  let best=value(hand[Math.log2(bit)])+search(mask^bit,runs)
  for(const [m,d] of melds)if((m&bit)&&(mask&m)===m)best=Math.min(best,search(mask^m,runs+d))
  cache.set(key,best);return best
 }
 return search((1<<hand.length)-1,0)
}
function holdem(hand){
 let best=0
 for(let i=0;i<6;i++)for(let j=i+1;j<7;j++)best=Math.max(best,poker(hand.filter((_,index)=>index!==i&&index!==j)))
 return best
}
const italian=c=>rank(c)>10?rank(c)-3:rank(c)
function takes(c,row){
 const n=italian(c),same=row.filter(j=>italian(j)===n)
 if(same.length)return same.map(j=>[j])
 const sets=[]
 function visit(i,left,a){
  if(!left){sets.push(a);return}
  for(let k=i;k<row.length;k++)if(italian(row[k])<=left)visit(k+1,left-italian(row[k]),[...a,row[k]])
 }
 visit(0,n,[]);return sets.length?sets:[[]]
}
function clean(b,i){
 const h=b.hands[i],count=b.k===3?4:2
 for(let r=1;r<=13;r++)while(h.filter(c=>rank(c)===r).length>=count){
  for(let j=0;j<count;j++)h.splice(h.findIndex(c=>rank(c)===r),1)
  b.score[i]++
 }
 if(b.k===4)shuffle(h)
}
export function deal(s){
 const k=s.game-201,stock=shuffle(range(52).filter(c=>k===4?c!==50:k===14?![8,9,10].includes(rank(c)):true))
 const b=s.board={k,stock,turn:s.level%2,hands:[[],[]],row:[],pile:[],score:[0,0],bid:[null,null],captures:[[],[]],open:[],revealed:[[],[]],trump:-1,last:[],bank:0}
 s.points??=[0,0]
 const size=[2,7,7,7,25,7,6,26,13,13,13,26,3,0,3,4,5,0,3,7,13,2,9,10][k]
 for(const h of b.hands)h.push(...stock.splice(0,size))
 if(k===21)b.bank=1
 if(k===22)b.row=[stock.pop()]
 if(k===0)b.dealer=stock.splice(0,2)
 if([1,2,5,12,17,20].includes(k)){b.pile.push(stock.pop());b.trump=suit(b.pile[0])}
 if(k===4)b.hands[0].push(stock.pop())
 if(k===3||k===4){clean(b,0);clean(b,1);if(b.hands.some(h=>!h.length))return deal(s)}
 if(k===6)b.revealed=[[0,5],[0,5]]
 if(k===8||k===19)b.trump=suit(stock.at(-1))
 if(k===10)b.trump=0
 if(k===13)b.row=shuffle(range(12).flatMap(i=>[i,i+13]))
 if(k===14||k===15)b.row=stock.splice(0,4)
}
const tricks=[8,9,10,19]
function legal(b){
 const {turn:i,k,hands,stock,pile,row,trump}=b,h=hands[i],top=pile.at(-1),a=[]
 const add=(key,label)=>a.push([String(key),label])
 const play=(c)=>add(c,face(c))
 if(k===0){if(blackjack(h)<21)add('hit','Hit');add('stay','Stand')}
 else if(k===1||k===2){
  for(const c of h)if(rank(c)===(k===1?1:8))range(4).forEach(j=>add(c+'@'+j,face(c)+' → '+suits[j]))
  else if(rank(c)===rank(top)||suit(c)===trump)play(c)
  if(!a.length)add('draw',stock.length?'Draw one':'Pass')
 }else if(k===3){
  for(const r of new Set(h.map(rank)))add(r,'Ask for '+names[r-1])
 }else if(k===4)hands[1-i].forEach((_,j)=>add(j,'Take '+(j+1)))
 else if(k===5||k===12||k===20){
  if(h.length===(k===5?7:k===20?13:3)){
   add('pack','Draw stock');add('pile','Take '+face(top))
   if(k===12&&b.knock==null)add('knock','Knock')
  }else h.filter(c=>c!==b.taken).forEach(play)
 }else if(k===6){
  if(b.drawn==null)add('pack','Draw stock')
  else h.forEach((_,j)=>{add(j,'Swap '+(j+1));if(!b.revealed[i].includes(j))add('f'+j,'Flip '+(j+1))})
 }else if(k===7)add('flip','Reveal both')
 else if(k===10&&b.bid[i]===null)range(13).forEach(n=>add(n+1,'Bid '+(n+1)))
 else if(tricks.includes(k)){
  const matching=h.filter(c=>suit(c)===suit(row[0]))
  ;(matching.length?matching:h).forEach(play)
 }else if(k===11){
  h.filter(c=>rank(c)===7||row.some(t=>suit(t)===suit(c)&&Math.abs(rank(t)-rank(c))===1)).forEach(play)
  if(!a.length)add('pass','Pass')
 }else if(k===13){
  row.forEach((c,j)=>{if(c!==null&&!b.open.includes(j))add(j,'Flip '+(j+1))})
 }else if(k===14){
  for(const c of h)for(const set of takes(c,row))add([c,...set].join(':'),face(c)+(set.length?' takes '+set.map(face).join(' '):' place'))
 }else if(k===15){
  for(const c of h)for(const r of row)add(c+':'+r,face(c)+' → '+face(r))
 }else if(k===16){
  add('stay','Keep all')
  for(let m=1;m<32;m++){
   const cards=h.filter((_,j)=>m>>j&1)
   if(cards.length<=3)add(m,'Trade '+cards.map(face).join(' '))
  }
 }else if(k===17){
  add('up','Higher');add('down','Lower');if(b.bank)add('bank','Bank '+b.bank)
 }else if(k===21){
  if(b.raised){add('match','Match');add('fold','Concede')}
  else{add('check','Check');add('raise','Raise +1')}
 }else if(k===22)h.forEach(play)
 else if(k===23){
  for(const c of h)for(const d of [-1,1])add(c+':'+d,face(c)+(d===1?' +':' −')+' → '+((b.bank+d*rank(c)+26)%26))
 }else if(k===18){
  h.filter(c=>!pile.length||[2,10].includes(rank(c))||rank(top)===2||high(c)>=high(top)).forEach(play)
  if(!a.length)add('take','Take pile')
 }
 return a
}
export function tableView(s,id){
 const b=s.board,{k,turn,stock,hands,score,bid,trump,bank,last}=b,over=s.phase!=='play',mine=turn===id
 const visible=(i)=>hands[i].map((c,j)=>over||k===6&&b.revealed[i].includes(j)||i===id&&![6,7].includes(k)?c:-1)
 return {k,turn,score,bid,trump,bank,last,hand:visible(id),other:visible(1-id),stock:stock.length,top:b.pile.at(-1),
  drawn:mine?b.drawn:undefined,dealer:b.dealer?.map((c,j)=>j&&!over?-1:c),prize:k===8?stock.at(-1):undefined,
  row:k===13?b.row.map((c,j)=>c===null||b.open.includes(j)?c:-1):b.row,choices:mine&&!over?legal(b):[],
  total:k===0?blackjack(hands[id]):k===12?thirty(hands[id]):undefined}
}
function finish(s,values,explanation,points){
 const b=s.board
 b.score=values
 const w=values[0]===values[1]?-1:values[0]>values[1]?0:1
 for(let j=0;j<2;j++)s.points[j]+=points?values[j]:w===-1?1:w===j?2:0
 s.note=explanation+' · '+(w===-1?'Draw':s.players[w].name+' wins')+' · Series '+s.points.join(' / ')
 s.phase='won'
}
function trickScore(b){
 if(b.k===10)return b.score.map((n,i)=>n>=b.bid[i]?10*b.bid[i]+n-b.bid[i]:-10*b.bid[i])
 if(b.k===19)return b.score.map(n=>n===3||n===4?6:n===5?2:n>=6?0:n)
 return b.score
}
function scopa(b){
 const majority=f=>{
  const [a,z]=b.captures.map(f)
  if(a!==z)b.score[Number(z>a)]++
 }
 majority(a=>a.length)
 majority(a=>a.filter(c=>suit(c)===2).length)
 majority(a=>Number(a.includes(32)))
 majority(a=>{
  const best=range(4).map(j=>Math.max(0,...a.filter(c=>suit(c)===j).map(c=>[0,16,12,13,14,15,18,21,10,10,10][italian(c)])))
  return best.includes(0)?0:sum(best)
 })
}

export function cardAct(s,id,{type,x}){
 const b=s.board,{turn:i,stock,hands,k,pile,row,score}=b,j=1-i,h=hands[i],r=hands[j]
 if(id!==i||type!=='card'||!legal(b).some(([key])=>key===x))return false
 s.moves++;s.note='';b.turn=j
 const [c,...captured]=x.split(/[:@]/).map(Number)
 const drop=()=>h.splice(h.indexOf(c),1)[0]
 const end=(points=score,label='Score',direct=false)=>finish(s,points,label+' '+points.join(' / '),direct)
 const empty=()=>end(hands.map(a=>-a.length),'Remaining penalty')
 if(k===0){
  if(x==='hit'){h.push(stock.pop());if(blackjack(h)<21){b.turn=i;return true}}
  b.bid[i]=1
  if(b.bid[j]){
   while(blackjack(b.dealer)<17)b.dealer.push(stock.pop())
   const total=a=>blackjack(a)>21?0:blackjack(a)+(a.length===2&&blackjack(a)===21?1:0)
   const d=total(b.dealer)
   end(hands.map(a=>!total(a)||total(a)<d?0:total(a)===d?1:total(a)===22?3:2),'Dealer '+blackjack(b.dealer)+' · points',true)
  }
 }else if(k===1||k===2){
  if(x==='draw'){
   if(stock.length){h.push(stock.pop());b.passes=0}
   else if((b.passes=(b.passes||0)+1)>=2)empty()
  }else{
   const matching=suit(c)===b.trump
   b.passes=0;pile.push(drop());b.trump=captured[0]??suit(c)
   if(k===1){
    if(rank(c)===7)b.turn=i
    if(rank(c)===2)r.push(...stock.splice(-2))
    if(rank(c)===12&&matching&&h.length)r.push(h.pop())
   }
   if(!h.length)empty()
  }
 }else if(k===3){
  const got=r.filter(v=>rank(v)===c)
  if(got.length){h.push(...got);hands[j]=r.filter(v=>rank(v)!==c);b.turn=i}
  else if(stock.length){h.push(stock.pop());if(rank(h.at(-1))===c)b.turn=i}
  s.note='Asked for '+names[c-1]+' · '+(got.length?'Received '+got.length:'Go fish')
  clean(b,i)
  for(const a of hands)if(!a.length&&stock.length)a.push(stock.pop())
  if(hands.some(a=>!a.length))end()
 }else if(k===4){
  h.push(r.splice(c,1)[0]);clean(b,i);if(!h.length||!r.length)empty()
 }else if(k===5||k===12||k===20){
  if(x==='knock'){b.knock=i;s.note='Knock · one last turn'}
  else if(x==='pack'||x==='pile'){
   b.taken=x==='pile'?pile.pop():undefined;h.push(b.taken??stock.pop());b.turn=i
  }else{
   pile.push(drop());delete b.taken
   if(k===20&&(!stock.length||rummy(h)===0||s.moves>=140))end(hands.map(a=>-rummy(a)),'Unmatched penalty')
   if(k===5&&(!stock.length||!deadwood(h)||s.moves>=160))end(hands.map(a=>-deadwood(a)),'Deadwood penalty')
   if(k===12&&(b.knock===j||thirty(h)===31||!stock.length||s.moves>=120))end(hands.map(thirty),'Best suit')
  }
 }else if(k===6){
  if(x==='pack'){b.drawn=stock.pop();b.turn=i}
  else{
   const flip=x.startsWith('f'),idx=flip?Number(x.slice(1)):c
   if(!flip)h[idx]=b.drawn
   delete b.drawn
   if(!b.revealed[i].includes(idx))b.revealed[i].push(idx)
   if(b.final===j||!stock.length)end(hands.map(a=>-golf(a)),'Inverted golf score')
   else if(b.revealed[i].length===6){b.final=i;s.note='Final turn'}
  }
 }else if(k===7){
  b.last=hands.map(a=>a.pop());b.bank+=2
  const d=high(b.last[0])-high(b.last[1])
  if(d){score[Number(d<0)]+=b.bank;b.bank=0}
  if(!h.length)end()
 }else if(k===10&&b.bid[i]===null)b.bid[i]=c
 else if(tricks.includes(k)){
  row.push(drop())
  if(row.length===2){
   const [lead,reply]=row
   const win=suit(lead)===suit(reply)?high(reply)>high(lead):suit(reply)===b.trump
   const w=win?i:j;b.turn=w
   b.last=row.splice(0)
   if(k===8&&stock.length){hands[w].push(stock.pop());hands[1-w].push(stock.pop())}
   else if(k===9)score[w]-=sum(b.last.map(t=>suit(t)===1?1:t===11?13:0))
   else score[w]++
   s.note='P'+(w+1)+' took the trick'
   if(!h.length)end(trickScore(b))
  }
 }else if(k===11){
  if(x!=='pass')row.push(drop())
  if(!h.length)empty()
 }else if(k===13){
  if(b.open.length===1){
   const t=b.open.pop()
   b.memory??={};b.memory[rank(row[t])]=t;b.memory[rank(row[c])]=c
   b.last=[row[t],row[c]]
   if(rank(row[t])===rank(row[c])){row[t]=row[c]=null;score[i]++;b.turn=i}
   else s.note='Miss · '+(t+1)+' and '+(c+1)
   if(row.every(v=>v===null))end()
  }else{b.open=[c];b.turn=i}
 }else if(k===14){
  drop()
  if(captured.length){
   b.captures[i].push(c,...captured);b.collector=i
   b.row=row.filter(t=>!captured.includes(t))
   if(!b.row.length&&(h.length||r.length||stock.length))score[i]++
  }else row.push(c)
  if(!h.length&&!r.length){
   if(stock.length)hands.forEach(a=>a.push(...stock.splice(0,3)))
   else{b.captures[b.collector??i].push(...b.row);scopa(b);end()}
  }
 }else if(k===15){
  h[h.indexOf(c)]=captured[0];row[row.indexOf(captured[0])]=c
  const streak=a=>Math.max(...a.map(t=>a.filter(y=>rank(t)===rank(y)).length))
  if(streak(h)===4||(!stock.length&&s.moves%4===0))end(hands.map(streak),'Matching ranks')
  else if(s.moves%4===0)b.row=stock.splice(0,4)
 }else if(k===16){
  if(x!=='stay')h.forEach((v,n)=>{if(c>>n&1)h[n]=stock.pop()})
  if(s.moves===2)finish(s,hands.map(poker),'Showdown')
 }else if(k===17){
  if(x==='bank'){score[i]+=b.bank;b.bank=0}
  else{
   const prev=pile.at(-1),next=stock.pop();pile.push(next);b.last=[prev,next]
   if((high(next)-high(prev))*(x==='up'?1:-1)>=0){b.bank++;b.turn=i}else b.bank=0
   if(!stock.length){score[i]+=b.bank;end()}
  }
 }else if(k===21){
  if(x==='fold'){score[j]=b.bank;end(score,'Conceded',true)}
  else if(x==='raise')b.raised=true
  else if(x==='check'&&!b.checked)b.checked=true
  else{
   if(x==='match')b.bank++
   b.raised=b.checked=false
   if(row.length===5){
    const diff=holdem([...hands[0],...row])-holdem([...hands[1],...row])
    if(diff)score[Number(diff<0)]=b.bank
    end(score,'Showdown',true)
   }else{row.push(...stock.splice(0,row.length?1:3));b.turn=s.level%2}
  }
 }else if(k===22){
  drop()
  if(b.offer==null)b.offer=c
  else{
   const relic=row[0]
   const strength=t=>(suit(t)===suit(relic)?30:0)+([0,3].includes(suit(relic))?-high(t):high(t))
   b.last=[b.offer,c];b.bank+=value(relic)
   if(strength(b.offer)!==strength(c)){score[strength(b.offer)>strength(c)?j:i]+=b.bank;b.bank=0}
   delete b.offer
   if(!h.length)end()
   else b.row=[stock.pop()]
  }
 }else if(k===23){
  drop();b.bank=(b.bank+captured[0]*rank(c)+26)%26
  if(b.bank===13){score[i]+=3;b.bank=0}
  else if(Math.abs(13-b.bank)<=2)score[i]++
  if(!h.length&&!r.length)end()
 }else if(k===18){
  if(x==='take')h.push(...pile.splice(0))
  else{
   pile.push(drop());if(rank(c)===10){pile.length=0;b.turn=i}
   while(stock.length&&h.length<3)h.push(stock.pop())
   if(!h.length)empty()
  }
 }
 if(s.moves>=400&&s.phase==='play')finish(s,[0,0],'Move limit')
 return true
}
export function cardBot(s){
 const b=s.board,a=legal(b),h=b.hands[b.turn]
 if(b.k===0)return blackjack(h)<17?'hit':'stay'
 if(b.k===10&&b.bid[b.turn]===null)return String(Math.max(1,h.filter(c=>high(c)>11||suit(c)===0).length))
 if(b.k===12&&a.some(([key])=>key==='knock')&&thirty(h)>=23)return 'knock'
 if(b.k===21)return b.raised?'match':randomInt(3)?'check':'raise'
 if(b.k===23)return a.sort((p,q)=>Math.abs(13-Number(p[1].split(' → ')[1]))-Math.abs(13-Number(q[1].split(' → ')[1])))[0][0]
 if([12,5,20].includes(b.k)){
  if(a.some(([key])=>key==='pack'))return 'pack'
  const rate=([x])=>{const rest=h.filter(c=>c!==Number(x));return b.k===5?-deadwood(rest):b.k===20?-rummy(rest):thirty(rest)}
  return a.sort((x,y)=>rate(y)-rate(x))[0][0]
 }
 if(b.k===14)return a.sort((x,y)=>y[0].length-x[0].length)[0][0]
 if(b.k===17)return b.bank>=3?'bank':high(b.pile.at(-1))<=8?'up':'down'
 if(b.k===16){
  const singles=h.map((c,i)=>h.filter(v=>rank(v)===rank(c)).length===1?i:-1).filter(i=>i>=0)
  return String(sum(singles.sort((i,j)=>high(h[i])-high(h[j])).slice(0,3).map(i=>1<<i))||'stay')
 }
 if(b.k===13&&b.open.length){
  const match=b.memory?.[rank(b.row[b.open[0]])]
  if(a.some(([key])=>key===String(match)))return String(match)
 }
 return a[randomInt(a.length)][0]
}
