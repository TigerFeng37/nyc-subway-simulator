import {partition,closedStair} from './queens-screen.ts'
// At 75 Avenue a public path runs the length of the mezzanine. Each
// direction has its own paid strip behind the wire partition. The
// closed Manhattan stair at the 75 Road end is not a pedestrian link.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {avenue,roomFrame,street,type Layout,type Line} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {lobby,girders} from './paid-halls.ts'
import {cuts,wells} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {cage,fence,turnstiles} from './bergen-control.ts'
import {booth} from './atlas-stack-gates.ts'
import {queensExit,vending} from './queens-fares.ts'
import {puritanBeam} from './queens-finish.ts'

const rise=4.572,roof=3.087,half=13.257,wire=4.431
const axis=avenue(rise),fern=0x94b68a
const av='75 Av & Queens Blvd',road='75 Rd & Queens Blvd'
const closed=78.029,span=1.778,setback=.861
const east=75.204,west=-77.469

function access(ctx:BayContext,line:Line){
  const {deck}=ctx
  const up=deck.uptown,side=up?setback:-setback
  const stairs=(title:string)=>wells(ctx,line,rise,roof,up?'Jamaica':'Manhattan & Brooklyn','EF',undefined,'Exit '+title)
  const old=stairs(av),front=stairs(road)
  old.stairs(-67.091,-1,span,side)
  old.stairs(-37.152,-1,span,side)
  old.stairs(-12.193,1,span,side)
  front.stairs(12.193,-1,span,side)
  front.stairs(41.703,1,span,side)
  if(up){
    front.stairs(65.408,1,span,side)
    return
  }
  closedStair(ctx,closed,rise,roof,span,side)
}

// Open threshold alongside each bank. The high wheels at each end
// allow entry and exit. The two regular banks face the center booth.
function control(state:Layout,b:Batch,k:number){
  const up=k>0,x=k*wire
  const title=up?'Jamaica':'Manhattan & Brooklyn'
  const stop=up?east:60.714
  const banks=[-70.512,0,up?67.03:54.173]
  let last=west
  run(state,b,axis,()=>{
    for(const v of banks){
      const middle=v===0,w=middle?1.039:v>0?.711:1.422
      const a=v-w,z=v+w,end=z+1.73
      partition(b,last,a,x,0,roof)
      if(middle)turnstiles(b,v-.897,x,-k,2)
      else for(const i of v>0?[0]:[-1,1])cage(b,v+i*.711,x,-k,false)
      for(const d of [z+.056,end-.055]){
        b.box('column',d,x,1.232,.214,2.464,.108,0x36534a)
        b.box('steel',d,x,1.042,.456,.169,.18,0x9d9e93)
      }
      b.box('column',v+.865,x,roof-.238,.126,.474,end-a,0x3b514a)
      const reach=v>0?road:v<0?av:'75 Av & 75 Rd'
      const inward=wayfinding(b,title,'EF'),exit=wayfinding(b,'Exit '+reach)
      for(const s of [-1,1]){
        const key=s===k?exit:inward
        b.face(key,v+.487,x+s*.124,roof-.23,3.171,.412,s*HALF)
      }
      state.blocks.push(box(axis,last,a,x-.064,x+.064),box(axis,a,z+.121,x-.748,x+.748))
      state.blocks.push(box(axis,end-.132,end,x-.157,x+.157))
      last=end
    }
    partition(b,last,stop,x,0,roof)
  })
  state.blocks.push(box(axis,last,stop,x-.064,x+.064))
  // The ends of the paid lanes return to the outside walls. Access
  // to the sidewalks crosses the public end of the mezzanine.
  run(state,b,street(rise),()=>{
    for(const v of [west,stop]){
      partition(b,Math.min(x,k*half),Math.max(x,k*half),-v,0,roof)
      state.blocks.push(box(axis,v-.076,v+.076,x,k*half))
    }
  })
  if(!up){
    run(state,b,axis,()=>partition(b,stop,87.842,x,0,roof))
    run(state,b,street(rise),()=>fence(b,-half,x,-87.842,-1))
    state.blocks.push(box(axis,stop,87.842,-half,x+.074))
  }
}
function sidewalk(state:Layout,b:Batch,k:number,v:number,len:number,code:string){
  const frame=roomFrame(k*half,v,rise,k*HALF)
  const q=box(frame,0,len,-2.391,2.391)
  lobby(state,b,state.main,q,roof,{band:fern,lights:[-.817,.817],
    open:[{k:-2,d:0,w:4.782},{k:2,d:0,w:2.516}]})
  queensExit(state,b,roomFrame(k*(half+len),v,rise,k*HALF),2.516,v<0?av:road,code)
}
function gallery(state:Layout,b:Batch){
  const q=box(axis,-92.281,93.54,-half,half),main=state.main
  const holes=cuts(state,rise)
  const disused=main.ctx.find(c=>!c.deck.uptown)!
  const o=disused.openings.find(q=>Math.abs((q.a+q.z)/2-disused.deck.d-disused.north*closed)<.01)!
  holes.holes.push(box(main.axis,o.a,o.z,o.l,o.r))
  const stairs=[[-1,-83.814,13.63],[1,-82.761,18.49],[1,85.321,14.385]]
  lobby(state,b,main,q,roof,{...holes,band:fern,lights:[-11.43,-7.132,-3.341,3.341,7.132,11.43],
    open:stairs.map(([k,d])=>({k,d,w:4.782}))})
  stairs.forEach(([k,d,len],i)=>sidewalk(state,b,k,d,len,'S'+(i+1)))
  for(const k of [-1,1])control(state,b,k)
  run(state,b,axis,()=>{
    booth({...main.ctx[0],b},-.539,0,1,0,'N334B')
    state.blocks.push(box(axis,-1.619,.541,-.898,.898))
    for(let v=-89.23;v<q.z;v+=4.572){
      b.box('base',v,0,roof-.09,2*half,.18,.303,0xd6d0bf)
    }
    for(const v of [-81.345,-49.06,-15.48,15.48,49.06,80.597]){
      blade(b,v,0,roof-.209,3.361,wayfinding(b,'Exit '+road),wayfinding(b,'Exit '+av))
    }
    for(const k of [-1,1])for(let i=0;i<3;i++){
      b.pipe('steel',q.a,q.z,k*(2.124+.123*i),roof-.264,.039,0x80796d)
    }
  })
  vending(state,b,axis,-5.26,-3.583,1,2)
  girders(state,b,main,q,roof,puritanBeam,[-11.75,-5.771,5.771,11.75],-89.23,4.572,5)
  return [{axis,a:-80.788,z:82.224,lanes:[-1.827,1.827],spacing:19}]
}

export const puritanAvenue:Crossing={
  tracks:{F07:{service:'F',grid:avenue(0)}},
  access,parts:[{name:'75 Avenue separate fare zones and 75 Road',make:gallery}]
}
