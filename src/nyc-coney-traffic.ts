// Stillwell Avenue has a platform for each route. The D and N arrive
// across the creek. The F and Q approach from the other end, changing
// from a two-level viaduct to four separate terminal tracks.
import type {Course,Frame} from './course.ts'
import {mix,smoothstep,type Dir} from './lines.ts'
import {coneyAnchor,coneyRail,coneySurvey,coneyT,fromCreek,partner,type Coney,type ConeyLine} from './nyc-coney.ts'
import {timetable,type ParallelMark,type ParallelRun} from './nyc-passing.ts'
import {Turnback} from './nyc-turnback.ts'

export const coneyLines:ConeyLine[]=['D','F','Q','N']

function tangent(p:Frame,k:number):Frame{
  if(k>0)return p
  return {...p,yaw:p.yaw+Math.PI,pitch:-p.pitch,dx:-p.dx,dz:-p.dz}
}

// u always increases away from the terminal. For the pair alongside
// the player's train it follows the streamed approach, including its
// exact easing, pitch and the station levels at West 8 Street. Roads
// at the other end of the shed use the stationary yard's survey datum.
export function coneyRun(c:Course,site:Coney,route:ConeyLine,east:boolean,dir:Dir):ParallelRun{
  const north=fromCreek(route),along=partner(site.line)===route
  const approachEast=north===(dir<0)
  const offset=coneyAnchor(c,site)
  const t=(u:number)=>along?coneyT(site.line,site.east,u):u
  const place=(u:number,side:boolean):Frame=>{
    if(along)return tangent(coneyRail(c,site,site.st.d-c.dir*u,route,side),-c.dir)
    const q=coneySurvey(route,side,u)
    q.x+=offset.x;q.z+=offset.z
    return q
  }
  // These are the same four double crossovers as outdoor-coney-approach.
  // Only one leg of a trip changes road. Its wheels pass through the
  // modeled switch before meeting the adjacent running track.
  const a=north?296:240,z=north?338:285
  const path=(u:number)=>{
    const f=east===approachEast?0:smoothstep(a,z,t(u))
    if(f===0)return place(u,east)
    if(f===1)return place(u,approachEast)
    const base=place(u,east),other=place(u,approachEast)
    // The tracks start to fan out just before the end of the F/Q
    // crossover. Blend the small longitudinal offset too. A purely
    // transverse projection would jump back about 6 cm at the join.
    return {...base,x:mix(base.x,other.x,f),y:mix(base.y,other.y,f),z:mix(base.z,other.z,f)}
  }
  const {st}=site
  const side=east===approachEast?-1:1
  const marks:ParallelMark[]=[{id:'D43',index:Number(east),call:true,st,d:0,side}]
  const aquarium=along?site.aquarium:undefined
  const stop=aquarium?Math.abs(aquarium.d-st.d):0
  if(aquarium)marks.push({id:'D42',index:Number(approachEast),call:true,st:aquarium,d:stop,side:1})
  if(dir>0)marks.reverse()
  return {route,dir,returning:dir>0,marks,start:-101,end:aquarium?stop+310:north?1120:514,
    limit:north?12.1:9.1,path,layover:{id:'D43',seconds:timetable[route].headway-(north?137:148)}}
}

export function coneyPattern(c:Course,site:Coney,route:ConeyLine,d:number,elapsed:number){
  const pattern=new Turnback(c,(east,dir)=>coneyRun(c,site,route,east,dir))
  const u=(site.st.d-d)*c.dir
  const alongside=partner(site.line)===route
  let at:number
  if(alongside&&site.aquarium&&u>240){
    const {schedule,arrival}=pattern.visits[0]
    const stop=schedule.track.run.marks[0].d
    // Two calls on the other level while the player looks across it.
    const offset=schedule.timeAt(schedule.track.distance(stop))-arrival
    at=offset+4-Math.max(0,u-stop)/10
  }else if(alongside&&u>240){
    at=pattern.dwell+Math.max(2,u/23-13)
  }else{
    at=alongside?pattern.dwell-14:({D:83,N:-22,F:-19,Q:123} as const)[route]
  }
  pattern.setPhase(elapsed,at)
  return pattern
}
