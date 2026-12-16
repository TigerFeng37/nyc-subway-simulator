// The public crossing is independent of the station platforms. Both
// stairs return eastward at street grade. Use the same surveyed local
// centreline as the bridge steel to determine the deck and both fences.
import type {Course,Platform} from '../course.ts'
import type {Batch} from './geometry.ts'
import {street,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {convex} from './hub-corridor.ts'
import {member} from './outdoor-frame.ts'
import {directions} from './outdoor-members.ts'
import {paving} from './curbs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {ground,navy,silver,south} from './sheepshead-plan.ts'
import {projected} from './sheepshead-belt.ts'

const iron=0x647771,dark=0x485753,stone=0xb7ac97
export const sidewalkHeight=5.188
const y=sidewalkHeight,w=1.176
const rows=44

// Every route has a slightly different radius on the departure curve.
// Span the actual local track for each B and Q run.
export function beltPath(c:Course,st:Platform){
  return Array.from({length:rows+1},(_,i)=>{
    const {u,v}=projected(c,st,-121.46-i*122.226/rows,4.951)
    return {u,v}
  })
}

type Point={u:number;v:number}
export const walkFoot=(p:Point)=>p.u+10.622

function staircase(state:Layout,b:Batch,p:Point,north:boolean){
  const axis=street(0)
  const left=p.u+1.149,right=walkFoot(p),x=-p.v
  const o={a:left,z:right,l:x-w,r:x+w,opening:'up' as const,rise:y,ascent:-1}
  state.main.flights.push({axis,ctx:state.main.ctx[0],o,from:0,to:y})
  const top=street(y)
  state.rooms.push(box(top,p.u-w,left+.537,x-w,x+w))
  state.rooms.push(box(axis,right-.537,right+2.345,x-w,x+w))
  const far=right+2.576,curb=north?south.front:p.v-2.24
  state.rooms.push(box(ground,curb-(north?1.039:0),p.v+2.196,right+.132,far))
  if(north){
    // Continue along the eastern edge of the Voorhies Avenue entrance.
    state.rooms.push(box(ground,-129.841,south.front-.277,18.885,far))
  }
  run(state,b,axis,()=>{
    const run=right-left,n=15,first=(run-1.16)/2
    const at=(u:number)=>right-u
    const levels=[[0,0],[first,y/2],[first+1.16,y/2],[run,y]]
    b.box('cement',p.u,x,y-.137,2*w,.274,w*2,stone)
    b.box('cement',right+1.121,x,-.106,w*2,.212,2.472,stone)
    b.sweep(paving(b.kit),right+.094,far,[[-p.v-2.296,0],[-curb,0]],0xc6c1b3,2.029)
    for(let j=0;j<3;j++){
      const [a,h]=levels[j],[z,t]=levels[j+1]
      const length=z-a
      if(j===1)b.box('cement',at((a+z)/2),x,h-.168,2*w,.336,length,stone)
      else for(let step=0;step<n;step++){
        const d=at(a+length*(step+.5)/n),height=h+(t-h)*(step+1)/n
        b.box('cement',d,x,height-.176,2*w,.352,length/n+.012,stone)
        b.box('steel',d+length*.438/n,x,height+.007,2*w,.015,.059,0x65635b)
      }
      for(const k of directions){
        const v=x+k*(w-.051)
        member(b,'column',b.coord(at(a),v,h-.127),b.coord(at(z),v,t-.127),.117,.466,dark)
        for(const m of [.143,.971,1.189]){
          b.rod('steel',b.coord(at(a),v,h+m),b.coord(at(z),v,t+m),.028,silver)
        }
        const count=Math.ceil(length/.149)
        for(let i=0;i<count;i++){
          const f=i/count
          b.box('column',at(a+length*f),v,h+.615+(t-h)*f,.036,1.173,.036,dark)
        }
      }
    }
    // Steel at the turn and the half-landing, outside the sidewalk path.
    for(const d of [p.u-.769,p.u+.768,at(first+.586)]){
      const h=d<=left?y:y/2
      for(const k of directions){
        b.box('column',d,x+k*.722,h/2-.223,.193,h-.117,.189,iron)
        b.box('cement',d,x+k*.722,.267,.409,.832,.417,stone)
      }
      b.box('column',d,x,h-.314,2*w,.291,.28,dark)
    }
  })
}

export function footbridge(state:Layout,b:Batch){
  const path=beltPath(b.course,state.main.st)
  const north=path[0],south=path.at(-1)!
  const wire=exteriorSkin(b,'wire')
  run(state,b,ground,()=>{
    const at=(p:Point,x:number,h:number)=>b.coord(p.v,p.u+x,h)
    const rail=(a:Point,z:Point,x:number)=>{
      const height=2.474
      b.ribbon(wire,0x786e65,1,(t,k)=>[at(t?z:a,x,y+(k?height:.158)),t*1.993,k*1.694])
      for(const h of [.169,.97,2.461])b.rod('column',at(a,x,y+h),at(z,x,y+h),.037,dark)
      member(b,'column',at(a,x,y-.074),at(z,x,y-.074),.212,.394,iron)
    }
    for(let i=0;i<rows;i++){
      const a=path[i],z=path[i+1]
      convex(state,[[a.u-w,a.v],[a.u+w,a.v],[z.u+w,z.v],[z.u-w,z.v]],y,[0,2])
      b.ribbon('cement',stone,1,(t,k)=>[at(t?z:a,(2*k-1)*w,y),t*2,k*1.532])
      b.ribbon('column',iron,1,(t,k)=>[at(t?z:a,(2*k-1)*w,y-.231),t,k])
      for(const k of directions){
        const end=(p:Point,q:Point)=>{
          const t=(w+.031)/Math.abs(q.v-p.v)
          return {u:p.u+(q.u-p.u)*t,v:p.v+(q.v-p.v)*t}
        }
        const left=k>0&&i===0?end(a,z):a,right=k>0&&i===rows-1?end(z,a):z
        rail(left,right,k*w)
        b.pole('column',left.v,left.u+k*w,y+1.242,.038,2.476,dark)
        if(i===rows-1)b.pole('column',right.v,right.u+k*w,y+1.242,.038,2.476,dark)
      }
      if(i%6===3){
        b.pole('steel',a.v,a.u+w,y+1.537,.041,3.177,silver)
        b.box('column',a.v,a.u+w-.362,y+3.083,.932,.143,.374,navy)
        b.box('lamp',a.v,a.u+w-.447,y+3.008,.644,.036,.253,0xfff1ce)
      }
      if(i%3===1){
        member(b,'column',at(a,w,y-.235),at(a,-w,y-.235),.174,.236,iron)
      }
    }
    for(const [p,k] of [[north,1],[south,-1]] as const){
      const q={...p,v:p.v+k*w}
      rail(p,q,-w)
      for(const m of directions)b.pole('column',q.v,p.u+m*w,y+1.242,.039,2.476,dark)
      for(const h of [.174,.966,2.459])b.rod('column',at(q,-w,y+h),at(q,w,y+h),.035,dark)
      b.ribbon(wire,0x786e65,1,(t,k)=>[at(q,w*(2*t-1),y+(k?2.468:.158)),t*1.597,k*1.641])
    }
  })
  staircase(state,b,north,true)
  staircase(state,b,south,false)
}
