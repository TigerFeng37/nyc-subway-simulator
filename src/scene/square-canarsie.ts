// BMT Canarsie. The twin spurs at the middle of the L island always
// remain separate. Each stair comes up beside, then turns toward, the
// southern end of one Broadway island. The paid concourse by ES219 is
// farther east, on the other side of this split.
import type {Batch} from './geometry.ts'
import {avenue,roomFrame,street,type Axis,type Flight} from './hub-plan.ts'
import {at,blade,box,run} from './hub-room.ts'
import {gate,landingCut,linkHall,paidHall,spanFlight} from './hub-paid.ts'
import {wayfinding} from './union-stairs.ts'
import {connector} from './union-gallery-signs.ts'
import {landing,high,roof,type Plan} from './square-plan.ts'

const amber=0xc38a36,teal=0x356459,steel=0x333c3d
const ledge=avenue(landing),sky=avenue(high)
export const eastGate=-31.223,eastGap:[number,number]=[-8.923,-4.452]

function cast(state:Plan,b:Batch,axis:Axis,d:number,x:number,gold=false){
  const y=roof(axis.h),tone=gold?amber:teal
  state.blocks.push(box(axis,d-.188,d+.188,x-.188,x+.188))
  b.pole('column',d,x,y/2,.142,y,tone)
  for(const [v,r,h] of [[.102,.198,.204],[.246,.159,.094],
    [y-.342,.161,.098],[y-.244,.195,.121],[y-.133,.228,.138]])
    b.pole('column',d,x,v,r,h,v<.2?steel:tone)
  b.box('column',d,x,y-.057,.568,.113,.568,steel)
}
function transfer(state:Plan,b:Batch,west:boolean,q:Flight){
  const train=state.lines.get('L03')!,bd=state.lines.get('R20')!
  const hole=landingCut(state,train,q)
  const tip=bd.flights.find(v=>v.to===landing&&v.ctx.deck.uptown!==west)!
  landingCut(state,bd,tip)
  const {o}=tip,d=o.ascent!>0?o.a:o.z
  const end=[at(bd.axis,d,o.l),at(bd.axis,d,o.r)].sort((a,b)=>a[0]-b[0])
  const [lo,hi]=west?[-99.68,-96.51]:[-76.036,-72.641]
  const head=2.315,y=roof(landing)
  const boundaries=west?[-100.023,-86.736]:[-85.764,-72.373]
  const arrival=box(ledge,-2.397,head,boundaries[0],boundaries[1])
  paidHall(state,b,arrival,y,[hole],[],[[2,lo,hi]],[lo+1.383],0x8f6833)
  linkHall(state,b,[[lo,head],[hi,head],end[1],end[0]],landing,y,
    wayfinding(b,west?'Downtown & Brooklyn':'Uptown & Queens','NQRW'),
    connector(b,'L03'),0x44685b,true)
}

function universityPlace(state:Plan,b:Batch,holes:ReturnType<typeof landingCut>[]){
  const line=state.lines.get('L03')!
  const down=roomFrame(-133.062,-3.11,landing,Math.PI)
  const {low,high:top}=spanFlight(state,b,line,down,0,0,3.314,0,roof(landing),amber)
  const lower=box(ledge,-14.67,3.83,-148.57,-121.112)
  paidHall(state,b,lower,roof(landing),holes,[low],[],[-145.678,-137.161,-128.465,-123.547],amber)
  const u=avenue(0)
  const upper=box(u,-18.073,-1.81,-144.95,-118.475)
  paidHall(state,b,upper,roof(0),[top],[],[[-2,-138.14,-126.14]],
    [-142.823,-136.152,-130.03,-124.06],teal)
  gate(state,b,line,street(0),-132.14,18.073,-1,12,'14 St & University Place',5,roof(0),undefined,{highExit:false})
  run(state,b,u,()=>{
    for(const x of [-138.161,-127.545])for(const d of [-6.75,-11.325])cast(state,b,u,d,x,true)
    blade(b,-13.15,-133.06,roof(0),3.29,connector(b,'L03'),wayfinding(b,'Exit 14 St & University Place'))
  })
  run(state,b,ledge,()=>{
    blade(b,-2.705,-133.06,roof(landing),3.161,connector(b,'L03'),wayfinding(b,'Exit 14 Street'))
  })
}

function fourthAvenue(state:Plan,b:Batch,below:Flight[],above:Flight[]){
  const line=state.lines.get('L03')!
  const bottom=roomFrame(-46.035,-2.845,landing,Math.PI)
  const turn=spanFlight(state,b,line,bottom,0,0,3.574,0,roof(landing),amber)
  const crown=spanFlight(state,b,line,street(0),-42.165,13.463,2.934,high,roof(0),amber)
  const lower=box(ledge,-13.231,.612,-57.893,-32.757)
  paidHall(state,b,lower,roof(landing),below.map(q=>landingCut(state,line,q)),[turn.low],[],
    [-54.691,-49.609,-40.248,-35.29],amber)
  const mid=avenue(0)
  paidHall(state,b,box(mid,-15.655,-1.826,-49.187,-32.149),roof(0),[turn.high],[crown.low],[],
    [-48.427,-40.319,-34.93],amber)
  const east=box(sky,-16.728,4.674,-62.686,eastGate)
  const opening=above.map(q=>landingCut(state,line,q))
  paidHall(state,b,east,roof(high),[...opening,crown.high],[],
    [[1,...eastGap],[-2,-59.975,-47.975]],[-59.453,-53.161,-46.901,-39.063,-32.402],teal)
  gate(state,b,line,street(high),-53.975,16.728,-1,12,'14 St & 4 Av',5,roof(high),undefined,{highExit:'paired'})
  run(state,b,sky,()=>{
    // The orange iron frames around ES219 sit next to gray cast posts
    // under the wider 14th Street opening.
    for(let x=-58.671;x< -35.4;x+=4.572){
      cast(state,b,sky,2.917,x,true)
      // The east bay spans the EL218 landing. Keep the full width
      // between the car doors and the turn towards the gallery.
      if(x< -36)cast(state,b,sky,.231,x,true)
      b.box('column',2.917,x,roof(high)-.154,4.57,.152,.162,steel)
    }
    for(const x of [-54.15,-48.89,-43.63,-38.37])for(const d of [-4.077,-9.62])
      cast(state,b,sky,d,x)
    for(let d=-15.286;d<4.5;d+=3.048){
      b.box('column',d,-46.943,roof(high)-.044,31.45,.088,.113,0x726f68)
    }
    blade(b,-10.746,-34.776,roof(high),3.003,connector(b,'635'),connector(b,'L03'))
  })
  run(state,b,street(high),()=>{
    blade(b,-33.598,6.559,roof(high),3.205,connector(b,'635'),connector(b,'L03'))
    blade(b,-45.294,6.661,roof(high),3.125,connector(b,'635'),wayfinding(b,'Exit 14 St & 4 Av'))
  })
  run(state,b,mid,()=>{
    blade(b,-11.744,-46.035,roof(0),3.076,connector(b,'L03'),connector(b,'635'))
  })
  run(state,b,ledge,()=>{
    blade(b,-2.459,-46.035,roof(landing),3.193,connector(b,'L03'),connector(b,'635'))
  })
}

export function canarsieHalls(state:Plan,b:Batch){
  const line=state.lines.get('L03')!
  const [west,north,dt,ut,a,z,es,lift]=line.flights
  transfer(state,b,true,dt)
  transfer(state,b,false,ut)
  universityPlace(state,b,[west,north].map(q=>landingCut(state,line,q)))
  fourthAvenue(state,b,[a,z],[es,lift])
}
