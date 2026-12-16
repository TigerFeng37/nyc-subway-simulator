// N-49 is reached through a landing on the west side. N-51 has a large
// unpaid hall between the shopping centre at 58 Street and the market.
import {car276,car280,circleStreet,circleIND,turnMid,northEdge,southEdge,westWall,avenueCenter,
  axes58} from '../nyc-columbus.ts'
import {outside,type Head} from '../nyc-ind-west.ts'
import {type Layout,type Axis,avenue,roomFrame} from './hub-plan.ts'
import {type Batch,HALF,PI} from './geometry.ts'
import {run,box,blade,strip} from './hub-room.ts'
import {paidHall} from './hub-paid.ts'
import {stationLifts} from './paid-wells.ts'
import {wayfinding,accessBay} from './union-stairs.ts'
import {queensBank,vending} from './queens-fares.ts'
import {agent,rotor} from './broadway-local-control.ts'
import {glassCabCut,glassStreetCar} from './fort-washington-fares.ts'
import {streetFlight as flightToLanding,streetName} from './ind-west-street.ts'
import {turnStyle,marketSign} from './columbus-market.ts'
import {controlEntry,gateArrow} from './union-signs.ts'

const q=avenue(0),surface=avenue(circleStreet)
const blue=0x325484,column=0x253f61,chrome=0xa7b2b0,roof=3.53
const name='59 St–Columbus Circle',routes='ACBD1'
export const el276=roomFrame(car276.u,car276.v,0,-HALF),el280=roomFrame(car280.u,car280.v,0,PI)
export const marketNorth=-116.904
const title={name,routes,accessible:true}
export const fareLine=(k:number)=>{
  const half=k>0?8.5445:12.569
  return {l:avenueCenter-half,r:avenueCenter+half,d:k>0?northEdge:southEdge}
}

export function circleFlight(state:Layout,b:Batch,q:Axis,s:Head,h:number,y:number,band:number){
  return flightToLanding(state,b,q,s,h,y,band,state.lines.get('A24')!)
}
function gates(state:Layout,b:Batch,k:number){
  const {d,l,r}=fareLine(k),n=k>0?1:2
  const title=k>0?'60 St & Central Park West':'57 & 58 Sts, 8 Av'
  const v=k>0?'Uptown 1 • A C B D':'Downtown 1 • A C B D'
  for(let j=0;j<n;j++)rotor(state,b,roomFrame(l+(j+.5)*1.894,d,0,k<0?PI:0),title,false,routes,'Trains')
  queensBank(state,b,q,d,l+n*1.894,r,k,title,routes,roof,k>0?7:13,k<0?'Station Agent':'',0,v)
  if(k>0)agent(state,b,q,d+3.134,r-1.137,-1,true)
}
function wallPost(state:Layout,b:Batch,d:number,u:number){
  state.blocks.push(box(q,d-.203,d+.203,u-.201,u+.201))
  b.box('column',d,u,roof/2,.199,roof,.241,column)
  for(const k of [-1,1])b.box('paint',d,u+k*.136,roof/2,.066,roof,.315,blue)
  b.box('steel',d,u,.127,.385,.254,.372,chrome)
  b.box('steel',d,u,roof-.116,.443,.232,.422,column)
}
function streetLift(state:Layout,b:Batch,axis:Axis,code:string,label:string){
  glassStreetCar(state,b,axis,circleStreet,code,streetName(b,title),label)
}

export function northControl(state:Layout,b:Batch){
  const {O18,M13}=circleIND,{l,r}=fareLine(1)
  const west=-4.926
  const flight=circleFlight(state,b,q,outside(43.393,-1.714,-1,O18.street,O18.width),turnMid,roof,blue)
  const lower=box(q,30.081,northEdge,west,westWall)
  paidHall(state,b,lower,roof,[],[flight,glassCabCut(el280)],[[2,west,westWall]],[-3.732,.711,3.667],blue)
  const middle=avenue(turnMid)
  // The second flight turns toward the sidewalk in front of the globe.
  const outer=circleFlight(state,b,middle,O18,circleStreet,3.361,blue)
  const bend=box(middle,34.934,43.393,-11.676,1.869)
  paidHall(state,b,bend,3.361,[],[outer],[[2,-3.325,-.103]],[-4.038,-1.764,.961],blue)
  const east=circleFlight(state,b,q,M13,circleStreet,roof,blue)
  paidHall(state,b,box(q,northEdge,78.931,west,44.283),roof,[],[east],
    [[-2,west,westWall],[-2,l,r]],[-3.732,.711,3.667,8.065,12.677,17.122,21.596,26.153,30.74,35.226,39.669,43.109],blue)
  gates(state,b,1)
  vending(state,b,q,64.369,43.576,-1,1)
  vending(state,b,q,67.927,west+.714,1,1)
  streetLift(state,b,el280,'EL280','60 St & CPW')
  run(state,b,q,()=>{
    const trains=controlEntry(b,routes),gate=gateArrow(b,'60 St & CPW',0,true)
    for(const u of [6.872,28.931])for(const d of [62.847,68.943])wallPost(state,b,d,u)
    blade(b,64.019,20.337,roof,3.047,gate,trains)
    blade(b,55.912,-1.373,roof,2.968,trains,gate)
    blade(b,76.562,39.243,roof,2.961,trains,wayfinding(b,'Exit Central Park West'))
  })
  run(state,b,middle,()=>{
    for(const u of [-2.791,.884])strip(b,35.883,42.51,u,3.297)
    blade(b,41.879,-1.713,3.361,2.791,controlEntry(b,routes),wayfinding(b,'Exit Columbus Circle'))
  })
}

// ES250X rises from the IND hall. ES251X runs in the other direction.
export const beltAxis=roomFrame(0,0,0,-HALF)
export const beltSlot=box(beltAxis,-axes58.east,-axes58.west,axes58.a,axes58.z)
function escalators(state:Layout,b:Batch){
  const line=state.lines.get('A24')!,ctx=line.ctx[0]
  const {a,z,l,r}=beltSlot,mid=(a+z)/2,center=(l+r)/2,delta=circleStreet
  const runLength=z-a
  run(state,b,beltAxis,()=>{
    for(const k of [-1,1]){
      const side=center+k*.977,down=k<0
      const bay=accessBay(b,mid,side,0,roof,1,ctx.labels,blue,false,false,false,true)
      bay.escalator(0,1,down?'ES251X':'ES250X',delta,0,1.858,undefined,down,
        down?'No Entry':'Exit 58 St • Shops',runLength)
      const comb=3/(Math.ceil(delta/.196)+6)
      const profile=(t:number)=>Math.max(0,Math.min(1,(t-comb)/(1-2*comb)))
      line.flights.push({ctx,o:bay.openings[0],axis:beltAxis,from:0,to:delta,profile})
      const edge=k<0?l:r
      b.box('steel',mid,edge,delta/2,.082,delta,runLength,0x727978)
      for(const j of [-1,1]){
        const d=j>0?z:a,h=j>0?delta:0
        b.box('rubber',d,side+.714,h+.372,.146,.223,.083,0x12151b)
        b.box('light',d+j*.046,side+.714,h+.398,.077,.082,.021,k===-j?0x67df74:0xf74e42)
      }
      b.box('steel',mid,edge+k*.043,delta+.551,.078,1.119,runLength+.161,chrome)
      b.box('rubber',mid,edge+k*.044,delta+1.126,.106,.087,runLength+.161,0x262629)
    }
    b.box('steel',a,center,delta-.217,r-l,.424,.184,chrome)
    b.box('glass',a,center,delta+.567,r-l,1.132,.123,0x7295a1)
    b.box('column',a,center,delta+1.133,r-l,.117,.167,0x2b3941)
    blade(b,a-1.528,center,roof,3.716,wayfinding(b,'Exit 58 St • Shops'),controlEntry(b,routes))
  })
  state.blocks.push({...beltSlot,a:a+.269},{...beltSlot,z:z-.271,axis:{...beltAxis,h:surface.h}})
}

export function southControl(state:Layout,b:Batch){
  const {l,r}=fareLine(-1),{S1,S4}=circleIND
  const left=10.141,right=26.419
  const above=[S1,S4].map(s=>circleFlight(state,b,q,s,circleStreet,roof,blue))
  escalators(state,b)
  paidHall(state,b,box(q,marketNorth,southEdge,-15.673,42.638),roof,[],
    [...above,beltSlot,glassCabCut(el276)],[[2,l,r],[-2,left,right]],
    [-13.4,-9.817,-4.691,-.236,4.182,8.906,13.401,17.995,22.57,27.026,31.441,36.072,40.667],blue)
  gates(state,b,-1)
  streetLift(state,b,el276,'EL276X','58 St & 8 Av')
  vending(state,b,q,-107.331,41.896,-1,2)
  vending(state,b,q,-109.644,-14.934,1,2)
  run(state,b,q,()=>{
    for(const u of [9.181,28.517])for(const d of [-99.923,-106.019,-112.115])wallPost(state,b,d,u)
    const trains=controlEntry(b,routes),sign=marketSign(b)
    for(const d of [-99.137,-112.948])blade(b,d,18.291,roof,4.127,trains,sign)
    blade(b,-93.215,35.512,roof,3.179,trains,wayfinding(b,'Exit 58 St & 8 Av'))
  })
  turnStyle(state,b,marketNorth,left,right)
  stationLifts(state,b)
}

// Bounded top landings keep the passages lit and traversable without
// opening a free-roaming street district. S1 and both belts share the
// elevator landing under the shopping centre.
export function terminals(state:Layout,b:Batch){
  const tops=[]
  for(const line of state.lines.values())for(const f of line.flights){
    if(!f.axis||f.o.motor||f.to!==circleStreet)continue
    const q={...f.axis,h:circleStreet},o=f.o
    const opening=box(q,o.a,o.z,o.l,o.r)
    if(f.from===turnMid){
      paidHall(state,b,box(surface,33.76,52.941,-14.51,5.122),4.367,
        [opening,glassCabCut(el280)],[],[],[-12.627,-8.471,-4.018,.425,4.149],blue)
      continue
    }
    if(Math.abs(q.v-circleIND.S1.d)<.001&&Math.abs(q.u-circleIND.S1.x)<.001){
      tops.push(opening)
      continue
    }
    paidHall(state,b,box(q,o.a-.294,o.z+2.711,o.l-.315,o.r+.315),3.252,[opening],[],[],
      [o.l-.221,o.r+.221],blue)
    run(state,b,q,()=>{
      b.box('steel',o.z+2.617,0,1.321,2.286,2.646,.161,0x383e40)
      for(const k of [-1,1]){
        b.box('glass',o.z+2.506,.547*k,1.318,1.015,2.543,.044,0x74a6ad)
        b.box('steel',o.z+2.467,.547*k,1.153,1.087,.073,.057,chrome)
      }
      b.box('lamp',o.z+2.613,0,2.781,1.849,.117,.169,0xfff1d7)
    })
  }
  paidHall(state,b,box(surface,-104.546,-90.63,-17.834,6.47),4.487,
    [...tops,beltSlot,glassCabCut(el276)],[],[],[-15.296,-11.661,-7.816,-3.615,.634,4.973],blue)
}
