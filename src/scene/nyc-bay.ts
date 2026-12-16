// Lateral x increases to the driver's right, d increases along the run.
// All vertical dimensions include platform height above top of rail.
import type {Island,section} from '../union.ts'
import type {Batch} from './geometry.ts'
import type {Station} from './station.ts'
import type {unionSigns} from './union-signs.ts'
import type {unionStairs} from './union-stairs.ts'

export type Opening=ReturnType<typeof unionStairs>[number]
export type Rect={a:number;z:number;l:number;r:number}
export type Deck=Island&{a:number;z:number;uptown:boolean;panels:ReturnType<typeof unionSigns>
  // Some elevated platforms have a deep sill or screen inside the deck edge.
  rearScreen?:{a:number;z:number;face:number;end:number}
  // Raised name tablets and piers can leave only part of a tile bay usable.
  rearPanel?:(d:number)=>number|undefined
}
export interface BayContext {
  station:Station
  plan:ReturnType<typeof section>
  id:string
  b:Batch
  deck:Deck
  f:number
  y:number
  north:number
  labels:Station['labels']
  openings:Opening[]
  blocks:Rect[]
  fare:(offset:number,street:string,width?:number,lift?:string,passage?:boolean)=>void
}
