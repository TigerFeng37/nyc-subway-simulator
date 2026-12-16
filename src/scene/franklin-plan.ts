import {franklinSite as site} from '../nyc-franklin.ts'
import {type Axis,type Layout,type Line,position,roomFrame} from './hub-plan.ts'
import {box,endPad,run} from './hub-room.ts'
import {accessBay} from './union-stairs.ts'
import {track} from './mixed-station.ts'
import {stairRun,beltRun} from './atlas-stack-stairs.ts'
import type {Batch} from './geometry.ts'

export const shuttle=track(site,'S01','SF'),fulton=track(site,'A45','C')
export const high=shuttle.grid.h,low=fulton.grid.h,street=site.street,over=26.69
export const sage=0x557568,iron=0x303c3e,red=0x94372f,lime=0x9eb785

// The bridge is perpendicular to the IND. Its centreline is 88.82 m
// east of the track reference, just short of the east headwall.
const normal=site.tracks.A45.angle+Math.PI/2
const entry=position(fulton.grid,-88.82,-12.6)
export const crossing=(h:number)=>roomFrame(entry.u,entry.v,h,normal)
export const lower=crossing(low),ground=crossing(street),bridge=crossing(over),upper=crossing(high)
export const transverse=(d:number,x:number,h:number,side=1)=>{
  const p=position(bridge,d,x)
  return roomFrame(p.u,p.v,h,normal+side*Math.PI/2)
}
// From here d follows Franklin Avenue, past the kink over the north curb.
const bend=position(bridge,30.02,1.1)
export const returnLeg=(h:number)=>roomFrame(bend.u,bend.v,h,-.144)
// Origin at the rear corner of the shuttle deck. The original-track
// centreline continues east of the passenger route and stops at a buffer.
const end=position(shuttle.grid,32.5,-6.492)
export const house=(h:number)=>roomFrame(end.u,end.v,h,site.tracks.S01.angle)
export const gate=house(street),gallery=house(high)
export const entryStreet='Fulton St & Franklin Av'

// West/inland boundary of each rear platform wall in the bridge grid.
export const southEdge=12.6-11.412,northEdge=12.6+11.412
// The two ends are staggered by about eleven metres. Arriving from
// the north lobby, turn west before entering the Manhattan platform.
export const southMouth=[-8.95,2.43],northMouth=[-9.62,-3.193]
export const longFoot=22.94,esHead=longFoot-beltRun(high-street),longHead=longFoot-stairRun(high-street)
export const shortX=6.05,shortD=-6.39,shortFoot=shortX-stairRun(high-over)
export const landing=low+.662,starter=-2.524,stepBack=starter-4*.284
export const lowerD=-7.96,lowerX=10.89,topX=lowerX-stairRun(street-landing)
export const northLip=1.6,base=northLip+stairRun(street-low),turn=northLip+stairRun(over-street)
export const northCab=box(lower,26.15,28.75,-4.42,-1.89)
export const southCab=box(lower,-4.41,-1.81,5.57,8.10)
export const euclidStair=box(ground,lowerD-1.13,lowerD+1.13,topX,lowerX)

// Freestanding runs leave the risers and landings visible across the
// atrium. The same rectangle defines the handrails and both walk limits.
export function flight(state:Layout,b:Batch,line:Line,axis:Axis,to:number,
                       d:number,x:number,width:number,k:number,code?:string){
  const from=axis.h,rise=to-from,len=code?beltRun(rise):stairRun(rise)
  const ctx=line.ctx[0]
  const bank=accessBay(b,d+k*len/2,x,0,rise+3.25,1,ctx.labels,iron,false,false,true,true)
  run(state,b,axis,()=>{
    if(code)bank.escalator(0,k,code,rise,0,width)
    else bank.stair(0,k,width,'',rise,0,false,undefined,'openBelow')
  })
  const o=bank.openings[0],rect=box(axis,o.a,o.z,o.l,o.r),top={...axis,h:to}
  line.flights.push({ctx,o,axis,from,to,divided:width>=2.85})
  state.blocks.push({...endPad(rect,-k),axis},{...endPad(rect,k),axis:top})
  for(const [a,frame] of [[d,axis],[d+k*len,top]] as const)
    state.rooms.push(box(frame,a-.532,a+.532,o.l,o.r))
  return rect
}
