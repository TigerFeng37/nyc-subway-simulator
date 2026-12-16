// Vertical access in the Broadway portion of Fulton Center. The two cars
// by John Street face across their shared lobby. The downtown 4/5 has a
// separate pair of landings on the other side of the Lexington tracks.
import {type Batch,PI} from './geometry.ts'
import {roomFrame,type Room} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {accessBay} from './union-stairs.ts'
import {installLift} from './hub-lift.ts'
import {reveal} from './atlas-service-stairs.ts'
import {grade,hallHeight,lex,type Plan} from './fulton-plan.ts'

const w=2.391,depth=2.448
const cars=[
  {code:'EL716',west:true,d:-124.096,x:16.613,levels:[0,lex]},
  {code:'EL717X',d:-119.317,x:55.564,levels:[0,lex,grade]},
  {code:'EL718X',d:-116.221,x:55.564,levels:[lex,grade]},
  {code:'EL729X',d:-149.503,x:50.238,levels:[0,lex]}
]
function within({a,z,l,r}:Room,d:number,x:number){return d>a&&d<z&&x>l&&x<r}

export function broadwayCuts(q:Room,ceiling=false){
  const cuts:Room[]=[]
  for(const {levels,d,x,west} of cars){
    const i=levels.indexOf(q.axis.h)
    if(i<0||!within(q,d,x)||i===(ceiling?levels.length-1:0))continue
    const along=(west?depth:w)/2,width=(west?w:depth)/2
    cuts.push(box(q.axis,d-along,d+along,x-width,x+width))
  }
  return cuts
}

export function broadwayLifts(state:Plan,b:Batch,q:Room){
  const h=q.axis.h,ctx=state.lines.get('418')!.ctx[0]
  for(const {levels,d,x,code,west} of cars){
    const i=levels.indexOf(h)
    if(i<0||!within(q,d,x))continue
    const axis=west?roomFrame(d+depth/2,-x,h,-PI/2):roomFrame(d,-x+depth/2,h,PI)
    const downtown=code==='EL729X'
    const train=downtown?'Downtown 4/5':'Uptown 4/5'
    const labels=levels.map(level=>level===0?'Lower concourse':level===lex?train:'Broadway & John St')
    const ceiling=h===grade?4.42:downtown?hallHeight:h===0?lex-1.007:grade-lex-.599
    run(state,b,axis,()=>{
      const bank=accessBay(b,depth/2,0,0,ceiling,1,ctx.labels,0x646466,false,false,false,true)
      bank.elevator(0,i?-1:1,code,0,w,depth,i?levels.length>2?'Fulton Center':labels[0]:labels.slice(1).join(' & '),true)
      const o=bank.openings[0]
      state.blocks.push(box(axis,0,depth,-w/2,w/2))
      if(i<levels.length-1)reveal({...ctx,b},o,ceiling,levels[i+1]-h)
    })
    if(!i)installLift(state,b,{axis,code,rise:levels.at(-1)!-h,through:true,depth,width:w-.282,
      door:1.213,labels,intermediate:levels.length>2?[{height:lex,through:true}]:[]})
  }
}
