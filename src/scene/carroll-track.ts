// The perpendicular concrete arches span the full station. At President
// Street the inner pair is still down in a trench. In the other half of
// the station all four track beds are level.
import {bergenLevel} from '../nyc-disused.ts'
import {railElevation} from '../nyc-trackwork.ts'
import {proportions} from './tunnels.ts'
import {arch,ceilingSpans} from './bmt-arch.ts'
import type {BayContext} from './nyc-bay.ts'

const pitch=1.524,bed=-.41

export function carrollTracks(ctx:BayContext){
  const {b,station:{st},plan:{a,z,left,right,rails},north,y}=ctx
  const rise=(d:number)=>bergenLevel((st.d-d)*north)
  const center=(rails[1]+rails[2])/2
  const half=(rails[0]-rails[2])/2,l=center-half,r=center+half
  const all={...ctx,deck:{...ctx.deck,left,right}}
  for(let d=a;d<z;d+=pitch){
    const end=Math.min(z,d+pitch)
    ceilingSpans(all,d,end,(x,u)=>{
      b.place(arch,'cement',(d+end)/2,(x+u)/2,y-.019,u-x,.193,end-d,0xcdd6da)
      b.box('base',d,(x+u)/2,y-.211,u-x,.132,.068,0xb1ad9d)
    })
  }
  // The batch follows the local tracks even from a passing diamond F.
  // Substitute the express profile for the two central beds only.
  b.sweep('bed',a,z,[[left,bed],[l,bed]],0x44413d,2.3)
  b.sweep('bed',a,z,[[r,bed],[right,bed]],0x44413d,2.3)
  b.grade(d=>railElevation(b.course,d,1),()=>{
    b.sweep('bed',a,z,[[l,bed],[r,bed]],0x47413e,2.3,.977)
    for(const x of [l,r]){
      const s=x<center?1:-1,u=x+s*.226
      b.sweep('cement',a,z,[[u,bed],[u,-.182],[u+.15*s,-.182],[u+.15*s,bed]],0x756d63,1.823)
    }
  })
  for(const x of [l,center,r]){
    const middle=x===center
    const wall=(d:number)=>middle?rise(d)-.159:Math.min(.944,-.091-1.282*rise(d))
    b.sweep('cement',a,z,[[x-.206,y],[x-.206,y-.389],[x+.206,y-.389],[x+.206,y]],0xb9bfca,1.83)
    for(const k of [-1,1]){
      b.ribbon('cement',0x918880,125,(t,i)=>{
        const d=a+(z-a)*t,h=i?wall(d):bed+rise(d)
        return [b.coord(d,x+k*.174,h),t*72,h/1.82,i?.87:.51]
      })
      const u=x+k*.191
      for(const v of middle?[1.477,1.648,2.477,2.601]:[1.567])
        b.sweep('rubber',a,z,[[u,v-.044],[u+k*.061,v-.021],[u+k*.061,v+.021],[u,v+.044]],0x433a35)
    }
    b.ribbon('base',0x92897c,125,(t,i)=>{
      const d=a+(z-a)*t
      return [b.coord(d,x+(i?1:-1)*.174,wall(d)),t*72,i*.21]
    })
    for(let i=1,d=a+pitch;d<z;d+=pitch,i++){
      const foot=wall(d)-.073,top=y-.348,h=top-foot
      b.box('cement',d,x,(top+foot)/2,.327,h,.346,i%7===0?0xa7afba:0xb8c3d0)
      if(i%3===1)b.box('steel',d,x,1.566,.508,.107,.059,0x898577)
      if(i%7!==1)continue
      const k=middle?(i%2?1:-1):Math.sign(x-center)
      b.box('steel',d,x+k*.198,1.416,.07,.182,.211,0x8c8a80)
      b.box('lamp',d,x+k*.205,1.279,.109,.121,.122,0xffe9c6)
      b.box('base',d,x+k*.198,1.189,.144,.042,.164,0x4b4740)
    }
  }
  const d=north>0?z:a,top=proportions(b.course).roof+rise(d)
  b.box('liner',d,center,(top+y)/2,2*half,y-top,.259,0x676153)
  b.box('steel',d,center,top+.036,2*half,.187,.321,0x46433e)
  // Continue the headwall jambs down to the sunken rail bed.
  const low=rise(d)+bed
  for(const rail of [rails[1],rails[2]])for(const k of [-1,1]){
    const x=rail+k*1.81
    b.box('steel',d,x,low/2,.16,-low,.24,0x383c39)
    b.box('paint',d,x,low+1.791,.171,.325,.257,0xcb963b)
  }
}
