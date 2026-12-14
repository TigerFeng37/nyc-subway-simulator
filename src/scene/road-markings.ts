// NYC DOT Typical Pavement Markings, sheets TSC-1 and TCW-1.
// Store metres along the road, independently of the streaming grid.
// Positive x is to the right of increasing course distance.
import type {Course} from '../course.ts'
import type {Batch} from './geometry.ts'
import type {Mouth} from './curbs.ts'
import {signalized,type Road} from './street-corners.ts'
import {trafficPaint} from './nyc-asphalt.ts'
import medians from '../data/nyc-medians.json' with {type:'json'}

export const ft=.3048,thin=ft/3,white=0xeeeadd,yellow=0xf4b322
export const buffer=2*ft,walk=8*ft,stopGap=10*ft,stopBar=2*ft
export type Span={a:number;z:number}
export type Axis=(d:number)=>number
export type Junction={row:Road;arms:Mouth[]}
export type Crossing=Span&{skew:number;row:Road;marked:boolean}

// Collect gaps first. Adjacent intersections, staggered arms and islands
// can overlap. Return the still visible, disjoint pieces of the line.
export function remaining(a:number,z:number,cuts:Span[]){
  const runs:Span[]=[]
  let start=a
  for(const gap of cuts.filter(q=>q.a<z&&q.z>a).sort((a,b)=>a.a-b.a)){
    if(gap.a>start+.031)runs.push({a:start,z:gap.a})
    start=Math.max(start,gap.z)
  }
  if(z>start+.031)runs.push({a:start,z})
  return runs
}

// A dash can start in one batch and finish in another. Invert both
// endpoints on return trips, preserving the same painted intervals.
export function dashes(c:Pick<Course,'length'|'dir'>,a:number,z:number,paint=10*ft,space=30*ft){
  const pitch=paint+space
  const runs:Span[]=[]
  const first=c.dir>0?a:c.length-z,last=c.dir>0?z:c.length-a
  for(let i=Math.floor(first/pitch);i*pitch<last;i++){
    const lo=Math.max(first,i*pitch),hi=Math.min(last,i*pitch+paint)
    if(hi-lo>.001)runs.push(c.dir>0?{a:lo,z:hi}:{a:c.length-hi,z:c.length-lo})
  }
  return runs
}

export function crossings(nearby:Junction[],width:number){
  const runs:Crossing[]=[]
  for(const {row,arms} of nearby){
    if(!arms.length)continue
    const left=arms.find(r=>r.side<0),right=arms.find(r=>r.side>0)
    const first=left??right!
    // Project a skew mouth back to the road centre. When two sides are
    // offset across the avenue, join the corresponding curb ramps. A
    // large offset gets two straight crossings beyond the entire offset.
    const offset=left&&right?(right.d-left.d)/(2*width):first.skew
    const skew=Math.abs(offset)<.52?offset:0
    const at=(r:Mouth)=>r.d-skew*r.side*width
    const a=Math.min(...arms.map(r=>at(r)-r.half))
    const z=Math.max(...arms.map(r=>at(r)+r.half))
    runs.push({row,skew,a,z,marked:signalized(row)})
  }
  return runs.sort((p,q)=>p.a-q.a)
}

export function crossingGap(p:Crossing,x:number,extra=0):Span{
  const apron=(p.marked?buffer+walk:.13)+extra
  return {a:p.a+p.skew*x-apron,z:p.z+p.skew*x+apron}
}

export function crosswalkBars(half:number){
  // Keep the outside two feet clear of both rain gutters and aim for
  // 24 in white bars separated by three feet of unpainted roadway.
  const count=Math.max(1,Math.floor((2*half-3*ft+3*ft)/(5*ft)))
  return Array.from({length:count},(_,i)=>(i-(count-1)*.5)*5*ft)
}

// Return the centre of a bar on a given leg. At very close intersections
// keep a single crossing in the available space.
export function crossAt(p:Crossing,k:number,x:number){
  return (k<0?p.a:p.z)+p.skew*x+k*(buffer+walk*.5)
}

export function avenueLine(b:Batch,a:number,z:number,offset:number,w:number,ink:number,axis:Axis){
  if(z-a>.001)b.sweep(trafficPaint(b.kit),a,z,[[offset-w*.5,.007],[offset+w*.5,.007]],ink,1,2.19,axis)
}

// Swept along the avenue's crossfall. Both the front and rear edges of
// each bar follow the intersection angle and the vertical curve.
export function transverseBar(b:Batch,left:number,right:number,center:Axis,depth:number,axis:Axis,ink=white){
  const paint=trafficPaint(b.kit)
  b.ribbon(paint,ink,Math.max(1,Math.ceil((right-left)/1.9)),(t,bank)=>{
    const x=left+(right-left)*t,d=center(x)+depth*(.5-bank)
    return [b.coord(d,axis(d)+x,.009),x,d]
  })
}

// Match the surveyed separator to the simplified street. A painted
// chevron stays flush. Only curb medians and traffic islands rise up.
export function avenueMarkings(b:Batch,a:number,z:number,width:number,axis:Axis,nearby:Junction[]){
  const c=b.course,junctions=crossings(nearby,width)
  const data:Record<string,number[][]>=medians
  const pieces:{a:number;z:number;side:number;left:number;right:number}[]=[]
  for(const [lo,hi,offset,size,kind] of data[c.line.code.slice(3)]??[]){
    const first=c.dir>0?lo:c.length-hi,last=c.dir>0?hi:c.length-lo
    if(last<a-4||first>z+4)continue
    const side=Math.sign(offset)*c.dir
    const w=Math.min(size,width-3.77)
    const x=side*Math.max(3.48+w/2,Math.min(width-.25-w/2,Math.abs(offset)))
    const left=x-w/2,right=x+w/2
    const gaps=junctions.map(p=>crossingGap(p,x,.45+Math.abs(p.skew)*w/2))
    for(const part of remaining(first,last,gaps)){
      if(part.z-part.a<1.8)continue
      pieces.push({...part,side,left,right})
      const start=Math.max(a,part.a),end=Math.min(z,part.z)
      if(end<=start)continue
      if(kind===1){
        for(const edge of [left,right])avenueLine(b,start,end,edge,thin*1.5,white,axis)
        for(const dash of dashes(c,start-1,end+1,ft,29*ft)){
          const d=(dash.a+dash.z)/2
          if(d>=a&&d<z&&d>part.a+w/2&&d<part.z-w/2)
            transverseBar(b,left,right,u=>d+u-x,ft,axis)
        }
      }else{
        b.sweep('cement',start,end,[[left,-.028,.51],[left,.13,.77],[left+.045,.17],
          [right-.045,.17],[right,.13,.77],[right,-.028,.51]],0xc1bcb2,1,1.5,axis)
        for(const d of [part.a,part.z])if(d>=a&&d<z)
          b.box('cement',d,axis(d)+x,.066,w-.046,.19,.07,0xb8b3a7)
      }
    }
  }
  for(const k of [-1,1]){
    const edge=k*3.83
    for(const p of remaining(a,z,junctions.map(r=>crossingGap(r,k*thin,.11))))
      avenueLine(b,p.a,p.z,k*thin,thin,yellow,axis)
    const cuts=junctions.map(r=>crossingGap(r,edge,.33))
    cuts.push(...pieces.filter(r=>r.left-.18<edge&&r.right+.18>edge))
    for(const p of remaining(a,z,cuts))for(const s of dashes(c,p.a,p.z))
      avenueLine(b,s.a,s.z,edge,thin,white,axis)
    for(const p of junctions){
      if(!p.marked)continue
      const mid=crossAt(p,k,0)
      if(mid<a||mid>=z||junctions.some(q=>q!==p&&q.a-walk<mid&&q.z+walk>mid))continue
      const center=(x:number)=>crossAt(p,k,x)
      for(const x of crosswalkBars(width))transverseBar(b,x-ft,x+ft,center,walk,axis)
      const to=-k*(width-8*ft),from=-k*.19
      transverseBar(b,Math.min(from,to),Math.max(from,to),
        x=>center(x)+k*(walk*.5+stopGap+stopBar*.5),stopBar,axis)
    }
  }
  return (d:number,k:number)=>pieces.some(p=>p.side===k&&d>p.a-3.7&&d<p.z+3.7)
}
