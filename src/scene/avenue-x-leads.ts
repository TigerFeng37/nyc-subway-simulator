// Avenue X Yard. The two switches start exactly on B1. A common
// hand-off at the south end of the last set of long ties lets the
// viaduct stay aligned with the same railheads on either service.
import type {Course,Platform} from '../course.ts'
import {mix} from '../lines.ts'
import {coneyAnchor,coneySite} from '../nyc-coney.ts'
import {centerEnd,leadHeel,leadX,westLead,westRunning,yardPitch} from '../nyc-avenue-x.ts'
import type {Batch} from './geometry.ts'
import {Alignment,yardAlignments} from './outdoor-coney-data.ts'
import {turnoutGear} from './nyc-points.ts'
import {plateGirder,railing} from './nyc-open.ts'
import {walkway} from './el-walk.ts'

const green=0x3a534f
type Draw=(x:(d:number)=>number,power:number,turning:boolean)=>void

export function avenueXTurnouts(b:Batch,start:number,end:number,st:Platform,draw:Draw){
  const k=b.course.dir,mid=((start+end)/2-st.d)*k
  if(mid<=westLead||mid>=leadHeel)return false
  for(const toe of [westLead,centerEnd]){
    if(mid<toe)continue
    const x=(d:number)=>leadX(k,(d-st.d)*k,toe)
    const turning=mid<toe+centerEnd-westLead
    draw(x,turning?0:k,turning)
    if(turning){
      const a=st.d+toe*k,z=st.d+(toe+centerEnd-westLead)*k
      const from=()=>westRunning(k),to=x
      turnoutGear(b,start,end,Math.min(a,z),Math.max(a,z),k>0?from:to,k>0?to:from,x,k>0,k<0,true,'service')
    }
    for(const s of [-1,1])plateGirder(b,start,end,d=>x(d)+s*.749,.765,green)
    if(toe===westLead){
      walkway(b,start,end,k,x)
      const edge=(d:number)=>x(d)+k*2.427
      railing(b,start,end,edge,-.078,k,green)
      plateGirder(b,start,end,d=>edge(d)-k*.117,.992,green)
    }
  }
  return true
}

// Join the moving track frame to the fixed Coney Island survey. Keep
// both switch nodes at the lower ladder and the terminal approaches
// unchanged. The old four clipped upper OSM ways are superseded only
// when the player is on the Culver line.
export function avenueXYard(c:Course){
  const district=coneySite(c)
  if(district?.line!=='F')return
  const st=c.scenery.find(s=>s.nyc?.id==='F38')
  if(!st)return
  const origin=coneyAnchor(c,district),k=c.dir,d=st.d+k*leadHeel
  const deck=new Map<number,Alignment>()
  for(const [id,toe] of [[57992480,westLead],[103242823,centerEnd]]){
    const foot=yardAlignments.find(q=>q.id===id)!.line.frame(0)
    const top=c.place(d,leadX(k,leadHeel,toe),0)
    const dir=c.frame(d),x=top.x-origin.x,z=top.z-origin.z
    const dx=k*(dir.dx-dir.dz*yardPitch),dz=k*(dir.dz+dir.dx*yardPitch)
    const span=Math.hypot(foot.x-x,foot.z-z)
    const coords:[number,number][]=[]
    for(let i=0;i<=68;i++){
      const t=i/68,f=t*t*(3-2*t)
      const a=.932*span*t*(1-t)**2,h=.936*span*t*t*(1-t)
      coords.push([mix(x,foot.x,f)+a*dx+h*foot.dx,mix(z,foot.z,f)+a*dz+h*foot.dz])
    }
    deck.set(id,new Alignment(coords,(_x,_z,s,l)=>{
      const r=9.77,u=Math.max(0,Math.min(l,s))
      const t=u<r?u*u/(2*r):u>l-r?l-r-(l-u)**2/(2*r):u-r/2
      return mix(top.y,foot.y,t/(l-r))
    }))
  }
  return deck
}

// The city first fits a parcel to the course, then shifts it into the
// rigid yard district. Reserve the running and yard roads in the final
// frame too, so a roof cannot drift across the viaduct with that shift.
export function culverClearance(c:Course){
  const yard=avenueXYard(c)
  if(!yard)return
  const origin=coneyAnchor(c,coneySite(c)!)
  const st=c.scenery.find(q=>q.nyc?.id==='F38')!
  const end=c.scenery.find(q=>q.nyc?.id==='D42')!
  const span=(end.d-st.d)*c.dir-end.half
  type Probe={x:number;z:number;r:number}
  const probes:Probe[]=[]
  const mark=(p:{x:number;z:number},r:number)=>probes.push({x:p.x,z:p.z,r})
  for(let s=-385;s<span;s+=3.81){
    const d=st.d+c.dir*s
    const near=c.nearestScenery(d)
    const station=Math.abs(d-near.d)<near.half+3
    mark(c.place(d,-3.86,0),station?10.314:7.296)
    if(s>westLead&&s<=leadHeel)mark(c.place(d,leadX(c.dir,s,westLead),0),3.818)
  }
  for(const line of yard.values())for(let d=0;d<=line.length;d+=3.81){
    const p=line.point(d)
    mark({x:p.x+origin.x,z:p.z+origin.z},3.5)
  }
  return (x:number,z:number,w:number,l:number,yaw:number)=>{
    const m=(w+l)/2+11
    if(x+m<origin.x+1194||x-m>origin.x+1490||z-m>origin.z+17767)return true
    const cs=Math.cos(yaw),sn=Math.sin(yaw)
    for(const q of probes){
      const dx=x-q.x,dz=z-q.z
      if(Math.abs(dz)>m||Math.abs(dx)>m)continue
      if(Math.abs(dx*cs-dz*sn)<w/2+q.r&&Math.abs(dx*sn+dz*cs)<l/2+q.r)return false
    }
    return true
  }
}
