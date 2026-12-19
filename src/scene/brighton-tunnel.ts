// The four mouths under the Flatbush fare hall carry two independent
// pairs of tracks. Model the diverging tunnel up to its first dark bend.
import type {DrawRail} from './way.ts'
import type {Platform} from '../course.ts'
import {prospectMouth,shuttleMouth} from '../nyc-brighton.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import type {Batch} from './geometry.ts'
import {turnoutGear} from './nyc-points.ts'
import {slab} from './nyc-cut-cover.ts'
import {interval,tunnelLight} from './tunnels.ts'

type Axis=(d:number)=>number
export function shuttleTurnout(b:Batch,a:number,z:number,p:{a:number;z:number},
                               positions:(d:number)=>number[],draw:DrawRail){
  const from=(d:number)=>positions(d)[0],to=(d:number)=>positions(d)[1]
  const active=b.course.dir>0
  const axis=active?()=>0:(d:number)=>from(d)+(to(d)-from(d))*pointProgress(p,d)
  draw(axis,0,true)
  turnoutGear(b,a,z,p.a,p.z,from,to,axis,true,true)
}

export function prospectBores(b:Batch,a:number,z:number,st:Platform,positions:(d:number)=>number[],draw:DrawRail){
  const k=b.course.dir,mid=(a+z)/2,n=(st.d-mid)*k
  if(n<prospectMouth||n>shuttleMouth)return false
  const shuttle=b.course.line.code==='NYCSF',rails=st.nyc!.decks!.rails
  // B/Q and S trains see the same arrangement through the north end of
  // the station. Only their own tunnels continue around the corner.
  const box=(left:Axis,right:Axis,active:boolean)=>{
    const height=4.88
    const center=(d:number)=>(right(d)+left(d))*.5
    const dark=active?0x847869:0x473e37
    slab(b,a,z,d=>left(d)-.08,d=>right(d)+.08,height+.08,'liner',dark,2.31)
    slab(b,a,z,d=>left(d)-.08,d=>right(d)+.08,-.39,'bed',0x49433c,2.55)
    for(const s of [-1,1]){
      const side=s<0?left:right
      b.sweep('cement',a,z,[[s*.04,-.42],[s*.04,height+.092]],dark,2.44,1.23,side)
      for(const h of [.51,.67,3.73,3.827,4.07])
        b.sweep('rubber',a,z,[[-s*.071,h-.031],[-s*.106,h],[-s*.071,h+.031]],0x342e2b,1.5,1.7,side)
      interval(a,z,3.048,(d,i)=>{
        const x=side(d)
        b.box('column',d,x-s*.031,2.23,.137,5.21,.157,0x58453a)
        b.box('column',d,x-s*.217,4.592,.58,.438,.143,0x705846,0,0,s*.45)
        if(active&&s===1&&i%3===0){
          b.box('steel',d,x-.14,2.715,.207,.194,.269,0x48423a)
          b.pole('lamp',d,x-.217,2.525,.096,.219,tunnelLight(i))
        }
      })
    }
    interval(a,z,3.048,d=>b.box('column',d,center(d),height-.04,right(d)-left(d)+.19,.17,.187,0x5d4b3f))
    if(!active){
      const end=st.d-k*136.96
      if(end>=a&&end<z)b.box('rubber',end,center(end),2.24,right(end)-left(end)+.2,5.34,.08,0x0a0909)
    }
  }
  if(n<137){
    const other=shuttle?[rails[1],rails[2]]:[rails[0],rails[3]]
    for(const [i,x] of other.entries())draw(()=>x,0,false,!shuttle&&i===(k>0?0:1)?'service':'running')
    if(shuttle)box(()=>other[1]-2.14,()=>other[0]+2.14,false)
    else for(const x of other)box(()=>x-2.14,()=>x+2.14,false)
    // Fill the concrete webs between the different divisions.
    const front=st.d-k*(prospectMouth+.021)
    if(front>=a&&front<z)for(const j of [0,2]){
      const width=rails[j]-rails[j+1]-4.28
      b.box('cement',front,(rails[j]+rails[j+1])*.5,2.257,width,5.41,.131,0x7c7468)
    }
  }
  if(!shuttle)return false
  if(n<168){
    for(const i of [0,1])box(d=>positions(d)[i]-2.14,d=>positions(d)[i]+2.14,true)
  }else{
    // The two short single-track bores open into one portal.
    const lo=(d:number)=>positions(d)[1]-2.14,hi=(d:number)=>positions(d)[0]+2.14
    box(lo,hi,true)
    const face=st.d-k*168.02
    if(face>=a&&face<z)b.box('cement',face,(lo(face)+hi(face))*.5,2.239,hi(face)-lo(face)-8.56,5.31,.29,0x7d7368)
  }
  return true
}
