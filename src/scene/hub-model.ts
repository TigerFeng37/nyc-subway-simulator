// Arrange several different track grids under a single station. The
// primary service keeps the real route, timetable and player vehicle.
// Adjacent services reuse their own station model on a local alignment.
import {Course,type Frame,type Platform} from '../course.ts'
import type {Service} from '../nyc-services.ts'
import type {Dir} from '../lines.ts'
import {section,unionJourney,unionTracks} from '../union.ts'
import {Batch} from './geometry.ts'
import type {Station} from './station.ts'
import type {NYCPlatform} from './nyc-platform.ts'
import type {Axis,Layout,Line} from './hub-plan.ts'
import {approaches} from './atlas-stacked.ts'

export type Build=(station:Station,y:number)=>NYCPlatform
type Template={course:Course;st:Platform}
const templates=new Map<string,Template>()
function template(id:string,service:Service,dir:Dir){
  const key=id+'/'+service+'/'+dir
  let q=templates.get(key)
  if(q)return q
  const {line}=unionJourney(service,dir,false,true)
  const course=new Course(line,dir,unionTracks(line))
  const st=course.stations.find(s=>s.nyc?.id===id)!
  templates.set(key,q={course,st})
  return q
}

export function attach<S extends string>(id:S,st:Platform,batch:Batch,axis:Axis,drawn=false):Line<S>{
  return {id,st,batch,axis,drawn,ctx:[],flights:[]}
}

// Rigidly reorient a curved alignment at the exact transfer threshold.
// The rest of the profile, including rail grades, stays at full scale.
export function curved(course:Course,d0:number,target:Frame,floor:number){
  const ref=course.frame(d0)
  return (d:number)=>{
    const p=course.frame(d),u=p.x-ref.x,v=p.z-ref.z
    const along=u*ref.dx+v*ref.dz,across=-u*ref.dz+v*ref.dx
    const yaw=p.yaw-ref.yaw+target.yaw
    return {x:target.x+target.dx*along-target.dz*across,
      z:target.z+target.dz*along+target.dx*across,y:target.y+p.y-ref.y-floor,
      yaw,pitch:p.pitch,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
  }
}

export function satellite<S extends string>(state:Layout<S>,station:Station,id:S,build:Build,service:Service,
  register:(st:Platform,b:Batch)=>Line<S>,anchor?:(st:Platform,c:Course)=>number,
  source?:{id:string;dir:Dir}){
  // Two staggered levels can belong to the same GTFS station. Give the
  // scene its own key while retaining the real stop and timetable.
  const src=template(source?.id??id,service,source?.dir??1),{st}=src,c:Course=Object.create(src.course)
  const batch=new Batch(c,station.batch.kit,'Interchange / '+id+' / '+st.stop.name)
  const line=register(st,batch)
  const {site,decks}=section(st),floor=site.floor,y=floor+3.61
  state.lines.set(id,line)
  if(anchor){
    const d0=anchor(st,c)
    c.frame=curved(src.course,d0,state.frame(line.axis,d0),floor)
  }else c.frame=(d:number)=>{
    const q=state.frame(line.axis,d)
    q.y-=floor
    return q
  }
  const proxy:Station=Object.assign(Object.create(station),{st,c,batch,floor,y,scheme:site})
  const model=line.model=build(proxy,y)
  // Only open wells and their appendages are required by the halls.
  // Stage the rest when the player nears this platform's landing.
  for(let i=0;i<decks.length;i++)model.jobs.shift()!()
  if(model.fillers)batch.group.add(model.fillers.group)
  if(id==='901'||id==='902')model.jobs.shift()!() // register shuttle public rooms
  else batch.finish()
  station.steps.group.add(batch.group)
  return line
}

// Spread distant work over several frames. Keep immediate materialisation
// available for teleports, survey cameras and visibility through a well.
export function prepare(line:Line){
  if(!line.drawn)line.model?.jobs.shift()?.()
}

export function serviceClocks(state:Layout,elapsed:number){
  for(const line of state.lines.values()){
    if(!line.model||!line.batch.group.visible)continue
    const {calls}=line
    line.model.update(calls?.local??0,calls?.far?1:0,elapsed,calls?.near??false,
      calls?.express??0,0,calls?.trains)
  }
}

export function draw<S extends string>(line:Line<S>,tracks?:(line:Line<S>)=>void){
  if(!line.model||line.drawn)return
  for(const job of line.model.jobs.splice(0))job()
  if(tracks)tracks(line)
  else approaches(line.ctx[0])
  line.batch.finish()
  line.drawn=true
}

export function release(state:Layout,batches:Batch[]){
  for(const b of batches)b.dispose()
  for(const line of state.lines.values())if(line!==state.main){
    line.model?.fillers?.dispose()
    line.batch.dispose()
  }
  state.lines.clear()
}
