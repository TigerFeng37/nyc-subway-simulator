import type {BayContext} from './nyc-bay.ts'
import {accessBay} from './union-stairs.ts'
import {registerAlcove} from './union-gallery-layout.ts'
import type {Line} from './hub-plan.ts'
import {wells} from './paid-wells.ts'
import {longRise} from './ind-ridge-plan.ts'
import {axes,createPlan,deepStation,deepPlan,rect,type DeepPlan} from './atlas-deep-layout.ts'
export {deepStation} from './atlas-deep-layout.ts'

// The small ramp at 190 Street and the low stair into the 168 Street lift
// hall connect directly to the side of a platform, under the gallery.
function alcove(ctx:BayContext,plan:DeepPlan){
  const {b,id,north}=ctx
  const {east,west,room}=axes(ctx)
  const ind=id==='A05',direct=id==='111'
  const x=ind||direct?east:west,side=ind||direct?north:-north
  const offset=ind?31.36:direct?5.795:27.18
  const width=ind?3.418:direct?4.29:7.128
  const depth=ind?10.041:direct?5.755:6.935
  const height=ind?.624:direct?0:.672
  const bounds=room(offset-width/2,offset+width/2,x-side*1.201,x+side*depth)
  plan.lobby={...bounds,side,x,offset,depth,height,ramp:ind}
  const run=ind?7.48:1.124
  registerAlcove(b,bounds,u=>height*Math.max(0,Math.min(1,((u-x)*side-.128)/run)))
  if(direct){
    registerAlcove(b,room(-2.28,13.87,x+side*1.253,x+side*depth),()=>0)
  }else if(!ind){
    // Only the raised landing facing the four cars has an A/C transfer.
    registerAlcove(b,room(12.64,30.75,x+side*1.253,x+side*depth),()=>height)
    plan.portals.push({...room(12.76,30.62,x+side*4.664,x+side*depth),height,station:'to-A09'})
  }
}

function makeLandings(ctx:BayContext,q:DeepPlan){
  const {id,north,plan:{left,right}}=ctx
  const {room,east,west,x}=axes(ctx)
  const add=(a:number,z:number,l=left,r=right)=>q.landings.push(room(a,z,l,r))
  if(id==='110'){
    add(-28.8,-23.2)
    add(-33.5,-18.5,west,west-north*7.81)
  }else if(id==='111'){
    add(3.65,7.94)
    add(-2.28,13.87,east,east+north*5.913)
    alcove(ctx,q)
  }else if(id==='112'){
    add(12.09,14.012)
    add(15.061,16.983)
    // A gap between two bridges is visible from the tracks.
    add(14.012,15.061,left,left+2.31)
    add(14.012,15.061,right-2.31,right)
    alcove(ctx,q)
  }else if(id==='231'){
    add(-2.629,2.629,x-1.77,x+1.77)
    add(-1.835,1.835,x+north*1.77,x+north*18.26)
    // The stair shaft between EL310 and EL311 occupies its own bay.
    add(-6.246,6.246,x+north*18.26,x+north*24.345)
  }else if(id==='A05'){
    add(22.48,41.36)
    add(25.23,38.26,east,east+north*6.578)
    alcove(ctx,q)
  }else if(id==='A06'){
    add(-79.8,-63.2)
    add(62.3,81.6)
    add(-63.2,62.3,x-2.236,x+2.236)
    for(const [a,z] of [[-34.18,-30.457],[30.457,34.18]]){
      add(a,z,left,x-2.236)
      add(a,z,x+2.236,right)
    }
    add(64.78,78.71,east,east+north*8.473)
  }
}

export function deepAccess(ctx:BayContext,ridge?:Line){
  const {id,b,north,deck,f,labels,openings}=ctx
  if(!deepStation(id))return false
  const {at,x}=axes(ctx)
  const q=deepPlan(b)??createPlan(ctx)
  if(ridge)q.ridge=true
  if(!q.landings.length)makeLandings(ctx,q)
  const {left,right,inward:s}=deck
  const rear=s>0?right:left
  const flight=(offset:number,dir:number,width:number,gap:number)=>{
    const p=deck.island?x:rear-s*(gap+width*.5)
    const head=at(offset),ascent=dir*north
    const steps=2*Math.round(q.rise/.346)
    const foot=head-ascent*(steps*.284+1.16)
    const stair={...rect(foot,head,p-width*.5,p+width*.5),opening:'up' as const,ascent,
      side:s,head,foot,steps,rise:q.rise,sideWall:id==='231'||id==='110'?0:undefined}
    openings.push(stair)
    q.flights.push(stair)
  }
  if(id==='110'){
    flight(-28.8,1,1.781,.21)
    flight(-23.2,-1,1.781,.21)
  }else if(id==='111'){
    flight(3.65,1,1.823,.156)
    flight(7.94,-1,1.823,.156)
  }else if(id==='112'){
    flight(12.09,1,1.756,.124)
    flight(16.983,-1,1.756,.124)
  }else if(id==='231'){
    flight(-2.629,1,2.12,0)
    flight(2.629,-1,2.12,0)
  }else if(id==='A05'){
    flight(22.48,1,1.978,.906)
    flight(41.36,-1,1.978,.906)
  }else if(id==='A06'){
    for(const [offset,dir] of [[-63.2,-1],[-30.457,-1],[30.457,1],[62.3,1]]){
      flight(offset,dir,1.874,.695)
    }
    const code=deck.uptown?'EL517':'EL518'
    if(ridge){
      const side=(rear-s*1.697-(left+right)/2)*north
      const bank=wells(ctx,ridge,ridge.axis.h+q.rise,2.868,deck.uptown?'Inwood–207 St':'Downtown & Brooklyn','A')
      q.risers.push(bank.ride(68.83,-1,code,side,2.39,2.48))
    }else{
      const car=accessBay(b,at(68.83),rear-s*1.697,f,q.h,north,labels,0x315042)
      car.elevator(0,-1,code)
      openings.push(...car.openings)
      q.risers.push(...car.openings)
    }
    if(!deck.opposite){
      const up=accessBay(b,at(-79.8),x,q.h,q.h+3.02,north,labels,0x244437,false,false,false,true)
      const height=ridge?longRise:5.626,length=(Math.ceil(height/.196)+6)*.35
      for(let j=0;j<3;j++)up.escalator(-length*.5,-1,'ES'+(117+j),height,(j-1)*1.714,1.68,undefined,j===0)
      q.upper.push(...up.openings)
    }
  }
  return true
}
