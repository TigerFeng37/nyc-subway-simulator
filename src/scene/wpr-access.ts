import {smoothstep} from '../lines.ts'
import type {Batch} from './geometry.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import type {Crossing} from './paid-station.ts'
import {avenue,roomFrame,type Layout,type Line} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {cuts} from './paid-wells.ts'
import {guard,header} from './atlas-stack-stairs.ts'
import {wayfinding,accessBay} from './union-stairs.ts'
import {concourse,concourseStair,routeHeader} from './outdoor-concourse.ts'
import {gateArrow} from './union-signs.ts'
import {cars,halls,spruce,wprName,wprStreet,wprTrain} from './wpr-plan.ts'

// A side-platform elevator is narrower than an ordinary mezzanine shaft.
// k is the facing of the lower door. Its opposite opens at the top.
export function car(state:Layout,b:Batch,code:string,d:number,x:number,k:number,base:number,top=0){
  const axis=roomFrame(x,d+k*1.245,-base,k===1?Math.PI:0)
  installLift(state,b,{axis,code,width:2.137,depth:2.49,door:1.182,rise:base-top,
    through:true,startUp:true,glazed:true})
  for(const h of [base,top]){
    const q=box(avenue(-h),d-1.291,d+1.291,x-1.263,x+1.263)
    state.blocks.push(q)
  }
  if(top){
    state.rooms.push(box(avenue(-base),d+k*1.128,d+k*5.271,x-1.871,x+1.871))
  }
}

// The up-only machine on the Manhattan side starts inside the south
// mezzanine. The other Pelham Parkway escalator is outside fare control.
function manhattan(ctx:BayContext,line:Line,drop:number){
  const {b,north,f,labels}=ctx
  const {origin,x}=concourse(ctx,0),v=x(-7.718),low={...ctx,f:f-drop,y:f-drop+2.706}
  const q=accessBay(b,origin,v,low.f,low.y,north,labels,spruce,false,false,true,true)
  q.escalator(-37.29,1,'ES123',drop,0,1.782,undefined,false,'Manhattan',8.321)
  const o:Opening={...q.openings[0],opening:'down'}
  ctx.openings.push(o)
  line.flights.push({ctx,o,from:0,to:-drop})
  guard(ctx,o)
  header(ctx,o,wayfinding(b,'No Entry','','ES123'),true)
  header(low,o,wayfinding(b,'Manhattan','25','ES123'),false)
  for(const u of [o.l,o.r]){
    b.sweep('paint',o.a,o.z,[[u,low.f],[u,f-.132]],0xe4dfc9)
    b.sweep('column',o.a,o.z,[[u,low.f+.943],[u,low.f+1.072]],spruce)
  }
  b.box('column',o.ascent!>0?o.z:o.a,v,f-drop*.5,1.78,drop-.08,.088,spruce)
}

function access(ctx:BayContext,line:Line){
  const {id,b,deck}=ctx,{drop,halls:rooms}=halls[id]
  const side=deck.uptown?1:-1,{x,rect}=concourse(ctx,0)
  for(const q of rooms){
    const lower=routeHeader(ctx,wprTrain(id,1),wprTrain(id,-1),wprName(id))
    const title=gateArrow(b,q.exit,0,!!cars[id]&&q===rooms[0])
    for(const [d,k] of side>0&&q.east?q.east:q.stairs){
      concourseStair(ctx,drop,d,k,x(side*7.73),id==='214'?1.953:1.797,title,lower,spruce)
      line.flights.push({ctx,o:ctx.openings.at(-1)!,from:0,to:-drop})
    }
  }
  if(id==='211'&&side<0)manhattan(ctx,line,drop)
  for(const {lower,x,d} of cars[id]??[]){
    if(lower||Math.sign(x)!==side)continue
    const cut=rect(d-1.36,d+1.36,x-1.318,x+1.318)
    ctx.openings.push({...cut,opening:'both'})
    ctx.blocks.push(cut)
  }
}

export function posts(id:string,index:number){
  const q=halls[id].halls[index]
  const start=q.gate?.[1]===-1?q.gate[0]+5.221:q.a+2.778
  const end=q.gate?.[1]===1?q.gate[0]-5.221:q.z-2.778
  const n=Math.ceil((end-start)/9.643)
  return Array.from({length:n+1},(_,i)=>{
    const d=start+(end-start)*i/n
    return Math.abs(d-q.cross)<1.112?q.cross+2.016:d
  })
}

function paid(state:Layout,b:Batch){
  const {id}=state.main,{drop,halls:rooms}=halls[id]
  const h=avenue(-drop)
  cuts(state,-drop)
  for(const {lower,x,d,k,code} of cars[id]??[])
    car(state,b,code,d,x,k,lower?wprStreet(id):drop,lower?drop:0)
  // Short west extensions behind the accessible gate lead to lifts
  // independent of the two platform elevators.
  if(id==='205')state.rooms.push(box(h,29.51,34.872,-18.553,-9.25),
    box(h,34.326,39.503,-18.556,-15.877))
  if(id==='211')state.rooms.push(box(h,-72.968,-69.921,-17.352,-9.32),
    box(h,-75.711,-72.264,-17.352,-14.776))

  return rooms.map((q,i)=>{
    const {a,z,cross,gate,wide}=q
    state.rooms.push(box(h,a+.144,z-.144,-wide+.146,wide-.146))
    if(gate){
      const [d,k]=gate
      state.blocks.push(box(h,d-.766*k,k===1?z:a,-wide,wide))
    }else{
      const half=id==='205'?4.962:5.528
      for(const s of [-1,1])state.blocks.push(box(h,cross-half,cross+half,s*8.664,s*wide))
    }
    for(const d of posts(id,i))for(const s of [-1,1]){
      state.blocks.push(box(h,d-.225,d+.225,s*3.168-.236,s*3.168+.236))
    }
    if(id==='214')for(const s of [-1,1])for(const k of [-1,1]){
      const d=q.cross+k*2.748
      state.blocks.push(box(h,d-.103,d+.103,s*4.929,s*6.413))
    }
    const begin=gate&&gate[1]===-1?gate[0]+1.751:a+1.873
    const end=gate&&gate[1]===1?gate[0]-1.751:z-1.873
    return {axis:h,a:begin,z:end,lanes:[-1.244,1.244],spacing:12.79}
  })
}

export const wprMezzanines:Crossing[]=Object.entries(halls).map(([id,{drop,halls:rooms}])=>({
  tracks:{[id]:{service:'2',grid:avenue(0)}},access,parts:[{name:rooms[0].exit,make:paid}],
  daylight(p){return {outside:.432+.568*smoothstep(-drop,-1.129,p.h),sky:1}}
}))
