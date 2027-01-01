import './public/serials.js'
// Twelve chapters per story. The lead selects a route and the partner decides
// whether to support it or cross over to the other route halfway through.
const routes=[
 [[3,126,0,181,53,136,77,116,106,186,5,156],[4,37,85,171,29,101,141,61,131,21,111,146]],
 [[106,3,156,126,161,116,181,121,171,111,191,0],[101,4,111,141,69,146,136,166,5,53,176,29]],
 [[0,69,131,161,85,116,106,181,77,151,61,126],[4,21,37,136,53,141,101,5,146,29,156,166]]
]
export function council(s){
 const r=s.run
 s.phase='council';s.game=storyStart+r.story;s.level=r.chapter;s.board={turn:r.chapter%2}
 s.note='';s.moves=0;s.votes={};r.plan=[]
}
export function choose(s,id,x,setup){
 const r=s.run
 if(id!==s.board.turn||![0,1].includes(x))return false
 r.plan.push(x);s.moves++
 if(r.plan.length===1)s.board.turn=1-id
 else{
  r.history.push([...r.plan]);r.step=0
  mission(s,setup)
 }
 return true
}
function mission(s,setup){
 const r=s.run,p=r.plan[r.step<2?0:1],list=routes[r.story][p]
 s.game=list[(r.chapter+r.step*3)%12]
 s.level=r.chapter
 setup(s)
 if(s.game===0)s.board.story=serials[r.story][4][r.chapter].slice(0,2)
}
export function advance(s,setup){
 const r=s.run
 if(++r.step<4)mission(s,setup)
 else if(++r.chapter<12)council(s)
 else{
  r.ending=Number(r.history.flat().reduce((a,b)=>a+b,0)>=12)
  s.phase='end';s.game=storyStart+r.story;s.level=48;s.board={}
 }
}
