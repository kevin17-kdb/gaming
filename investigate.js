import {coldFiles} from './story.js'
export function investigate(b,l,r,shuffle){
 const mix=a=>shuffle(a,r)
 const chapter=Math.floor((l-8)/6)
 const names=mix(['Wren Soto Malik Ingrid Luce Dahl Meera Ivo','Nika Kai Frey Owen Mira Idris Theo Yuna','Mina Otto Suri Nash Jade Cora Hadi Arlo','Emil Lena Bo Levi Iris Quinn Zev Asha'][chapter].split(' '))
 const seats=mix(['01','02','03','04','05','06','07','08'])
 const tags=mix(['elm','oak','ash','fir','yew','bay','fig','ivy'])
 const stations=['port starboard','north south','east west','upper lower'][chapter].split(' ')
 const shifts=['dawn','noon','dusk','night']
 b.people=mix(names.map((name,i)=>[name,stations[i>>2],shifts[i%4],'ID '+seats[i],tags[i]]))
 const ix=r(8),a=names[ix],z=ix%4,h=ix>>2
 const side=stations[h],shift=shifts[z],id=Number(seats[ix])
 const zone=names.filter((_,i)=>(i>>2)===h)
 const pair=[names[z],names[z+4]]
 const rest=mix(names.filter(v=>v!==a))
 let files
 switch((l-8)%6){
 case 0:files=['The camera recorded only the '+side+' corridor.','The recording begins one shift after '+shifts[(z+3)%4]+'. The cycle runs dawn, noon, dusk, night.'];break
 case 1:files=['The witness recognises one of '+mix([a,...rest.slice(0,3)]).join(', ')+'.','The following people have confirmed alibis. '+rest.slice(0,3).join(', ')+'.'];break
 case 2:files=['The torn ID leaves two possibilities, '+id+' or '+seats[(ix+4)%8]+'.','The suspect avoided the '+stations[1-h]+' passage.'];break
 case 3:files=['Access log for the incident window — '+mix(zone).join(', ')+'.','Only two people handled the exhibit — '+mix(pair).join(' and ')+'.'];break
 case 4:files=['The ID number is '+(id%2?'odd':'even')+'.','Only the following tags were issued that day. '+mix(tags.filter((_,i)=>i===ix||Number(seats[i])%2!==id%2)).join(', ')+'.'];break
 case 5:files=['Read the roster in pairs of IDs. The suspect is in pair '+Math.ceil(id/2)+' (01–02, 03–04, 05–06, 07–08).','A fragment of the badge excludes the tag '+tags[seats.findIndex(v=>Number(v)===(id%2?id+1:id-1))]+'.'];break
 }
 const cols=['ruby','jade','ivory'],rows=['sun','moon','star']
 const col=r(3),row=r(3)
 b.answer=a;b.proof=row*3+col;b.exhibits=rows.flatMap(y=>cols.map(x=>y+' · '+x))
 b.clues=[[files[0],'Evidence seal — '+rows[row]+'.'],[files[1],'Evidence ink — '+cols[col]+'.']]
 b.item=coldFiles[l-8][4];b.filed={}
}
