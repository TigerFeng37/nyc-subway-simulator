import {cityHallTiles} from './nyc-terminal-faience.ts'
import {cityHallVaults} from './city-hall-vaults.ts'
import {cityHallStairs} from './city-hall-stairs.ts'
import {cityHallFittings} from './city-hall-fittings.ts'
import {cityHallTrack,expressBore} from './city-hall-track.ts'
import type {CityHallLoop} from '../nyc-city-hall.ts'
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'

// The train, track, room, and both portals share the same survey. Use
// southbound coordinates even when building the scenery for an uptown 6.
export function cityHallLoop({b,plan,station}:BayContext){
  const loop=b.course.cityHall!
  cityHallTrack(station.cityHall?.approach??b,loop,loop.edge,loop.start)
  cityHallTrack(station.cityHall?.returning??b,loop,loop.finish,loop.exit)
  expressBore(b,loop,plan.rails)
  // A standalone terminal mesh has no streaming owner.
  if(!station.cityHall)cityHallChamber(loop,b,b)
}

export function cityHallChamber(loop:CityHallLoop,chamber:Batch,stair:Batch){
  cityHallTrack(chamber,loop,loop.start,loop.finish)
  const tiles=cityHallTiles(chamber)
  chamber.onRail(d=>loop.frame(d),()=>{
    cityHallVaults(chamber,loop,tiles)
    cityHallFittings(chamber,loop)
  })
  stair.onRail(d=>loop.frame(d),()=>cityHallStairs(stair,loop,tiles))
}
