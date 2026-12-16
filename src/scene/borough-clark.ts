// Two narrow platforms beside one another vertically. The original stair
// recesses stay clear of the boarding lane. ES303 passes through the upper
// recess in an enclosed shaft and never stops on the Manhattan level.
import type {Batch} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {avenue,type Layout,type Line} from './hub-plan.ts'
import {box,run,endPad,blade} from './hub-room.ts'
import {rect} from './atlas-deep-layout.ts'
import {recess} from './atlas-stack-wings.ts'
import {beltRun,link,stairRun} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {registerSharedGallery} from './union-gallery-layout.ts'
import {connector} from './union-gallery-signs.ts'
import {installLift} from './hub-lift.ts'
import {lobby,girders} from './paid-halls.ts'
import {wells,cuts} from './paid-wells.ts'
import {booth} from './atlas-stack-gates.ts'
import {liftTag} from './borough-details.ts'
import {court,lower,passage,joralemon,plaza,top} from './borough-plan.ts'

const rear=-5.579,x=-7.15,street='Court St & Montague St'
const esHead=55.85,esStart=esHead-beltRun(plaza-lower)
const elD=63.811,elWidth=2.44,elDepth=2.784
const eastStart=-82.63,eastEnd=-57.137,westStart=15.7,westEnd=70.19
const mouth=passage.width/joralemon(0).c
export const westWall=-16.981,entry=68.941,span=6.463

export function clarkAccess(ctx:BayContext,line:Line){
  const {b,deck,north,f,y}=ctx,below=deck.level===1
  const at=(d:number)=>deck.d+d*north
  const hole=(a:number,z:number,l:number,r:number):Opening=>({
    ...rect(at(a),at(z),north*l,north*r),opening:'both',entry:false
  })
  const wellX=north*x
  for(const d of [-67.326,26.374]){
    const o=link(ctx,d,-1,2.187,wellX,[below?'Manhattan':'Brooklyn',below?'2345':'23'])
    if(below)line.flights.push({ctx,o,from:lower,to:0})
  }
  const lift=hole(elD-elDepth/2,elD+elDepth/2,x-elWidth/2,x+elWidth/2)
  if(below){
    lift.opening='up';lift.ascent=north
    line.flights.push({ctx,o:lift,from:lower,to:plaza,lift:'EL318'})
  }
  ctx.openings.push(lift)
  const bank=wells(ctx,line,plaza,top,'Borough Hall','23','to-R28','Exit '+street)
  if(below){
    bank.belt((esHead+esStart)/2,1,'ES303',x+3.519,1,1.792)
  }else{
    const o=hole(esStart,esHead,x-.896,x+.896)
    ctx.openings.push(o)
    for(const u of [o.l,o.r]){
      const k=u===o.l?-1:1
      // Cladding faces the recess. Do not close the sloping tunnel inside.
      b.sweep('steel',o.a,o.z,[[u+k*.014,f],[u+k*.014,y]],0x969d97,2.4384)
      b.sweep('base',o.a,o.z,[[u+k*.018,f],[u+k*.018,f+.17]],0x373b3c)
      b.face(deck.panels.name,(o.a+o.z)/2,u+k*.034,f+1.67,2.713,.566,k*Math.PI/2)
    }
    bank.stairs(esHead-stairRun(plaza)/2,1,2.271,-6.574)
    registerSharedGallery(b,0,[],[],[],[
      {...rect(at(passage.d-2.071),at(passage.d+2.071),north*(passage.x-.948),
        north*(passage.x+.894)),height:0,station:'to-423'},
      {...rect(at(entry-span/2),at(entry+span/2),north*(westWall-1.071),
        north*(westWall+1.261)),height:plaza,station:'to-R28'}
    ])
  }
  recess(ctx,eastStart,eastEnd,below?3.648:rear-passage.x,below?undefined:{at:passage.d,width:mouth})
  recess(ctx,westStart,westEnd,below?4.5:6.991)
}

function wing(state:Layout,line:Line){
  const ctx=line.ctx[0],{deck,openings}=ctx,below=deck.level===1
  const axis=line.axis
  const grid=avenue(axis.h)
  state.rooms.push(box(grid,eastStart,eastEnd,below?rear-3.648:passage.x,rear+.976),
    box(grid,westStart,westEnd,rear-(below?4.5:6.991),rear+.976))
  // In the corridor the same rectangle is a floor hole at the top
  // and a ceiling cut at the foot. Keep only the open end walkable.
  for(const o of openings){
    const k=(o.opening==='up'?-1:1)*(o.ascent??0)
    state.blocks.push({...o.rise?endPad(o,k):o,axis})
  }
}

function clarkLift(state:Layout,b:Batch){
  const line=state.lines.get('232-lower')!
  const ctx=line.ctx[0],q=box(avenue(lower),elD-elDepth/2,elD+elDepth/2,x-elWidth/2,x+elWidth/2)
  const rise=plaza-lower
  for(const h of [lower,0,plaza]){
    run(state,b,avenue(h),()=>{
      const upper=h===plaza
      const bank=accessBay(b,0,x,0,upper?top:3.61,1,ctx.labels,0x315466,false,false,false,true)
      bank.elevator(elD,upper?-1:1,'EL318',0,elWidth,elDepth,upper?'2/3 platforms':'Mezzanine & trains',true)
      liftTag(b,'EL318',upper?q.z:q.a,x,upper?-1:1)
      if(!upper)reveal({...ctx,b},{...q,opening:'up'},3.61,h===lower?-lower:plaza)
    })
  }
  installLift(state,b,{
    axis:{...q.axis,u:x,v:q.a},rise,width:elWidth-.282,depth:elDepth,door:1.213,code:'EL318',through:true,
    intermediate:[{height:-lower}],labels:['Brooklyn 2/3','Manhattan 2/3 and 4/5','Exit and R'],
    startLevel:state.main===line?0:state.main.id==='232'?1:2
  })
}

export function clark(state:Layout,b:Batch){
  const line=state.lines.get('232')!
  wing(state,line)
  wing(state,state.lines.get('232-lower')!)
  clarkLift(state,b)
  const hall=box(court,43.226,78.89,westWall,3.221)
  lobby(state,b,line,hall,top,{...cuts(state,plaza),band:0x365974,
    lights:[-14.456,-11.85,-8.61,-4.142,.492],breaks:[59.442,68.316],
    open:[
      {k:-1,d:entry,w:span},
      {k:1,d:60.193,w:15.87,exit:street,lanes:7,lift:'EL317',highExit:false},
      {k:2,d:-5.193,w:12.234,exit:'Cadman Plaza West',lanes:0,highExit:'paired'}
    ]})
  girders(state,b,line,hall,top,0x355667,[-12.934,-2.174],46.021,4.572,0)
  run(state,b,court,()=>{
    booth({...line.ctx[0],b},52.914,1.972,-1,0,'R601A')
    state.blocks.push(box(court,51.939,53.889,1.144,2.8))
    const toR=connector(b,'to-R28'),trains=wayfinding(b,'Borough Hall','2345','',true)
    blade(b,59.442,-9.374,top,3.235,toR,trains)
    blade(b,68.316,-12.794,top,3.268,connector(b,'to-R28',-1),trains)
    blade(b,68.316,-2.417,top,3.423,wayfinding(b,'Exit Cadman Plaza West'),trains)
    // The gap above the shorter return stair is open from the main hall.
    for(const d of [45.1,76.19]){
      b.box('column',d,-6.879,top-.127,19.989,.214,.223,0x465b62)
      b.box('steel',d,-6.879,top-.249,19.989,.052,.33,0x5f665e)
    }
  })
  return [{axis:court,a:46.72,z:76.273,lanes:[-14.782,-4.16,-.615],spacing:10.092}]
}
