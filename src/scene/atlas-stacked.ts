import {platformRailUse} from '../nyc-rail-use.ts'
import type {BayContext,Deck} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import {platformChoice,type PlatformChoice} from '../nyc-platform-choice.ts'
import {alternateLevel,serviceLevel} from '../nyc-stacks.ts'
import {yorkvilleAccess} from './atlas-yorkville.ts'
import {westFourth} from './atlas-west-fourth.ts'
import {saintNicholas} from './atlas-saint-nicholas.ts'
import {sideAccess} from './atlas-ind-sides.ts'
import {archerAccess} from './atlas-archer.ts'
import {fiftyNinth} from './atlas-fifty-ninth.ts'
import {bindLevels,registerTracks,walkLevels} from './atlas-levels.ts'
import {stackedStairs} from './atlas-stack-stairs.ts'
import {stackedMezzanines} from './atlas-stack-halls.ts'
import {stackWings} from './atlas-stack-wings.ts'
import {stackedIRT} from './atlas-stack-irt.ts'
import {wilsonApproach} from './wilson.ts'
import {railsAt} from './way.ts'
import {otherArcherTail} from './archer-tails.ts'
import type {Station} from './station.ts'
import type {NYCPlatform} from './nyc-platform.ts'
import type {PlatformTrains} from './nyc-adjacent.ts'

export type Stacked={
  onDeck:(height:number)=>boolean
  choice:(d:number,x:number)=>PlatformChoice|undefined
  update:(elapsed:number,opposite?:number,returning?:number,trains?:PlatformTrains)=>void
  walk:(d:number,x:number,height:number,forward:number,across:number,dt:number)=>{d:number;x:number;height:number}
}

type Plane={entries:BayContext[];decks:Deck[]}
const planes=new WeakMap<Batch,Plane>()

// The far platform has ordinary rail, track drains and ties right through
// the shadow of the end wall. The rest of the interstation tunnel belongs
// to the active service and should not be drawn at this other elevation.
export function approaches(ctx:BayContext,terminal?:'start'|'end'){
  // These junctions stream all four roads through both decks.
  if(ctx.id==='718'||ctx.id==='R09'||ctx.id==='B08')return
  const {b,plan:{a,z,rails,left,right},station}=ctx
  const outside=station.st.outside
  const middle=(left+right)*.5
  // Rogers provides both floors all the way to the west portal of
  // Nostrand Av. Do not leave a second stub or a curtain in its throat.
  // At 103 and 72 Streets the two outer approaches are also streamed
  // continuously on both levels, up to the platform edge.
  const before=ctx.id==='248'||ctx.id==='A18'||ctx.id==='621',after=ctx.id==='A22'||ctx.id==='621'
  const openStart=b.course.dir>0?before:after,openEnd=b.course.dir>0?after:before
  const jamaica=ctx.id==='G05'
  const start=jamaica&&b.course.dir>0?a:terminal==='start'?a-2.32:ctx.id==='D42'||openStart?a:Math.min(a-37,ctx.deck.d-122)
  const end=jamaica&&b.course.dir<0?z:terminal==='end'?z+2.32:ctx.id==='D42'||openEnd?z:Math.max(z+37,ctx.deck.d+122)
  if(jamaica)otherArcherTail(ctx,(a,z,x,power)=>railsAt(b,a,z,false,false,false,x,power,false,'service'))
  for(const [i,x] of rails.entries()){
    const side=x>middle?1:-1
    const power=rails.length===4?(i%2?-1:1):ctx.id==='626'||ctx.id==='629'?-side:side
    railsAt(b,start,end,false,outside,outside,()=>x,power,false,platformRailUse(ctx.id,i,rails.length,b.course.dir))
    if(outside)continue
    for(const [lo,hi] of [[start-.39,a+.03],[z-.03,end+.39]]){
      if(jamaica&&(lo<a)===(b.course.dir>0))continue
      if((terminal==='start'||openStart)&&lo<a||(terminal==='end'||openEnd)&&lo>a)continue
      if(ctx.id==='L20'&&ctx.deck.level===0){
        wilsonApproach(b,lo,hi)
        continue
      }
      b.sweep('liner',lo,hi,[[x-2.324,-.43],[x-2.324,3.87],[x-1.536,4.589],
        [x+1.536,4.589],[x+2.324,3.87],[x+2.324,-.43]],0x464746,1.717)
      b.sweep('bed',lo,hi,[[x-2.329,-.406],[x+2.329,-.406]],0x4b4843)
      const far=lo<a?lo:hi
      b.box('rubber',far,x,2.072,4.745,5.121,.19,0x161617)
      for(const h of [.74,.926,1.014,1.614])b.pipe('rubber',lo,hi,x+side*2.248,h,.049,0x363330)
      for(let d=lo+.453;d<hi;d+=4.572){
        b.box('column',d,x+side*2.231,1.838,.171,4.061,.192,0x353837)
        b.box('column',d,x,4.507,3.841,.134,.206,0x353837)
      }
    }
  }
}

// Station.steps is the station's second, separately disposable batch.
// On an NYCT platform it is free because gap fillers own their own mesh.
// Reuse the normal platform jobs there, giving the second batch the same
// d and x axes and its own vertical datum, signs, clocks and equipment.
export function stackedService(station:Station,_y:number,jobs:(()=>void)[],
  build:(st:Station)=>NYCPlatform):Stacked|undefined{
  const {batch:b,steps:other,st}=station
  const paired=serviceLevel(b.course,st)
  const projected=alternateLevel(b.course,st)??paired
  if(!projected||!other)return
  const {platform,track:{y}}=projected
  const main:Plane={entries:[],decks:[]}
  const opposite:Plane={entries:[],decks:[]}
  const levels=bindLevels(b,other,y)
  planes.set(b,main)
  planes.set(other,opposite)
  const alternate:Station=Object.create(station)
  alternate.st=platform
  alternate.batch=other
  other.group.name='Station / '+st.stop.name+' / '+platform.nyc!.level
  const model=build(alternate)
  for(const job of model.jobs)jobs.push(()=>other.grade(()=>y,job))
  jobs.push(()=>{
    for(const ctx of [...main.entries,...opposite.entries])registerTracks(ctx)
    const ctx=opposite.entries[0]
    if(ctx)other.grade(()=>y,()=>approaches(ctx))
  })
  return {
    onDeck:height=>Math.abs(y-height)<.002,
    choice:(d,x)=>platformChoice(b.course,platform,opposite.decks,paired?[]:opposite.entries[0]?.openings??[],d,x,0,true),
    update:(elapsed,opposite=0,returning=0,trains)=>model.update(opposite,0,elapsed,!paired&&opposite>0,returning,0,trains),
    walk:(d,x,height,forward,across,dt)=>walkLevels(levels,d,x,height,forward,across,dt)
  }
}

export function stackedAccess(ctx:BayContext){
  const plane=planes.get(ctx.b)
  if(!plane)return false
  plane.entries.push(ctx)
  plane.decks.push(ctx.deck)
  if(ctx.station.st.outside)return false
  if(ctx.id==='626'){yorkvilleAccess(ctx);return true}
  if(ctx.id==='629'){fiftyNinth(ctx);return true}
  if(ctx.id==='A32'||ctx.id==='D20'){westFourth(ctx);return true}
  if(ctx.id==='A12'||ctx.id==='D13'){saintNicholas(ctx);return true}
  if(ctx.id==='A25'||ctx.id==='A46'){sideAccess(ctx);return true}
  if(ctx.id==='G05'||ctx.id==='G06'){archerAccess(ctx);return true}
  stackedStairs(ctx)
  stackWings(ctx)
  stackedIRT(ctx)
  stackedMezzanines(ctx)
  return true
}
