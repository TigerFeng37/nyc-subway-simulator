// Van Wyck Boulevard. Both routes see one six-road chamber. The E
// takes D3/D4 onto Archer's D1A/D2A while the F takes the outside leg
// of its split. Build both pairs of points even when the cab is elsewhere.
import type {DrawRail} from './way.ts'
import type {Course} from '../course.ts'
import {archerCover,archerCut,archerFar,archerGate,archerMove,archerPoints,archerRoad,
  briarwood,briarwoodY,hillsideSplit,insideD,outsideD,runningD} from '../nyc-briarwood.ts'
import type {Batch} from './geometry.ts'
import {bay,bent,frameStyle,masonry,slab,wallFrame,roofBeam} from './nyc-cut-cover.ts'
import {turnoutGear} from './nyc-points.ts'
import {interval,proportions,tunnelLight} from './tunnels.ts'
import {yardWells,type Axis} from './yard-well.ts'

const near=159,bed=-.39,curb=1.93,vault=4.936
const sides=[-1,1]
const style=frameStyle('F05')
export function archerCuts(c:Course,a:number,z:number,cuts:number[]){
  const q=briarwood(c)
  if(!q)return
  for(const s of [near,archerGate,archerCut,archerCover,archerFar,hillsideSplit.z,
    ...archerPoints.flatMap(p=>[p.a,p.z])]){
    const d=q.d-s*q.dir
    if(d>a&&d<z)cuts.push(d)
  }
}

// The lower level opens first as two independent cuts. Carry a separate
// ceiling and paired duct banks over each road into the two-track box.
function lowerBore(b:Batch,a:number,z:number,x:Axis,k:number){
  b.sweep('bed',a,z,[[-curb,bed],[curb,bed]],0x474444,2.6,1.53,x)
  b.sweep('liner',a,z,[[-curb,vault],[curb,vault]],0x726d65,2.81,1.52,x)
  for(const side of sides){
    const edge=(d:number)=>x(d)+side*curb
    masonry(b,a,z,side,0,vault,edge,style)
    interval(a,z,bay*2,(d,i)=>wallFrame(b,d,i,vault,edge(d),side,style))
  }
  interval(a,z,9.144,(d,i)=>{
    const u=x(d)+k*1.732
    b.box('column',d,u,2.661,.175,.498,.218,0x413b34)
    b.pole('lamp',d,u-k*.094,2.682,.089,.343,tunnelLight(i))
  })
}
export function archerSection(b:Batch,a:number,z:number,draw:DrawRail){
  const q=briarwood(b.course)
  if(!q)return false
  const s=(d:number)=>(q.d-d)*q.dir,at=(v:number)=>q.d-q.dir*v
  const mid=s((a+z)/2)
  if(mid<near||mid>=archerFar)return false
  const {side,roof}=proportions(b.course)
  const position=(k:number,p:Axis):Axis=>d=>p(s(d))*k-runningD(q,s(d))
  const level=(archer:boolean):Axis=>q.archer===archer?()=>0:d=>briarwoodY(s(d),archer)-briarwoodY(s(d),q.archer)
  const top=level(false),bottom=level(true)
  const lead=(k:number)=>position(k,archerRoad)
  const west=position(-1,u=>outsideD(u)+side),east=position(1,u=>outsideD(u)+side)
  const open=mid>=archerCut&&mid<archerCover
  b.grade(top,()=>{
    if(!open)slab(b,a,z,west,east,bed,'bed',0x474444,2.6)
    slab(b,a,z,west,east,roof,'liner',0x726d65,2.8)
    for(const k of sides){
      const outer=position(k,outsideD),inner=position(k,insideD)
      masonry(b,a,z,k,side,roof,outer,style)
      draw(outer,mid>=archerGate-3&&mid<hillsideSplit.z+3?0:k,false)
      const up=q.dir*k<0,p=archerPoints[up?1:0]
      draw(inner,mid>=archerGate-3&&mid<244?0:-k,false,mid>=p.z?'service':'running')
      // The original local road continues as D1A/D2A. The outside
      // Hillside branch opens away from that tangent on either side.
      if(mid>=archerGate&&mid<archerCut){
        const original=lead(k),lo=at(archerGate),hi=at(hillsideSplit.z)
        draw(original,0,true)
        turnoutGear(b,a,z,Math.min(lo,hi),Math.max(lo,hi),lo<hi?original:outer,
          lo<hi?outer:original,outer,lo<hi,lo>hi)
      }
      if(mid>=p.a&&mid<p.z){
        const lo=at(p.a),hi=at(p.z),original=lead(k)
        const cross=position(k,u=>archerMove(u,up))
        draw(cross,0,true)
        turnoutGear(b,a,z,Math.min(lo,hi),Math.max(lo,hi),lo<hi?inner:original,
          lo<hi?original:inner,cross,true,true)
      }
    }
    interval(a,z,bay,(d,i)=>{
      const l=west(d),r=east(d),x=(l+r)/2
      roofBeam(b,d,roof,x,r-l,style)
      for(const k of sides)wallFrame(b,d,i,roof,k<0?l:r,k,style)
      if(i%2===0){
        bent(b,d,i,x,2,roof,bed,style)
        if(mid<archerGate-4||mid>archerCover+1.5){
          const span=(insideD(s(d))+outsideD(s(d)))/2
          for(const k of sides)bent(b,d,i,x+k*span,2+k,roof,bed,style)
        }
      }
    })
    interval(a,z,7.62,(d,i)=>{
      const k=i%2?-1:1,x=(k<0?west(d):east(d))-k*.285
      b.box('steel',d,x,2.674,.209,.123,.246,0x4a453c)
      b.pole('lamp',d,x,2.514,.092,.253,tunnelLight(i))
      b.box('column',d,x,2.349,.194,.081,.204,0x4b443d)
    })
  })
  if(open)yardWells(b,a,z,lead,west,east,bed,bottom,at(archerCover),top)
  if(mid>=archerCut)b.grade(bottom,()=>{
    for(const k of sides){
      const x=lead(k)
      draw(x,-k,false)
      if(mid>=archerCover)lowerBore(b,a,z,x,k)
    }
  })
  // Close the concealed approaches in shadow once the two tunnel
  // levels have independent roofs. The running level stays continuous.
  const end=at(archerFar-.031)
  if(a<=end&&end<z){
    if(q.archer)b.box('rubber',end,(west(end)+east(end))/2,top(end)+2.18,east(end)-west(end),5.14,.059,0x0b0b0b)
    else for(const k of sides)b.box('rubber',end,lead(k)(end),bottom(end)+2.18,2*curb,5.14,.059,0x0b0b0b)
  }
  return true
}
