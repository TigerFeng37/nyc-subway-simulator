// The south passage runs parallel to the platform, with three branches
// back over the Queens-bound rail. The newest extends the east end by
// about 39 m and turns north beyond the second original pair of stairs.
import type {Batch} from './geometry.ts'
import {avenue,street} from './hub-plan.ts'
import {at,balustrade,blade,box,room,run,side,skin,strip,wall,type XY} from './hub-room.ts'
import {centralCore,mid,seven,sevenNorth,split,thirdOffset,thirdStair,type Plan} from './grand-plan.ts'
import {uAxis,underFoot} from './grand-machines.ts'
import {wayfinding} from './union-stairs.ts'
import {flushingDirections} from './union-signs.ts'

const north=-9.854,south=-17.76
const casing=2.794
export const neck=1.438
const gold=0xa38451,blue=0x34607b

function arm(state:Plan,b:Batch,u:number,newer:boolean){
  const axis=avenue(mid),end=sevenNorth+(newer?1.16:.993)
  const q=box(axis,north-.007,end,u-neck,u+neck)
  room(state,b,q,casing)
  state.rooms.push(box(axis,sevenNorth-.832,sevenNorth+.832,u-neck-.305,u+neck+.305))
  for(const k of [-1,1]){
    const edge=u+neck*k
    wall(state,b,[edge,north],[edge,sevenNorth-(newer?1.15:1.01)],mid,casing,newer?gold:blue)
  }
  state.rooms.push(box(axis,north-.48,north+.48,u-neck,u+neck))
  run(state,b,axis,()=>{
    strip(b,north,end,u-.708,casing)
    strip(b,north,end,u+.708,casing)
    const towards=wayfinding(b,'Lexington Avenue','S456')
    blade(b,sevenNorth-3.06,u,casing-.027,2.56,flushingDirections(b,true),towards)
    const rear=end-.061
    b.box('paint',rear,u,.155,2*neck,.31,.112,0x5c5553)
    for(let i=-2;i<=2;i++)b.pole('steel',rear,u+i*.673,.581,.028,1.157,0xc2c1bb)
    for(const level of [.351,.761,1.139])b.box('steel',rear,u,level,2*neck,.057,.057,0xabb2ad)
    // The through girder under the short bridge is visible from the
    // train. Both diagonal walks meet the open ends of this landing.
    b.box('column',(end+north)/2,u,-.109,neck*2+.105,.204,end-north,0x797776)
    for(const k of [-1,1])b.box('steel',(end+north)/2,u+k*(neck-.035),-.066,.084,.211,end-north,0x787872)
  })
}

export function flushingPassage(state:Plan,b:Batch){
  const axis=street(mid),towards=wayfinding(b,'Lexington Avenue','456')
  const towards7=wayfinding(b,'Flushing Line','7')
  const elbow=uAxis(mid)
  const a=at(elbow,underFoot,-1.366),z=at(elbow,underFoot,1.366)
  const end=split[2]+neck+1.516
  const lower=split[1]+neck+1.57
  const extension=-14.819
  // Fit the southern return around the escalator pair leading up to
  // the paid hall. The northern path under the 4/5/6 is on a diagonal.
  const points:XY[]=[a,[19.037,-14.026],[centralCore,-14.026],
    [centralCore,north],[end,north],[end,extension],[lower,extension],
    [lower,south],[z[0]-.256,south],z]
  skin(state,b,points,mid)
  skin(state,b,points,mid+3.188,[],true)
  const armCuts=split.map(v=>[v-neck,v+neck] as [number,number])
  for(let i=0;i<points.length-1;i++){
    const p=points[i],r=points[i+1]
    if(i===2)continue
    if(i===3){
      let d=p[0]
      for(const [u,v] of armCuts){
        if(u>d)wall(state,b,[d,north],[u,north],mid,3.188,blue)
        d=v
      }
      wall(state,b,[d,north],r,mid,3.188,gold)
    }else wall(state,b,p,r,mid,3.188,i>=4&&i<=6?gold:blue)
  }
  state.rooms.push(box(elbow,underFoot-.32,underFoot+2.813,-1.364,1.364),
    box(axis,16.372,centralCore+.64,14.026,-south),box(axis,centralCore-.49,lower,-north,-south),
    box(axis,lower-.59,end,-north,-extension))
  run(state,b,axis,()=>{
    strip(b,16.633,lower-.17,15.819,3.188)
    strip(b,centralCore+.122,end-.173,11.433,3.188)
    strip(b,lower,end-.173,13.411,3.188)
    blade(b,33.051,15.899,3.064,2.439,towards7,towards)
    blade(b,55.026,13.79,3.145,2.606,towards7,wayfinding(b,'Exit Grand Central','S456'))
    blade(b,86.307,12.185,3.086,2.577,towards7,towards)
    // Porcelain stair identification tiles separate the older branches.
    for(let i=0;i<split.length;i++){
      const u=split[i]
      b.box('column',u,-north+.061,2.946,neck*2+.287,.496,.251,0x6b6862)
      for(const k of [-1,1])b.box('steel',u+k*(neck+.048),-north+.034,1.355,.086,2.712,.147,0xaba787)
    }
  })
  for(let i=0;i<split.length;i++)arm(state,b,split[i],i===2)
}

// To the east PL9 broadens into a dogleg. This separate lobby has no
// walk across the railway to the Lexington or shuttle mezzanines.
export function thirdBridge(state:Plan,b:Batch){
  const axis=avenue(mid)
  const u=thirdStair
  const lip=u+Math.round((mid-seven)/.33)*.284+.58
  const top=sevenNorth+2.296,cut=sevenNorth-2.291
  const lo=u-3.32,hi=lip+3.282
  const q=box(axis,thirdOffset-.01,cut,lo,hi)
  room(state,b,q,3.181)
  side(state,b,q,-1,3.181)
  side(state,b,q,1,3.181)
  side(state,b,q,-2,3.181,[[u-3.041,u+3.041]])
  side(state,b,q,2,3.181,[[lip,hi]])
  state.rooms.push(box(axis,thirdOffset-.381,thirdOffset+.401,u-3.044,u+3.044))
  const landing=box(street(mid),lip,hi,-top,-cut)
  room(state,b,landing,3.181)
  state.rooms.push(box(street(mid),lip-.314,lip+.454,-top,-cut))
  side(state,b,landing,-1,3.181)
  side(state,b,landing,2,3.181)
  state.rooms.push(box(axis,cut-.62,cut+.58,lip,hi))
  run(state,b,axis,()=>{
    for(const x of [u-2.242,u+2.242,u+5.586])strip(b,thirdOffset+.125,cut,x,3.181)
    blade(b,thirdOffset+.412,u,3.181,2.561,wayfinding(b,'Flushing Line','7'),wayfinding(b,'Exit 3 Avenue'))
  })
  run(state,b,landing.axis,()=>{
    strip(b,lip,hi,-sevenNorth,3.181)
    balustrade(b,lip+.03,hi-.03,-top+.071,0)
    blade(b,hi-1.56,-sevenNorth,3.181,2.841,wayfinding(b,'Exit 3 Avenue'),wayfinding(b,'Flushing Line','7','',true))
  })
}
