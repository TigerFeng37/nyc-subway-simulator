// Turnout details drawn in rail coordinates so the fasteners, long ties
// and check rails have the same orientation as a car's wheelsets.
import type {RailUse} from '../nyc-rail-use.ts'
import type {DrawRail} from './way.ts'
import {weatheredRail} from './rail-oxide.ts'
import type {Batch} from './geometry.ts'
import {mix} from '../lines.ts'
import type {StationPoint} from '../nyc-station-points.ts'
import {crossingOffset,crossingReturn,pointProgress,type Crossover} from '../nyc-crossovers.ts'

type Shift=(d:number)=>number
export function turnoutGear(b:Batch,start:number,end:number,lo:number,hi:number,
                            from:Shift,to:Shift,route:Shift,lead:boolean,trail:boolean,ties=true,use:RailUse='running'){
  const track=(b.course.line.train.gauge+.068)*.5
  for(let i=Math.ceil(start/.625);i*.625<end-1e-5;i++){
    const d=i*.625,x=from(d),y=to(d)
    const gap=Math.abs(y-x)
    if(gap<.17)continue
    const center=(x+y)/2
    if(ties)b.box('sleeper',d,center,-.246,gap+2.86,.146,.228,i%6?0x50392e:0x66513c)
    b.box('steel',d,route(d),-.162,2.03,.023,.181,0x665444)
    for(const k of [-1,1]){
      b.box('grime',d,route(d)+track*k,-.14,.226,.04,.164,0x756050)
      b.box('steel',d,route(d)+(track-.098)*k,-.096,.05,.039,.076,0x998d7c)
    }
  }
  const sense=Math.sign(to((lo+hi)/2)-from((lo+hi)/2))
  const length=hi-lo
  const check=use==='running'?'steel':weatheredRail(b.kit)
  // Flared check rails alongside the two crossings, with point motors
  // at the toe of each movable blade.
  for(const endSign of [-1,1]){
    if(endSign===1?!trail:!lead)continue
    const edge=endSign<0?lo:hi,axis=endSign<0?from:to
    const at=(u:number)=>edge-endSign*length*u
    const a=Math.max(start,Math.min(at(.295),at(.518)))
    const z=Math.min(end,Math.max(at(.295),at(.518)))
    for(const u of [axis,route]){
      const s=sense*endSign*(u===axis?1:-1)
      const shift=(d:number)=>{
        const t=(d-a)/(z-a)
        return u(d)+s*(track-.123-.079*Math.max(0,1-9*Math.min(t,1-t)))
      }
      if(z>a)b.sweep(check,a,z,[[-.061,-.137],[-.035,-.028],[-.032,-.014],[.034,-.014],
        [.036,-.026],[.052,-.137]],use==='running'?0x988877:0xcab9a5,.91,.454,shift)
    }
    const atBlade=at(.068)
    if(atBlade<start||atBlade>=end)continue
    const base=axis(atBlade),x=base+1.29*sense*endSign
    b.box('steel',atBlade,base,-.117,2.66,.078,.091,0x918879)
    b.box('column',atBlade,x,.025,.572,.213,.841,0x483e35)
    b.box('steel',atBlade,x,.162,.533,.067,.796,0x7b7367)
    b.box('paint',atBlade,x,.201,.348,.019,.225,0xdeb347)
    for(const d of [-.317,.317]){
      b.box('steel',atBlade+d,base,-.107,2.17,.042,.063,0xaca493)
      b.box('grime',atBlade+d,x,.181,.125,.11,.075,0x3c3835)
    }
  }
}

export function crossingDetail(b:Batch,start:number,end:number,area:Crossover,draw:(shift:Shift)=>void){
  const cross=(from:number,to:number,route:Shift)=>{
    if(from===to)return
    draw(route)
    turnoutGear(b,start,end,area.a,area.z,d=>crossingOffset(area,d,from),
      d=>crossingOffset(area,d,to),route,true,true)
  }
  cross(area.first,area.last,()=>0)
  cross(area.returnIn,area.returnOut,d=>crossingReturn(area,d))
}

export function stationPointDetail(b:Batch,start:number,end:number,q:StationPoint,
                                   positions:(d:number)=>number[],draw:DrawRail,sleepers=true,use:RailUse='running'){
  const connect=(i:number,j:number,ties:boolean)=>{
    const from=(d:number)=>positions(d)[i],to=(d:number)=>positions(d)[j]
    const shift=(d:number)=>mix(from(d),to(d),pointProgress(q,d))
    draw(shift,0,true,use)
    turnoutGear(b,start,end,q.a,q.z,from,to,shift,true,true,ties,use)
  }
  connect(q.i,q.j,sleepers)
  if(!q.single)connect(q.j,q.i,false)
}
