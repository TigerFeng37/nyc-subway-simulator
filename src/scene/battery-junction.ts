// The old loop remains connected. Only its approaches can be seen
// from a regular 1 train. Both of the running tunnels continue below.
import type {Course} from '../course.ts'
import {battery,disused} from '../nyc-disused.ts'
import {smoothstep} from '../lines.ts'
import {type Batch,HALF} from './geometry.ts'
import {turnoutGear} from './nyc-points.ts'

type Axis=(d:number)=>number
type Box={origin:number;k:number;u:number;switches:boolean;mouth:boolean}
const pitch=3.86
export function batteryAt(c:Course,d:number):Box|undefined{
  if(c.line.code!=='NYC1')return
  const origin=disused(c).rector
  if(origin===undefined)return
  const k=c.dir,u=(d-origin)*k
  if(u<battery.begin||u>=battery.divider)return
  return {origin,k,u,switches:u>=battery.toe&&u<battery.split,mouth:u<battery.portal}
}

// Normal and reverse trips both keep their own running line at x=0.
// The disused pair takes a diverging path on the Greenwich St side.
function drift(u:number){
  const {toe,split,portal}=battery
  return 2*pitch*smoothstep(toe,split,u)+.00122*Math.max(0,u-portal)**2
}
export function batteryEdge(q:Box,s:number,x:number){
  return s===-q.k&&q.mouth?x+s*2*pitch:x
}

function grid(a:number,z:number,gap:number,fn:(d:number,i:number)=>void){
  for(let i=Math.ceil(a/gap);i*gap<z-.00001;i++)fn(i*gap,i)
}

export function ferryLeads(b:Batch,q:Box,a:number,z:number,roof:number,draw:(x:Axis,power:number,points:boolean)=>void){
  const {origin,k,u,switches}=q
  if(u<battery.toe||u>=battery.end)return
  const at=(m:number)=>origin+k*m
  const start=at(battery.toe),fork=at(battery.split),lip=at(battery.portal)
  const old=b.course.frame(lip).y
  const rise=(d:number)=>q.mouth?0:old-b.course.frame(d).y
  b.grade(rise,()=>{
    for(const i of [0,1]){
      const axis=()=>-i*pitch
      const x=(d:number)=>axis()-k*drift((d-origin)*k)
      draw(x,switches?0:i===0?1:-1,switches)
      if(!switches)continue
      const other=()=>axis()-k*2*pitch
      turnoutGear(b,a,z,Math.min(start,fork),Math.max(start,fork),
        k>0?axis:other,k>0?other:axis,x,k>0,k<0,false,'disused')
    }
    if(switches){
      grid(a,z,.625,d=>{
        const p=drift((d-origin)*k)
        b.box('sleeper',d,(-pitch-k*p)/2,-.25,p+pitch+2.743,.146,.207,0x615244)
      })
    }
    if(q.mouth)return
    // The loop pair keeps its earlier level. Give the player a view
    // along that floor before the wall of the descending tunnel closes.
    const mid=(d:number)=>-pitch/2-k*drift((d-origin)*k)
    const half=4.315
    const light=(d:number)=>1-.97*smoothstep(3,82,(d-lip)*k)
    b.sweep('bed',a,z,[[-half,-.39],[half,-.39]],0x4f4641,2,1.142,mid,light)
    b.sweep('liner',a,z,[[-half,roof],[half,roof]],0x625146,2,1.142,mid,light)
    for(const side of [-1,1]){
      const x=side===k?pitch:half
      b.sweep('cement',a,z,[[x*side,-.46],[x*side,roof]],0x867567,1.92,1.142,mid,light)
      for(const h of [1.49,1.612,1.863,2.172])
        b.sweep('rubber',a,z,[[side*(x-.055),h],[side*(x-.1),h+.073]],0x392f2b,1,1.142,mid,light)
    }
    grid(a,z,3.048,(d,i)=>{
      const x=mid(d)
      b.box('column',d,x,roof*.45,.185,roof+.32,.207,0x403933)
      b.box('column',d,x,roof-.153,half+pitch,.321,.112,0x564b43)
      if(i%4===0&&(d-lip)*k<64){
        b.box('lamp',d,x+3.667*k,2.386,.069,.173,.106,0xfbc887)
        b.face('reflection',d,x+3.52*k,2.386,2.12,1.89,-k*HALF,0xe7ae71)
      }
    })
    if(Math.abs((k>0?z:a)-at(battery.end))<.001){
      const d=at(battery.end)
      b.box('gloom',d,mid(d),roof*.427,2*half+.08,roof+.737,.227,0x0c0b0b)
    }
  })
}

export function batteryBox(b:Batch,q:Box,a:number,z:number,center:Axis,roof:number,wall:number){
  const {origin,k,mouth}=q
  if(!mouth){
    // A load-bearing wall separates the two new approach tunnels. End
    // it before the wide chamber of the terminal's double crossover.
    b.sweep('cement',a,z,[[-.183,-.456,.49],[-.183,roof,.85],[.183,roof,.85],[.183,-.456,.49]],
      0x948b7c,2.392,1.524,center)
    for(const s of [-1,1]){
      for(const h of [1.192,1.328,1.463,2.771])
        b.sweep('rubber',a,z,[[s*.184,h],[s*.274,h+.053],[s*.256,h+.095]],0x433730,1.8288,1.524,center)
    }
    grid(a,z,4.572,(d,i)=>{
      const x=center(d)
      b.box('column',d,x,1.913,.418,2.384,.065,0x675348)
      if(i%3===0)for(const s of [-1,1]){
        b.box('column',d,x+s*.246,2.468,.163,.269,1.479,0x514438)
        b.box('lamp',d,x+s*.319,2.455,.086,.111,1.256,0xffe9c0)
        b.face('reflection',d,x+s*.38,2.468,4.236,2.074,s*HALF,0xffdea7)
      }
    })
    for(const d of [origin+k*battery.portal,origin+k*battery.divider]){
      if(Math.min(Math.abs(a-d),Math.abs(z-d))>.001)continue
      const x=center(d)
      b.box('column',d,x,roof*.45,.419,roof+.363,.192,0x433630)
      for(let i=0;i<9;i++)b.box('paint',d,x,1.52+.158*i,.422,.156,.202,i%2?0x35291c:0xd49e35)
    }
    return
  }
  const head=origin+k*battery.begin
  if(Math.abs((k>0?a:z)-head)<.001){
    const x=center(head)-k*(1.5*pitch+wall)
    b.box('cement',head,x,roof*.456,2*pitch+.195,roof+.54,.263,0x6a5950)
    for(let j=0;j<7;j++)
      b.box('column',head+k*.179,x,1.26+.125*j,2*pitch,.073,.132,0x3e342c)
  }
  // Deep girders span all four paths above the diamond. Recess the
  // old box's first column until both branch rails have cleared.
  grid(a,z,3.048,(d,i)=>{
    const x=center(d)-k*pitch
    b.box('column',d,x,roof-.306,16.353,.34,.191,0x4e423a)
    b.box('steel',d,x,roof-.466,16.368,.037,.377,0x7e614b)
    if(i%3===0){
      b.box('lamp',d,x,roof-.569,.184,.084,1.171,0xffe8c6)
      b.face('reflection',d,x,.077,5.431,4.394,0,0xb77f50,-HALF)
    }
    if((d-origin)*k>battery.split)
      for(const n of [1,2])b.box('column',d,center(d)-k*n*pitch,roof*.442,.224,roof+.305,.242,0x65493c)
  })
}
