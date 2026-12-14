// Independent steel viaducts between the L's Y-shaped platform and
// Atlantic Avenue. A wide solid deck would bury the lower yard leads.
import {forkDistance,forkRail,forkStation} from '../nyc-canarsie-fork.ts'
import {streetHeight} from '../nyc-land.ts'
import type {Batch} from './geometry.ts'
import {interval} from './tunnels.ts'

const iron=0x3f6058
export function forkViaduct(b:Batch,a:number,z:number){
  const c=b.course,s=forkDistance(c,(a+z)/2)
  if(s===undefined||s<80||s>315)return false
  const st=forkStation(c)!
  for(const east of [false,true])b.onRail(d=>forkRail(c,d,east),()=>{
    for(const k of [-1,1]){
      const x=k*.769,r=k*2.128
      b.sweep('column',a,z,[[x-.197,-.368],[x+.197,-.368],[x+.197,-.421],[x+.044,-.421,.68],
        [x+.044,-1.109,.74],[x+.198,-1.109],[x+.198,-1.179],[x-.198,-1.179],
        [x-.198,-1.109],[x-.044,-1.109],[x-.044,-.421],[x-.197,-.421],[x-.197,-.368]],iron,1,2.428)
      b.sweep('sleeper',a,z,[[k*1.397,-.212],[k*1.397,-.088],[r,-.088],[r,-.212]],0x796758,2,2.413)
      b.sweep('column',a,z,[[r,-.311],[r,-.876],[r-k*.114,-.876],[r-k*.114,-.311]],iron)
      for(const h of [.535,1.082])
        b.sweep('column',a,z,[[r,h],[r,h+.047],[r-k*.057,h+.047],[r-k*.057,h]],iron)
      interval(a,z,1.829,d=>b.box('column',d,r,.386,.063,1.47,.063,iron))
    }
    interval(a,z,3.658,d=>b.box('column',d,0,-.749,4.317,.231,.192,iron))
    interval(a,z,14.63,d=>{
      const u=(d-st.d)*c.dir
      if(east&&u<144||!east&&u<112)return
      const ground=streetHeight(c,d)-.82
      if(ground>-2)return
      b.box('column',d,0,-1.143,4.614,.551,.596,iron)
      for(const k of [-1,1]){
        const x=k*1.832
        b.box('column',d,x,(ground-1.27)/2,.411,-1.27-ground,.412,iron)
        b.box('cement',d,x,ground+.573,.939,1.144,.981,0x969188)
        b.rod('column',b.coord(d,x,-3.24),b.coord(d,-x,ground+1.328),.075,iron,.117)
      }
    },st.d)
  })
  return true
}
