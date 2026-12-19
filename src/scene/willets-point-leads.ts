import {weatheredRail} from './rail-oxide.ts'
import * as T from 'three'
import type {Course} from '../course.ts'
import {smoothstep} from '../lines.ts'
import {diverge,flyover,yardDrop,yardHalf} from '../nyc-corona-yard.ts'
import type {Batch} from './geometry.ts'
import {surveyOrigin} from './nyc-survey.ts'
import {span} from './willets-beams.ts'

// Type 0 in the municipal/OSM yard survey includes short pieces of
// running rail and switches as well as the two service roads. Those
// pieces now have their own alignment and full track meshes in way.ts.
export function inCoronaThroat(t:number[]){
  return t[0]===0&&t[1]<120100&&t[2]< -19000&&
    Math.abs(t[2]+21846.3+(t[1]-121781.4)*.3932)<90
}

type Top=(x:number,z:number,line:number)=>number
export function leadPath(c:Course,t:number[],top:Top){
  const st=c.scenery.find(q=>q.nyc?.id==='702')!
  const origin=surveyOrigin(c,st.d)
  const d=st.d-c.dir*diverge,express=c.line.code==='NYC7X'
  // 11622.0 E is the southern of the two surveyed departure points.
  const side=t[1]===116220?1:-1
  const start=c.place(d,(express?0:-5.79)-c.dir*side*yardHalf,
    -yardDrop(diverge)-(express?flyover(diverge):0))
  const a=new T.Vector3(start.x-origin.x,start.y,start.z-origin.z)
  const z=new T.Vector3(t.at(-2)!*.1,0,t.at(-1)!*.1)
  z.y=top(z.x,z.z,0)
  const lead=new T.Vector3(-c.dir*start.dx,0,-c.dir*start.dz)
  const exit=new T.Vector3(z.x-t.at(-4)!*.1,0,z.z-t.at(-3)!*.1).normalize()
  const p=a.clone().addScaledVector(lead,25.139)
  const q=z.clone().addScaledVector(exit,-171.331)
  const curve=new T.CubicBezierCurve3(a,p,q,z)
  function point(t:number){
    const v=curve.getPointAt(t)
    v.y=a.y+(z.y-a.y)*t-1.479*t*(1-t)**4
    return v
  }
  return {point,side}
}

const green=0x365954
export function yardLeads(b:Batch,rows:number[][],top:Top){
  const pair=rows.map(t=>leadPath(b.course,t,top))
  if(pair.length!==2)return
  // The scissors before the fan are in the same falling plane as the
  // two plain tracks. Sample both normals so the rail gauge stays fixed.
  const rail=(curve:(t:number)=>T.Vector3,a:number,z:number,side=0)=>{
    const at=(t:number,x:number,h:number)=>{
      const p=curve(t),q=curve(Math.min(1,t+.00001)).sub(curve(Math.max(0,t-.00001)))
      const w=x/Math.hypot(q.x,q.z)
      return p.add(new T.Vector3(-q.z*w,h,q.x*w))
    }
    const count=side?100:23
    for(let i=0;i<count;i++){
      const u=a+(z-a)*i/count,v=a+(z-a)*(i+1)/count
      for(const k of [-1,1]){
        const x=k*(b.course.line.train.gauge+.068)*.5
        span(b,weatheredRail(b.kit),at(u,x,-.028),at(v,x,-.028),.071,.057,0xffffff)
        span(b,weatheredRail(b.kit),at(u,x,-.116),at(v,x,-.116),.058,.127,0xc2a995)
      }
      if(!side)continue
      for(const k of [-1,1]){
        const x=k*.813
        span(b,'column',at(u,x,-.824),at(v,x,-.824),.336,.982,green)
      }
      for(let j=0;j<3;j++){
        const t=u+(v-u)*(j+.5)/3,p=at(t,-1.406,-.249),q=at(t,1.406,-.249)
        span(b,'sleeper',p,q,.221,.157,0x514338)
      }
      // A catwalk hugs each outside girder. Keep the inner gap clear of
      // rails and parapets where the diagonal tracks cross before the fan.
      const edge=side*2.097
      span(b,'base',at(u,side*1.819,-.247),at(v,side*1.819,-.247),.684,.149,0x91826a)
      span(b,'steel',at(u,side*1.139,.125),at(v,side*1.139,.125),.181,.074,0xad9d7d)
      for(const h of [.391,.944])span(b,'column',at(u,edge,h),at(v,edge,h),.051,.049,green)
      span(b,'column',at(u,edge,-.29),at(u,edge,.965),.063,.067,green)
      span(b,'column',at(u,edge,-.285),at(u,side*.862,-.6),.139,.111,green)
    }
  }
  for(const [i,path] of pair.entries()){
    rail(path.point,0,1,path.side)
    const a=.652,z=.859,other=pair[1-i]
    rail(t=>path.point(t).lerp(other.point(t),smoothstep(a,z,t)),a,z)
  }
  // Move the bents off the two parkway carriageways and leave a
  // longer clear span across Shea Road on the descent to the fan.
  for(const t of [.055,.116,.181,.257,.334,.381,.542,.636,.711,.79,.873,.947]){
    const [a,z]=pair.map(p=>p.point(t))
    const axis=a.clone().sub(z).normalize()
    a.addScaledVector(axis,1.95).y-=1.485
    z.addScaledVector(axis,-1.95).y-=1.485
    span(b,'column',a,z,.471,.528,green)
    const mid=a.clone().lerp(z,.5)
    b.block('cement',mid.x,(mid.y+2.714)*.5,mid.z,1.134,mid.y-2.714,.843,0x77746c)
  }
}
