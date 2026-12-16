// Brighton railway crossing and the separate eastern footbridge. The
// roads run in the fixed station grid. The outside railway girders close
// with the local tracks as they bend west towards Brighton Beach.
import {type Course,type Platform} from '../course.ts'
import {trackOffsets} from '../union.ts'
import {type Batch,random} from './geometry.ts'
import {type Layout,street} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {tree} from './streetscape.ts'
import {parkedCar} from './parked-car.ts'
import {directions} from './outdoor-members.ts'
import {along,type Bed} from './sheepshead-embankment.ts'
import {ground,south,silver} from './sheepshead-plan.ts'
import {asphalt} from './sheepshead-street.ts'

const girder=0x4a5b55,cap=0x78827f,tan=0xb3aa99
const road=-.169
const ranges=[-217.806,-183.859,-168.713,-144.522]
const highway=-202.811
const lane=3.556

// Project onto the straight walking grid at the station midpoint.
// Offset the pedestrian path from the east running rail, irrespective
// of which of the four rails the player's course follows.
export function projected(c:Course,st:Platform,d:number,margin?:number){
  const k=-c.dir,q=st.d+k*d
  const a=trackOffsets(c,st.d),r=trackOffsets(c,q)
  const origin=c.place(st.d,(a[0]+a.at(-1)!)/2)
  const x=margin===undefined?(r[0]+r.at(-1)!)/2:(k>0?r[0]:r.at(-1)!)+k*margin
  const p=c.place(q,x),dx=p.x-origin.x,dz=p.z-origin.z
  return {u:k*(-dx*origin.dz+dz*origin.dx),v:k*(dx*origin.dx+dz*origin.dz),h:p.y-origin.y}
}

function lanes(state:Layout,b:Batch){
  const rng=random(57813)
  const paint=[0xbab2a7,0x66332a,0x272f32,0x1c375a,0xedefe4,0x506171]
  run(state,b,street(0),()=>{
    const mid=-highway,w=14.261
    asphalt(b,-88,71,mid-w,mid+w,road)
    // A divided parkway with opposing three-lane carriageways.
    for(const k of directions){
      for(const [v,t] of [[1.053,0xe3ac24],[12.379,0xe1dac5]]){
        b.box('paint',-8.5,mid+k*v,road+.008,.118,.011,159,t)
      }
      for(let i=1;i<=2;i++){
        for(let x=-85;x<70;x+=12.192)
          b.box('paint',x,mid+k*(1.346+lane*i),road+.014,.106,.011,3.048,0xdcdacf)
      }
      for(let i=0;i<3;i++){
        const v=mid+k*(1.331+lane*(i+.5))
        for(let x=-83+rng()*8;x<68;x+=14+rng()*21)
          parkedCar(b,x,v,road,b.frame(x).yaw+(k>0?0:Math.PI),paint[Math.floor(rng()*paint.length)],i===1,rng(),true)
      }
      const side=k*w+mid
      b.sweep('column',-88,71,[[side,.173],[side-k*.131,.352],[side,.427],[side-k*.131,.511],[side,.606]],cap)
      for(let x=-86;x<69;x+=3.914)b.box('column',x,side,.215,.121,.804,.092,cap)
      for(const x of [-72.1,-42.783,9.362,39.129,67.871]){
        const v=side+k*.397
        b.pole('column',x,v,4.249,.103,8.654,cap)
        b.pole('steel',x,v,.413,.234,1.021,cap)
        b.rod('steel',b.coord(x,v,8.119),b.coord(x,v-k*1.327,8.607),.072,cap)
        b.box('steel',x,v-k*1.619,8.583,1.216,.157,.552,cap)
        b.box('lamp',x,v-k*1.776,8.496,.782,.041,.389,0xffeacb)
      }
    }
    b.sweep('cement',-88,71,[[-.559+mid,road],[-.452+mid,.211],[-.212+mid,.446],
      [-.183+mid,.913],[.177+mid,.913],[.208+mid,.452],[.457+mid,.207],[.559+mid,road]],tan,1.923)
    // Drive and merge lane along the southern edge of the embankment.
    asphalt(b,-82,57,218.535,230.644,road)
    for(let x=-79;x<57;x+=8.119)b.box('paint',x,223.938,road+.011,.116,.013,2.17,0xddd9c9)
    b.box('paint',-12.5,218.989,road+.011,.112,.012,139,0xd7ac3c)
    for(let x=-79;x<56;x+=14+rng()*12)parkedCar(b,x,226.911,road,b.frame(x).yaw,paint[1+Math.floor(rng()*4)],true,.34,true)
  })
  run(state,b,ground,()=>{
    for(const [a,z] of [[-187.868,-142.181],[-218.53,-217.21],[-236.23,-230.654]]){
      b.sweep('bed',a,z,[[-84,-.157],[66,-.157]],0x829151,3.38)
      if(z-a<10)continue
      for(const k of directions)for(let i=0;i<17;i++){
        const d=a+4.33+rng()*(z-a-9)
        const x=k*(27+rng()*32)-9
        const p=b.coord(d,x,-.191)
        tree(b,p.x,p.y,p.z,5.448+rng()*4.723,rng,'mid',6.512)
      }
    }
  })
}

function carrier(b:Batch,s:Bed){
  const {rail:y,edge,lo}=s,a=lo,z=south.front
  const steel=(x:(u:number)=>number,h:number,w:number)=>{
    b.sweep('column',a,z,[[-w,y-.519],[w,y-.519],[w,y-.569],[.047,y-.569,.7],
      [.047,y-h+.056,.76],[w,y-h+.056],[w,y-h],[-w,y-h],[-w,y-h+.056],
      [-.047,y-h+.056],[-.047,y-.569,.7],[-w,y-.569]],girder,1.893,.892,x)
  }
  for(const k of directions){
    for(const x of [1.173,2.688])steel(()=>k*x,1.09,.207)
    for(const dx of [-3.336,-1.817,-.081])steel(d=>k*(edge(d)+dx),1.128,.247)
  }
  b.sweep('cement',a,z,[[-1,y-.432],[-1,y-.576],[1,y-.576],[1,y-.432]],0xa1a497,2.442,1.043,
    undefined,undefined,undefined,edge)
  const rows=Math.ceil((z-a)/2.137)
  for(let i=0;i<rows;i++){
    const d=a+(z-a)*(i+.5)/rows,w=edge(d)
    b.box('column',d,0,y-.816,w*2,.494,.171,girder)
    for(const k of directions){
      b.box('column',d,k*(w-.074),y-.777,.518,.689,.094,cap)
      if(i%2===0)for(const h of [.561,.754,.982])
        b.box('steel',d,k*(w+.191),y-h,.049,.042,.049,silver)
    }
  }
}

function support(state:Layout,b:Batch){
  const {st,axis}=state.main,c=b.course
  const foot=projected(c,st,-245)
  run(state,b,ground,()=>{
    for(const d of [foot.v+1.34,...ranges,highway]){
      let a=-245,z=-124
      for(let i=0;i<16;i++){
        const q=(a+z)/2
        if(projected(c,st,q).v<d)a=q
        else z=q
      }
      const {u:x,h}=projected(c,st,z),edge=projected(c,st,z,2.898)
      const p=axis.h-state.main.ctx[0].f+h-1.119
      const w=Math.max(10.518,edge.u-x+1.392),med=d===highway
      b.box('column',d,x+.741,p-.222,2*w+2.753,.621,.563,girder)
      for(const k of directions)b.box('column',d,x+.741,p-.225+k*.319,2*w+2.979,.067,.878,cap)
      const xs=[-w+.437,-w*.521,0,w*.513,w-.595,w+1.656]
      for(const v of xs){
        const y=p-.592
        b.box('cement',d,x+v,.286,1.007,1.087,med?.712:1.234,tan)
        b.box('column',d,x+v,y/2,.493,y,.493,girder)
        b.box('paint',d,x+v,.829,.767,.113,.658,cap)
        b.box('column',d,x+v,y-.089,.787,.279,.639,girder)
        for(const k of directions){
          if(k<0&&v===xs[0]||k>0&&v===xs.at(-1))continue
          b.rod('column',b.coord(d,x+v,y-.817),b.coord(d,x+v+1.063*k,y+.038),.089,girder,.337)
        }
      }
    }
  })
}

export function parkway(state:Layout,b:Batch){
  lanes(state,b)
  along(state,b,s=>carrier(b,s))
  support(state,b)
}
