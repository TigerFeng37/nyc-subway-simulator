// Shared-track service segments. An adjacent train is admitted only on
// its own visible rail, with the same platform, switch and level choices
// that would apply if the player boarded that service.
import type {Course,Frame,Platform} from './course.ts'
import type {Dir} from './lines.ts'
import {atlasRoutes} from './nyc-atlas.ts'
import {cityDecks,hoytCrosstown} from './nyc-decks.ts'
import {serviceRails} from './nyc-stacks.ts'
import {crossovers} from './nyc-crossovers.ts'
import {churchEast,churchWest} from './nyc-brooklyn-points.ts'
import {prospectMouth} from './nyc-brighton.ts'
import {diverge,layup,flyover,spread} from './nyc-corona-yard.ts'
import {alley,chain,within,occupant,concourseMerge} from './nyc-ind-harlem-rails.ts'
import {willetsDistance} from './nyc-flushing.ts'
import {bridgeApproaches,section,trackOffsets} from './union.ts'
import {junctionPlan} from './nyc-junctions.ts'
import {isPlaza,oppositeDivision,plazaRail,plazaSite} from './nyc-plaza.ts'
import {coneySite,coneyRail,partner} from './nyc-coney.ts'
import {citySpans} from './nyc-land.ts'
import {tubeSections} from './nyc-tubes.ts'
import {railElevation,trunk,crossover,splitBroadway,lexJoin,broadwayJoin,fourWide,throat} from './nyc-trackwork.ts'
import {broadwayLocal,lexingtonLocal,routes,type Service} from './nyc-services.ts'
import paths from './data/nyc-paths.json' with {type:'json'}
import schedule from './data/nyc-timetable.json' with {type:'json'}

export type ParallelMark={
  st:Platform;index:number;call:boolean;d:number;side:Dir;id:string
}
export type ParallelRun={
  route:Service;marks:ParallelMark[];start:number;end:number;dir:Dir
  bridge?:number;returning?:boolean
  level?:{x:number;y:number;phase:number;bounds?:[number,number]}
  path?:(u:number)=>Frame
  limit?:number
  layover?:{id:string;seconds:number}
}
export const timetable:Record<Service,{trips:number;headway:number;times:Record<string,number>}>=schedule
const stops=Object.fromEntries(routes.map(r=>[r,new Set(paths[r].marks.map(row=>String(row[0])))])) as Record<Service,Set<string>>

// At the two split GTFS records for Queensboro Plaza, use the other
// identifier to find the through service assigned to the opposite edge.
function counterpart(c:Course,st:Platform,route:Service,dir:Dir):ParallelMark|undefined{
  const {id,decks}=st.nyc!
  const player=c.line.code.slice(3)
  if(id==='D43'||id==='S31'||id==='H01'||id==='D26'&&route==='SF')return
  const key=id==='718'&&['W','N'].includes(route)?'R09':id==='R09'&&route==='7'?'718':id
  if(!stops[route].has(key)||player===route)return
  const call=atlasRoutes[route].includes(key)
  const plan=section(st)
  let index:number,side:Dir
  if(decks){
    const match=cityDecks(key,route,dir,!call)
    if(match.index!==decks.index||match.rails.length!==plan.rails.length)return
    index=match.rails.indexOf(0)
    side=match.side
  }else{
    const lex=id.startsWith('6'),bmt=id.startsWith('R')
    if(!lex&&!bmt||plan.rails.length!==4)return
    const local=lex?lexingtonLocal(route):broadwayLocal(route)||route==='N'&&['R14','R16'].includes(id)
    index=local?0:1
    side=plan.decks[0].island&&local?-1:1
  }
  const x=plan.rails[index]
  if(!x||(!decks?.separated&&Math.abs(x-plan.other)<.01))return
  if(call){
    // Only assign a boarding side that has an actual open platform face.
    const edge=key==='718'?1.459:key==='R09'?1.642:st.edge
    const platform=plan.decks.find(t=>Math.abs((side>0?t.left:t.right)-x-side*edge)<.02)
    if(!platform)return
    return {st,index,call,d:platform.d,side,id:key}
  }
  return {st,index,call,d:st.d,side,id:key}
}

function sameTrack(c:Course,a:ParallelMark,z:ParallelMark){
  if((c.dir>0?a:z).id==='239')return false
  if((c.dir>0?a:z).id==='236'&&(c.dir>0?z:a).id==='239')return false
  // The outer roads leave the box after Seventh. In the two-track
  // shortcut the same array slot belongs to the express itself.
  if(c.line.code==='NYCFX'&&(c.dir>0?a:z).id==='F24')return false
  const mid=c.sceneryBoundary(a.st,z.st)
  const x=trackOffsets(c,mid,a.st,mid-.001)[a.index],y=trackOffsets(c,mid,z.st,mid+.001)[z.index]
  if(!(Math.abs(x-y)<.02))return false
  if(crossovers(c).some(q=>q.before===a.st))return false
  if(tubeSections(c).some(t=>t.begin<z.d&&t.end>a.d))return false
  if(bridgeApproaches(c).some(q=>q.cut<z.d&&q.cut>a.d))return false
  if(splitBroadway(c)&&Math.min(trunk(c,a.d),trunk(c,z.d))<crossover[0]&&
     Math.max(trunk(c,a.d),trunk(c,z.d))>crossover[1])return false
  return true
}

function limit(c:Course,mark:ParallelMark,k:number,route:Service){
  const {st,index}=mark
  const next=c.scenery[c.scenery.indexOf(st)+k],plan=section(st)
  const edge=k<0?plan.a:plan.z
  if(!next)return edge
  let d=k<0?c.sceneryBoundary(next,st):c.sceneryBoundary(st,next)
  const trim=(v:number)=>{if((v-edge)*k>0&&(v-d)*k<0)d=v}
  if(st.nyc?.id==='A14'&&(c.line.code==='NYCB'&&route==='D'||c.line.code==='NYCD'&&route==='B'))
    trim(st.d-c.dir*concourseMerge(c.dir<0))
  if(st.nyc?.id==='F05')trim(st.d-c.dir*194)
  if(st.nyc?.id==='D26')trim(st.d-c.dir*prospectMouth)
  if(st.nyc?.id==='F27')trim(st.d+c.dir*(c.dir>0?churchWest:churchEast).a)
  if(st.nyc?.id==='236')trim(st.d+c.dir*344)
  if(st.nyc?.id==='239'){
    trim(st.d-c.dir*216)
    trim(st.d+c.dir*180)
  }
  if(st.nyc?.id==='248')trim(st.d-c.dir*148)
  for(const p of junctionPlan(c).arms)if(p.stop===st&&(p.index===index||p.target===index)){
    trim(p.a);trim(p.z)
  }
  for(const q of crossovers(c)){trim(q.a);trim(q.z)}
  for(const q of bridgeApproaches(c))trim(q.cut)
  for(const t of tubeSections(c)){trim(t.begin);trim(t.end)}
  if(splitBroadway(c))for(const u of [...crossover,broadwayJoin,throat])trim(c.dir*(u-trunk(c,0)))
  if(fourWide(c))trim(c.dir*(lexJoin-trunk(c,0)))
  return d
}

export function parallelRuns(c:Course){
  const list:ParallelRun[]=[]
  if(!c.line.nyc)return list
  const player=c.line.code.slice(3) as Service
  for(const route of routes){
    // There is one center road, shared by peak trains. Do not occupy it
    // when the player's service also uses it. The M changes its compass
    // direction relative to J/Z at their shared stations.
    if(route===player||route==='A2'||route==='W'||route==='SF'||route==='SR')continue
    // The G and Fulton trains run alongside each other through Hoyt
    // but use opposite timetable directions on that one-stop section.
    const direction=(id:string):Dir=>hoytCrosstown(id,route)!==hoytCrosstown(id,player)?-c.dir as Dir:c.dir
    let run:ParallelMark[]=[]
    const finish=()=>{
      if(!run.length)return
      const plaza=isPlaza(run[0].id)?plazaSite(c):undefined
      const start=plaza?plaza.st.d-348:limit(c,run[0],-1,route)
      const end=plaza?plaza.st.d+348:limit(c,run.at(-1)!,1,route)
      // From the Franklin shuttle the Brighton tracks are visible only
      // between the portals at Prospect Park. A complete B or Q still
      // fits on this island. Never extend its path onto the shuttle fork.
      const brighton=player==='SF'&&run.length===1&&run[0].id==='D26'&&(route==='B'||route==='Q')
      if(end-start>423||run.length>1&&end-start>304||brighton){
        list.push({route,marks:run,dir:direction(run[0].id),start,end})
      }
      run=[]
    }
    for(const st of c.scenery){
      // The 7X has no platform record at 111 St. It continues above
      // the storage tracks on a single unbroken center road.
      if(player==='7'&&route==='7X'&&st.nyc!.id==='705')continue
      if(route==='M'&&['J','Z'].includes(player)||['J','Z'].includes(route)&&player==='M'||
        route==='6X'&&st.nyc!.id>'619'||route==='7X'&&st.nyc!.id>'709'||
        route==='FX'&&!/^F2[1-7]$/.test(st.nyc!.id)){finish();continue}
      const slot=counterpart(c,st,route,direction(st.nyc!.id))
      if(!slot){finish();continue}
      if(run.length&&!sameTrack(c,run.at(-1)!,slot))finish()
      run.push(slot)
    }
    finish()
  }
  for(const p of citySpans(c)){
    if(p.kind!=='manhattan')continue
    const south=player==='N'||player==='Q'
    const x=-3.86-21.84*(south?1:-1)*c.dir
    const route=player==='B'?'N':player==='D'?'Q':player==='N'?'B':'D'
    list.push({route,marks:[],start:p.from+21,end:p.to-21,dir:-c.dir as Dir,bridge:x})
  }
  return list
}

// When the other division shares both levels it needs two different
// destinations and door sides, even when it uses the same car model.
export function plazaReturn(p:ParallelRun):ParallelRun|undefined{
  if(!isPlaza(p.marks[0]?.id))return
  return {...p,returning:true,dir:-p.dir as Dir,route:p.route==='N'?'W':p.route,
    marks:p.marks.map(m=>({...m,side:-m.side as Dir}))}
}

// West 4 and the two stacked Lexington express stations carry a complete
// pair of directions on each floor. Use the other floor's own rail order
// and boarding sides. Stagger arrivals so the cars near the stair move
// independently as the player walks between local and express services.
export function levelRuns(c:Course,st:Platform):ParallelRun[]{
  const rails=serviceRails(c,st)
  const phases=rails.length===2?[5,-16]:[6,-31,-14,-58]
  const near=rails.findIndex(rail=>Math.abs(rail.x)<.01)
  return rails.map(({id,d,dir,x,y,side,routes,index:road,pass},index)=>{
    const returning=dir!==c.dir
    // Use the trunk's regular local/express pair. The opposing E at
    // West 4 and the opposing 5 on Lexington have their own fleet.
    const route=returning&&id==='D13'?'D':returning&&routes[0]==='C'&&routes.includes('E')?'E':
      returning&&routes[0]==='4'&&routes.includes('5')?'5':routes[0]
    const slot=rails.length===2?index:near===1?index%2===0?index+1:index-1:index
    return {route,dir,returning,start:d-256,end:d+256,
      marks:[{st,index:road??index,call:!pass,d,side,id}],level:{x,y,phase:phases[slot]}}
  })
}

export function parallelPosition(c:Course,p:ParallelRun,d:number){
  if(!p.path&&!p.level&&/^(A2?|B|C|D)$/.test(p.route)){
    const q=alley(c)
    if(q&&within(q,chain(q,d))){
      const v=chain(q,d),own=occupant(q,v),other=occupant(q,v,p.route,p.dir<0)
      return c.place(d,(own.x-other.x)*q.dir,other.y-own.y)
    }
  }
  if(c.line.code==='NYC7'&&p.route==='7X'){
    const s=willetsDistance(c,d)
    if(s>=layup&&s<=diverge)return c.place(d,-spread(s),flyover(s))
  }
  if(p.path)return p.path(d)
  if(p.level&&p.marks[0].id==='D42'){
    const site=coneySite(c)
    if(site)return coneyRail(c,site,d,partner(site.line),p.returning?!site.east:site.east)
  }
  if(p.level)return c.place(d,p.level.x,p.level.y)
  if(p.bridge!==undefined)return c.place(d,p.bridge)
  if(isPlaza(p.marks[0].id)){
    const site=plazaSite(c)!
    return plazaRail(c,site,d,oppositeDivision(site),p.dir<0)
  }
  const st=c.nearestScenery(d)
  const q=p.marks.find(n=>n.st===st)??(d<p.marks[0].d?p.marks[0]:p.marks.at(-1)!)
  const x=trackOffsets(c,d,q.st)[q.index]
  return c.place(d,x,railElevation(c,d,q.index))
}
