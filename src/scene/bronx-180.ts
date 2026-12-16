// E 180 St, complex 426. Both elevated IRT islands share one ground
// circulation system running beneath the original Westchester platforms.
import type {Course,Platform} from '../course.ts'
import {section} from '../union.ts'
import type {Lookout} from './nyc-lookouts.ts'
import type {Crossing} from './paid-station.ts'
import {east180Site} from '../nyc-bronx-180.ts'
import {type Point,local,position} from './hub-plan.ts'
import {mixed} from './mixed-station.ts'
import {stationLifts,wells} from './paid-wells.ts'
import {court,hall,irt,passage,roof} from './bronx-180-plan.ts'
import {hallways} from './bronx-180-hall.ts'
import {grounds,plaza} from './bronx-180-plaza.ts'
import {administration} from './bronx-180-villa.ts'
import {clockUpdate} from './bronx-180-clock.ts'
import {south} from './bronx-180-south.ts'
import {yard} from './bronx-180-yard.ts'
import {layups} from './bronx-180-stock.ts'
import {westchester} from './bronx-180-westchester.ts'
import {sidings} from './bronx-180-tracks.ts'
import {unionport} from './bronx-180-unionport.ts'
import {overhead,staffClearance} from './bronx-180-bridge.ts'

// The transfer arcade and lower portal have solid ceilings. The lower
// view never needs hundreds of metres of yard track or parked cars.
const onEl=(p:Point)=>p.h>hall+1.52
export const east180:Crossing={
  ...mixed(east180Site,['213'],east180Site.street-4.5),
  tracks:{'213':irt},
  access(ctx,line){
    const up=ctx.deck.uptown
    const bank=wells(ctx,line,hall,roof,up?'Wakefield & Dyre Av':'Manhattan & Brooklyn',
      '25',undefined,'Exit Morris Park Av & E 180 St')
    bank.stairs(-17.073,-1,2.247)
    // Resolve the MTA equipment points along the OSM islands. The raw
    // lateral offsets fall outside the platforms, so honour the listed
    // service direction and centre each shaft on its actual island.
    bank.ride(up?-1.605:-3.566,-1,up?'EL159':'EL160',0,2.378,2.464)
    bank.stairs(8.14,1,2.247)
    staffClearance(ctx)
  },
  parts:[
    {name:'White Plains Road mezzanine and passage',make:hallways},
    {name:'Staff bridge and signal tower',make:overhead},
    {name:'East 180 Street entrance',make:south},
    {name:'E 180 Street elevators',make:stationLifts},
    {name:'NYW&B Administration Building',make:administration,update:clockUpdate},
    {name:'Morris Park Avenue forecourt',make:plaza},
    {name:'Morris Park Avenue grounds',make:grounds},
    {name:'Westchester platforms and viaduct',make:westchester},
    {name:'East 180 Street layup and shop leads',make:sidings,show:onEl},
    {name:'East 180 Street Maintenance Shop',make:yard},
    {name:'Unionport Yard',make:unionport,show:onEl},
    {name:'Stabled IRT cars',make:layups,show:onEl}
  ]
}

export function east180Lookouts(c:Course,st:Platform):Lookout[]{
  const {rails,decks}=section(st),k=-c.dir
  const eye=position(court,98.916,-3.939),target=position(passage,70.646,0)
  const q=local(irt.grid,eye),bearing=Math.atan2(target.u-eye.u,target.v-eye.v)*180/Math.PI
  const deck=decks.find(d=>!d.opposite)!
  return [
    {name:'Morris Park Avenue',offset:k*q.d,x:(rails[0]+rails.at(-1)!)/2+k*q.x,
      height:q.height,bearing:(bearing+360)%360,tilt:15.536,fov:47.13},
    {name:'E 180 St platform',offset:-36.814*k,x:deck.right-1.902,
      bearing:43.56-k*1.72,tilt:1.53,fov:54}
  ]
}
