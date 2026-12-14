import type {BayContext} from './nyc-bay.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {stairPanel} from './union-signs.ts'
import {beltLength,center,pocket,rise,sasStation,sharedPlan,stairLength} from './atlas-sas-layout.ts'
export {sasStation} from './atlas-sas-layout.ts'

const steel=0x9ca4a5

// Physical MTA equipment IDs. Street escalators have their own landings,
// distinct from the three escalators between the platform and mezzanine.
const inventory:Record<string,[string,string,string,string]>={
  Q03:['EL259','ES287','ES286','ES285'],
  Q04:['EL249','ES275','ES274','ES273'],
  Q05:['EL247','ES202','ES220','ES200']
}

function island(ctx:BayContext){
  const {id,b,f,deck,north,labels}=ctx
  const [car,n,m,s]=inventory[id]
  const x=center(deck.left,deck.right)
  const q=accessBay(b,deck.d,x,f,f+rise-.68,north,labels,steel,false,false,false,true)
  function bank(head:number,dir:number,equipment?:string,down=false){
    const start=q.openings.length
    // The stair and machine share the same clear landing at the top.
    q.stair(head-dir*stairLength*.5,dir,equipment?2.157:3.721,'',rise,equipment?dir*.871:0)
    if(equipment)q.escalator(head-dir*beltLength*.5,dir,equipment,rise,-dir*1.067,1.68,undefined,down)
    pocket(ctx,q.openings.slice(start))
  }
  bank(70,1,n,id==='Q05')
  bank(27,1)
  bank(-22,-1,m,id!=='Q05')
  bank(-71,-1,s)
  q.elevator(6.4,1,car)
  sharedPlan(b).lifts.push(q.openings.at(-1)!)
  ctx.openings.push(...q.openings)
}

function roosevelt(ctx:BayContext){
  const {b,deck,north,f,labels}=ctx
  const {left,right,inward,uptown}=deck
  const rear=inward>0?right:left
  const x=rear-inward*1.838
  const q=accessBay(b,deck.d,x,f,f+rise-.457,north,labels,steel,false,uptown,false,true)
  const side=north*inward
  for(const [head,dir,code] of [[-60.2,1,uptown?'ES417':'ES418'],[-35.8,-1,uptown?'ES419':'ES420']] as const){
    const start=q.openings.length
    q.stair(head-dir*stairLength/2,dir,1.483,'',rise,side*.868)
    q.escalator(head-dir*beltLength/2,dir,code,rise,-side*.778)
    pocket(ctx,q.openings.slice(start))
  }
  q.elevator(-49.5,1,uptown?'EL404':'EL403',side*.477,2.37)
  sharedPlan(b).lifts.push(q.openings.at(-1)!)
  ctx.openings.push(...q.openings)
  if(!deck.opposite)rooseveltUpper(ctx)
}

// Third bank rises from the west end of the paid crossing, over the tracks.
// These openings belong to the roof of the bridge, clear of the platform.
function rooseveltUpper(ctx:BayContext){
  const {b,deck,north,f,labels,plan}=ctx
  const h=f+rise,x=center(plan.left,plan.right),height=7.62
  const q=accessBay(b,deck.d,x,h,h+3.381,north,labels,steel,false,false,false,true)
  const run=(Math.ceil(height/.196)+6)*.35
  const foot=-60.2
  for(let i=0;i<3;i++){
    const side=i===0?-2.544:i===1?.848:2.544
    q.escalator(foot-run/2,-1,'ES'+(414+i),height,side,1.68,undefined,i===0)
  }
  q.stair(foot-Math.round(height/.33)*.284-.58,-1,1.667,'',height,-.848)
  sharedPlan(b).upper.push(...q.openings)
}

function lexington(ctx:BayContext){
  const {b,deck,north,f,y,labels}=ctx
  const x=center(deck.left,deck.right)
  const lower=deck.level===1
  const q=accessBay(b,deck.d,x,f,y,north,labels,steel)
  // Lexington Avenue has a separate escalator tube to each level. The
  // original car remains. The four Third Avenue lifts share a new enclosure.
  const exit=stairPanel(b,deck.panels,-66,false)
  const up=lower?10.53:4.83
  const head=-76
  const run=(Math.ceil(up/.196)+6)*.35
  q.escalator(head+run*.5,-1,lower?'ES409':'ES407',up,-2,1.68,undefined,true)
  q.escalator(head+run*.5,-1,lower?'ES410':'ES408',up,2,1.68,undefined,false,'Lexington Av & 63 St')
  q.stair(head+Math.round(up/.33)*.284+.58,-1,2.083,exit,up)
  q.elevator(-45,-1,'EL402')
  sharedPlan(b).lifts.push(q.openings.at(-1)!)
  const name=lower?'Downtown & Brooklyn':'Uptown & Queens'
  const sign=wayfinding(b,name,'MQ','',!lower)
  for(const [offset,ascent] of [[-20,1],[22,-1],[79,1]])q.stair(offset,ascent,2.46,sign,5.7,0,!lower)
  const middle=deck.d+north*50
  ctx.openings.push(...q.openings,{a:middle-6.84,z:middle+6.84,l:x-1.419,r:x+1.419,opening:'both',entry:false})
}

export function sasAccess(ctx:BayContext){
  if(!sasStation(ctx.id))return false
  if(ctx.id==='B06')roosevelt(ctx)
  else if(ctx.id==='B08')lexington(ctx)
  else island(ctx)
  return true
}
