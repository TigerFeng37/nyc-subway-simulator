// Two single-island lines meet at an angle across the Brooklyn–Queens
// boundary. Fit the stairs to those grids, the escalators to the house.
import {wyckoffSite} from '../nyc-wyckoff.ts'
import type {Crossing} from './paid-station.ts'
import {type Layout,position} from './hub-plan.ts'
import type {Batch} from './geometry.ts'
import {glassBank,mixed} from './mixed-station.ts'
import {wells} from './paid-wells.ts'
import {spanFlight} from './hub-paid.ts'
import {bank,beltA,beltX,beltW,bottom,elevated,hall,high,ivory,low,stairX,stairWidth,street,
  subway,top} from './wyckoff-plan.ts'
import {formerTrack} from './wyckoff-island.ts'
import {wyckoffPaving} from './wyckoff-tile.ts'
import {canarsieHall,myrtleHall,y} from './wyckoff-halls.ts'
import {elevators} from './wyckoff-lift.ts'
import {control,balcony} from './wyckoff-landings.ts'
import {stationHouse} from './wyckoff-house.ts'

function transfer(state:Layout,b:Batch){
  const lower=state.lines.get('L17')!,upper=state.lines.get('M08')!
  const down=spanFlight(state,b,lower,bank,bottom,stairX,stairWidth,street,y,ivory)
  const up=spanFlight(state,b,upper,hall,top,stairX,stairWidth,high,high-street-.216,ivory)
  glassBank(state,b,{id:'L17',to:high,y,cap:2.915,street,axis:{...bank,...position(bank,0,beltX)},
    a:beltA,paint:ivory,glass:true,width:beltW,units:[[-.86,'ES332',false],[.86,'ES333',true]]})
  control(state,b,down.high)
  balcony(state,b,up.high)
  return canarsieHall(state,b,down.low)
}

export const wyckoff:Crossing={
  tracks:{M08:elevated,L17:subway},
  ...mixed(wyckoffSite,['M08']),
  access(ctx,line){
    if(ctx.id==='M08'){
      const stops=wells(ctx,line,high,y,'Manhattan & Middle Village','M','to-L17')
      stops.stairs(-30.19,1,2.478)
      stops.stairs(-48.183,-1,2.564)
      stops.ride(-39.36,1,'EL398')
      formerTrack(ctx)
    }else{
      const stops=wells(ctx,line,low,y,'Manhattan & Canarsie','L','to-M08')
      stops.stairs(-41.148,1,2.23)
      stops.stairs(-13.716,-1,2.23)
      stops.stairs(18.288,1,2.253)
      stops.ride(-3.12,1,'EL397')
      wyckoffPaving(ctx)
    }
  },
  parts:[
    {name:'Wyckoff Avenue • transfer stairs and L mezzanine',make:transfer,show:p=>p.h<high+3.215},
    {name:'Myrtle Avenue • bridge',make:myrtleHall,show:p=>p.h>street-3.586},
    {name:'Myrtle–Wyckoff • station house',make:stationHouse,show:p=>p.h>low-.292},
    {name:'Myrtle–Wyckoff • elevators',make:elevators}
  ]
}
