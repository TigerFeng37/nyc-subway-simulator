// The 2012 arena entrance created a second, independent IRT underpass.
// The outside destination is seen past the R612 gates. Paid access to
// the local platform and the lower cross-passage uses two opposite slopes.
import {HALF,PI,type Batch} from './geometry.ts'
import {avenue,roomFrame,street} from './hub-plan.ts'
import {at,blade,box,run,skin,strip,type XY} from './hub-room.ts'
import {convex} from './hub-corridor.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {fareControl} from './fare-control.ts'
import {gateArrow} from './union-signs.ts'
import {arena,brightonAxis,eastOpening,eastWall,lower,lowerRamp,ml,overhead,r1,r2,r3,
  slopeEnd,slopeStart,upperRamp,type Plan} from './atlantic-plan.ts'
import {brightonEnd} from './atlantic-brighton.ts'
import {hall,ramp,wave} from './atlantic-halls.ts'

const paidEnd=-130.665,gateLo=16.982,gateHi=34.437
const along=avenue(arena),wallTop=overhead(arena)
const aisle=street(arena)
const right=upperRamp+r1/2,left=lowerRamp-r2/2
export const mlEnd=brightonEnd-stairRun(arena-lower)

// ML1 and ML2 form one divided staircase. It joins adjoining landings
// with no overlapping floor, so the clear height rises above the treads.
function divider(state:Plan,b:Batch){
  const line=state.lines.get('D24')!,ctx=line.ctx[0]
  const axis=brightonAxis(lower)
  const rise=arena-lower
  run(state,b,axis,()=>{
    const bank=accessBay(b,0,0,0,rise+wallTop,1,ctx.labels,0x929289,false,false,false,true)
    bank.stair((brightonEnd+mlEnd)/2,-1,ml,'',rise,0,false,undefined,'openBelow')
    const o=bank.openings[0]
    line.flights.push({ctx,o,axis,from:lower,to:arena,divided:true})
    state.rooms.push(box(axis,brightonEnd-.39,brightonEnd+.56,-ml/2,ml/2))
    b.sweep('cement',mlEnd,brightonEnd,[[-ml/2,rise+wallTop],[ml/2,rise+wallTop]],0xafb0a5,1.525)
    for(const k of [-1,1]){
      const edge=k*ml/2
      b.sweep('tile',mlEnd,brightonEnd,[[edge,0,.59],[edge,2.3,1.038],[edge,rise+wallTop,.857]],0xf2f0e4,1.829)
      strip(b,mlEnd,brightonEnd,k*1.523,rise+wallTop-.273)
    }
    b.box('tile',brightonEnd,0,(rise+wallTop+overhead(lower))/2,ml,rise+wallTop-overhead(lower),.121,0xdcdad0)
  })
}

function split(state:Plan,b:Batch){
  const q=avenue(lower),t=avenue(0)
  const a=slopeStart,z=-61.313,north=a+r3
  hall(state,b,{id:'235',...box(q,a,z,-15.552,lowerRamp+r2/2),
    doors:[[-2,left,lowerRamp+r2/2]]},[-14.681,-9.586,2.28])
  // Keep the width from the project drawing at R3. The two stair
  // recesses open to its north side, between rooms that are staff-only.
  for(const [l,r] of [[-9.198,-2.144],[2.145,lowerRamp+r2/2]]){
    state.blocks.push(box(q,north,z,l,r))
    const corners:XY[]=[[l,z],[l,north],[r,north],[r,z]]
    for(let i=0;i<3;i++)wave(state,b,corners[i],corners[i+1],lower,overhead(lower))
  }
  run(state,b,street(lower),()=>{
    const v=-a-r3/2,h=overhead(lower)
    strip(b,-15.419,17.999,v,h-.053)
    for(const u of [-6.77,8.981])blade(b,u,v,h,3.071,gateArrow(b,'Barclays Center',0,false,'BQ'),
      wayfinding(b,u<0?'Brooklyn':'Brooklyn & Manhattan',u<0?'23':'2345'))
  })
  hall(state,b,{id:'235',...box(t,a,eastOpening[1],eastWall,right),
    doors:[[-1,...eastOpening],[-2,upperRamp-r1/2,right]]},[16.497,20.481])
  run(state,b,t,()=>{
    blade(b,-76.42,upperRamp,3.61,2.747,wayfinding(b,'Manhattan','23'),
      gateArrow(b,'Barclays Center',0,true,'BQ45'))
  })
  // The two starts are above one another but the ramp floors never
  // overlap in plan. Their walls and rails meet the shared arena lobby.
  const ramps=(h:number)=>roomFrame(0,slopeStart,h,PI)
  ramp(state,b,ramps(0),0,slopeStart-slopeEnd,-upperRamp,r1,arena,3.61,true)
  ramp(state,b,ramps(lower),0,slopeStart-slopeEnd,-lowerRamp,r2,arena,overhead(lower),true)
  run(state,b,along,()=>{
    for(const [u,w,h] of [[upperRamp,r1,3.61],[lowerRamp,r2,overhead(lower)]]){
      b.box('tile',slopeEnd,u,(h+wallTop)/2,w,wallTop-h,.109,0xdeddd6)
    }
    b.box('tile',slopeEnd,(lowerRamp+r2/2+upperRamp-r1/2)/2,wallTop/2,
      upperRamp-r1/2-lowerRamp-r2/2,wallTop,.256,0xeee6d2)
    state.blocks.push(box(along,slopeEnd-.12,slopeEnd+.12,lowerRamp+r2/2,upperRamp-r1/2))
    const exit=gateArrow(b,'Barclays Center',0,true)
    blade(b,slopeEnd-.739,upperRamp,wallTop,2.838,wayfinding(b,'Manhattan','23'),exit)
    blade(b,slopeEnd-.739,lowerRamp,wallTop,3.952,wayfinding(b,'Brooklyn  •  4 Avenue','2345DNR'),exit)
  })
}

// The public arena plaza is visible through the exit array. Render the
// full-width street stair and both machines, without a second route or
// a boarding prompt beyond the fare boundary.
function entrance(state:Plan,b:Batch){
  const ctx=state.lines.get('D24')!.ctx[0]
  run(state,b,aisle,()=>{
    fareControl({...ctx,b,f:0,y:wallTop},{a:gateLo,z:gateHi,x:-paidEnd,s:-1,
      street:'Flatbush Av, Atlantic Av & Barclays Center',upper:true,lanes:14,highExit:true,openRear:true})
  })
  const end=paidEnd-6.12,station=state.lines.get('235')!.ctx[0]
  run(state,b,along,()=>{
    const height=7.68,depth=15.437,x=26.291,w=24*.3048
    const landing=end-1.503,high=landing-depth
    const bank=accessBay(b,0,x,0,height+3.189,1,ctx.labels,0x676763,false,false,false,true)
    const foot=landing-stairRun(height)/2
    bank.stair(foot,-1,w,'',height,0,false,undefined,'openBelow')
    const middle=landing-depth/2
    bank.escalator(middle,-1,'ES358X',height,w/2+.897,1.711,undefined,true,'No Entry',depth)
    bank.escalator(middle,-1,'ES359X',height,w/2+2.614,1.711,undefined,false,'Barclays Center',depth)
    const lift=accessBay(b,0,19.317,0,wallTop,1,station.labels,0x666666,false,false,false,true)
    lift.elevator(landing-1.58,1,'EL700X',0,2.484,2.642,'Barclays Center')
    b.box('cement',landing+.745,(gateLo+gateHi)/2,-.108,gateHi-gateLo,.213,1.549,0xc7c1b5)
    b.box('tile',end,0+.5*(gateLo+gateHi),height+1.712,gateHi-gateLo,2.889,.162,0xe5e0d4)
    for(const side of [gateLo,gateHi])b.box('tile',middle,side,5.612,.189,11.3,depth+3.188,0xe6e3db)
    b.box('cement',middle,(gateLo+gateHi)/2,height+3.187,gateHi-gateLo,.224,depth+3.185,0xb3b1a9)
    b.box('light',high-.695,(gateLo+gateHi)/2,height+1.461,gateHi-gateLo,3.323,.314,0xf7f1dc)
    b.box('cement',high-.453,(gateLo+gateHi)/2,height/2,gateHi-gateLo,height,.215,0xa29f97)
    for(const side of [21.829,33.457]){
      b.box('tile',middle,side,(height+3.1)/2,.168,height+3.1,depth+.023,0xebe7dc)
      b.box('column',landing,side,2.014,.217,4.113,.134,0x686c68)
    }
    for(let i=0;i<6;i++){
      const d=landing-1.2-2.276*i
      b.box('steel',d,x,height+2.852,10.806,.174,.237,0x525754)
      b.box('lamp',d,x,height+2.744,10.668,.063,.177,0xfff9e9)
    }
    blade(b,end+.264,26.61,wallTop,6.128,wayfinding(b,'Subway','2345BQ'),gateArrow(b,
      'Flatbush Avenue, Atlantic Avenue, Barclays Center',0,true))
    b.face('reflection',end,26.148,.035,12.188,3.059,0,0xfef8ed,-HALF)
  })
}

export function arenaHall(state:Plan,b:Batch){
  divider(state,b)
  split(state,b)
  const axis=brightonAxis(arena)
  const points:XY[]=[[13.224,slopeEnd],[right,slopeEnd],at(axis,mlEnd,-ml/2),at(axis,mlEnd,ml/2),
    [36.812,-117.431],[36.812,paidEnd],[13.224,paidEnd]]
  convex(state,points,arena,[0,2])
  skin(state,b,points,arena)
  skin(state,b,points,arena+wallTop,[],true)
  for(const i of [1,3,4,6])wave(state,b,points[i],points[(i+1)%points.length],arena,wallTop)
  for(const [A,B] of [[points[0],[left,slopeEnd]],[points[5],[gateHi,paidEnd]],[points[6],[gateLo,paidEnd]]] as [XY,XY][]){
    wave(state,b,A,B,arena,wallTop)
  }
  state.blocks.push(box(along,slopeEnd-.06,slopeEnd+.126,13.224,left))
  run(state,b,along,()=>{
    for(const x of [14.928,19.187,23.479,27.771,32.063,35.72]){
      const end=x<right?slopeEnd-.392:x<30?-112.713:-117.733
      strip(b,paidEnd+.22,end,x,wallTop-.143)
    }
    for(let d=paidEnd+.938;d<slopeEnd-7.083;d+=1.524){
      b.box('column',d,25.017,wallTop-.066,23.526,.114,.17,0x86887e)
    }
    const exit=gateArrow(b,'Barclays Center',0,true)
    blade(b,-122.134,19.4,wallTop,4.628,wayfinding(b,'IRT & 4 Avenue','2345DNR'),exit)
    blade(b,-122.134,30.28,wallTop,3.463,wayfinding(b,'Brighton Line','BQ','',true),exit)
  })
  entrance(state,b)
}
