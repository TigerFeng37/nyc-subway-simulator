import type {Course,Frame} from '../course.ts'
import type {Span} from '../nyc-land.ts'
import {mix,smoothstep} from '../lines.ts'
import type {Batch} from './geometry.ts'
import {both,blue,grey,luminaire,rhythm,road} from './nyc-bridge-steel.ts'
import {suspension} from './nyc-bridge-suspension.ts'

// The surveyed span ends at a railway portal (or the start of the
// Marcy three-track fan), not at a highway abutment. Keep these reaches
// in the river district, independent of the streamed railway sections.
export const approachLength=400
type Path=(d:number)=>Frame
const paths=new WeakMap<Span,Map<number,Path>>()

function lateral(f:Frame,x:number){
  return {...f,x:f.x-f.dz*x,z:f.z+f.dx*x}
}

// Follow an arc from a known tangent, then carry on straight. Distances
// increase outwards from either end; yaw still faces increasing chainage.
function arc(f:Frame,sign:number,turn:number,length:number,u:number){
  const k=turn/length,yaw=f.yaw+k*Math.min(length,u)
  const dx=-Math.sin(yaw),dz=-Math.cos(yaw)
  const rest=sign*Math.max(0,u-length)
  if(Math.abs(k)<1e-9)return {...f,x:f.x+sign*u*f.dx,z:f.z+sign*u*f.dz}
  return {...f,yaw,dx,dz,x:f.x+sign*(f.dz-dz)/k+dx*rest,z:f.z+sign*(dx-f.dx)/k+dz*rest}
}

function roadPath(c:Course,p:Span,sign:number,side:number,h:number){
  let cache=paths.get(p)
  if(!cache){cache=new Map();paths.set(p,cache)}
  const key=sign*3+side,known=cache.get(key)
  if(known)return known
  const q=suspension(c,p),end=sign<0?p.from:p.to
  const id=c.nearestScenery(end).nyc!.id
  const marcy=id==='M16',essex=id==='M18',brooklyn=id==='R30'
  const south=marcy&&side===sign
  const start=lateral(c.frame(end),q.x+(q.man?0:side*11.235))
  // Bearings from NYC CSCL (inkn-q76z): Canal, Flatbush Extension,
  // Delancey, S 5th and the BQE connector. Ease off the *model's*
  // end tangent, since route smoothing and track offsets vary by line.
  const [east,southward]=marcy?south?[.911,.413]:[.991,-.133]:
    essex?[-.929,-.371]:brooklyn?[.384,.923]:[-.912,-.411]
  const angle=Math.atan2(-sign*east,-sign*southward)-start.yaw
  const turn=Math.atan2(Math.sin(angle),Math.cos(angle))
  // Flare clear of the widening return track. On the Brooklyn side of
  // Williamsburg the two roadways take different curves, not the el's
  // S-bend into Marcy Avenue station.
  const flare=south?-.123:essex?-sign*side*.17:brooklyn?sign*q.side*.12:0
  const curve=south?116:marcy?136:essex?102:brooklyn?156:165
  const split=flare?48:0
  const bend=split?arc(start,sign,flare,split,split):start
  const level=marcy?12.24:brooklyn?18.3:id==='D22'?10.7:8.8
  const length=marcy?304:essex?165:brooklyn?330:id==='D22'?245:178
  const slope=sign*c.grade(end),y=start.y+h
  // Carry both road levels over the DeKalb flyover before descending
  // to Flatbush Avenue. These fitted crests allow for the 0.91 m edge
  // girders on the upper roadways. Both curves are level at the join.
  const crest=brooklyn?side?115:190:length
  const height=brooklyn?side?25.24:22.14:level
  const path=(d:number)=>{
    const u=sign*(d-end)
    const f=u<split?arc(start,sign,flare,split,u):arc(bend,sign,turn-flare,curve,u-split)
    const after=brooklyn&&u>crest,run=after?length-crest:crest
    const initial=after?height:y,final=after?level:height
    const grade=after?0:slope,dist=after?u-crest:u
    const t=Math.min(1,dist/run),v=1-t
    f.y=mix(initial,final,smoothstep(0,run,dist))+grade*dist*v*v
    f.pitch=Math.atan(sign*(6*(final-initial)*t*v/run+grade*v*(1-3*t)))
    return q.man?lateral(f,side*10.92):f
  }
  cache.set(key,path)
  return path
}

// Vehicle and pavement geometry use the same lane centre, pitch and yaw.
export function approachFrame(c:Course,p:Span,d:number,x:number,h:number){
  const q=suspension(c,p),side=q.man&&h<1?0:Math.sign(x-q.x)
  const path=roadPath(c,p,d<=p.from?-1:1,side,h)
  return lateral(path(d),x-q.x-side*(q.man?10.92:11.235))
}

// Hand off to a paved street, not the end face of a suspended slab.
// The three Manhattan decks are level here and share one intersection.
function landingStreet(b:Batch,start:number,end:number,sign:number,w:number){
  const curb=w/2+.18
  const a=Math.min(start,end),z=Math.max(start,end)
  b.sweep('base',a,z,[[-curb,-.48],[-curb,-.04],[curb,-.04],[curb,-.48]],0x515456,1,6)
  for(const s of both){
    const x=s*curb
    b.sweep('cement',a,z,[[x,-.58],[x,.14],[x+s*2.5,.14],[x+s*2.5,-.58]],0x99968e,1,6)
    // A landing above a subway is itself the roof. Only carry the
    // retaining wall down to the river terrain where clear of the cut.
    const outside=x+s*2.49
    for(let u=0;u<Math.abs(end-start);u+=10){
      const d=start+sign*(u+5),f=b.coord(d,outside,0),r=b.course.frame(d)
      const across=(f.z-r.z)*r.dx-(f.x-r.x)*r.dz
      if(Math.abs(across)<32)continue
      b.box('cement',d,outside,-f.y/2-.22,.32,f.y-.38,10.02,0x867e72)
    }
    rhythm(a,z,start+sign*18,36,d=>luminaire(b,d,x+s*.36,.14,-s,grey))
  }
  const width=w+18
  b.box('base',end+sign*7.5,0,-.21,width,.42,15.02,0x515456)
  for(let x=-curb+.55;x<curb;x+=1.05)b.box('paint',end+sign*2.12,x,.013,.53,.026,3.36,0xe0dfcc)
  b.box('cement',end+sign*16.45,0,-.16,width,.59,2.9,0x99968e)
  for(const s of both){
    const x=s*(curb+.53),d=end-sign*.88
    b.pole('column',d,x,2.2,.12,4.25,grey)
    b.box('paint',d,x,3.77,.43,1.16,.44,0xe6a641)
    b.box('rubber',d-sign*.23,x,3.77,.34,1.04,.05,0x272928)
    b.box('red',d-sign*.26,x,4.09,.205,.205,.025,0xf4523c)
  }
}

export function eastRiverApproaches(b:Batch,p:Span){
  const c=b.course,man=p.kind==='manhattan'
  for(const sign of both)for(const side of man?[-1,0,1]:both){
    const end=sign<0?p.from:p.to
    const h=man?side?5.931:.07:-.112
    const w=man?side?8.472:11.59:13.41,lanes=man?side?2:3:4
    const color=man?blue:grey
    const path=roadPath(c,p,sign,side,h)
    const landing=end+sign*330,far=end+sign*(approachLength+60)
    b.onRail(path,()=>{
      const a=Math.min(end,landing),z=Math.max(end,landing)
      road(b,p,a,z,0,0,w,lanes,true)
      road(b,p,Math.min(landing,far),Math.max(landing,far),0,0,w,lanes,false)
      if(!man||!side)landingStreet(b,landing,far,sign,man?30.4:w)
      if(!side)return
      const edge=side*(w/2-.15)
      b.sweep('column',a,z,[[edge,-.38],[edge,-.91],[edge-side*.34,-.91],[edge-side*.34,-.38]],color,1,4)
      rhythm(a,z,end+sign*14,29.5,d=>{
        luminaire(b,d,edge,0,-side,color)
        const f=lateral(path(d),edge),rail=c.frame(d)
        // Keep supports on the outside of the approach. No column in
        // the tunnel box or the widened Marcy platform.
        if(Math.abs((f.z-rail.z)*rail.dx-(f.x-rail.x)*rail.dz)<17)return
        const height=f.y-1
        b.box('cement',d,edge,-1-height/2,1.05,height,1.34,0x928e86)
        b.box('column',d,edge-side*.83,-.95,2.96,.42,.89,color)
      })
    })
  }
}
