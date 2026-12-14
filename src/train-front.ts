import type {Dir,Line} from './lines.ts'
import {displayCode} from './identity.ts'

// Only R211s have an outward-facing destination screen. The roll signs
// and red LED panels on other classes show the route in either direction.
export function frontFile(line:Line,dir:Dir){
  const series=line.train.series
  const display=series.startsWith('R211')?'-'+line.stops[dir===1?line.stops.length-1:0].code:''
  return series+'-'+displayCode(line.code)+display+'.webp'
}
