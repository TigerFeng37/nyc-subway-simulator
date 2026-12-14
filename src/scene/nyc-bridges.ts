import {spanAt} from '../nyc-land.ts'
import type {Batch} from './geometry.ts'
import {baySection} from './nyc-bridge-bay.ts'
import {liftSection} from './nyc-bridge-lift.ts'
import {eastRiverSection} from './nyc-bridge-suspension.ts'

export function bridgeSection(b:Batch,a:number,z:number){
  const p=spanAt(b.course,(a+z)/2)
  if(!p)return false
  if(p.kind==='manhattan'||p.kind==='williamsburg')eastRiverSection(b,p,a,z)
  else if(p.kind==='broadway')liftSection(b,p,a,z)
  else if(p.kind.endsWith('Channel'))baySection(b,p,a,z)
  else return false
  return true
}
