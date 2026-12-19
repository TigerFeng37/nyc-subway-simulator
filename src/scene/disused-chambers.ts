// Closed stations are holes in the tunnel lining. Do not leave pipes,
// standard lamps or an opaque wall between the train and a platform.
import type {Course} from '../course.ts'
import {alongSite,platformSide,type Ruin} from '../nyc-disused.ts'
import {railElevation} from '../nyc-trackwork.ts'
import {trackOffsets} from '../union.ts'
import {HALF,type Batch} from './geometry.ts'
import {archRoof,bay,frameStyle,roofBeam,slab} from './nyc-cut-cover.ts'
import {lipDistance,oldPlatform,platformDepth} from './disused-platforms.ts'
import {oldPlate} from './disused-finish.ts'

type Axes=(d:number)=>number[]
type Axis=(d:number)=>number
export const islandEnd=(p:Ruin)=>p.kind==='bridge'||p.kind==='dekalb'
export function oldLight(c:Course,site:Ruin,d:number,i:number){
  const u=alongSite(site,d),tracks=trackOffsets(c,d)
  const s=site.kind==='myrtle'||site.kind==='bleecker'?-site.dir:Math.abs(tracks[0])<Math.abs(tracks.at(-1)!)?1:-1
  const pitch=site.kind==='91st'||site.kind==='bleecker'?2:3
  if(i%pitch!==0||!platformSide(site,s,u))return
  const x=tracks.at(s>0?0:-1)!+s*(site.kind==='myrtle'?2.34:3.56)
  const rise=site.kind==='myrtle'?railElevation(c,d,s>0?0:tracks.length-1):0
  return {x,y:3.286+rise,color:site.kind==='bleecker'?0xc3d7f1:0xffc17e,intensity:pitch===2?8.2:5.8}
}

function plainSide(b:Batch,a:number,z:number,roof:number,s:number,wall:Axis){
  b.sweep('liner',a,z,[[0,-.43,.49],[0,1.046],[0,roof-.26],[0,roof,.66]],0x776f61,1.89,.89,wall)
  for(const y of [.557,.726,.891,1.496,1.637,2.086,3.61])
    b.sweep('rubber',a,z,[[-s*.05,y-.057],[-s*.171,y],[-s*.05,y+.057]],0x332e2a,.61,1.1,wall)
  for(let i=Math.ceil(a/4.572);i*4.572<z;i++){
    const d=i*4.572,x=wall(d)-s*.083
    b.box('column',d,x,roof/2,.107,roof,.147,0x43382e)
    if(i%3===1)b.box('lamp',d,x-s*.136,2.66,.097,.119,.453,0xf6cb96)
  }
}

export function oldChamber(b:Batch,site:Ruin,a:number,z:number,roof:number,side:number,axes:Axes){
  const mid=(a+z)/2,kind=site.kind
  const style=frameStyle(b.course.nearestScenery(mid).nyc!.id)
  // At Myrtle the entire room is already on the upper track grade.
  const local=kind==='myrtle'?0:railElevation(b.course,mid,0)
  const bed=-.39+(kind==='myrtle'?0:railElevation(b.course,mid,1))
  const f=(kind==='myrtle'||kind==='bergen'?1.106:1.048)+local
  function surface(s:number){
    const rail=(d:number)=>axes(d).at(s>0?0:-1)!
    const lip=(d:number)=>rail(d)+s*lipDistance(site)
    if(platformSide(site,s,alongSite(site,mid))){
      const wall=(d:number)=>lip(d)+s*platformDepth(site,s,alongSite(site,d))
      oldPlatform({b,site,a,z,s,roof,f,rail,lip,wall},side)
      return wall
    }
    const wall=(d:number)=>rail(d)+s*side
    plainSide(b,a,z,roof,s,wall)
    return wall
  }
  const left=surface(-1),right=surface(1)
  slab(b,a,z,left,right,bed,'bed',0x473f34,1.63)
  if(kind==='myrtle')slab(b,a,z,left,right,roof,'liner',0x928a7c,2.86,bay)
  else archRoof(b,a,z,roof,left,right,style)
  // IRT five-foot bents, with a wider grid and a flatter soffit on
  // the IND. Leave the circular platform columns on their own grid.
  const pitch=kind==='bergen'?bay*3:bay
  for(let i=Math.ceil(a/pitch);i*pitch<z-.000001;i++){
    const d=i*pitch,r=axes(d),x=right(d),l=left(d)
    roofBeam(b,d,roof,(x+l)/2,x-l,style)
    for(let j=1;j<r.length;j++){
      if(kind==='myrtle'&&r[j-1]-r[j]>6.5)continue // A3 crossover
      const u=(r[j-1]+r[j])/2,h=roof-.284-bed
      const color=kind==='bergen'?0x605c43:0x40372e
      b.box('column',d,u,bed+h/2,.233,h,.059,color)
      for(const k of [-1,1])b.box('column',d,u+k*.122,bed+h/2,.027,h,.249,0x493d34)
      b.box('steel',d,u,roof-.368,.39,.148,.325,0x594b39)
      b.box('cement',d,u,bed+.229,.371,.468,.435,0x564f41)
      if(kind==='worth'&&j!==2&&i%6===0){
        const s=j===1?1:-1
        b.face(oldPlate(b,'Worth',true),d,u+s*.145,2.188,.422,.178,s*HALF)
      }
      if(kind==='bergen'&&i%4===0)b.box('lamp',d,u+.146,2.751,.053,.181,.092,0xffbc69)
    }
  }
}
