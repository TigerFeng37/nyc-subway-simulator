import {broadway96Site as site} from '../nyc-broadway-96.ts'
import {type Line,position,roomFrame} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import {track} from './mixed-station.ts'
import {header,guard,stairRun} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {wells} from './paid-wells.ts'

export const irt=track(site,'120','1')
export const rail=irt.grid,street=site.street,low=rail.h
export const middle=22.36,underD=55,corner=-119.67
export const platformX=5.944,gateX=16.53
export const plaza={...rail,h:street},mezz={...rail,h:20.53},pass={...rail,h:11.856}
export const transverse=(d:number,x:number,h:number,side=1)=>{
  const {u,v}=position(rail,d,x)
  return roomFrame(u,v,h,site.tracks['120'].angle+side*Math.PI/2)
}
export const iron=0x323337,steel=0xb1b3ae,red=0x933932
export const directions=(up:boolean)=>up?'Uptown & The Bronx':'Downtown & Brooklyn'
export const halfCab=1.243,innerCab=4.524,outerCab=6.657
export const stairTop=3.075,houseEdge=9.568
export const streetFoot=stairTop+stairRun(street-low)
export const underTop=2.081+stairRun(low-pass.h)

// Each island has two opposing stairs flanking the transverse elevator.
// The lower treads extend under the sidewalk. Stop the street-level
// guard at the stone plinth of the curved end window.
export function platformAccess(ctx:BayContext,line:Line){
  const {b,f,y,north,deck,labels}=ctx
  const side=deck.uptown?1:-1,title=directions(deck.uptown)
  const x=(deck.left+deck.right)/2,center=line.axis.d+north*middle
  const bank=accessBay(b,line.axis.d,x,f,y,north,labels,red,false,deck.uptown,false,true)
  const house={...ctx,f:f+street-low,y:f+street-low+3.87}
  for(const k of [-1,1]){
    bank.stair(middle+k*(stairTop+streetFoot)/2,-k,2.208,'',street-low)
    const o=bank.openings.at(-1)!
    ctx.openings.push(o)
    line.flights.push({ctx,o,from:low,to:street})
    header(ctx,o,wayfinding(b,'Exit 96 St & 95 St|Broadway'))
    header(house,o,wayfinding(b,title,'123','',true),true)
    reveal(ctx,o,y,house.f)
    const cut=center+north*k*houseEdge
    guard(house,{...o,...(k*north>0?{z:cut}:{a:cut})})
  }
  const shaftX=line.axis.x+side*north*(outerCab+innerCab)/2
  const cabin={a:center-halfCab,z:center+halfCab,
    l:shaftX-(outerCab-innerCab)/2,r:shaftX+(outerCab-innerCab)/2,
    opening:'up' as const,ascent:north}
  ctx.openings.push(cabin)
  line.flights.push({ctx,o:cabin,lift:side<0?'EL145':'EL146',from:low,to:street})
  // The old stair pairs finish at the remaining portion of the
  // underpass. Neither route reopens the old side-platform exits.
  for(const k of [-1,1]){
    bank.stair(underD+k*(2.081+underTop)/2,k,2.118,'',low-pass.h,0,true)
    const o=bank.openings.at(-1)!
    ctx.openings.push(o)
    line.flights.push({ctx,o,from:low,to:pass.h})
    const under={...ctx,f:f+pass.h-low,y:f+pass.h-low+2.679}
    reveal(ctx,o,under.y,f-.146)
    header(ctx,o,wayfinding(b,directions(!deck.uptown),'123','',true),true)
    header(under,o,wayfinding(b,title,'123'))
  }
  const stairs=wells(ctx,line,mezz.h,2.976,title,'123',undefined,'Exit 94 St & Broadway')
  stairs.stairs(-69.67,-1,2.19)
}
