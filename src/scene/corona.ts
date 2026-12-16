import type {Crossing} from './paid-station.ts'
import {wells} from './paid-wells.ts'
import {mainHouse} from './corona-house.ts'
import {overpass} from './corona-bridge.ts'
import {canopy} from './corona-canopy.ts'
import {screens} from './corona-screens.ts'
import {rail,hall,walk,roof,stops,type Plan,liftAt,carDepth,carWidth,stairs,stairAt,
  wellWidth,platformX,manhattan,flushing} from './corona-plan.ts'

function station(site:Plan):Crossing{
  const {id,title}=site
  const junction=id==='707'
  const parts:Crossing['parts']=[{name:title+' • Roosevelt Av',make:mainHouse}]
  if(junction)parts.push({name:'Junction Blvd • accessible overpass',make:overpass})
  return {
    tracks:{[id]:{service:'7',grid:rail}},
    access(ctx,line){
      const {deck,north}=ctx
      const dest=deck.slot===0?manhattan:flushing
      const bank=wells(ctx,line,hall.h,roof,dest,'7',undefined,'Exit '+title)
      const x=platformX(id,deck.slot!)
      const offset=x-north*((deck.left+deck.right)/2-line.axis.x)
      for(const k of stairs(site))bank.stairs(stairAt(site,k),k,wellWidth(site),offset)
      if(junction){
        wells(ctx,line,walk.h,3.217,dest,'7').ride(liftAt,1,deck.slot===0?'EL426':'EL427',offset,carWidth,carDepth)
      }else screens(ctx,site)
      canopy(ctx,site)
    },
    parts
  }
}
export const coronaStations=stops.map(station)
