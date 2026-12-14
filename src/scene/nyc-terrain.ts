// A light-weight interpolant of NYC footprint ground elevations. It is
// used only for the district mesh outside the surveyed track and street
// cross-section. Zero in the source is often an unavailable observation.
import {districtId} from './nyc-districts.ts'
const step=41
const shared=new WeakMap<Int32Array,Terrain>()
export class Terrain{
  private heights=new Map<number,number>()
  constructor(blocks:Int32Array){
    const buckets=new Map<number,number[]>()
    for(let k=0;k<blocks.length;k+=8){
      const h=blocks[k+6]*.1
      if(h<=0||h>130)continue
      const id=districtId(Math.round(blocks[k]/(4*step)),Math.round(blocks[k+1]/(4*step)))
      const b=buckets.get(id)
      if(b)b.push(h)
      else buckets.set(id,[h])
    }
    for(const [id,b] of buckets){
      b.sort((x,y)=>x-y)
      this.heights.set(id,(b[b.length>>1]+b[(b.length-1)>>1])*.5)
    }
  }
  height(x:number,z:number,fallback:number){
    const u=x/step,v=z/step,i=Math.round(u),j=Math.round(v)
    let sum=0,weight=0
    for(let a=i-2;a<=i+2;a++)for(let b=j-2;b<=j+2;b++){
      const sq=(a-u)**2+(b-v)**2
      if(sq>5.06)continue
      const h=this.heights.get(districtId(a,b))
      if(h===undefined)continue
      const w=(1-sq/5.0625)**2/(.37+sq)
      sum+=h*w;weight+=w
    }
    // Bound the influence of a lone building at the shore.
    const floor=Math.max(0,.385-weight)
    return (sum+floor*fallback)/(weight+floor)
  }
}
export function terrainFor(data:Int32Array){
  let heights=shared.get(data)
  if(!heights){heights=new Terrain(data);shared.set(data,heights)}
  return heights
}
