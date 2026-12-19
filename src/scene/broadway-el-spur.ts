// Only the through streets are driveable. Give the switches onto
// the yards the same rail profile, ties and shoes as the 1.
import {mix,smoothstep} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import type {Course} from '../course.ts'
import {yardThroat,yardOffset,westLinks,type NorthYard,type YardLead} from '../nyc-inwood-yard.ts'
import type {Batch} from './geometry.ts'
import {stopBeam} from './nyc-junction.ts'
import {turnoutGear} from './nyc-points.ts'
import {interval} from './tunnels.ts'

type Axis=(d:number)=>number
export function yardSpurFrame(c:Course,p:NorthYard,road:YardLead,d:number){
  const {k,mark}=p
  const at=(q:number)=>c.place(q,-3.86-k*yardOffset(road,(mark-q)*k))
  const center=at(d),a=at(d-.16),z=at(d+.16),v=(mark-d)*k
  const t=road==='C'?smoothstep(0,22,133.3-v):smoothstep(-337,-314,v)
  const dx=mix(center.dx,(z.x-a.x)/.32,t),dz=mix(center.dz,(z.z-a.z)/.32,t)
  const r=Math.hypot(dx,dz)
  return {...center,dx:dx/r,dz:dz/r,yaw:Math.atan2(-dx,-dz),pitch:Math.atan2(z.y-a.y,.32*r)}
}

const zero=()=>0,green=0x436256
export function yardSpurs(b:Batch,a:number,z:number,draw:(x:Axis,power:number,points:boolean)=>void){
  const mid=(a+z)/2,p=yardThroat(b.course,mid)
  if(!p)return 0
  const {mark,k}=p,west=p.id==='101',side=west?k:-k
  const v=(mark-mid)*k,at=(u:number)=>mark-k*u
  if(west?v> -303.8:v<108.2)return 0
  const local=()=>-3.86+side*3.86
  const mask=side>0?1:4
  const drawSpur=(road:YardLead,blade:boolean,feed:number)=>{
    b.onRail(d=>yardSpurFrame(b.course,p,road,d),()=>{
      draw(zero,feed,false)
      for(const s of [-1,1]){
        const r=s*.784
        b.sweep('column',a,z,[[r-.124,-.348],[r+.124,-.348],[r+.124,-1.128],[r-.124,-1.128],
          [r-.124,-.348]],green,1.5,1.35)
      }
      if(road==='B'){
        const d=at(-448.87)
        if(a<=d+1e-4&&d-1e-4<=z)stopBeam(b,d,k,0)
        interval(a,z,12.2,d=>{
          b.box('column',d,0,-1.288,4.32,.32,.61,green)
          b.box('column',d,k*.83,-4.13,.472,5.71,.416,green)
          b.rod('column',b.coord(d,k*.83,-3.42),b.coord(d,-k*1.522,-1.396),.109,green,.248)
        })
      }
      if(road!=='A'&&(road==='B'||v<114)){
        const s=side*1.853
        b.sweep('sleeper',a,z,[[s-.332,-.234],[s-.332,-.143],[s+.332,-.143],[s+.332,-.234]],0x6b5b47,1.6,.95)
        b.sweep('steel',a,z,[[s-.034,.876],[s-.034,.945],[s+.034,.945],[s+.034,.876]],green,2,.99)
        interval(a,z,1.926,d=>b.box('column',d,s,.374,.065,1.104,.065,green))
      }
    })
    if(!blade)return
    const heel=road==='C'?133.3:-338.54
    const toe=road==='C'?108.2:-322
    const outer=()=>-3.86-k*yardOffset(road,toe)
    const inward=at(heel)<at(toe)
    turnoutGear(b,a,z,Math.min(at(heel),at(toe)),Math.max(at(heel),at(toe)),
      inward?local:outer,inward?outer:local,d=>-3.86-k*yardOffset(road,(mark-d)*k),inward,!inward,true,'service')
  }
  if(!west){drawSpur('C',true,0);return mask}
  let power=0
  for(const [lo,hi] of westLinks){
    if(v<=lo||v>=hi)continue
    const span={a:Math.min(at(lo),at(hi)),z:Math.max(at(lo),at(hi))}
    const outer=()=>-3.86+k*7.92
    const from=k>0?outer:local,to=k>0?local:outer
    const line=(d:number)=>mix(from(),to(),pointProgress(span,d))
    draw(line,0,true)
    turnoutGear(b,a,z,span.a,span.z,from,to,line,true,true,true,'service')
    power=mask
  }
  drawSpur('B',false,power?0:k)
  if(v> -338.54){
    drawSpur('A',v< -322,v> -322?-k:0)
    power=mask
  }
  return power
}
