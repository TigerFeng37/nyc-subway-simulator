// A sign names the trains that use its own boarding edge. Reuse that
// information for changing services, including adjacent local/express
// tracks, the M running the other way, and stacked platforms.
import type {Course,Platform} from './course.ts'
import type {Dir} from './lines.ts'
import type {Service} from './nyc-services.ts'
import {atlasRoutes,routeLabel} from './nyc-atlas.ts'
import {callsByStation,type Connection} from './nyc-selection.ts'
import type {Deck,Opening} from './scene/nyc-bay.ts'
import {serviceInfo,sharedIsland} from './scene/nyc-sign-content.ts'
import {bulletsOf,destination,regularRoutes,routeNorth,tripEnd} from './scene/nyc-sign-atlas.ts'

export type Change={link:Connection,dir:Dir}
export type Option=Change&{route:Service,destination:string}
export type Departure={id:string;route:Service;dir:Dir}
export type PlatformChoice={
  where:'track'|'across'|'stairs'
  trains:Option[]
  // Reference service for the standalone station viewer.
  returnTo?:Service
}
type Edge={right:boolean,routes:string[],north:boolean,unloading:string[]}
type Choices={left?:PlatformChoice,right?:PlatformChoice,stairs?:PlatformChoice}
const cache=new WeakMap<Deck,Choices>()
const alternateCache=new WeakMap<Deck,Choices>()
const departures=new WeakMap<Deck,Choices>()

function boardingEdges(course:Course,st:Platform,deck:Deck){
  const id=st.nyc!.id,plan=deck.panels.plan
  const shared=plan?plan.kind==='shared':sharedIsland(id)
  const firstRight=plan?.firstRight??(shared?course.dir>0:!deck.opposite)
  const faces=plan?.edges??serviceInfo(id,deck.uptown,id==='629'?st.nyc?.level:undefined)
  const edges:Edge[]=[]
  for(const [i,board] of faces.entries()){
    if(!board)continue
    const routes='ends' in board?regularRoutes(plan!,board):bulletsOf(board.routes)
    const north='north' in board?board.north:shared?i===1:deck.uptown
    const right=deck.island?i===0?firstRight:!firstRight:deck.inward<0
    const unloading='ends' in board?routes.filter(r=>tripEnd(board,r)==='Last stop'):
      id==='640'&&!deck.uptown?['6']:[]
    edges.push({right,routes,north,unloading})
  }
  return edges
}

function serves(id:string,edges:Edge[],edge:Edge,route:Service){
  const label=routeLabel(route)
  const family=(r:string)=>r.replace(/X$/,'')
  if(edge.unloading.some(r=>family(r)===family(label)))return false
  if(edge.routes.includes(label))return true
  // Some peak diamonds share the local track through part of a run.
  // Honor a separate express track wherever the sign explicitly lists it.
  if(id==='702'||edges.some(other=>other.routes.includes(label)))return false
  return edge.routes.some(r=>family(r)===family(label))
}

function option(id:string,route:Service,north:boolean):Option{
  const path=atlasRoutes[route]
  // From a terminal there is only one valid departing direction.
  const dir=path[0]===id?1:path.at(-1)===id||id==='H01'?-1:routeNorth(id,route,north)?-1:1
  const heading=routeNorth(id,route,dir<0)
  return {route,link:`to-${id}`,dir,destination:destination(id,routeLabel(route),heading,route)}
}

export function trainDestination({id,route,dir}:Departure){
  return destination(id,routeLabel(route),routeNorth(id,route,dir<0),route)
}

export function edgeDeparture(edge:PlatformChoice|undefined,active:string,dir:Dir):Departure|undefined{
  const option=edge?.trains.find(t=>'NYC'+t.route===active&&t.dir===dir)??edge?.trains[0]
  if(option)return {id:option.link.slice(3),route:option.route,dir:option.dir}
}

function choices(course:Course,st:Platform,deck:Deck,otherLevel:boolean,all=false){
  const id=st.nyc!.id
  const active=course.line.code.slice(3) as Service
  const edges=boardingEdges(course,st,deck)
  // The 7 and the Astoria line share an island at Queensboro Plaza.
  // Their GTFS platform groups are distinct even across the same floor.
  const ids=id==='718'||id==='R09'?['718','R09']:[id]
  const result:Choices={}
  for(const edge of edges){
    const trains:Option[]=[]
    for(const stop of ids)for(const route of callsByStation[stop]){
      if(!all&&route===active&&!deck.opposite&&!otherLevel||
        !serves(id,edges,edge,route))continue
      const v=option(stop,route,edge.north)
      if(!all&&route===active&&v.dir===course.dir)continue
      trains.push(v)
    }
    if(trains.length){
      // On a different floor the player has already crossed to the new
      // platform. Describe the track they are standing beside.
      const original=!otherLevel&&!deck.opposite&&Math.abs(edge.right?deck.right:deck.left)<st.edge+.1
      result[edge.right?'right':'left']={
        where:all||original||otherLevel?'track':'across',trains,
        returnTo:all||original?undefined:active
      }
    }
  }
  // The separate Lexington levels at 59 St already have dedicated
  // walk-through landings. Elsewhere advertise a different floor at an
  // actual stair mouth, never as a departure on the current track.
  if(id!=='629'){
    const trains=callsByStation[id].filter(route=>route!==active&&!edges.some(edge=>serves(id,edges,edge,route)))
      .map(route=>option(id,route,deck.uptown))
    if(trains.length)result.stairs={where:'stairs',trains}
  }
  return result
}

// Waiting is possible even at a one-service stop, and for the return
// direction of the same line across a shared island.
export function platformDepartures(course:Course,st:Platform,deck:Deck,x:number){
  let at=departures.get(deck)
  if(!at){at=choices(course,st,deck,true,true);departures.set(deck,at)}
  const left=x-deck.left,right=deck.right-x
  if(Math.min(left,right)>1.85)return
  return left<right?at.left:at.right
}

export function platformChoice(course:Course,st:Platform,decks:Deck[],openings:Opening[],
                               d:number,x:number,height:number,otherLevel=false):PlatformChoice|undefined{
  if(!st.nyc||st.nyc.passing||Math.abs(height)>.001)return
  const deck=decks.find(q=>d>=q.a+1.6&&d<=q.z-1.6&&x>=q.left&&x<=q.right)
  if(!deck)return
  const options=otherLevel?alternateCache:cache
  let at=options.get(deck)
  if(!at){at=choices(course,st,deck,otherLevel);options.set(deck,at)}
  if(at.stairs)for(const q of openings){
    if(q.entry===false||x<q.l-.35||x>q.r+.35||!q.ascent)continue
    const dir=q.ascent*(q.opening==='down'?-1:1)
    const ahead=dir*((dir>0?q.a:q.z)-d)
    if(ahead>=0&&ahead<2.45)return at.stairs
  }
  // A rider can stand behind the tactile strip. The center of an island
  // and the broad walking aisle are kept free of train selection prompts.
  if(x-deck.left<1.72)return at.left
  if(deck.right-x<1.72)return at.right
}
