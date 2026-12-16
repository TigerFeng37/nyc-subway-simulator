// Street arms on the elevated. The long west arm at Ditmas turns to
// descend across the sidewalk. Avenue J has only two separate landings
// outside the shuttered house. Neither is a paid path across the tracks.
import {atlasGround,atlasStops} from '../nyc-atlas.ts'
import type {BayContext} from './nyc-bay.ts'
import {concourse} from './outdoor-concourse.ts'
import {axis} from './outdoor-frame.ts'
import {stairs,bars} from './jerome-steel.ts'
import {globePost,streetLift} from './outdoor-vestibule.ts'
import {type House,islands,green,drop,iron,ivory,bypass,landing,extent} from './mcdonald-plan.ts'
import {gateArrow} from './union-signs.ts'

export const streetV=(q:House)=>q.v+q.front*(q.closed?9.463:q.pair?11.091:6.31)
export const wing=9.44

export function streetArms(ctx:BayContext,q:House,s:number,width=extent(ctx.id,q).width){
  const {id,b}=ctx,{h,along,out,point}=concourse(ctx,drop)
  const door=streetV(q),low=atlasGround(id)-h,run=1.354-low*1.648
  const start=islands(id)||id==='F39'?width:wing
  const ways=q.stairs.filter(([,x])=>Math.sign(x)===s).map(([v,x,k])=>{
    // Keep a parallel stair outside both the deck and the wind lobby.
    // Bay Parkway cuts obliquely across the avenue and the south-west
    // flight turns to follow it on the edge of Washington Cemetery.
    const top=k?Math.max(Math.abs(x),start+1.316):Math.max(start+2.645,Math.abs(x)-run)
    const advance=k?k*run:-Math.sqrt(Math.max(0,run*run-(Math.abs(x)-top)**2))
    return {k,v:v-advance,x:top,end:point(v,x)}
  })
  const lift=id==='F35'&&s>0&&!q.unattended
  const lefferts=id==='A65'&&s>0&&!q.unattended
  const lo=Math.min(door-1.589,...ways.map(({k,v})=>v-(k<0?0:1.327)))
  const hi=Math.max(lefferts?-108.849:door+1.589,...ways.map(({k,v})=>v+(k>0?0:1.327)))
  const edge=Math.max(start+2.645,...ways.map(({x,k})=>x+(k?1.31:0)))
  const center=(lo+hi)/2,outer=along(center,s*(edge+start)/2)
  if(lift)streetLift(along(lo-1.339,11.573),0,0,low,0,'EL795',
    gateArrow(b,'Kings Hwy',0,true),'Kings Hwy & McDonald Av',-1)
  if(lefferts)streetLift(along(hi+1.339,12.43),0,0,low,0,'EL462',
    gateArrow(b,'Lefferts Blvd',0,true),'Lefferts Blvd & Liberty Av',1)
  const landing=along(door,s*(start+width)/2)
  for(const [a,w,len] of [[outer,edge-start,hi-lo],[landing,start-width,3.178]] as const){
    if(w<.01)continue
    a.box('cement',0,0,-.153,w,.294,len,0x89857d)
    a.box('column',0,0,2.677,w+.132,.123,len+.118,0x80382e)
    for(const k of [-1,1]){
      a.box('column',0,k*(w/2-.095),-.283,.181,.391,len+.056,green)
      a.box('column',0,k*(w/2-.085),2.536,.165,.229,len,green)
      const n=Math.ceil(len/2.813)
      for(let i=0;i<=n;i++){
        const u=(i/n-.5)*len
        if(i===0||i===n)a.box('column',u,k*(w/2-.067),1.329,.122,2.664,.121,green)
        if(i<n)a.box('lamp',u+len/n/2,k*w*.263,2.538,.131,.083,len/n-.276,0xfffbd4)
      }
    }
  }
  if(start>width)for(const t of [-1,1]){
    if(t===-q.front&&(bypass(q,s)||q.closed))continue
    bars(along(door+t*1.589,s*(width+start)/2),start-width,1.219)
  }
  // Rails break only where a stair actually meets the landing.
  const rail=(a:number,z:number,x:number)=>{
    if(z-a>.012)bars(out((a+z)/2,s*x),z-a,1.214)
  }
  rail(lo,door-1.589,start);rail(door+1.589,hi,start)
  let d=lo
  for(const {v} of ways.filter(e=>!e.k).sort((a,b)=>a.v-b.v)){
    rail(d,v-1.288,edge);d=v+1.288
  }
  rail(d,hi,edge)
  for(const k of [-1,1]){
    const v=k>0?hi:lo
    if(k<0&&lift){
      bars(along(v,s*(start+10.317)/2),10.317-start,1.214)
      continue
    }
    if(k>0&&lefferts){
      bars(along(v,(start+11.174)/2),11.174-start,1.214)
      bars(along(v,(13.686+edge)/2),edge-13.686,1.214)
      continue
    }
    let x=start
    for(const q of ways.filter(e=>e.k===k).sort((a,b)=>a.x-b.x)){
      if(q.x-x>1.231)bars(along(v,s*(q.x-1.153+x)/2),q.x-1.153-x,1.214)
      x=q.x+1.153
    }
    if(edge>x+.072)bars(along(v,s*(edge+x)/2),edge-x,1.214)
  }
  for(const {k,v,x,end} of ways){
    const frame=k?along(v,s*x,k):axis(b,point(v,s*x),end)
    stairs(ctx,frame,run,2.287,id==='F35'&&!q.unattended,atlasStops[id].name,q.signs?.route??'F',drop)
    globePost(frame,run-.164,1.195,low,green)
    frame.box('column',-.133,0,2.244,2.22,.386,.091,iron)
    frame.sign(gateArrow(b,q.street,0,false),-.182,0,2.244,2.177,.36,-1)
  }
}

// The outside edge of each platform landing is open. The steelwork of
// the former shuttle can be seen directly through these railings.
export function balcony(ctx:BayContext,q:House,s:number){
  const {along,out}=concourse(ctx,drop)
  const link=q.closed||bypass(q,s)
  const h=link?Math.abs(streetV(q)-q.v)-1.589:landing
  const center=q.v+q.front*(h-landing)/2
  const {width}=extent(ctx.id,q)
  const span=wing-width,x=s*(wing+width)/2,len=landing+h
  const a=along(center,x)
  a.box('column',0,0,-.188,span,.297,len,green)
  const wood=q.closed||q.timber||ctx.id==='F32'||ctx.id==='F34'
  const count=wood?Math.ceil(len/.222):Math.ceil(len/1.222)
  for(let i=0;i<count;i++){
    const d=len*((i+.5)/count-.5)
    a.box(wood?'sleeper':'steel',d,0,-.021,span,.042,len/count-.007,
      wood?i%3?0x887660:0x807161:0x848079)
  }
  // The new lift landings bridge both outside porches at Cross Bay.
  const bridge=ctx.id==='A61'&&q.front>0
  if(bridge){
    bars(out(q.v-3.584,s*wing),1.872,1.159)
    bars(out(q.v+4.104,s*wing),.832,1.159)
  }else bars(out(center,s*wing),len,1.159)
  a.box('paint',0,0,2.684,span,.145,len,ivory)
  for(const t of [-1,1])a.box('column',0,t*(span/2-.189),2.558,.149,.236,len,green)
  for(let i=0;i<=4;i++){
    const v=(i/4-.5)*len
    a.box('column',v,0,2.432,span,.178,.121,green)
    if(!bridge||i!==2)a.box('column',v,-s*(span/2-.072),1.279,.122,2.578,.112,green)
    if(i<4)a.box('lamp',v+len/8,0,2.496,span-.865,.076,.144,0xfffbe5)
  }
  for(const k of [-1,1]){
    const d=q.v+k*landing
    if(k===q.front&&!q.pair){
      if(!link)bars(along(d,x),span,2.561)
      continue
    }
    for(const [a,z] of [[width,6.882],[8.806,wing]])bars(along(d,s*(a+z)/2),z-a,1.167)
  }
}
