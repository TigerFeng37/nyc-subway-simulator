// Both running tracks continue beside the Sixth Avenue foot passage in
// the space formerly occupied by express tracks 2 and 3. Do not let the
// usual center row of tunnel columns cut through a walkable corridor.
import type {Batch} from './geometry.ts'
import type {Platform} from '../course.ts'
import {section,trackOffsets} from '../union.ts'
import {westHall,eastHall,bryantEnd,pitch} from './shuttle-plan.ts'

export function shuttleBores(b:Batch,a:number,z:number,st:Platform){
  const {course:c}=b
  if(c.line.code!=='NYCS')return false
  const plan=section(st),mid=(a+z)/2,dir=c.dir
  const u=dir*(mid-(plan.a+plan.z)/2)
  // The through lead past each terminal is open to the waiting area.
  if(st.nyc!.id==='901')return u>0&&u<eastHall
  if(u<0)return u>westHall
  if(u>bryantEnd)return false
  const center=(plan.left+plan.right)/2
  for(const rail of trackOffsets(c,mid,st)){
    const s=rail>center?1:-1
    const wall=rail+2.42*s,inner=center+s*2.87
    b.sweep('bed',a,z,[[inner,-.403],[wall,-.403]],0x544f49,2.3,1)
    b.sweep('liner',a,z,[[inner,-.41,.32],[inner,4.642],[wall,4.642],[wall,-.41,.36]],0x6f665d,1.9,1)
    for(const v of [.7,.89,1.1,1.8,1.91,2.08,3.27,3.48]){
      const x=wall-s*.091
      b.sweep('rubber',a,z,[[x,v-.052],[x-s*.071,v],[x,v+.052]],v>3?0x695348:0x272526,1,.94)
    }
    for(let i=Math.ceil(a/pitch);i*pitch<z;i++){
      const d=i*pitch
      b.box('column',d,(inner+wall)/2,4.444,Math.abs(inner-wall),.36,.23,0x373836)
      for(const side of [inner+s*.129,wall-s*.18]){
        b.box('column',d,side,2.025,.183,4.633,.271,0x453c34)
        b.box('cement',d,side,-.122,.478,.529,.559,0x756e62)
      }
      if(i%4===0){
        b.box('column',d,inner+s*.29,2.518,.15,.23,1.074,0x272723)
        b.box('lamp',d,inner+s*.365,2.514,.071,.09,.953,0xffe4b7)
      }
    }
  }
  return true
}
