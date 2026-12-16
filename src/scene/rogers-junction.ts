// Eastern Parkway / Nostrand Avenue. Follow all four physical tracks through
// the overpass, including the opposite service below the player's train.
import type {Course} from '../course.ts'
import {mix} from '../lines.ts'
import {pointProgress} from '../nyc-crossovers.ts'
import {upperPoints,lowerPoints,nostrandFork,nostrandWall as wallStart,nostrandShift,rogersAt,rogersSite,roadX,roadY,
  routeX,routeY,presidentX,presidentY,type Road} from '../nyc-rogers.ts'
import type {Batch} from './geometry.ts'
import {irtBore} from './irt-bore.ts'
import {turnoutGear} from './nyc-points.ts'

type Axis=(d:number)=>number
type Draw=(axis:Axis,feed:number,points:boolean)=>void
// Beyond the turnout, both pairs of tracks remain visible around the bend
// until a solid web fits between the tunnels. Continue behind it in shadow.
const far=nostrandFork+66
export function rogersCuts(c:Course,a:number,z:number,cuts:number[]){
  const q=rogersSite(c)
  if(!q)return
  for(const s of [q.a,210,256,402,upperPoints.a,upperPoints.z,lowerPoints.a,
    lowerPoints.z,nostrandFork,wallStart,far,604,q.z-22,q.z]){
    const d=q.d+s*q.dir
    if(d>a&&d<z)cuts.push(d)
  }
}

export function rogersSection(b:Batch,a:number,z:number,draw:Draw){
  const q=rogersAt(b.course,(a+z)/2)
  if(!q)return false
  const k=q.dir,s=(d:number)=>(d-q.d)*k,chain=(v:number)=>q.d+k*v
  const t=s((a+z)/2),active=k>0
  const x=(p:Axis)=>(d:number)=>(p(s(d))-routeX(q,s(d),active))*k
  const y=(p:Axis)=>(d:number)=>p(s(d))-routeY(q,s(d),active)
  const straight=(i:Road)=>x(u=>roadX(q,u,i)-(q.nostrand?nostrandShift(u):0))
  const branch=(top:boolean)=>x(u=>presidentX(q,u,top)+(!q.nostrand?nostrandShift(u):0))
  const single=(at:Axis,power:number)=>{
    draw(at,power,false)
    irtBore(b,a,z,at,at,false)
  }
  const cap=(one:Axis,two=one)=>{
    const d=chain(far-.074)
    if(d>=a&&d<z)b.box('rubber',d,(one(d)+two(d))/2,2.11,
      Math.abs(one(d)-two(d))+3.81,5.13,.11,0x090808)
  }
  if(q.nostrand&&t>q.z-22){
    const one=branch(true),two=branch(false)
    draw(one,k,false)
    draw(two,-k,false)
    irtBore(b,a,z,one,two,true)
    // A concrete nose closes the space between the two separate bores.
    const at=chain(q.z-21.98)
    if(at>=a&&at<z)b.box('liner',at,(one(at)+two(at))/2,2.11,q.island-3.79,5.04,.158,0x706556)
    return true
  }
  for(const top of [true,false]){
    const i=top?1:4,j=top?2:3
    const local=straight(i),express=straight(j)
    if(!top&&t<402){
      // Separate floors even while the Manhattan tracks run alongside
      // one another. No sleepers or centre posts span a descending track.
      for(const road of [i,j] as const)
        b.grade(y(u=>roadY(q,u,road)),()=>single(straight(road),road===4?-k:k))
      continue
    }
    const points=top?upperPoints:lowerPoints
    const crossing=t>points.a&&t<points.z
    if(t<far||!q.nostrand)b.grade(y(u=>roadY(q,u,i)),()=>{
      const open=t>nostrandFork&&t<wallStart
      draw(local,open?0:k,false)
      draw(express,-k,false)
      irtBore(b,a,z,express,open?branch(top):local,!crossing&&!open,t<wallStart||!q.nostrand)
      if(crossing){
        const at=(d:number)=>mix(express(d),local(d),pointProgress(points,s(d)))
        draw(at,0,true)
        const p=chain(points.a),r=chain(points.z)
        turnoutGear(b,a,z,Math.min(p,r),Math.max(p,r),k>0?express:local,k>0?local:express,at,true,true)
      }
      if(q.nostrand)cap(express,local)
    })
    if(t>nostrandFork&&(t<far||q.nostrand)){
      const curved=branch(top)
      b.grade(y(u=>presidentY(q,u,top)),()=>{
        if(t<wallStart){
          // The common stock rail stays live through the frog. Draw
          // only one roadbed beneath the long switch ties.
          draw(curved,0,true)
          const p=chain(nostrandFork),r=chain(wallStart)
          turnoutGear(b,a,z,Math.min(p,r),Math.max(p,r),k>0?local:curved,
            k>0?curved:local,curved,k>0,k<0)
        }else{
          draw(curved,(top?-1:1)*k,false)
          irtBore(b,a,z,curved,curved,false,q.nostrand)
          if(!q.nostrand)cap(curved)
        }
      })
    }
  }
  return true
}
