// The passenger view ends at the next running pair or tunnel. Resolve
// every other visible road as a switch, a separate level, a lay-up road
// or a continuation behind the wall of a diverging line. Grade lengths
// and the locations of the points are scenic estimates.
import type {Course,Platform} from './course.ts'
import {smoothstep,mix} from './lines.ts'
import {citySpans} from './nyc-land.ts'
import {bridgeApproaches,section,trackOffsets} from './union.ts'
import {innerVoid,outerRail,trackCuts,trunk,lexJoin,broadwayJoin} from './nyc-trackwork.ts'
import {tubeSections} from './nyc-tubes.ts'
import {terminalPlan,terminalRail} from './scene/nyc-terminal-plan.ts'

export type JunctionKind='merge'|'lower'|'upper'|'branch'|'siding'
export type Branch={
  key:string;stop:Platform;index:number;target:number;kind:JunctionKind
  limit:number;cut:number;into:number;a:number;z:number;run:number;gap:number
}
type Detail={arms:Branch[];cuts:number[]}
const cache=new WeakMap<Course,Detail>()
// Lines that run in a separate box or between the two local rails.
// "lower" and "upper" are relative to the running pair in this scene.
const splits=new Set(('622/623 624/625 621/623 624/626 A09/A10 A11/A12 G15/G16 G19/G20 '+
  'D17/D18 D19/D20 F20/F21 F24/F25 F26/F27 236/237 236/239 238/239 239/241 '+
  'A17/A18 A22/A24 239/248 249/250 231/232 232/233 L19/L20 L20/L21 M21/M22 M22/M23 '+
  'A45/A46 A46/A47 716/718 718/719 R08/R09 D41/D42 621/622 621/626 '+
  'F11/F12 F12/D14 D14/A25 A24/D14 D14/D15 B08/R14 Q03/B08 B08/B10 F12/D15').split(' '))
const layup=new Set(['A12/A14','A14/A15','D13/A14','G32/G33','G33/G34','A02/A03','A03/A05'])
const branches=new Set(('137/138 137/228 227/120 220/221 222/416 302/224 420/423 423/234 G21/F09 '+
  'G20/B04 D21/M18 A34/A36 A34/E01 F18/A41 A40/A41 A41/A42 A42/A43 G36/A42 A42/F20 R30/D24 '+
  'R30/R31 D21/D22 M11/M10 S04/D26 R41/R42 B23/D43 D42/D43 N10/D43 M20/M21 A61/H01').split(' '))

function mainRoads(c:Course,st:Platform,d:number,at:number){
  return trackOffsets(c,d,st,at).map((x,index)=>({x,index})).filter(({index})=>
    (outerRail(index)||!innerVoid(c,at))&&terminalRail(c,at,index))
}

export function junctionPlan(c:Course){
  let found=cache.get(c)
  if(found)return found
  const arms:Branch[]=[],cuts:number[]=[]
  found={arms,cuts}
  cache.set(c,found)
  if(!c.line.nyc)return found
  const tubes=tubeSections(c),terminal=terminalPlan(c)
  const joints=[...trackCuts(c),...bridgeApproaches(c).map(p=>p.cut)]
  for(const p of tubes)joints.push(p.begin,p.end)
  for(let j=1;j<c.scenery.length;j++)joints.push(c.sceneryBoundary(c.scenery[j-1],c.scenery[j]))
  const barriers=[...joints,...citySpans(c).flatMap(s=>[s.from,s.to]),
    ...tubes.flatMap(t=>[t.from,t.to]),...terminal.cuts].sort((a,b)=>a-b)
  for(const cut of new Set(joints)){
    if(cut<0||cut>c.length)continue
    const u=trunk(c,cut),route=c.line.code
    // These two detailed Manhattan throats have their own approach
    // chambers. The twin-bore collars close off their other two roads.
    if(/^NYC[456]/.test(route)&&Math.abs(u-lexJoin)<.01||
       /^NYC[NQRW]/.test(route)&&(Math.abs(u-broadwayJoin)<.01||u>3100&&u<3900)||
       tubes.some(t=>cut>t.from-.01&&cut<t.to+.01))continue
    for(const into of [-1,1]){
      const near=cut+into*.0001,far=cut-into*.0001
      const stop=c.nearestScenery(near),next=c.nearestScenery(far)
      const plan=section(stop)
      if(near>=plan.a&&near<=plan.z)continue
      const roads=mainRoads(c,stop,cut,near),out=mainRoads(c,next,cut,far)
      const matches=(x:number)=>out.some(q=>Math.abs(q.x-x)<.028)
      const through=roads.filter(p=>matches(p.x))
      if(!through.length)continue
      const adjacent=c.scenery[c.scenery.indexOf(stop)-into]
      if(!adjacent)continue
      const key=(into*c.dir<0?[stop,adjacent]:[adjacent,stop]).map(s=>s.nyc!.id).join('/')
      let room=(into<0?cut-plan.z:plan.a-cut)-4
      for(const v of barriers)if((v-cut)*into>.01)room=Math.min(room,Math.abs(v-cut)-.44)
      if(room<1.3)continue
      for(const p of roads){
        if(matches(p.x))continue
        const nearest=through.reduce((a,b)=>Math.abs(b.x-p.x)<Math.abs(a.x-p.x)?b:a)
        const gap=nearest.x-p.x
        const nearTrack=Math.abs(gap)<4.4
        const sky=!c.tunnel(near)
        const split=splits.has(key)||stop.nyc!.decks?.separated||adjacent.nyc!.decks?.separated
        const floats=stop.nyc!.level==='lower'||
          ['621/623','624/626'].includes(key)
        const spare=layup.has(key)&&p.index>0&&p.index<roads.length-1
        // Keep subdivisions consistent across a group of adjacent tracks.
        // A short connector can also disappear into a second tunnel.
        const steps=Math.abs(p.index-nearest.index)
        const count=Math.max(...roads.filter(q=>!matches(q.x)).map(q=>
          Math.min(...through.map(track=>Math.abs(track.index-q.index)))))
        const fan=sky&&room/count>=33
        const kind:JunctionKind=spare?'siding':split&&!sky&&room>121?floats?'upper':'lower':
          fan||!split&&nearTrack&&room>=43&&!branches.has(key)?'merge':'branch'
        const run=Math.min(fan?room/count:room,kind==='merge'?72:kind==='branch'?48:kind==='siding'?20:193)
        const target=fan?p.index+Math.sign(nearest.index-p.index):nearest.index
        const tip=fan?cut+into*run*(steps-1):cut
        const a=Math.min(tip,tip+into*run),z=Math.max(tip,tip+into*run)
        arms.push({key,stop,kind,index:p.index,target,cut:tip,limit:cut,into,a,z,run,gap})
        cuts.push(a,z)
        if(kind==='siding')cuts.push(cut+into*3.4)
      }
    }
  }
  return found
}

export function junctionAt(c:Course,d:number){
  return junctionPlan(c).arms.filter(p=>d>=Math.min(p.limit,p.a)&&d<Math.max(p.limit,p.z))
}

export function branchT(p:Branch,d:number){
  return smoothstep(0,p.run,(d-p.cut)*p.into)
}
export function branchLevel(p:Branch,d:number){
  if(p.kind!=='lower'&&p.kind!=='upper')return 0
  const t=Math.min(1,Math.max(0,(d-p.cut)*p.into/p.run)),r=.145
  const u=t<r?t*t/(2*r):t>1-r?1-r-(1-t)**2/(2*r):t-r/2
  return (p.kind==='upper'?5.4:-5.4)*(1-u/(1-r))
}
export function branchOffset(p:Branch,d:number,offsets:number[]){
  const x=offsets[p.index]
  return p.kind==='merge'?mix(offsets[p.target],x,branchT(p,d)):x
}
