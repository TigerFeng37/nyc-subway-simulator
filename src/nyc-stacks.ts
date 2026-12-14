// Keep the walk, train and scenery on a single axis. Reverse the survey
// once to express the other carriageway in the player's coordinates.
import type {Course,Platform} from './course.ts'
import type {Service} from './nyc-services.ts'
import {levelRise} from './nyc-grades.ts'
import {outdoorLevelRise} from './nyc-atlas.ts'
import {cityDecks} from './nyc-decks.ts'
import type {Dir} from './lines.ts'
import {archerStation,pairedStation,sideStation} from './nyc-ind-levels.ts'

// Fulton Street J/Z has no staircase between the two directional
// platforms. Its paid transfer path runs through the IND station.
const linked=new Set(['B08','D14','F12','718','R09','A18','A19','A20','A21','A22',
  '232','248','249','250','621','L20'])
const cache=new WeakMap<Platform,ReturnType<typeof project>>()

function project(c:Course,st:Platform){
  const v=st.nyc
  if(!v?.decks||!linked.has(v.id)||v.passing)return
  const dir=-c.dir as Dir
  const next=cityDecks(v.id,c.line.code.slice(3) as Service,dir,false)
  const level=next.index?'lower':'upper'
  const main=v.decks.decks[0],alt=next.decks[0]
  const x=(main.left+main.right+alt.left+alt.right)/2
  const y=levelRise(v.id,level)-levelRise(v.id,v.level)
  const decks=next.decks.map(b=>({...b,left:x-b.right,right:x-b.left,
    inward:-b.inward,firstRight:!b.firstRight}))
  const bounds={...next,decks,left:x-next.right,right:x-next.left,
    rails:next.rails.map(u=>x-u).reverse(),other:x-next.other,side:-next.side as Dir}
  const platform:Platform={...st,side:bounds.side,nyc:{...v,level,uptown:!v.uptown,decks:bounds}}
  return {track:{x,y,d:platform.d},platform}
}
export function alternateLevel(c:Course,st:Platform){
  if(!cache.has(st))cache.set(st,project(c,st))
  return cache.get(st)
}
export function stackedTrack(c:Course,st:Platform){return alternateLevel(c,st)?.track}

// In these stations the *pair* of directions changes level together.
// Distinguish this from a directional stack so that traffic never gets
// routed to the other floor merely because it runs the other way.
export type ServiceRail={
  id:string;d:number;x:number;y:number;routes:Service[];dir:Dir;side:Dir
  index?:number;pass?:boolean
}
const services=new WeakMap<Platform,ReturnType<typeof serviceProjection>>()
export function serviceSeparation(id:string){
  if(id==='D42')return outdoorLevelRise(id)
  if(id==='626')return -levelRise(id,'lower')
  if(id==='629')return 15.3
  if(id==='A32'||id==='D20')return 9.5
  if(id==='A12'||id==='D13')return 5.7
  if(id==='A25'||id==='A46'||id==='G05'||id==='G06')return -levelRise(id,'lower')
  return 0
}

function serviceProjection(c:Course,st:Platform){
  const v=st.nyc
  if(!v||v.passing||!serviceSeparation(v.id))return
  if(v.id==='A12'||v.id==='D13')return pairedStation(c,st,serviceSeparation(v.id))
  if(v.id==='A25'||v.id==='A46')return sideStation(c,st,serviceSeparation(v.id))
  if(v.id==='G05'||v.id==='G06')return archerStation(c,st,serviceSeparation(v.id))
  if(v.id==='D42'){
    const lower=v.level==='upper',level=lower?'lower':'upper'
    const y=serviceSeparation(v.id)*(lower?-1:1)
    const routes:Service[]=lower?['F','FX']:['Q']
    const decks=cityDecks(v.id,routes[0],c.dir,false)
    const platform:Platform={...st,nyc:{...v,level,decks}}
    const edges:ServiceRail[]=decks.rails.map((x,i)=>({
      id:v.id,d:st.d,x,y,routes,dir:i===0?c.dir:-c.dir as Dir,side:1
    }))
    return {platform,track:{x:0,y,d:st.d},edges}
  }
  const lex=v.id==='626'||v.id==='629',local=st.side<0
  const id=lex?v.id:v.id==='A32'?'D20':'A32'
  const lower=lex?v.level==='upper':id==='D20'
  const y=serviceSeparation(id)*(lower?-1:1)
  const level=lex?lower?'lower':'upper':undefined
  const route=lex?lower?'4':'6':lower?local?'F':'D':local?'E':'A'
  const decks=id==='629'?undefined:cityDecks(id,route,c.dir,false)
  const platform:Platform={...st,nyc:{...v,id,level,decks}}
  // X and Y are relative to the current rail frame. dir and side are
  // the service's absolute direction and its own door side respectively.
  const rails=decks?.rails??[0,-3.86]
  const edges:ServiceRail[]=rails.map((x,i)=>{
    const other=i>=rails.length/2
    const dir=other?-c.dir as Dir:c.dir
    const inner=i===1||i===2
    const routes:Service[]=lex?lower?['4','5']:['6','6X']:
      lower?inner?['B','D']:['F','FX','M']:inner?['A','A2']:['C','E']
    return {id,d:st.d,x,y,dir,side:lex||inner?1:-1,routes}
  })
  return {platform,track:{x:0,y,d:st.d},edges}
}
export function serviceLevel(c:Course,st:Platform){
  if(!services.has(st))services.set(st,serviceProjection(c,st))
  return services.get(st)
}
export function serviceRails(c:Course,st:Platform):ServiceRail[]{
  return serviceLevel(c,st)?.edges??[]
}
