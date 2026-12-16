import type {BayContext} from './nyc-bay.ts'
import {platformEnds} from './outdoor-ends.ts'
import {botanicDetails} from './botanic-platform.ts'
import {prospectDetails} from './prospect-park.ts'
import {secondaryDeck} from './outdoor-levels.ts'
import {stationHouses} from './outdoor-houses.ts'
import {stillwell} from './outdoor-stillwell.ts'
import {substructure} from './outdoor-structure.ts'

export {platformShelter as outdoorRoof} from './outdoor-roof.ts'
export {outdoorWall} from './outdoor-walls.ts'
export function outdoorDetails(ctx:BayContext){
  if(ctx.id==='S04')return botanicDetails(ctx)
  if(ctx.id==='D26'||ctx.id==='S03')return prospectDetails(ctx)
  platformEnds(ctx)
  substructure(ctx)
  stationHouses(ctx)
  secondaryDeck(ctx)
  if(ctx.id==='D43')stillwell(ctx)
}
