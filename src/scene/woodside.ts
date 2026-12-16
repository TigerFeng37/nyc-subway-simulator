import type {Crossing} from './paid-station.ts'
import {cuts} from './paid-wells.ts'
import {hall,rail} from './woodside-plan.ts'
import {platformLifts,woodsideAccess} from './woodside-platform.ts'
import {railroad} from './woodside-railroad.ts'
import {streetAccess} from './woodside-street.ts'
import {stationHouse} from './woodside-hall.ts'
import {woodsideSteel} from './woodside-steel.ts'
import {hallFittings} from './woodside-fittings.ts'

export const woodside:Crossing={
  tracks:{'712':{service:'7',grid:rail}},
  access:woodsideAccess,
  parts:[{name:'61 St • Woodside & LIRR',make(state,b){
    const {holes,above}=cuts(state,hall.h)
    platformLifts(state,b)
    railroad(state,b,holes)
    streetAccess(state,b,holes)
    stationHouse(state,b,holes,above)
    woodsideSteel(state,b)
    hallFittings(state,b)
  }}]
}
