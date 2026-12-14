// Beyond the upper islands, the south ramps rise between the tracks
// before joining above them. Only the affected girders have two gaps.
// The north end contains two short, separate gate enclosures.
import type {Platform} from '../course.ts'
import {section} from '../union.ts'
import type {Batch} from './geometry.ts'
import {archRoof,frameStyle,roofBeam} from './nyc-cut-cover.ts'

export const southLength=43.386,northLength=10.618,passageWidth=2.741
type Axis=(d:number)=>number

export function westRoof(b:Batch,st:Platform,a:number,z:number,roof:number,west:Axis,east:Axis){
  if(st.nyc?.id!=='A32')return
  const south=b.course.dir>0
  const edge=st.d+b.course.dir*st.half
  const far=edge+b.course.dir*southLength
  const lo=Math.min(edge,far),hi=Math.max(edge,far)
  const north=st.d-b.course.dir*st.half
  const start=Math.min(edge,north)-((south?northLength:southLength)+.2)
  const finish=Math.max(edge,north)+((south?southLength:northLength)+.2)
  if(z<start||a>finish)return
  const style=frameStyle('A32')
  const [l,r]=section(st).decks.map(q=>(q.left+q.right)*.5).sort((a,b)=>a-b)
  const gap=passageWidth/2+.078
  const low=Math.max(lo,a),high=Math.min(hi,z)
  const beams=[[west,()=>l-gap],[()=>l+gap,()=>r-gap],[()=>r+gap,east]]
  if(low<high){
    if(a<low)archRoof(b,a,low,roof,west,east,style)
    for(const [left,right] of beams)archRoof(b,low,high,roof,left,right,style)
    if(high<z)archRoof(b,high,z,roof,west,east,style)
  }else archRoof(b,a,z,roof,west,east,style)
  return {
    support:(d:number)=>d>=start&&d<=finish,
    beam:(d:number)=>{
      if(d<lo-.19||d>hi+.19)return false
      for(const [left,right] of beams){
        const u=left(d),v=right(d)
        roofBeam(b,d,roof,(u+v)/2,v-u,style)
      }
      return true
    }
  }
}
