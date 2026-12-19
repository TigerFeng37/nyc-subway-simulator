// A return service can have a different stop list, a longitudinally
// staggered platform and a separate level. Keep these three decisions
// independent of the player's selected station and boarding side.
import type {Course,Platform} from './course.ts'
import type {Service} from './nyc-services.ts'
import {dekalbAt,dekalbHeight,dekalbReturn} from './nyc-dekalb.ts'
import {lex125At,lexPlace} from './nyc-lex125.ts'
import {parkAt,parkChain,parkLevel,parkOffset,parkRise,parkStack} from './nyc-central-park.ts'
import {columbusAt,columbusDelta,columbusReturn} from './nyc-columbus-fork.ts'
import {queensPlazaAt,plazaHeight,plazaOther} from './nyc-queens-plaza.ts'
import {cityDecks} from './nyc-decks.ts'
import {atlasRoutes} from './nyc-atlas.ts'
import {rogersAt,rogersReturn,routeY} from './nyc-rogers.ts'
import {flyover} from './nyc-corona-yard.ts'
import {dyreGrade} from './nyc-dyre.ts'
import {wtElevation} from './nyc-wakefield.ts'
import {pwElevation} from './nyc-westchester-yard.ts'
import {willetsDistance} from './nyc-flushing.ts'
import {alternateLevel,stackedTrack} from './nyc-stacks.ts'
import {branchLevel,junctionAt} from './nyc-junctions.ts'
import {coneyCounter,coneyRunning} from './nyc-coney.ts'
import {lex63At,lex63Return} from './nyc-lex63.ts'
import {isPlaza,plazaRail,plazaRunning} from './nyc-plaza.ts'
import {oppositeOffset,section} from './union.ts'
import {mix,smoothstep,type Dir} from './lines.ts'

// The middle express track is shared by the two peak directions. A
// train travelling the other way has to use the outside local road.
export function counterService(c:Course){
  const r=c.line.code.slice(3)
  return (r==='6X'||r==='7X'?r[0]:r==='Z'?'J':r) as Service
}
export function counterStops(c:Course){
  if(!c.line.nyc)return c.stations
  const route=counterService(c)
  if(route==='A')return c.scenery.filter(st=>st.nyc!.id==='H01'?c.dir>0:!st.nyc!.passing)
  if(c.line.code!=='NYC'+route)return c.scenery.filter(st=>atlasRoutes[route].includes(st.nyc!.id))
  return c.stations
}
export function counterMark(c:Course,st:Platform){
  if(!st.nyc)return st.d
  // The inner rail at the rebuilt Times Square curve loses 1.95 m of
  // platform length. Center the six-car counter train on its actual berth.
  if(st.nyc.id==='902'&&c.dir===1)return st.d+.974
  if(st.nyc.decks?.pattern==='STTITTS')return st.d
  return stackedTrack(c,st)?.d??st.d+section(st).stagger
}
const sides=new WeakMap<Platform,Dir>()
export function counterEdge(c:Course,st:Platform){
  if(!st.nyc?.decks)return st.side
  let side=sides.get(st)
  if(!side){
    const other=alternateLevel(c,st)
    const route=counterService(c)
    side=other?-other.platform.side as Dir:cityDecks(st.nyc.id,route,-c.dir as Dir,false).side
    // A center turnback can leave the other consist on an outer berth.
    // Select the side with a real platform at that particular rail.
    const {decks,other:rail}=st.nyc.decks
    const fits=(k:number)=>decks.some(b=>Math.abs((k>0?b.right:b.left)-rail+k*st.edge)<.02)
    if(!other&&!fits(side)&&fits(-side))side=-side as Dir
    sides.set(st,side)
  }
  return side
}

export function counterPlace(c:Course,d:number){
  const harlem=lex125At(c,d)
  if(harlem)return lexPlace(c,harlem,d,harlem.opposite)
  // The opposite local has an independent profile on these IRT
  // flyovers. At Unionport the Y pair splits off just before the climb.
  if(c.line.code==='NYC5'){
    const delta=dyreGrade(c,d,1,d)
    if(delta)return c.place(d,oppositeOffset(c,d),delta)
  }
  if(c.line.code==='NYC2'){
    const delta=wtElevation(c,d,2)
    if(delta)return c.place(d,oppositeOffset(c,d),delta)
  }
  if(c.line.code==='NYC6'||c.line.code==='NYC6X'){
    const delta=pwElevation(c,d,2)
    if(delta)return c.place(d,oppositeOffset(c,d),delta)
  }
  if(c.line.code==='NYC7X'){
    const rise=flyover(willetsDistance(c,d))
    if(rise>0)return c.place(d,oppositeOffset(c,d),-rise)
  }
  const plan=dekalbAt(c,d)
  const park=parkAt(c,d)
  if(park){
    const u=parkChain(park,d)
    return c.place(d,parkOffset(park,u,park.opposite),parkLevel(park,u,park.opposite))
  }
  const circle=columbusAt(c,d)
  const queens=c.line.code==='NYCR'&&queensPlazaAt(c,d)
  if(queens)return c.place(d,oppositeOffset(c,d),plazaHeight(queens,(d-queens.d)*c.dir,plazaOther(queens)))
  if(circle?.sixth)return c.place(d,columbusReturn(circle,d),
    columbusDelta(circle,(d-circle.d)*c.dir,c.dir>0?'B4':'B3'))
  if(plan){
    const s=(plan.d-d)*c.dir
    return c.place(d,dekalbReturn(plan,d),dekalbHeight(plan,s,c.dir<0)-dekalbHeight(plan,s,c.dir>0))
  }
  const q=rogersAt(c,d)
  if(q){
    const s=(d-q.d)*c.dir
    return c.place(d,rogersReturn(q,s),routeY(q,s,c.dir<0)-routeY(q,s,c.dir>0))
  }
  const coney=coneyRunning(c,d)
  if(coney)return coneyCounter(c,coney,d)
  const lex=lex63At(c,d)
  if(lex)return lex63Return(c,lex,d)
  const plaza=plazaRunning(c,d)
  if(plaza)return plazaRail(c,plaza,d,plaza.line,!plaza.upper)
  const st=c.nearestScenery(d)
  // Both directions stay vertically separated for the entire Central
  // Park West stack, including bypassed stops and enclosed running tunnels.
  if(parkStack(st.nyc?.id))return c.place(d,0,c.dir*parkRise)
  if(st.nyc?.id==='251'&&c.tunnel(d)){
    const ramp=junctionAt(c,d).find(p=>p.key==='250/251')
    if(ramp)return c.place(d,oppositeOffset(c,d),branchLevel(ramp,d))
  }
  if(st.nyc?.decks?.separated){
    const stacked=stackedTrack(c,st)
    if(stacked){
      // Preserve level and pitch through both end walls. Blend back to
      // the visible interstation track only inside the closed-off approach.
      const {x,y,d:mark}=stacked
      const i=c.scenery.indexOf(st),a=c.scenery[i-1],z=c.scenery[i+1]
      const limit=d<mark?a?mark-c.sceneryBoundary(a,st):Infinity:z?c.sceneryBoundary(st,z)-mark:Infinity
      const t=smoothstep(st.half+29,Math.min(st.half+198,limit),Math.abs(mark-d))
      if(t<=0)return c.place(d,x,y)
      const livonia=st.nyc.id==='250'&&c.line.code==='NYC3'&&(d-mark)*c.dir>0
      return c.place(d,mix(x,oppositeOffset(c,d),t),livonia?y:y*(1-t))
    }
  }
  return c.place(d,oppositeOffset(c,d))
}
export function counterVisible(c:Course,d:number){
  if(columbusAt(c,d)||parkAt(c,d))return true
  if(lex63At(c,d)||plazaRunning(c,d)||dekalbAt(c,d)||rogersAt(c,d))return true
  const st=c.nearestScenery(d)
  if(!st.nyc?.decks?.separated||isPlaza(st.nyc.id)||st.nyc.id==='B08')return true
  if(st.nyc.id==='621')return true
  const alt=stackedTrack(c,st)
  return !!alt&&Math.abs(d-alt.d)<st.half+c.lengthOfCar*.5+10
}
