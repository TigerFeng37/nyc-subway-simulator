// The western ends of the two A platforms continue as separate ramps.
// Only the high landing at Bedford Avenue crosses between directions.
import type {BayContext,Opening} from './nyc-bay.ts'
import {rect} from './atlas-deep-layout.ts'
import {center} from './atlas-sas-layout.ts'
import {hall} from './atlas-stack-bank.ts'
import {bedfordControls} from './fulton-nostrand.ts'
import {registerFlight,registerLevel} from './atlas-levels.ts'
import {hanger} from './atlas-service-hall.ts'
import {porcelain} from './bmt-ceramic.ts'
import {gateArrow,towardTransfer} from './union-signs.ts'

const run=69.82,rise=4.207,foyer=223.18,width=2.793
const finish='Bedford Av & Fulton St'
const column=0xc19b40,bronze=0x756042

export function bedfordRamp(ctx:BayContext){
  const {b,deck,f,north:k,plan}=ctx
  const s=deck.inward,half=width/2
  const edge=s>0?deck.left:deck.right
  const x=(s>0?deck.right:deck.left)-s*2.037
  const foot=k>0?deck.z:deck.a,head=foot+run*k,lip=deck.d+foyer*k
  const p=rect(foot,head,x-half,x+half)
  const o:Opening={...p,opening:'up',rise,ascent:k,ramp:true}
  const ticket=gateArrow(b,finish,0,false)
  const top=3.078,tile=porcelain(b)
  ctx.openings.push(o)
  registerLevel(ctx,0,[rect(foot-k*2.145,foot,x-half+.294,x+half-.294)])
  registerFlight(ctx,o,0,rise,t=>Math.max(0,Math.min(1,t/run)))
  registerLevel(ctx,rise,[rect(head,lip,x-half+.294,x+half-.294)])
  const add=b.frame(foot).y-b.course.frame(foot).y
  const door=towardTransfer(b,deck.uptown?'Manhattan':'Queens','AC')
  const portal=(d:number)=>{
    hanger(ctx,d-k*.084,x,f+top,k,ticket,2.51)
    b.face(door,d-k*.022,x,f+top-.653,2.51,.373,k>0?Math.PI:0)
  }
  portal(foot-k*.376)
  for(const u of [x-half-.043,x+half+.043]){
    b.box('column',foot,u,f+top/2,.139,top,.225,bronze)
    b.box('base',foot,u,f+.091,.153,.182,.252,0x433f3b)
  }
  // Platform end wall turns back to the ramp with a short steel gate
  // at the tactile edge and a tile return against the street side.
  const close=(u:number,v:number)=>{
    b.box(tile,foot,center(u,v),f+1.723,Math.abs(u-v),3.447,.175,0xe3dfcd)
    b.box('paint',foot,center(u,v),f+2.11,Math.abs(u-v),.243,.191,column)
  }
  close(x+s*half,s>0?deck.right:deck.left)
  close(edge+s*.82,x-s*half)
  for(const h of [.087,.572,1.089])b.box('paint',foot,edge+s*.441,f+h,.828,.052,.074,0xe1ad42)
  for(const h of [.073,.811])b.box('column',foot,edge+s*h,f+.547,.068,1.094,.092,0x4f5050)
  const path=(start:number,end:number)=>{
    const {a,z,l,r}=rect(start,end,x-half,x+half)
    b.sweep('cement',a,z,[[l,f-.153],[l,f],[r,f],[r,f-.153]],0xa29a8b,1.524,.414)
    b.sweep('cement',a,z,[[l,f+top],[r,f+top]],0xaaa599,1.524,.813)
    for(const j of [-1,1]){
      const wall=x+half*j
      b.sweep(tile,a,z,[[wall,f,.64],[wall,f+1.427,1.19],[wall,f+top,.714]],0xf4f3e4,1.8288,.667)
      for(const [h,t,c] of [[.12,.24,0x474646],[2.226,.304,bronze],[2.226,.223,column]]){
        const u=wall-j*(c===column?.031:.02)
        b.sweep('paint',a,z,[[u,f+h-t/2],[u,f+h+t/2]],c)
      }
      const rail=wall-j*.126
      for(const y of [.764,.957])b.pipe('steel',a,z,rail,f+y,.035,0xb9b8ad)
      for(let d=a+.317;d<z;d+=1.524)b.box('steel',d,rail+.054*j,f+.84,.133,.238,.034,0xb3b4b2)
    }
    for(let d=a+.534;d<z-.374;d+=1.524){
      b.box('column',d,x,f+top-.067,width,.137,.147,0x908b7c)
      b.box('steel',d,x,f+top-.175,.347,.092,1.545,0x65635a)
      for(const u of [-.071,.071])b.box('lamp',d,x+u,f+top-.248,.094,.063,1.451,0xfff9e8)
    }
    portal(center(a,z))
  }
  b.grade(d=>add+k*(d-foot)*rise/run,()=>path(foot,head))
  b.grade(()=>add+rise,()=>path(head,lip))
  if(!deck.opposite)return
  const mid=center(plan.left,plan.right)
  const doors=plan.decks.map(q=>{
    const u=(q.inward>0?q.right:q.left)-q.inward*2.037
    return {l:u-half,r:u+half}
  })
  hall(ctx,rise,foyer,258.552,mid-11.177,mid+11.177,doors,[])
  bedfordControls(ctx,rise,mid)
  for(const q of plan.decks){
    const up=q.direction===-1
    const u=(q.inward>0?q.right:q.left)-q.inward*2.037
    const key=towardTransfer(b,up?'Manhattan':'Queens','AC')
    hanger(ctx,lip+k*.337,u,f+rise+3.165,-k,key,2.57)
  }
}
