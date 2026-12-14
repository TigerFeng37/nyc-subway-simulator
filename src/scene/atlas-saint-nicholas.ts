// 145 Street, St Nicholas Avenue. Four tracks above three. The ends
// of the old mezzanine are public, the room between them is closed.
import type {BayContext} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import {shaft,type Routewell} from './atlas-service-stairs.ts'
import {paidHall,upperFlight,throughMachine,type Control} from './atlas-paid-hall.ts'
import {serviceSeparation} from '../nyc-stacks.ts'
import {center} from './atlas-sas-layout.ts'

const controls=new WeakMap<Batch,Map<number,Routewell[]>>()

function end(k:number,north:number):Control{
  const full=k<0
  const street=full?'W 145 St & St Nicholas Av':'W 147 St & St Nicholas Av'
  const at=full?-86.6:84.3
  return {a:full?-99:33,z:full?-33:99,rise:full?4.18:6.187,pad:11.61,street,
    gates:[{street,side:north,at,width:full?13.31:8.95,highExit:!full},
      {street,side:-north,at,width:full?13.31:8.95,highExit:!full}]}
}

export function saintNicholas(ctx:BayContext){
  const {id,deck,plan,b,north}=ctx
  const low=id==='D13',height=serviceSeparation(id)
  // Share each well across floors. The lower uptown island occupies
  // the space below the upper uptown express, so do not center on it.
  const axis=center(plan.rails[0],plan.rails.at(-1)!)
  const s=deck.uptown?north:-north
  const x=axis+s*7.152
  const upper=deck.uptown?'Uptown':'Downtown & Brooklyn'
  const lower=deck.uptown?'The Bronx':'Downtown & Brooklyn'
  let halls=controls.get(b)
  if(!halls)controls.set(b,halls=new Map())
  for(const k of [-1,1]){
    const hall=end(k,north)
    for(const at of [22.86,78.31]){
      shaft(ctx,x,at*k,at>50?-k:k,2.14,0,height,[upper,'AC',true],[lower,'BD'])
    }
    const wells=halls.get(k)??[]
    halls.set(k,wells)
    if(deck.uptown){
      const at=k*59.82
      if(low)shaft(ctx,x,at,k,1.738,0,height+hall.rise,[hall.street,'',true],
        ['No Entry',''],k>0?'ES115':'ES116')
      else wells.push(throughMachine(ctx,hall,x,at,k,1.738,height))
    }
    if(low)continue
    for(const offset of [40.22,91.38]){
      const dir=offset>80?-k:k
      wells.push(upperFlight(ctx,hall,x,{at:k*offset,dir,width:2.246},[upper,'AC']))
    }
    if(deck.opposite)paidHall(ctx,hall,wells)
  }
}
