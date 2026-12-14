// Two arms of the Manhattan island pass either side of the 1A transfer
// road. Their fences face one another over open steel, with a second,
// independent side platform on the opposite side of the Canarsie road.
import {forkRail,forkStart,armInset} from '../nyc-canarsie-fork.ts'
import {type Batch,HALF} from './geometry.ts'
import {canarsieLevel} from '../nyc-broadway-junction.ts'
import {convex} from './hub-corridor.ts'
import {inside,local,position,type Room} from './hub-plan.ts'
import {hubChoice} from './hub-walk.ts'
import {box,type XY} from './hub-room.ts'
import {canopyGreen,red,white,type Plan} from './broadway-junction-plan.ts'
import {postNotices,flushPanel} from './nyc-sign-placement.ts'
import {doNotEnter} from './union-signs.ts'
import {across,girder,knee} from './outdoor-members.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {fence} from './outdoor-walls.ts'

type Wing={room:Room;island:boolean;active:boolean}
const ranges=new WeakMap<Plan,Wing[]>()
const drop=4.634
const tip=forkStart

export function forkChoice(state:Plan,d:number,x:number,h:number){
  const p=position(state.main.axis,d,x,h)
  if(Math.abs(p.h-canarsieLevel)>.01)return
  const q=(ranges.get(state)??[]).find(t=>inside(t.room,p))
  if(!q?.active)return
  // The first boundary is parallel to the coping, inset .21 m.
  const [u,v,t]=q.room.boundary![0]
  const inset=u*p.u+v*p.v-t+.21
  if(inset>1.72)return
  const line=state.lines.get('L22')!
  const {deck}=line.ctx.find(t=>t.deck.island===q.island)!
  const x0=line.batch.course.dir>0?deck.left+inset:deck.right-inset
  const at=local(state.main.axis,position(line.axis,deck.d,x0))
  return hubChoice(state,at.d,at.x,at.height)
}

export function canarsieFork(state:Plan,b:Batch){
  const line=state.lines.get('L22')!,{course:c}=line.batch
  const center=line.st.d,from=forkStart,to=line.st.half
  const intervals:Wing[]=[]
  ranges.set(state,intervals)
  const north=c.dir,ref=c.frame(center)
  const mark=(u:number)=>center+u*north
  const range=(a:number,z:number):[number,number]=>north>0?[mark(a),mark(z)]:[mark(z),mark(a)]
  const [a,z]=range(from,to)
  const vertex=(u:number,x:number):XY=>{
    const p=b.coord(mark(u),x,0),dx=p.x-ref.x,dz=p.z-ref.z
    const {u:i,v:j}=position(line.axis,center+dx*ref.dx+dz*ref.dz,dz*ref.dx-dx*ref.dz)
    return [i,j]
  }
  const stop=(u:number,x:number,w:number)=>{
    const [y,z]=vertex(u,x),q=box({u:y,v:z,h:canarsieLevel,s:0,c:1,d:0,x:0},-w,w,-w,w)
    state.blocks.push(q)
  }
  for(const east of [false,true])b.onRail(d=>forkRail(c,d,east),()=>{
    const edgeRail=east?-1:1
    // The opened gap in the island stops outside the red overpass.
    // The transfer track curves away below the two inner parapets.
    for(const island of east?[true]:[true,false]){
      const ctx=line.ctx.find(q=>q.deck.island===island)!
      const {deck,f}=ctx
      const side=north*(island?-edgeRail:1)
      const inset=armInset(east),width=east?3.384:island?3.189:3.894
      const x=side*inset,r=x+side*width,post=r-side*.351
      const guard=0x416450
      // Use the actual rail normal for the tactile strip and coping.
      b.sweep('cement',a,z,[[x,-.229],[x,f],[r,f],[r,-.229],[x,-.229]],0xada699,1.84,1.19)
      b.sweep('bumps',a,z,[[x+side*.025,f+.009],[x+side*.641,f+.009]],0xffffff,.305,.896)
      b.sweep('paint',a,z,[[x,f-.072],[x,f+.009],[x+side*.025,f+.009]],0xe7a72b,1,1.22)
      b.sweep('steel',a,z,[[x-side*.004,f-.139],[x-side*.004,f-.056]],0x776856,1,1.22)
      for(const v of [x+side*.135,r-side*.118])
        girder(b,a,z,v,.195,.231,.917,canopyGreen)
      fence(b,a,z,r-side*.067,f,1.263,guard)
      // Adjacent convex cells share .68 m of walking room. The head of
      // the first cell overlaps the straight portion of the platform.
      const count=19
      for(let i=0;i<count;i++){
        const u=from+(to-from-1.297)*i/count-(i===0?2.648:0)
        const v=from+(to-from-1.297)*(i+1)/count,l=x+side*.21,t=r-side*.195
        const outline=[vertex(u,l),vertex(v,l),vertex(v,t),vertex(u,t)]
        intervals.push({room:convex(state,outline,canarsieLevel,i+1<count?[1,3]:[3]),island,active:east||!island})
      }
      const end=mark(to-.229),mid=(x+r)/2
      for(const y of [.133,.708,1.121])across(b,end,Math.min(x+side*.135,r),Math.max(x+side*.135,r),f+y,.061,.06,guard)
      for(let j=0;j<27;j++)b.box('column',end,x+side*(.135+j*(width-.135)/26),f+.567,.039,1.14,.055,guard)
      b.box('rubber',end,mid,f+.719,.437,.42,.086,0x303535)
      flushPanel(b,doNotEnter(b),end,mid,f+.719,.431,.415,-north*.051)
      const [lo,hi]=range(from,island?56.35:66.64)
      b.sweep(exteriorSkin(b,'board'),lo,hi,[[x-side*.097,drop],[r+side*.178,drop+.213]],0xdecdb0,1.77,.947)
      b.sweep(exteriorSkin(b,'roof'),lo,hi,[[x-side*.132,drop+.178],[r+side*.195,drop+.391]],red,1.517,.952)
      for(const [at,height] of [[x,drop+.075],[r,drop+.272],[post,drop+.042]])girder(b,lo,hi,at,height,.127,.225,canopyGreen)
      b.sweep('lamp',lo,hi,[[x+side*.587,drop-.111],[x+side*.754,drop-.111]],0xfff4e4)
      for(let j=0,u=from+1.445;u<to-1.81;j++,u+=4.572){
        const d=mark(u)
        const covered=d>lo&&d<hi
        if(!covered&&j%2)continue
        const h=covered?drop-f:3.661
        b.box('column',d,post,f+h*.5,.202,h,.307,guard)
        b.box('steel',d,post,f+.23,.273,.46,.409,0x747262)
        stop(u,post,.173)
        if(covered){
          knee(b,d,post,post-side*1.147,drop-.052,.711,canopyGreen)
          across(b,d,Math.min(x,r),Math.max(x,r),drop-.075,.144,.133,canopyGreen)
          b.box('column',d,mid,f-.807,width,.361,.165,canopyGreen)
        }else{
          b.box('column',d,post-side*.312,f+h,.87,.067,.079,0x363e38)
          b.box('column',d,post-side*.741,f+h-.111,.528,.192,.45,guard)
          b.box('lamp',d,post-side*.741,f+h-.218,.489,.056,.414,0xffebcb)
        }
        if(j%2===0)postNotices(b,deck,d,post,f,j/2,.307)
        if(j%4===1){
          const sign=r-side*.587
          b.box('column',d,post-side*.113,f+1.64,.247,.113,.066,guard)
          b.box('rubber',d,sign,f+1.642,.054,.438,2.326,0x161815)
          b.face(deck.panels.name,d,sign-side*.032,f+1.642,2.316,.429,-side*HALF)
        }
      }
    }
    for(const s of [-1,1])girder(b,a,z,s*.768,-.715,.381,.772,canopyGreen)
    if(east){
      const x=-1.997*north
      fence(b,a,z,x,-.08,1.091,canopyGreen)
      b.sweep('sleeper',a,z,[[x,-.093],[x+north*.599,-.093]],0x62554b,1.524,1.08)
    }
    for(let u=from+2.421;u<to;u+=4.572){
      const d=mark(u)
      b.box('column',d,0,-.886,east?6.53:11.42,.303,.265,canopyGreen)
    }
    if(!east){
      const d=mark(tip+.081)
      for(const h of [.116,.562,1.176])b.box('column',d,-5.538*north,1.134+h,1.689,.049,.057,canopyGreen)
      for(let i=0;i<14;i++)b.box('column',d,-(4.793+i*.116)*north,1.718,.039,1.182,.049,canopyGreen)
      const key=doNotEnter(b)
      b.box('column',d,-5.544*north,1.814,.436,.481,.083,white)
      flushPanel(b,key,d,-5.544*north,1.814,.428,.473,-north*.049)
      stop(tip,-5.544*north,.719)
    }
  })
}
