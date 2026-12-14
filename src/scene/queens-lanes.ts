import type {Course} from '../course.ts'
import type {Batch} from './geometry.ts'
import {interval} from './tunnels.ts'
import {parkedCar} from './parked-car.ts'
import {roadCar,streetSeed} from './road-fleet.ts'
import {mouths,paving} from './curbs.ts'
import {signalized,type Road} from './street-corners.ts'
import {island} from './queens-islands.ts'
import {back,band,bike,buffer,cyclist,foot,gutter,inch,lanes,median,queensCurb,stopLine,stroke,
  travelEdge,white,yellow,yieldLine,type Roadway} from './queens-markings.ts'

export {median,queensCurb,parking} from './queens-markings.ts'
export function boulevardLimits(c:Course){
  const lowery=c.scenery.find(st=>st.nyc?.id==='715')
  if(!lowery)return
  const a=lowery.d-c.dir*598,z=lowery.d+c.dir*731
  return {a:Math.min(a,z),z:Math.max(a,z)}
}

export type BoulevardCrossing={
  d:number;half:number;signal:boolean;turn:boolean;raised:boolean;mark:number
}

// Use the mapped mouth on each sidewalk. They can be offset by several
// metres from the centre of the same street under the elevated tracks.
export function boulevardCrossings(c:Course,roads:(Road&{angle:number})[],side:number){
  const rows:BoulevardCrossing[]=[]
  for(const row of roads){
    const arm=mouths(c,row,queensCurb).find(a=>a.side===side)
    if(!arm)continue
    const {d,half}=arm,station=c.nearestScenery(d)
    rows.push({d,half,signal:signalized(row),turn:!row.flow||row.flow===side,
      raised:row.width>=12||Math.abs(d-station.d)<station.half+7,
      mark:c.dir>0?row.d:c.length-row.d})
  }
  return rows.sort((p,q)=>side*(p.d-q.d))
}

export function travelCenter(lane:number){
  return median+[5,15,25.5][lane]*foot
}

function arrow(r:Roadway,s:number,x:number,turn:boolean){
  band(r,s,s+2.51,x-.105,x+.105)
  r.b.ribbon(r.paint,white,1,(t,k)=>{
    const u=x+(1-t)*(k?1:-1)*.471
    return [r.point(s+2.51+t*1.41,u,.012),u,t]
  })
  if(!turn)return
  // The outside through lane can also turn into an outbound street.
  r.b.ribbon(r.paint,white,6,(t,k)=>{
    const a=t*Math.PI*.5,u=x+.511-(.403+k*.216)*Math.cos(a)
    return [r.point(s+1.125+(.403+k*.216)*Math.sin(a),u,.012),u,t]
  })
  r.b.ribbon(r.paint,white,1,(t,k)=>{
    const v=s+1.636+(1-t)*(k?1:-1)*.415
    return [r.point(v,x+.51+t*.798,.012),v,t]
  })
}

function block(r:Roadway,a:number,z:number,from?:BoulevardCrossing,to?:BoulevardCrossing){
  if(z-a<20)return
  if(from)island(r,a,1,from.raised)
  if(to)island(r,z,-1,to.raised)
  const lo=from?a+back+.18:a,hi=to?z-back-.18:z
  const min=from?a+9.06:a,max=to?z-9.06:z
  const width=2*inch
  band(r,lo,hi,median+.09,median+.09+6*inch,yellow)
  band(r,lo,hi,travelEdge-width,travelEdge+width)
  band(r,lo,hi,bike,gutter,0x337a65,.006)
  band(r,lo,hi,bike-width,bike+width)
  band(r,lo,hi,gutter-width,gutter+width)
  band(r,min,max,buffer-width,buffer+width)
  // PBL-1: eight-inch diagonal lines every thirty feet across the
  // three-foot door zone between floating parking and cyclists.
  for(let s=min+foot;s<max-4*foot;s+=30*foot)
    stroke(r,s,buffer+width,s+3*foot-2*width,bike-width,8*inch)
  const stop=to?.signal?z-stopLine-2*foot:hi
  const solid=to?.signal?Math.max(lo,stop-40*foot):stop
  for(const x of lanes){
    // TSC-1: ten feet of stripe, thirty feet of gap, then solid white
    // through the approach to the controlled intersection.
    for(let s=lo+5*foot;s+10*foot<solid;s+=40*foot)
      band(r,s,s+10*foot,x-width,x+width)
    band(r,solid,stop,x-width,x+width)
  }
  if(to?.signal){
    band(r,stop,stop+2*foot,median+.28,travelEdge-width)
    band(r,stop,stop+2*foot,bike+width,gutter-width,white,.014)
    if(to.turn&&z-a>33)for(let i=0;i<3;i++)
      arrow(r,stop-10.3,travelCenter(i),i===2)
  }else if(to)yieldLine(r,z-5.5)
  if(hi-lo>12){
    // One stamp just downstream, then repeat on the longer blocks.
    const count=Math.ceil((hi-lo)/48)
    for(let i=0;i<count;i++)cyclist(r,lo+4.37+i*(hi-lo-5)/count)
  }
}

export function queensLanes(b:Batch,key:string,a:number,z:number,side:number,axis:(d:number)=>number,
  crossings:BoulevardCrossing[]){
  const c=b.course,start=side>0?a:z,length=z-a
  const r:Roadway={b,paint:key,point:(s,x,h)=>{
    const d=start+side*s
    return b.coord(d,axis(d)+side*x,h)
  }}
  const curb=paving(b.kit)
  function span(lo:number,hi:number,entry?:BoulevardCrossing,exit?:BoulevardCrossing){
    if(hi-lo<20)return
    block(r,lo,hi,entry,exit)
    const u=start+side*(lo+(entry?4.96:0)),v=start+side*(hi-(exit?4.96:0))
    b.sweep(curb,Math.min(u,v),Math.max(u,v),[
      [side*10.177,-.052,.41],[side*10.177,.117],[side*10.206,.15],
      [side*10.469,.15],[side*10.496,.117],[side*10.496,-.052,.41]
    ],0xbab3a5,1,2.78,axis)
  }
  let lo=0,last:BoulevardCrossing|undefined
  for(const row of crossings){
    const s=(row.d-start)*side
    if(s+row.half<0||s-row.half>length)continue
    span(lo,s-row.half,last,row)
    lo=s+row.half
    last=row
  }
  span(lo,length,last)
  // Parallel parking between the arch piers and the median curb.
  // Keep station approaches and intersections open.
  const from=c.dir>0?a:c.length-z,to=c.dir>0?z:c.length-a
  interval(from,to,7.62,mark=>{
    const d=c.dir>0?mark:c.length-mark
    if(crossings.some(row=>Math.abs(row.d-d)<row.half+8.98))return
    const st=c.nearestScenery(d),x=axis(d)
    if(Math.abs(d-st.d)<st.half+7)return
    const seed=streetSeed(mark,side*c.dir)
    if(seed%10<3)return
    const {kind,paint,variation}=roadCar(seed,'local')
    parkedCar(b,d,x+side*8.49,.015,b.frame(d).yaw+(side>0?0:Math.PI),paint,kind==='suv',variation,true)
  })
}
