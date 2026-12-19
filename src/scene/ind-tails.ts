import type {Platform} from '../course.ts'
import {bedford,bedfordLevel,houstonScreen,tailPosition} from '../nyc-ind-tails.ts'
import {slab} from './nyc-cut-cover.ts'
import {turnoutGear} from './nyc-points.ts'
import {HALF,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {doNotEnter} from './union-signs.ts'

type Axis=(d:number)=>number
type Rails=(d:number)=>number[]
const iron=0x524534
const sides=[1,-1]

// A waist-high railing keeps the view along the inside road open from
// the end of each island. Leave the utility cabinet on the running side.
export function tailGate(ctx:BayContext,d:number){
  const {id,b,deck,f}=ctx
  const k=d===deck.a?1:-1
  const end=id==='G33'||id==='F01'?b.course.dir:id==='F14'?-b.course.dir:0
  if(k!==end)return false
  const {left:l,right:r}=deck,x=(l+r)/2,paint=0xb98a3d
  const s=x>(ctx.plan.left+ctx.plan.right)/2?1:-1
  const edge=x+s*((r-l)*.5-.971)
  const u=d+k*.113
  for(const h of [.127,.672,1.151])b.box('paint',u,x,f+h,r-l-.172,.052,.058,paint)
  const n=Math.ceil((r-l)/.146)
  for(let i=0;i<=n;i++){
    const v=l+.104+i*((r-l)-.208)/n,post=i%8===0||i===n
    b.box('column',u,v,f+.575,post?.075:.023,1.154,post?.073:.023,post?paint:iron)
    if(post)b.box('steel',u,v,f+.043,.121,.09,.129,iron)
  }
  b.box('rubber',u+k*.064,x,f+.873,.424,.493,.04,0x131519)
  flushPanel(b,doNotEnter(b),u,x,f+.873,.403,.474,k*.089)
  b.box('column',d-k*.417,edge,f+.974,1.025,1.914,.846,0x465353)
  b.box('paint',d+k*.011,edge,f+.963,.927,1.781,.041,0x6a756f)
  for(let j=0;j<9;j++)b.box('grime',d+k*.046,edge,f+.42+j*.057,.764,.026,.038,iron)
  return true
}

// The single road on the east end of the Bedford–Nostrand island
// becomes two dark lay-up tracks. Long common ties span both routes.
export function bedfordFork(b:Batch,st:Platform,a:number,z:number,row:Rails,draw:(x:Axis)=>void){
  const c=b.course,u=tailPosition(c,st,(a+z)*.5)
  if(u<bedford.toe||u>=bedford.frog)return false
  const pos=(t:number)=>st.d-c.dir*(st.half+t)
  const l=pos(bedford.toe),r=pos(bedford.frog)
  const one=(d:number)=>row(d)[1],two=(d:number)=>row(d)[2]
  draw(one);draw(two)
  turnoutGear(b,a,z,Math.min(l,r),Math.max(l,r),one,two,two,c.dir<0,c.dir>0,true,'service')
  // Plates and ties at the split toe, where the two alignments coincide.
  for(let i=Math.ceil(a/.625);i*.625<z;i++){
    const d=i*.625,x=one(d),v=two(d)
    if(x-v>=.17)continue
    b.box('sleeper',d,(x+v)/2,-.246,2.89,.146,.215,0x5f4c3a)
    b.box('steel',d,(x+v)/2,-.16,1.938,.034,.239,0x6e6148)
  }
  return true
}

// Drop only the two idle rail beds. The through services stand on
// concrete shoulders beside the open well, with an intact slab continuing
// above the tracks once there is enough vertical separation.
export function bedfordFloor(b:Batch,st:Platform,a:number,z:number,row:Rails,west:Axis,east:Axis,bed:number){
  const mid=(a+z)/2,c=b.course,u=tailPosition(c,st,mid)
  if(u<bedford.ramp||u>=bedford.end)return false
  const center=(d:number)=>(row(d)[1]+row(d)[2])*.5
  const left=(d:number)=>center(d)-3.846,right=(d:number)=>center(d)+3.846
  const grade=(d:number)=>bedfordLevel(c,st,d,mid)
  slab(b,a,z,west,left,bed,'bed',0x4d4841,2.44)
  slab(b,a,z,right,east,bed,'bed',0x4d4841,2.44)
  b.grade(grade,()=>slab(b,a,z,left,right,bed,'bed',0x393535,2.44))
  for(const s of sides){
    const wall=s>0?right:left
    b.ribbon('cement',0x71695f,Math.ceil((z-a)/1.2),(t,k)=>{
      const d=a+(z-a)*t,y=bed+grade(d)*k
      return [b.coord(d,wall(d),y),d/2.44,y/2.44,k?.42:1]
    })
    b.sweep('column',a,z,[[-.087,bed],[.087,bed],[.087,.047],[-.087,.047],[-.087,bed]],iron,1,1.12,wall)
    for(let j=Math.ceil(a/3.048);j*3.048<z;j++){
      const d=j*3.048,x=wall(d),low=bed+grade(d)
      b.box('column',d,x,low*.5,.196,-low,.16,iron)
      b.box('column',d,x,.371,.069,.815,.069,iron)
      if(j%4===1){
        const h=low+1.36,color=j%8===1?0xdbaf70:0xaabdcb
        b.box('rubber',d,x-s*.096,h,.093,.163,.541,0x38332c)
        b.box('lamp',d,x-s*.162,h,.081,.102,.453,color)
        b.face('reflection',d,x-s*.211,h,2.147,1.74,-s*HALF,color)
        b.face('reflection',d,x-s*1.743,low+.193,3.384,6.343,0,color,-HALF)
        if(grade(d)<-1.41)b.face('reflection',d,x-s*.119,low+1.07,4.48,2.256,-s*HALF,color)
      }
    }
    for(const h of [.412,.784])
      b.sweep('steel',a,z,[[-.034,h],[0,h+.036],[.034,h],[0,h-.036],[-.034,h]],0x81704c,1,1.21,wall)
  }
  if(u>bedford.deep){
    slab(b,a,z,left,right,bed,'bed',0x423d34,2.44)
    slab(b,a,z,left,right,bed-.352,'cement',0x52463f,2.44)
    const end=st.d-c.dir*(st.half+bedford.deep)
    if(Math.min(Math.abs(a-end),Math.abs(z-end))<.001)
      b.box('column',end,center(end),bed-.128,7.713,.489,.391,iron)
  }
  return true
}

// Corrugated screen across the closed express tunnels at East Houston.
// Two individual bumper blocks and stop lamps come from junctionTrack.
export function houstonEnds(b:Batch,st:Platform,a:number,z:number,row:Rails,roof:number){
  const c=b.course,u=tailPosition(c,st,(a+z)*.5)
  if(u<houstonScreen||u>191)return false
  const screen=st.d+c.dir*(st.half+houstonScreen)
  const rear=st.d+c.dir*(st.half+191)
  const left=(d:number)=>row(d)[1]+2.374,right=()=>-2.374
  for(const x of [left,right]){
    b.sweep('liner',a,z,[[-.098,-.45],[-.098,roof],[.098,roof],[.098,-.45]],0x6c6457,2.439,1.14,x)
    for(const h of [1.132,1.41,2.871])b.sweep('rubber',a,z,[[-.144,h-.051],[-.144,h+.051],[.144,h+.051],
      [.144,h-.051]],0x312b27,1.525,1.17,x)
  }
  for(const d of [screen,rear]){
    if(Math.min(Math.abs(a-d),Math.abs(z-d))>.001)continue
    const l=left(d),r=right(),x=(l+r)/2,w=r-l,k=c.dir
    b.box('liner',d,x,(roof-.39)*.5,w+.132,roof+.43,.228,0x514c45)
    if(d===rear)continue
    const n=Math.ceil(w/.149)
    for(let i=0;i<n;i++){
      const v=l+(i+.5)*w/n
      b.box('steel',d-k*.153,v,(roof-.391)/2,w/n+.012,roof+.409,i%2?.088:.046,
        i%9===1?0x766750:i%2?0x8a887b:0x716b61)
    }
    for(let i=0;i<=8;i++)
      b.box('column',d-k*.232,l+w*i/8,roof*.47,.101,roof+.41,.141,iron)
    for(const h of [.25,1.34,3.318,roof-.33])b.box('column',d-k*.276,x,h,w,.079,.117,iron)
    for(const j of sides){
      const v=x+j*1.89
      b.box('lamp',d-k*.341,v,roof-.516,.471,.088,.169,0xd9b067)
      b.face('reflection',d-k*.446,v,roof-.919,3.59,3.84,k>0?0:Math.PI,0xebc089)
      b.face('reflection',d-k*.483,v,2.14,.92,1.45,k>0?0:Math.PI,0xf85527)
    }
  }
  return true
}
