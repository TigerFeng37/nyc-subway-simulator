import {northYards} from '../nyc-inwood-yard.ts'
import type {Batch} from './geometry.ts'
import {yardGrid} from './broadway-el-yard-road.ts'
import {vanCortlandt} from './broadway-el-yard-240.ts'
import {entrance,overhaul,northern} from './broadway-el-yard-207.ts'

// Assign each block to a single streaming interval. The long Inwood
// frontage spans three intervals and the 240 St deck spans one.
export function upperShops(b:Batch,a:number,z:number){
  for(const p of northYards(b.course)){
    const at=(v:number)=>a<=p.mark-p.k*v&&p.mark-p.k*v<z
    if(p.id==='101'){
      if(at(-247))vanCortlandt(yardGrid(b,p))
    }else{
      if(at(108.2))entrance(yardGrid(b,p))
      if(at(331))overhaul(yardGrid(b,p))
      if(at(507))northern(yardGrid(b,p))
    }
  }
}
