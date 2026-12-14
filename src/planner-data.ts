import type {Line} from './lines.ts'
import {atlasStops,routeLabel} from './nyc-atlas.ts'
import {routes,unionEntry} from './nyc-selection.ts'
import {lineHeading,nameFields,routeNorth} from './scene/nyc-sign-atlas.ts'
import {unionJourney} from './union.ts'

// This is the boundary between the station model and the trip planner.
// Production evaluates it once at build time. Development and tests run
// exactly the same selectors against the current station and sign data.
type Station={
  complex:string
  borough:string
  service:string
  sign?:[string,string]
}
const stations:Record<string,Station>={}
const headings:Record<string,[string,string][]>={}
const lines:Omit<Line,'path'>[]=[]
for(const id of routes){
  const {line}=unionJourney(id,1,true,true)
  const route=routeLabel(line.code)
  headings[line.code]=line.stops.map(({code})=>{
    if(!stations[code]){
      const stop=atlasStops[code]
      stations[code]={complex:stop.complexId,borough:stop.borough,service:unionEntry(code)!.route,sign:nameFields[code]}
    }
    return [lineHeading(code,route,routeNorth(code,route,false)),lineHeading(code,route,routeNorth(code,route,true))]
  })
  // The shape is already available to both the map and the game in
  // nyc-paths.json. Never bake a second copy into the directory.
  const {path:_,...metadata}=line
  lines.push(metadata)
}
export default {lines,stations,headings}
