// Contract Two went as far as the shells of these two ramps. There was
// never a running track descending from Hoyt or rising to Atlantic. The
// IND later cut the subterranean route in two. Only the openings on the
// running level are visible from a train.
import type {Platform} from '../course.ts'
import {smoothstep} from '../lines.ts'
import type {Batch} from './geometry.ts'
import {bay,slab} from './nyc-cut-cover.ts'

type Edge=(d:number,side:number)=>number
export function nevinsRamp(b:Batch,st:Platform,a:number,z:number,wall:number,roof:number,edge:Edge){
  const id=st.nyc!.id
  if(id!=='233'&&id!=='235')return
  const c=b.course,k=(id==='233'?1:-1)*c.dir
  if(c.scenery[c.scenery.indexOf(st)+k]?.nyc?.id!=='234')return
  // Leave the first 41 m at Atlantic for the separate Fourth Ave stub.
  const run=id==='235'?111:152,side=c.dir
  const origin=st.d+k*(st.half+(id==='235'?41:0)),at=(d:number)=>(d-origin)*k*152/run
  const mid=(a+z)*.5
  if(at(mid)<0||Math.min(at(a),at(z))>152)return
  // Both ramps connect to the Brooklyn-bound local road. The opposite
  // side has the flat turnouts to the bridge and Lafayette Avenue.
  const width=(d:number)=>3.927*smoothstep(5,59,at(d))*(1-smoothstep(129,152,at(d)))
  const inside=(d:number)=>edge(d,side)+side*(wall-.236)
  const outside=(d:number)=>edge(d,side)+side*(wall+.314+width(d))
  const bed=(d:number)=>-4.94*smoothstep(32,144,at(d))
  const level=(d:number)=>bed(d)*(1-smoothstep(129,152,at(d)))
  const l=side<0?outside:inside,r=side<0?inside:outside
  b.grade(level,()=>{
    slab(b,a,z,l,r,-.39,'bed',0x54483f,1.95)
    for(const x of [l,r])b.sweep('liner',a,z,[[0,-.41],[0,.21]],0x594d41,2,1.3,x)
  })
  // Side walls connect the sloping floor to the spring line.
  for(const x of [l,r])b.ribbon('cement',0x625347,Math.ceil((z-a)/1.27),(t,j)=>{
    const d=a+(z-a)*t,y=j?0:level(d)-.39
    return [b.coord(d,x(d),y),d/2.33,y/2.33,j?.83:.44]
  })
  for(let i=Math.ceil(a/bay);i*bay<z-1e-5;i++){
    const d=i*bay,u=at(d)
    if(u<52||u>151)continue
    const x=inside(d),height=roof-.17-level(d)
    b.box('column',d,x,roof-.182-height/2,.209,height,.114,0x423a34)
    for(const s of [-1,1])b.box('column',d,x+s*.104,roof-.182-height/2,.041,height,.259,0x554637)
    b.box('steel',d,x,roof-.293,.329,.226,.405,0x56493a)
    if(u<69)continue
    const h=level(d)+4.355
    b.box('column',d,(l(d)+r(d))/2,h,width(d)+.34,.203,.222,0x453833)
    if(u>110)b.box('liner',d,x,roof/2-.216,.181,roof+.432,bay+.04,0x544b42)
  }
  const panel=origin+k*124*run/152
  if(panel>=a&&panel<z){
    b.box('liner',panel,(l(panel)+r(panel))/2,roof/2-2.795,width(panel)+.61,roof+5.6,.446,0x4a3729)
  }
  return {side,inside,edge:(d:number,s:number)=>edge(d,s)+(s===side?s*width(d):0)}
}
