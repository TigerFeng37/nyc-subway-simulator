import type {Surfaces} from './materials.ts'
export const west=12400,north=7920,w=1024,h=2304,step=4

// One low-frequency field for both sides of the shoreline. R = dry land,
// G = light reaching the ground through the low brush. Coarser mip levels
// approximate water depth without a screen-space depth or refraction pass.
// The original polygon meshes still determine the exact waterline.
export function tideMask(area:number[][][]){
  const data=new Uint8Array(2*w*h).fill(255)
  const rows=Array.from({length:h},()=>[] as number[])
  for(const polygon of area)for(const ring of polygon){
    for(let i=0,j=ring.length-2;i<ring.length;j=i,i+=2){
      const x=(ring[i]*.1-west)/step,y=(ring[i+1]*.1-north)/step
      const u=(ring[j]*.1-west)/step,v=(ring[j+1]*.1-north)/step
      const lo=Math.max(0,Math.ceil(Math.min(y,v)-.5)),hi=Math.min(h,Math.ceil(Math.max(y,v)-.5))
      for(let a=lo;a<hi;a++)rows[a].push(x+(u-x)*(a+.5-y)/(v-y))
    }
  }
  for(let y=0;y<h;y++){
    const hits=rows[y].sort((a,b)=>a-b)
    for(let j=0;j+1<hits.length;j+=2){
      const first=Math.max(0,Math.ceil(hits[j]-.5)),last=Math.min(w,Math.ceil(hits[j+1]-.5))
      for(let x=first;x<last;x++)data[2*(y*w+x)]=0
    }
  }
  return data
}

// A single raster serves the land mesh, water shader and planting.
const fields=new WeakMap<Surfaces,{area:number[][][];data:Uint8Array}>()
export function tideField(kit:Surfaces,area:number[][][]){
  const field=fields.get(kit)
  if(field?.area===area)return field.data
  const data=tideMask(area)
  fields.set(kit,{area,data})
  return data
}
