import {clamp} from '../lines.ts'
import {prefs} from '../preferences.ts'
import type {Batch} from './geometry.ts'
import type {Mouth} from './curbs.ts'
import {trafficPaint} from './nyc-asphalt.ts'
import {sideStreetTrees} from './nyc-canopy.ts'
import {streetLight} from './street-fixtures.ts'
import {signalized,stopApproach,type Road} from './street-corners.ts'
import {roadSymbol,type RoadSymbol} from './nyc-road-symbols.ts'
import {ft,thin,white,yellow,buffer,walk,stopBar,stopGap} from './road-markings.ts'

// Extend an actual street mouth across the close street strip. Offsets
// are relative to each arm, not the intersection midpoint. Several
// streets on Roosevelt Avenue are offset by a full building width.
export function crossStreet(b:Batch,arm:Mouth,road:Road,
  width:number,axis:(d:number)=>number,paving:string,through=true){
  if(prefs.quality==='low'||!b.kit.has('asphalt')||Math.abs(arm.skew)>.76)return
  const {side,skew}=arm
  const stretch=Math.hypot(1,skew)
  const half=road.width/2
  const end=width+(prefs.quality==='high'?50:32)
  const at=(x:number,z:number,y:number)=>{
    const d=arm.d+skew*side*(x-width-2)+z*stretch
    return b.coord(d,axis(d)+x*side,y)
  }
  const steps=Math.ceil((end-width)/3.32)
  b.ribbon('asphalt',0xc2c2bb,steps,(t,bank)=>{
    const along=width+4.88+t*(end-width-4.88)
    const across=half*(1-2*bank)*side
    return [at(along,across,-.124),across,along]
  })
  for(const sign of [-1,1]){
    // Vertical curb, thin inset gutter and joints in the walking slab.
    // Grade each outside vertex separately at a slanting intersection.
    const verge=sign*half
    b.ribbon(paving,0xb2b3b1,steps,(t,k)=>{
      const x=width+3.72+t*(end-width-3.72)
      const u=sign*side===1?1-k:k
      const ramp=clamp((x-width-3.72)*.68,0,1)*clamp((end-x)*.35,0,1)
      const p=at(x,verge+sign*2.49*u,-.107+.119*ramp+.008*u-.079*clamp(1-(end-x)/5.3,0,1))
      return [p,2.49*u,(x-width)*stretch]
    })
    b.ribbon('cement',0x847e70,steps,(t,k)=>{
      const x=width+3.72+t*(end-width-3.72)
      const ramp=clamp((x-width-3.72)*.68,0,1)*clamp((end-x)*.35,0,1)
      return [at(x,verge,k?-.154:-.107+.119*ramp),k*.07,(x-width)*.5]
    })
    b.ribbon('rubber',0x554e44,steps,(t,k)=>{
      const x=width+5+t*(end-width-5)
      return [at(x,verge-sign*k*.144,-.108),k,x]
    })
  }
  sideStreetTrees(b,arm,width,half,end,at)
  if(b.kit.structureLight){
    // The side-road poles sit between successive tree pits. Work from
    // the graded curb point and turn the arm perpendicular to its kerb.
    for(let i=0;i<2;i++){
      const x=width+16.34+i*19.38,z=side*(i?-1:1)*(half+.75)
      if(x>end-4)break
      const p=at(x,z,.013),v=at(x+.5,z,0).sub(at(x-.5,z,0))
      const yaw=Math.atan2(-v.x,-v.z)
      const frame={x:p.x,y:p.y,z:p.z,yaw,pitch:0,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
      b.grade(()=>0,()=>b.onRail(()=>frame,()=>streetLight(b,0,0,0,i?1:-1,7.6,false)))
    }
  }
  const mark=trafficPaint(b.kit)
  // Work in driver coordinates. A positive driver u increases course d
  // on the right-hand arm and decreases it on the opposite arm.
  const point=(u:number,x:number)=>at(width+x,side*u,-.116)
  const bar=buffer+walk+stopGap
  const far=end-width-.36
  function line(from:number,to:number,u:number,w:number,color:number){
    if(to<=from)return
    b.ribbon(mark,color,Math.ceil((to-from)/2.73),(t,k)=>{
      const x=from+t*(to-from),q=u+w*(.5-k)
      return [point(q,x),q,x]
    })
  }
  const oneway=!!road.flow,incoming=road.flow!==side,signal=signalized(road)
  const lanes=Math.max(oneway?1:2,Math.min(Math.floor(road.width/2.71),road.lanes))
  const count=oneway?lanes:Math.floor(lanes/2)
  const park=road.width>=lanes*2.78+4.21?Math.min(8*ft,(road.width-lanes*2.78)*.5):0
  const edge=half-(park||.225)
  const start=oneway?-edge:.156
  const lane=(edge-start)/count
  if(!oneway)for(const k of [-1,1])line(5.39,far,k*thin,thin,yellow)
  if(park)for(const k of [-1,1])line(bar+1.44,far,k*edge,thin,white)
  for(const k of (oneway?[1]:[-1,1]))for(let i=1;i<count;i++){
    const x=k*(start+i*lane)
    line(bar+stopBar,14.6,x,thin,white)
    for(let p=17.4;p<far;p+=40*ft/stretch)line(p,Math.min(far,p+10*ft/stretch),x,thin,white)
  }
  if(!incoming||!signal&&!stopApproach(road,side*b.course.dir))return
  b.ribbon(mark,white,Math.ceil(edge-start),(t,k)=>{
    const x=bar+stopBar*k,u=start+t*(edge-start)
    return [point(u,x),u,x]
  })
  // Offset the symbols at right angles to the sloping approach. Paint
  // turn-only movements only where two lanes terminate at the avenue.
  const glyph=(name:RoadSymbol,u:number,x:number)=>roadSymbol(b,name,(r,v)=>
    point(u+r,x-(r*skew+v)/stretch),Math.min(1,lane/2.82))
  for(let i=0;i<count;i++){
    const u=start+(i+.5)*lane
    if(!signal)glyph('STOP',u,bar+3.4)
    if(!through&&count===2){
      glyph(i===0?'left':'right',u,bar+7.46)
      glyph('ONLY',u,bar+12.42)
    }else if(signal&&count>=2){
      glyph(i===0?'through-left':i===count-1?'through-right':'through',u,bar+6.36)
    }else if(signal&&oneway&&through)glyph('through',u,bar+6.36)
  }
}

// The map cannot resolve a 100 mm stripe from overhead. Keep paint on
// the same graded surface as parkedCar, including unoccupied stalls.
export function parkingStripes(b:Batch,d:number,x:number,axis:(d:number)=>number,yaw:number,seed:number){
  if(prefs.quality==='low'||!b.kit.has('asphalt'))return
  const frame=b.frame(d)
  const co=Math.cos(yaw),si=Math.sin(yaw)
  const paint=trafficPaint(b.kit)
  const color=seed%3===0?0xc3baa4:0xd1cdbf
  for(const sign of [-1,1])b.ribbon(paint,color,2,(t,k)=>{
    const lateral=sign*1.347+(k-.5)*.099
    const length=(t-.5)*4.86
    const u=lateral*co+length*si,v=length*co-lateral*si
    const s=d+u*frame.dx+v*frame.dz
    const p=b.coord(s,x+axis(s)-frame.dz*u+frame.dx*v,-.13)
    return [p,lateral,length,.78+(seed%5)*.042]
  })
}
