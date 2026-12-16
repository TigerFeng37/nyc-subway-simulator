// Stillwell uses one physical north for all four berths. A positive
// v is toward the yard even on an F or Q course approaching from Surf.
import {avenue,position,type Line} from './hub-plan.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {member} from './outdoor-frame.ts'
import {directions} from './outdoor-members.ts'
import {header} from './atlas-stack-stairs.ts'
import {wayfinding} from './union-stairs.ts'
import {fence} from './outdoor-walls.ts'
import {wells} from './paid-wells.ts'

export const decks=[-22.656,-7.552,7.552,22.656]
export const lines=['D','F','Q','N']
export const upper=avenue(4.953),lower=avenue(-4.834),curb=avenue(-8.006)
export const mint=0x3f7370,pearl=0xe6dfcf,blue=0x325b6b,silver=0xa6aca7
export const ramps={low:-73.023,high:-9.128,width:2.866}
export const overpass={stairs:64.052,lift:50.404,span:55.282}
export const stairs=-90.689

// The western ramp begins with steps. Every other landing can be
// reached without climbing a step, including the path to EL701.
function ramp(ctx:BayContext,line:Line,i:number){
  const {north:k,deck,b,f}=ctx
  const {low,high,width}=ramps,run=high-low,rise=-lower.h
  const mid=(deck.left+deck.right)/2
  const at=(v:number)=>line.axis.d+k*v
  const a=Math.min(at(low),at(high)),z=a+run
  const o:Opening={a,z,l:mid-width/2,r:mid+width/2,opening:'down',ascent:k,rise}
  const n=i===0?7:0,step=.164,walk=n*.297
  const lip=walk+(n?1.69:0),flat=1.674
  const slope=(run-lip-flat*5)/6,delta=(rise-n*step)/6
  const starts=Array.from({length:6},(_,j)=>lip+(slope+flat)*j)
  const clamp=(x:number)=>Math.min(1,Math.max(0,x))
  const y=(s:number)=>{
    let h=n*step*clamp(s/(walk||1))
    for(const d of starts)h+=delta*clamp((s-d)/slope)
    return h
  }
  ctx.openings.push(o)
  line.flights.push({ctx,o,from:0,to:-rise,profile:t=>y(run*t)/rise})
  const xyz=(s:number,x:number,h:number)=>b.coord(at(low+s),mid+x,f-rise+h)
  for(let j=0;j<n;j++){
    const d=at(low+.297*(j+.5)),h=f-rise+step*(j+1)
    b.box('cement',d,mid,h-.139,width,.279,.303,0xa3927c)
    b.box('paint',d-.115*k,mid,h+.009,width,.014,.066,j&&j<n-1?silver:0xffd140)
  }
  const ends=[0,...(walk?[walk]:[]),...starts.flatMap(d=>[d,d+slope])]
  for(let j=1;j<ends.length;j++){
    const p=ends[j-1],q=ends[j],len=q-p
    if(len<.01)continue
    const beam=(key:string,x:number,h:number,w:number,t:number,tint:number)=>
      member(b,key,xyz(p,x,y(p)+h),xyz(q,x,y(q)+h),w,t,tint)
    if(p>=walk){
      beam('cement',0,-.128,width,.247,0xb6ae9d)
      for(const s of directions)beam('paint',s*(width/2-.248),.003,.063,.013,0xedd178)
    }
    for(const s of directions){
      const x=s*(width/2-.118)
      beam('column',x,.072,.13,.185,blue)
      for(const h of [.376,.779,.944])beam('steel',x-s*.077,h,.054,.057,silver)
      const count=Math.ceil(len/1.52)
      for(let m=0;m<count;m++){
        const d=p+len*m/count
        b.box('column',at(low+d),mid+x,f-rise+y(d)+.494,.065,1.015,.079,mint)
      }
      if(len<3)continue
      for(let m=1;m<=3;m++){
        const t=p+len*m*.25
        b.box('steel',at(low+t),mid,f-rise+y(t),width,.027,.026,0x8a8579)
      }
      if(s>0)b.box('lamp',at(low+(p+q)/2),mid,f+2.814,.207,.116,2.326,0xffefcb)
    }
  }
  for(const x of [o.l,o.r]){
    fence(b,a,z,x,f,1.244,mint,true,true)
    b.pipe('steel',a,z,x,f+1.257,.04,silver)
    // Side fascias continue below the insides of the platform lips.
    for(let j=1;j<ends.length;j++){
      const p=ends[j-1],q=ends[j]
      if(q-p<.014)continue
      b.ribbon('paint',0x537473,1,(t,e)=>{
        const d=p+t*(q-p),h=e?rise:y(d)-.087
        return [xyz(d,x-mid,h),h,d]
      })
    }
  }
  const top=i?'Exit Surf Av & Stillwell Av':'Exit via steps  •  Elevator at north end'
  header(ctx,o,wayfinding(b,top,'','',true),true)
  header({...ctx,f:f-rise,y:f-rise+2.754},o,wayfinding(b,'Manhattan',lines[i]))
}

export function stillwellAccess(ctx:BayContext,line:Line){
  const {deck}=ctx
  const x=position(line.axis,deck.d,(deck.left+deck.right)/2).u
  const i=decks.findIndex(d=>Math.abs(x-d)<.54)
  if(i<0)throw new Error('Unknown Stillwell island '+x)
  for(const s of directions)for(const j of directions){
    const d=line.axis.d+line.axis.c*(overpass.span+j*2.936)
    const u=(deck.left+deck.right)/2+s*1.807
    ctx.blocks.push({a:d-.199,z:d+.199,l:u-.179,r:u+.179})
  }
  const south=wells(ctx,line,lower.h,2.74,'Manhattan',lines[i],undefined,'Exit Surf Av & Stillwell Av')
  south.stairs(stairs,-1,2.656)
  ramp(ctx,line,i)
  const north=wells(ctx,line,upper.h,2.923,'Manhattan',lines[i],undefined,'Transfer to other platforms')
  north.stairs(overpass.stairs,-1,2.676)
  if(i===0||i===3)north.ride(overpass.lift,1,i?'EL701':'EL702',0,2.397,2.451)
}
