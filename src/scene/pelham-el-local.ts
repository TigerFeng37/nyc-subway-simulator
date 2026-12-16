import {atlasGround,atlasStops} from '../nyc-atlas.ts'
import {smoothstep} from '../lines.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import {avenue,type Layout,type Line} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {concourse,concourseStair,enclosedHall,stationBooth,routeHeader} from './outdoor-concourse.ts'
import {gateLine} from './outdoor-vestibule.ts'
import {bents,bars,stairs,vendor} from './jerome-steel.ts'
import {controlEntry,gateArrow,plate,transferFace} from './union-signs.ts'
import {locals,localHall,stairX,sideWall,pelhamDrop as drop,moss,timber,iron,metal} from './pelham-el-plan.ts'

const deck=avenue(0),hall=avenue(-drop)
const boothX=4.761,rows=[-11.728,-2.443,2.443,11.728],pillar=3.186
function access(ctx:BayContext,line:Line){
  const {id,b}=ctx,side=ctx.deck.uptown?1:-1
  const {x}=concourse(ctx,drop)
  const {center,exit}=locals[id]
  const title=gateArrow(b,exit,0,false),lower=routeHeader(ctx,'Pelham Bay Park','Manhattan','6')
  for(const k of [-1,1]){
    const reach=k>0&&(id==='609'||id==='611')?10.283:11.561
    concourseStair(ctx,drop,center+k*reach,k,x(stairX*side),1.864,title,lower,moss)
    line.flights.push({ctx,o:ctx.openings.at(-1)!,from:0,to:-drop})
  }
}

function floor(state:Layout){
  const {id}=state.main
  const {start,end,gate,k,center}=localHall(id)
  cuts(state,-drop)
  state.rooms.push(box(hall,start+.135,end-.135,-sideWall+.149,sideWall-.149))
  state.blocks.push(box(hall,gate-k*.728,k>0?end:start,-sideWall,sideWall))
  state.blocks.push(box(hall,gate-k*3.433,gate-k*.809,boothX-1.304,boothX+1.304))
  for(const row of rows)for(const s of [-1,1]){
    const d=center+row,x=s*pillar
    state.blocks.push(box(hall,d-.216,d+.216,x-.231,x+.231))
  }
  const a=k>0?start+1.291:gate+1.672,z=k>0?gate-1.672:end-1.291
  return [{axis:hall,a,z,lanes:[-1.279,1.279],spacing:11.233}]
}

export const pelhamWood:Crossing[]=Object.entries(locals).map(([id,q])=>({
  tracks:{[id]:{service:'6',grid:deck}},access,parts:[{name:q.exit,make:floor}],
  daylight(p){return {outside:.517+.483*smoothstep(-drop,-1.211,p.h),sky:1}}
}))

function wing(ctx:BayContext,s:number){
  const {id}=ctx,{publicDoor}=localHall(id)
  const {along,out,h}=concourse(ctx,drop)
  const run=1.354+Math.abs(atlasGround(id)-h)*1.664
  const ends=locals[id].stairs.filter(([,x])=>Math.sign(x)===s)
  const extent=sideWall+1.938,w=extent-sideWall
  const feet=ends.map(([d,x,k])=>({d:d-k*run,x:Math.max(Math.abs(x),extent+1.167),k}))
  const left=Math.min(publicDoor-1.452,...feet.map(p=>p.d+(p.k>0?-2.241:0)))
  const right=Math.max(publicDoor+1.452,...feet.map(p=>p.d+(p.k<0?2.241:0)))
  const length=right-left,mid=(right+left)/2,u=sideWall+w/2
  const a=along(mid,s*u)
  a.box('cement',0,0,-.157,w,.313,length+.172,0x928671)
  a.box('paint',0,0,2.731,w+.321,.173,length+.264,0x873d35)
  for(const k of [-1,1]){
    const x=k*w*.347
    a.box('column',0,x,2.588,.114,.127,length,moss)
    const n=Math.ceil(length/2.431)
    for(let j=0;j<n;j++)a.box('lamp',length*((j+.5)/n-.5),x,2.483,.129,.052,length/n-.131,0xfef5dd)
    bars(along(k>0?right:left,s*u),w)
  }
  const rail=out(mid,s*extent,s)
  const slots=feet.map(p=>p.d-1.121*p.k).sort((a,b)=>a-b)
  let start=left
  for(const d of [...slots,right+1.113]){
    const z=d-1.113
    if(z>start)bars(out((start+z)/2,s*extent,s),z-start)
    start=d+1.113
  }
  for(let i=0;i<=Math.ceil(length/3.121);i++){
    const z=(i/Math.ceil(length/3.121)-.5)*length
    rail.box('column',0,z,1.297,.125,2.647,.133,moss)
  }
  for(const {d,k,x} of feet){
    // Turn outside the long gallery. The stair canopy and its upper
    // landing run beside the gallery, clear of the gallery slab.
    const width=x-extent+1.171
    const walk=out(d-k*1.127,s*(extent+width*.5),s)
    walk.box('cement',0,0,-.153,2.254,.311,width,0x918069)
    walk.box('column',0,0,2.728,2.418,.168,width,0x923d39)
    bars(out(d-k*1.127,s*(extent+width),s),2.249)
    bars(along(d-k*2.251,s*(extent+width*.5),k),width)
    stairs(ctx,along(d,s*x,k),run,2.211,false,atlasStops[id].name,'6',drop)
  }
  // Two glazing bars on the exterior doors, with a transom.
  const frame=out(publicDoor,s*sideWall,s)
  for(const k of [-1,1]){
    frame.box('glass',0,k*.662,1.462,1.236,1.424,.052,0x91a8b3)
    frame.box('paint',0,k*.662,.399,1.267,.798,.084,moss)
    frame.box('chrome',-.068,k*.662,1.129,1.171,.073,.068,metal)
    frame.box('column',0,k*1.313,1.243,.104,2.486,.142,moss)
  }
  frame.box('column',0,0,1.122,.125,2.244,.141,moss)
  frame.box('paint',0,0,2.426,2.934,.485,.171,moss)
}

export function woodHouse(ctx:BayContext){
  const {id,b}=ctx,{exit,gates,machines}=locals[id]
  const {along,out,h,at,x}=concourse(ctx,drop)
  const {start,end,center,gate,k,publicDoor}=localHall(id)
  enclosedHall(ctx,drop,{start,end,left:-sideWall,right:sideWall,
    door:[[-1,publicDoor,2.943],[1,publicDoor,2.943]],base:timber,color:moss,
    pane:id==='612'?0xb8c1bd:0x9baeb7})
  bents(ctx,[start+1.307,center-4.693,center+4.693,end-1.516],6.345,sideWall+.197)
  for(const row of rows)for(const s of [-1,1]){
    const a=along(center+row,s*pillar)
    a.box('column',0,0,1.361,.118,2.722,.327,moss)
    for(const k of [-1,1])a.box('column',k*.147,0,1.361,.321,2.722,.044,moss)
    for(const y of [.127,2.531])a.box('column',0,0,y,.43,.239,.397,moss)
    a.box('steel',0,0,.072,.46,.144,.45,iron)
    for(const k of [-1,1])for(const y of [.374,2.361])
      a.box('steel',k*.186,0,y,.33,.071,.048,metal)
  }
  for(const s of [-1,1]){
    wing(ctx,s)
    const name=s>0?'Pelham Bay Park':'Manhattan'
    const route=plate(b,'pelham-mezz-'+name,1044,181,transferFace(name,'6'))
    const header=out(center,4.589*s,s)
    header.box('rubber',0,0,2.287,2.311,.456,.123,iron)
    header.sign(route,-.071,0,2.287,2.25,.391,-1)
    for(const t of [-1,1])header.box('column',0,t*.767,2.59,.048,.171,.043,moss)
    const side=ctx.deck.uptown===(s>0)
    if(side&&ctx.deck.panels.clock){
      const clock=along(center+11.728,1.961*s,k)
      clock.box('rubber',0,0,2.231,1.879,.389,.179,0x14181b)
      for(const j of [-1,1])clock.sign(ctx.deck.panels.clock,j*.098,0,2.231,1.808,.349,j)
    }
    if(id==='612'){
      // Sixteen panes per frosted window bay at Whitlock Avenue.
      for(const [a,z] of [[start,publicDoor-1.4715],[publicDoor+1.4715,end]]){
        const count=Math.max(1,Math.round((z-a)/1.448))
        for(let j=0;j<count;j++)for(const r of [1,3])
          b.box('column',at(a+(j+r/4)*(z-a)/count),x((sideWall-.073)*s),h+1.606,.042,1.433,.036,moss)
        for(const y of [1.249,1.61,1.969])
          b.box('column',at((a+z)/2),x((sideWall-.073)*s),h+y,.043,.037,z-a,moss)
      }
    }
  }
  stationBooth(along(gate-k*2.101,boothX,k),0,0,moss)
  gateLine(along(gate,0,k),0,0,sideWall*2,gates,controlEntry(b,'6'),gateArrow(b,exit,0,false),2.086)
  for(let i=0;i<machines;i++)vendor(along(gate+4.576*k,2.817+i*.972,k),0,0)
}
