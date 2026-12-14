import {unionJourney,type Service} from './union.ts'
import {routes} from './nyc-services.ts'
import {atlasRoutes,atlasStops,atlasComplexes,routeLabel} from './nyc-atlas.ts'
export {routes}

// A service shares a complex only when an actual passenger call is present.
// Separate 23 St stations do not become walking transfers by name.
export const callsByStation:Record<string,Service[]>=Object.fromEntries(
  Object.keys(atlasStops).map(id=>[id,routes.filter(r=>atlasRoutes[r].includes(id))]))

export function unionEntry(station:string|null){
  if(!station)return
  const id=station.toUpperCase()
  const serving=callsByStation[id]
  if(!serving)return
  // Preserve the original station links to the detailed Manhattan runs.
  const route=id==='R20'?'N':id.startsWith('6')&&serving.includes('6')?'6':
    id.startsWith('R')&&serving.includes('R')?'R':serving[0]
  if(route)return {route,id}
}

// The specifically modeled corridors have dedicated passage destinations.
const direct={
  '635':['6','4','5'],R20:['R','N','Q','W'],L03:['L'],
  '629-4':['4','5'],'629-6':['6','6X'],R11:['R','N','W'],
  '639':['6'],Q01:['N','Q'],R23:['R','W'],
  // From Broadway's 42 St mezzanine the passage divides towards the
  // shuttle and Seventh Avenue, or the Flushing and Eighth Avenue lines.
  'times-east':['1','2','3','S'],'times-west':['7','7X','A','C','E']
} as const satisfies Record<string,readonly Service[]>
export type Passage=keyof typeof direct
export type Connection=Passage|`to-${string}`
export const connections:Record<Connection,readonly Service[]>={...direct}

// Each end of a passage has its own GTFS platform-group identity. Expose
// one choice per printed service, with diamonds distinct from locals.
for(const id of Object.keys(atlasStops)){
  const choices=callsByStation[id]
  connections[`to-${id}`]=choices.filter((r,i)=>choices.findIndex(v=>routeLabel(v)===routeLabel(r))===i)
}
export function transferLinks(id:string):Connection[]{
  const stop=atlasStops[id]
  return atlasComplexes[stop.complexId].stops.filter(other=>other!==id).map(other=>`to-${other}` as const)
}
export function transferStation(link:Connection,route?:Service):string{
  if(link==='times-east')return route==='S'?'902':'127'
  if(link==='times-west')return !route||route==='7'||route==='7X'?'725':'A27'
  return link==='629-4'||link==='629-6'?'629':link.startsWith('to-')?link.slice(3):link
}

export function transferJourney(route:Service,link:Connection,dir:1|-1){
  const trip=unionJourney(route,dir,false,true)
  const id=transferStation(link,route)
  const index=trip.line.stops.findIndex(s=>s.code===id)
  if(index<0)throw new Error('No connecting stop on '+route+' at '+link)
  trip.start=index
  if(index===0)trip.dir=1
  if(index===trip.line.stops.length-1||id==='H01')trip.dir=-1
  return trip
}
