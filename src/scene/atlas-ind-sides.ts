// Side platforms sharing a back wall between local and express levels.
// Stair bases belong to the lower station. Reference them to the center
// of the upper platform even where its stopping mark is different.
import type {BayContext} from './nyc-bay.ts'
import {fiftiethOffset} from '../nyc-ind-levels.ts'
import {serviceSeparation} from '../nyc-stacks.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {sideFare} from './atlas-yorkville.ts'
import {bedfordRamp} from './atlas-bedford.ts'
import {nostrandControl,nostrandFinish} from './fulton-nostrand.ts'
import {shaft} from './atlas-service-stairs.ts'
import {accessBay} from './union-stairs.ts'
import {blockTile} from './atlas-tiles.ts'
import {porcelain} from './bmt-ceramic.ts'
import {HALF} from './geometry.ts'

// At 50 St both tracks are visible from the northern end. At Nostrand
// a wall on each side encloses the two empty center trackways.
function partition(ctx:BayContext){
  const {b,f,y,deck,north:k,id}=ctx
  const s=deck.inward,edge=s>0?deck.left:deck.right
  const full=id==='A46',track=edge-s*ctx.station.st.edge
  const x=track-s*1.95,a=deck.a+(k<0&&!full?39.31:0),z=deck.z-(k>0&&!full?39.31:0)
  const tile=porcelain(b),band=full?0xc8953c:0x50386d
  const face=blockTile(b,atlasStops[id],full?'NOSTRAND':'50')
  b.sweep(tile,a,z,[[x,-.391,.36],[x,f,1.01],[x,f+2.302,.88],[x,y,.49]],0xdcd8cd,1.829)
  b.sweep('base',a,z,[[x+s*.017,-.406],[x+s*.017,.427]],0x383533)
  if(full){
    b.sweep('paint',a,z,[[x+s*.012,f+1.787],[x+s*.012,f+2.318]],0x684327)
    b.sweep('paint',a,z,[[x+s*.024,f+1.834],[x+s*.024,f+2.265]],band)
  }
  for(let d=a+2.2;d<z-.41;d+=4.572){
    b.face(face,d,x+s*.034,f+1.548,full?1.031:.382,.171,s*HALF)
    b.box('column',d+1.91,x+s*.051,(y-.391)*.5,.092,y+.391,.151,0x52534b)
    for(const h of [.803,1.017,1.129])b.box('paint',d+1.91,x+s*.118,h,.12,.064,.172,0x737474)
  }
  for(const h of [.803,1.017,1.129])b.pipe('rubber',a,z,x+s*.14,h,.052,0x3e3b39)
  // Close the ends of the chase, leaving the last bay open to view.
  const far=full?x-3.86*s:(ctx.plan.rails[0]+ctx.plan.rails[1])/2
  for(const d of [a,z]){
    b.box('cement',d,(x+far)/2,(y-.391)*.5,Math.abs(x-far)+.03,y+.391,.178,0x62635e)
  }
}

export function sideAccess(ctx:BayContext){
  const {b,f,y,deck,id,north,labels,plan}=ctx
  const level=serviceSeparation(id),s=deck.inward
  const low=deck.level===1,midtown=id==='A25'
  const back=s>0?deck.right:deck.left
  const shift=midtown&&low?fiftiethOffset:0
  const x=back-s*1.344
  const up=deck.uptown
  const to=midtown?(up?'Uptown':'Downtown'):(up?'Manhattan':'Queens')
  const flights=midtown?up?[-56,-4,34]:[-71,-21,34]:[-80.772,-21.336,35.052,80.772]
  for(const at of flights)shaft(ctx,x,at+shift,at>0?1:-1,1.838,0,level,
    [to,midtown?'C':'A',true],[to,midtown?'E':'C'])
  if(low)partition(ctx)
  if(!midtown)nostrandFinish(ctx)
  if(midtown&&!up){
    shaft(ctx,x,-46+shift,-1,1.69,0,level,['Downtown','C',true],['No Entry',''],'ES264X')
    const bay=accessBay(b,deck.d,x,f,y,north,labels,plan.site.post)
    bay.elevator(-32+shift,1,'EL208X',0,2.139,2.512,low?'To C & street':'To E')
    ctx.openings.push(...bay.openings)
  }
  if(low)return
  if(midtown){
    if(up){
      sideFare(ctx,56.97,'W 51 St & 8 Av',8.49)
      sideFare(ctx,-30.56,'W 50 St & 8 Av',14.812)
    }else{
      sideFare(ctx,-6.461,'W 50 St & 8 Av',12.61)
      sideFare(ctx,-86.14,'W 49 St & 8 Av',13.682,'EL207X')
    }
  }else{
    nostrandControl(ctx)
    bedfordRamp(ctx)
  }
}
