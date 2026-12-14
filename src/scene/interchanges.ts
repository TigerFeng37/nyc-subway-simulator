// Full transfer walks may span several independent platform courses.
// Keep the main and satellite batches on the same construction path.
import type {Station} from './station.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Build} from './hub-model.ts'
import {paidAccess,paidStation,type Crossing} from './paid-station.ts'
import {herald} from './herald-square.ts'
import {fiftyThird} from './fifty-third.ts'
import {circle} from './columbus-circle.ts'
import {washington168} from './fort-washington.ts'
import {bryant} from './bryant-park.ts'
import {metropolitan} from './lorimer-link.ts'
import {fourteenth} from './fourteenth-street.ts'
import {eighth} from './eighth-avenue.ts'
import {courtSquare} from './court-square.ts'
import {fourthAvenue} from './fourth-avenue.ts'
import {riverAvenue} from './river-avenue.ts'
import {jacksonHeights} from './jackson-heights.ts'
import {bleecker} from './bleecker-link.ts'

const paid=new Map<string,Crossing>()
for(const plan of [herald,fiftyThird,circle,washington168,bryant,bleecker,courtSquare,fourthAvenue,riverAvenue,jacksonHeights,eighth,fourteenth,metropolitan])for(const stop of Object.keys(plan.tracks))paid.set(stop,plan)
import {timesInterchange} from './times-interchange.ts'
import {timesAccess} from './times-access.ts'
import {downtownInterchange,downtownAccess} from './downtown.ts'
import {ferry} from './ferry.ts'
import {essex} from './essex.ts'
import {chambers} from './chambers.ts'
import {canal} from './canal.ts'
import {wtc} from './wtc.ts'
import {fultonInterchange} from './fulton-interchange.ts'
import {fultonAccess} from './fulton-access.ts'
import {grandInterchange} from './grand-interchange.ts'
import {grandAccess} from './grand-access.ts'
import {sixtiethInterchange} from './sixtieth-interchange.ts'
import {sixtiethAccess} from './sixtieth-access.ts'
import {squareAccess} from './square-access.ts'
import {squareInterchange} from './square-interchange.ts'
import {atlanticInterchange} from './atlantic-interchange.ts'
import {atlanticAccess} from './atlantic-access.ts'
import {junctionInterchange} from './broadway-junction.ts'
import {junctionAccess} from './broadway-junction-access.ts'

export function interchange(station:Station,jobs:(()=>void)[],build:Build){
  const plan=paid.get(station.st.nyc!.id)
  if(plan)return paidStation(plan,station,jobs,build)
  return atlanticInterchange(station,jobs,build)??
    sixtiethInterchange(station,jobs,build)??
    squareInterchange(station,jobs,build)??
    timesInterchange(station,jobs,build)??
    fultonInterchange(station,jobs,build)??
    junctionInterchange(station,jobs,build)??
    downtownInterchange(station,jobs,build,[wtc,canal,chambers,essex,ferry])??
    grandInterchange(station,jobs,build)
}
export type Interchange=NonNullable<ReturnType<typeof interchange>>

export function interchangeAccess(ctx:BayContext){
  if(paidAccess(ctx))return true
  return sixtiethAccess(ctx)||squareAccess(ctx)||atlanticAccess(ctx)||timesAccess(ctx)||fultonAccess(ctx)||downtownAccess(ctx)||grandAccess(ctx)||junctionAccess(ctx)
}
