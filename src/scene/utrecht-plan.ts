// Positive chainage runs to 55 Street on the West End, and to Fort
// Hamilton Parkway on the Sea Beach. Each level has a different origin.
import {utrechtSite} from '../nyc-utrecht.ts'
import {track} from './mixed-station.ts'
import {type Layout,type Line,position,roomFrame} from './hub-plan.ts'
import type {Batch} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {box,run} from './hub-room.ts'
import {accessBay} from './union-stairs.ts'
import {stationLifts,wells} from './paid-wells.ts'
import {hubLifts,installLift} from './hub-lift.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {gateArrow,label,plate,towardTransfer} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {reveal} from './atlas-service-stairs.ts'

export const westEnd=track(utrechtSite,'B16','D'),seaBeach=track(utrechtSite,'N04','N')
export const street=13.22,bridge=17.038
export const house={...seaBeach.grid,h:street},landing={...house,h:bridge},cross={...westEnd.grid,h:bridge}
export const lowerRoof=3.394,upperRoof=3.035
export const green=0x305f50,cream=0xe2d9c5
export const dEdge=9.41,dStart=-93.347,dEnd=-65.37,join0=-92.94,join1=-88.09
export const nEdge=11.168,nStart=66.45,nEnd=95.77,annex=-92.515
export const tower=90.114,stairX=-4.2,wellX=9.792,depth=2.362,width=2.237

// The Coney Island-bound side has a third stop in the upper bridge.
// Its street and bridge doors open on the opposite side to the N train.
function threeStops(ctx:BayContext,line:Line){
  const {b,f,y,north,labels,deck}=ctx
  const mid=line.axis.x-north*wellX
  const lift=(floor:number,top:number,side:number,text:string)=>{
    const bank=accessBay(b,line.axis.d,mid,floor,top,north,labels,green,false,deck.uptown,false,true)
    bank.elevator(tower,side,'EL739',0,width,depth,text,true)
    return bank.openings[0]
  }
  const o=lift(f,y,1,'62 St & D mezzanine')
  const h=f+street-line.axis.h
  lift(h,h+lowerRoof,-1,'Coney Island N & D mezzanine')
  reveal(ctx,o,y,h)
  ctx.openings.push(o)
  line.flights.push({ctx,o,from:line.axis.h,to:street,lift:'EL739'})
}

export const topShaft=box(landing,tower-depth/2,tower+depth/2,-wellX-width/2,-wellX+width/2)
// The 2019 cars have destination bands immediately above the sliding
// doors. Reading the landings from the car keeps EL739's two rear doors
// aligned with the same opening in the steelwork on each floor.
function elevatorBands(state:Layout,b:Batch){
  const exit=(to:string)=>gateArrow(b,'New Utrecht Av & 62 St',0,true,to)
  const signs:Record<string,string[]>={
    EL738:[exit('D'),towardTransfer(b,'Manhattan & Queens','N',true)],
    EL739:[exit('D'),towardTransfer(b,'Coney Island & D mezzanine','N',true),exit('N')],
    EL740:[towardTransfer(b,'Manhattan & The Bronx','D',true),exit('N')],
    EL741:[towardTransfer(b,'Coney Island','D',true),exit('N')]
  }
  const priority=plate(b,'utrecht-priority',456,148,(p,w,h)=>{
    p.fillStyle='#f9f8e7';p.fillRect(0,0,w,h)
    label(p,'Please let people with',228,43,35,409,'#172334','center')
    label(p,'disabilities board first',228,100,35,409,'#172334','center')
  })
  for(const {spec} of hubLifts(state)){
    const {code,axis,rise,depth=2.362,width=1.95,intermediate=[]}=spec
    const name=plate(b,'nyc-lift-id-'+code,352,88,(p,w,h)=>{
      p.fillStyle='#161719';p.fillRect(0,0,w,h)
      label(p,code.replace('EL','EL '),w/2,h/2,62,w-22,'#fff','center')
    })
    run(state,b,axis,()=>{
      for(const [i,h] of [0,...intermediate.map(q=>q.height),rise].entries()){
        const k=i?1:-1,d=i?depth:0
        b.box('rubber',d+k*.063,0,h+2.529,width+.02,.354,.043,0x131516)
        flushPanel(b,signs[code][i],d,0,h+2.529,width-.03,.327,k*.092)
        flushPanel(b,name,d,-k*(width/2-.167),h+2.268,.314,.079,k*.024)
        flushPanel(b,priority,d,k*.871,h+1.802,.316,.103,k*.022)
      }
    })
  }
}
export function cabins(state:Layout,b:Batch){
  stationLifts(state,b)
  const line=state.lines.get('N04')!
  run(state,b,landing,()=>{
    const q={...line.ctx[0],b,f:0,y:upperRoof}
    accessBay(b,tower,-wellX,0,upperRoof,1,q.labels,green,false,false,false,true)
      .elevator(0,-1,'EL739',0,width,depth,'62 St & Coney Island N',true)
    reveal(q,{...topShaft,opening:'up'},street+lowerRoof-bridge,0)
    b.box('steel',tower,-wellX,upperRoof+.089,width+.284,.161,depth+.289,0x697477)
  })
  const {u,v}=position(seaBeach.grid,tower-depth/2,-wellX)
  const axis=roomFrame(u,v,seaBeach.grid.h,utrechtSite.tracks.N04.angle)
  installLift(state,b,{axis,code:'EL739',width:width-.282,depth,door:1.213,
    rise:bridge-axis.h,through:true,intermediate:[{height:street-axis.h,through:true}],
    labels:['Coney Island-bound N','New Utrecht Av & 62 St','D mezzanine'],
    startUp:state.main.id==='B16'})
  elevatorBands(state,b)
}

// Keep the extension visible beyond the signed north stairs. The two
// branches on the Coney Island side join at a brick-walled T landing.
function brick(ctx:BayContext,o:Opening){
  const {b,f}=ctx
  const surface=exteriorSkin(b,'brick')
  const h=f+street-seaBeach.grid.h
  for(const k of [-1,1]){
    const x=k>0?o.r:o.l
    b.sweep(surface,o.a,o.z,[[x-k*.017,f,.67],[x-k*.017,h],[x+k*.073,h],[x+k*.073,f,.75]],0xc68b68,1.152)
    b.box('cement',(o.a+o.z)/2,x,h-.044,.155,.098,o.z-o.a,0xd3bf9f)
  }
}

export function access(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown
  if(line.id==='B16'){
    const direction=up?'Manhattan & The Bronx':'Coney Island'
    const south=wells(ctx,line,bridge,upperRoof,direction,'D','to-N04')
    south.stairs(up?-71.87:-72.44,1,2.17)
    south.ride(-84.487,-1,up?'EL740':'EL741',0,2.352,2.475)
    const north=wells(ctx,line,bridge,upperRoof,direction,'D',undefined,'Exit 60 St & New Utrecht Av')
    north.stairs(up?76.93:76.41,-1,2.149)
    return
  }
  const mid=((ctx.deck.left+ctx.deck.right)/2-line.axis.x)*ctx.north
  const dx=(up?wellX:-wellX)-mid
  const direction=up?'Manhattan & Queens':'Coney Island'
  const north=wells(ctx,line,street,lowerRoof,direction,'N','to-B16')
  brick(ctx,north.stairs(72.1,1,2.006,dx))
  if(up)north.ride(86.114,1,'EL738',dx,width,depth)
  else{
    brick(ctx,north.stairs(82.495,-1,2.006,dx))
    threeStops(ctx,line)
  }
  const south=wells(ctx,line,street,lowerRoof,direction,'N',undefined,'Exit 15 Av & 63 St')
  south.stairs(-80.825,-1,2.047,dx)
}
