import type {Line,Stop} from './lines.ts'
import {displayLine} from './identity.ts'

export const lineName=(code:string)=>displayLine(code).en
export const operatorName=(code:string)=>displayLine(code).operatorEn
export const modelName=(line:Line)=>line.train.series
export const stationName=(s:Pick<Stop,'name'|'en'>)=>s.en||s.name
