// Bergen St on the IRT is two independent side stops. President St
// opens from one deep island into a common hall under Nostrand Avenue.
import type {Crossing} from './paid-station.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {wells} from './paid-wells.ts'
import {daylightRamp} from './hub-light.ts'
import {bergenHall,presidentHall} from './nostrand-lobby.ts'
import {localStreet} from './nostrand-street.ts'
import {floor,hall,ceiling,flatbush,nostrand,gateAt,boothWidth,
  topStair,topBelt,shaftWidth,beltLength} from './nostrand-plan.ts'

export const bergen:Crossing={
  tracks:{'236':{service:'2',grid:floor}},
  access(ctx){
    ctx.fare(gateAt(ctx.deck.uptown),'Bergen St & Flatbush Av',boothWidth,undefined,true)
  },
  daylight:p=>daylightRamp(p.h,5.178,flatbush.h),
  parts:[
    {name:'Bergen St fare controls',make:bergenHall},
    {name:'Flatbush Av',make:localStreet}
  ]
}
export const president:Crossing={
  tracks:{'241':{service:'2',grid:floor}},
  access(ctx,line){
    const bank=wells(ctx,line,hall.h,ceiling,'Manhattan & Flatbush Av','25',undefined,'Exit President St & Nostrand Av')
    bank.stairs(topStair-stairRun(hall.h)/2,1,shaftWidth)
    bank.belt(topBelt+beltLength/2,-1,'ES304',0,1,1.683,beltLength)
  },
  daylight:p=>daylightRamp(p.h,8.145,nostrand.h),
  parts:[
    {name:'Nostrand Av mezzanine',make:presidentHall},
    {name:'President St',make:localStreet,show:p=>p.h>6.455}
  ]
}
