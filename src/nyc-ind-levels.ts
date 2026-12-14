// The origin of a Course is its own running rail. In a transfer station
// the other floor can have a different number of tracks and a different
// reference track. Express that floor in the same longitudinal and
// transverse coordinates as the platform the rider started from.
import type {Course,Platform} from './course.ts'
import type {Service} from './nyc-services.ts'
import type {ServiceRail} from './nyc-stacks.ts'
import type {Dir} from './lines.ts'
import {cityDecks,type BuiltDecks} from './nyc-decks.ts'

const center=(plan:BuiltDecks)=>(plan.rails[0]+plan.rails.at(-1)!)/2

function shift(plan:BuiltDecks,offset:number):BuiltDecks{
  const move=<T extends {left:number;right:number}>(q:T)=>
    ({...q,left:q.left+offset,right:q.right+offset})
  return {...move(plan),decks:plan.decks.map(move),other:plan.other+offset,
    rails:plan.rails.map(x=>x+offset),remnants:plan.remnants.map(move)}
}

export function pairedStation(c:Course,st:Platform,rise:number){
  const v=st.nyc!,here=v.decks!
  // St Nicholas Avenue. The single Concourse express track takes
  // the place of the downtown express on Eighth Avenue. The rest of
  // the express pair's width becomes part of the Bronx-bound island.
  const lower=v.id==='A12',id=lower?'D13':'A12'
  const other=cityDecks(id,lower?'B':'C',c.dir,false)
  const x=center(here)-center(other),y=lower?-rise:rise,d=st.d
  const decks=shift(other,x)
  const platform:Platform={...st,side:other.side,width:decks.decks[0].right-decks.decks[0].left,
    nyc:{...v,id,decks}}
  const edges:ServiceRail[]=[]
  for(const [i,u] of decks.rails.entries()){
    // The reversible center track is used by peak expresses and short
    // turns. Keep it free in the all-day B/D pattern used by this run.
    if(lower&&i===1)continue
    const inner=i===1||i===2&&!lower
    const routes:Service[]=lower?['B','D']:inner?['A','A2']:['C']
    const dir=i===0||inner&&i===1?c.dir:-c.dir as Dir
    edges.push({id,d,x:u,y,dir,routes,index:i,side:inner?1:-1})
  }
  return {platform,track:{x,y,d},edges}
}

// Measured median center of ways 719086617 and 719086612 minus
// 719086619 and 719086618. Positive offsets here point downtown.
export const fiftiethOffset=33.135

export function sideStation(c:Course,st:Platform,rise:number){
  const v=st.nyc!,{id}=v,here=v.decks!,lower=v.level==='upper'
  const midtown=id==='A25',level=lower?'lower':'upper'
  const route=midtown?lower?'E':'C':lower?'C':'A'
  const other=cityDecks(id,route,c.dir,false)
  const width=(p:BuiltDecks)=>p.rails[0]-p.rails.at(-1)!
  // Align the western tracks on Eighth Avenue. The uptown E is about
  // 2.6 m closer to the middle, with stairs set into the back wall.
  const x=midtown?c.dir>0?0:width(other)-width(here):center(here)-center(other)
  const y=lower?-rise:rise
  const d=st.d+(midtown?c.dir*(lower?fiftiethOffset:-fiftiethOffset):0)
  const decks=shift(other,x)
  const platform:Platform={...st,d,side:other.side,width:decks.decks[0].right-decks.decks[0].left,
    nyc:{...v,id,decks,level}}
  const edges:ServiceRail[]=decks.rails.map((u,i)=>{
    const dir=i<decks.rails.length/2?c.dir:-c.dir as Dir
    const pass=i!==0&&i<decks.rails.length-1
    const routes:Service[]=pass||route==='A'?['A','A2']:[route]
    return {id,d,x:u,y,dir,routes,index:i,pass,side:1}
  })
  return {platform,track:{x,y,d},edges}
}

export function archerStation(c:Course,st:Platform,rise:number){
  const v=st.nyc!,here=v.decks!,lower=v.level==='upper',level=lower?'lower':'upper'
  const routes:Service[]=lower?['J','Z']:['E']
  const other=cityDecks(v.id,routes[0],c.dir,false)
  const x=center(here)-center(other),y=lower?-rise:rise,d=st.d
  const decks=shift(other,x)
  const platform:Platform={...st,width:decks.decks[0].right-decks.decks[0].left,
    nyc:{...v,decks,level}}
  const edges:ServiceRail[]=decks.rails.map((u,i)=>({
    id:v.id,d,x:u,y,dir:i===0?c.dir:-c.dir as Dir,side:-1,routes
  }))
  return {platform,track:{x,y,d},edges}
}
