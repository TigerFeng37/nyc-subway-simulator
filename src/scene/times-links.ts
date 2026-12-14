// The two four-flight connections bypass both the Seventh Avenue island
// stairs and the long escalators from the Flushing platform. The existing
// rooms occupy two separate planes. Only the head of each shaft opens
// through the upper floor. The lower walls follow the whole stair.
import {clamp} from '../lines.ts'
import type {Opening} from './nyc-bay.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {guard,header,stairRun} from './atlas-stack-stairs.ts'
import {porcelain} from './bmt-ceramic.ts'
import type {Batch} from './geometry.ts'
import {street,upper,lower,type Layout} from './times-plan.ts'

const rise=(upper-lower)*.5,flight=stairRun(rise),treads=(flight-1.16)*.5
const landing=1.248,run=flight*2+landing
const axis=street(lower)
const stops=[0,treads,flight-treads,flight,flight+landing,run-flight+treads,run-treads,run]
const exposed=7.436
const direction=(o:Opening)=>o.ascent!>0

function shape(t:number){
  const u=t*run
  let v=0
  for(let i=0;i<stops.length;i+=2)v+=clamp((u-stops[i])/treads,0,1)
  return v/4
}

export function topWell(o:Opening):Opening{
  return direction(o)?{...o,a:o.z-exposed}:{...o,z:o.a+exposed}
}

export function mezzanineLinks(state:Layout,b:Batch){
  const line=state.lines.get('725')!
  b.onRail(d=>state.frame(axis,d),()=>{
    const tile=porcelain(b)
    // ML13–16 west of Seventh Avenue, ML20–23 on the east side.
    // Each flank uses a full-width intermediate landing over a service bay.
    for(const [mid,x,dir] of [[-31.15,4.917,1],[29.97,-4.917,-1]]){
      const w=2.318,level=rise*2
      const ctx={...line.ctx[0],b,f:0,y:3.006}
      const o:Opening={a:mid-run/2,z:mid+run/2,l:x-w/2,r:x+w/2,
        opening:'up',rise:level,ascent:dir,exposed}
      const at=(u:number)=>mid+dir*(u-run/2)
      const head=topWell(o)
      line.flights.push({from:lower,to:upper,axis,ctx,o,profile:shape})
      const high={...ctx,f:level,y:level+4.815}
      guard(high,head)
      header(high,o,wayfinding(b,'','ACE7','',true),true)
      header(ctx,o,wayfinding(b,'','NQRWS123'))
      const iron=0x4f594f,brass=0xb7b8ad
      for(const k of [0,1]){
        const d=at(flight/2+(flight+landing)*k)
        const q=accessBay(b,d,x,rise*k,rise*(k+1),1,ctx.labels,iron,false,false,false,true)
        q.stair(0,dir,w,'',rise,0,false,undefined,'openBelow')
      }
      b.box('bed',mid,x,rise-.093,w,.186,landing+.031,0xbfb6a5)
      for(const k of [-1,1]){
        const edge=x+k*(w/2-.013)
        b.sweep(tile,o.a,o.z,[[edge,0,.58],[edge,1.3],[edge,rise],[edge,level-.16,.86]],0xe6e4d6,1.8288)
        b.sweep('base',o.a,o.z,[[edge+k*.021,0],[edge+k*.021,.172]],0x444238)
        b.sweep('paint',o.a,o.z,[[edge+k*.021,2.23],[edge+k*.021,2.491]],0x475c4f)
        for(const v of [.564,.937])b.pipe('steel',mid-landing/2,mid+landing/2,edge-k*.122,rise+v,.028,brass)
        for(let j=0;j+1<stops.length;j++){
          const u=stops[j],v=stops[j+1]
          const pos=(t:number,h:number)=>b.coord(at(t),edge-k*.021,level*shape(t/run)+h)
          b.rod('paint',pos(u,1.86),pos(v,1.86),.048,0x475c4f,.034)
          b.rod('paint',pos(u,1.94),pos(v,1.94),.016,0xa59770,.036)
        }
      }
      // Cap the unexposed part with the rake of the soffit. At the last
      // landing the guard faces the room and the daylight wells open out.
      const z=run-exposed
      const cap=(u:number)=>Math.min(level-.174,2.916+u*level/run)
      const delta=cap(z)-cap(0),length=Math.hypot(z,delta)
      b.box('cement',at(z/2),x,cap(0)+delta/2,w,.147,length,0xada697,0,dir*Math.atan2(delta,z))
      for(let u=1.2;u<z;u+=2.326){
        b.box('column',at(u),x,cap(u)-.161,w,.192,.202,iron)
        b.box('lamp',at(u),x,cap(u)-.285,w-.315,.056,.164,0xfffbdb)
      }
      const gap=level-.157-cap(z)
      b.box('column',at(z),x,cap(z)+gap/2,w,gap+.067,.099,iron)
      b.box('tile',at(run),x,(level-.158)/2,w,level-.158,.091,0xece9dd)
      b.box('cement',at(0),x,(level+2.959)/2,w,level-3.211,.111,0xb0a998)
    }
  })
}
