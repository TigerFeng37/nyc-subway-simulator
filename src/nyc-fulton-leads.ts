// The C uses the express pair between Canal and Hoyt. Keep the same
// stock rails for all services and move the train across the fixed
// scissors. Distances are fitted from the ends of the platform boxes.
import type {Course,Platform,TrackStop} from './course.ts'
import {mix,smoothstep,type Dir} from './lines.ts'
import {pointProgress,trackPitch as pitch} from './nyc-crossovers.ts'

export const canalLead={near:105,far:170}
export const hoytLead={near:105,far:170}
const move=(lead:typeof canalLead,u:number)=>pointProgress({a:lead.near,z:lead.far},u)
const flare=(lead:typeof canalLead,u:number)=>pointProgress({a:0,z:lead.near},u)

// Either end of the staggered station, positive beyond the platform.
function canalEnd(st:TrackStop,d:number){
  const offset=st.nyc!.decks!.stagger/2
  return Math.abs(d-st.d-offset)-Math.abs(offset)-st.span!/2
}

export function fultonTracks(c:Course,st:Platform,d:number,branch:number){
  const {id,decks}=st.nyc!,{rails}=decks!
  const player=rails.indexOf(0)
  if(id==='A34'){
    const u=canalEnd(st,d),t=flare(canalLead,u)
    const shift=c.line.code==='NYCC'&&d>st.d?c.dir*pitch*move(canalLead,u):0
    return rails.map((x,i)=>mix(x,(player-i)*pitch,t)+shift)
  }
  const east=c.line.code==='NYCG'?-c.dir:c.dir
  if(id==='A42'&&(branch-st.d)*east>0){
    const u=(d-st.d)*east-st.half,t=flare(hoytLead,u)
    const shift=c.line.code==='NYCC'?pitch*move(hoytLead,u):0
    return rails.map((x,i)=>mix(x,(player-i)*pitch,t)-shift)
  }
  if((branch-st.d)*c.dir>=0)return
  const t=smoothstep(0,199,(st.d-d)*c.dir-st.half)
  // Approaching Canal, both Chambers roads meet the inner pair.
  if(id==='A36')return [0,mix(rails[1],-pitch,t)]
  // Approaching Hoyt, leave two spaces between the Fulton express
  // roads for the Crosstown pair in the middle of the six-track box.
  if(id==='A43')return rails.map((x,i)=>mix(x,(player-i-(i>1?2:0))*pitch,t))
}

export function fultonReturn(c:Course,st:Platform,d:number,row:number[]){
  const {id,decks}=st.nyc!,{rails,other}=decks!
  const i=rails.indexOf(other)
  if(id==='A34'&&d<st.d)return mix(row[i],row[i+c.dir],move(canalLead,canalEnd(st,d)))
  if(id==='A42')return mix(row[4],row[5],move(hoytLead,(d-st.d)*c.dir-st.half))
  return row[i]
}

export function fultonHeading(points:TrackStop[],code:string,dir:Dir,turnouts:[number,number][]){
  if(code!=='NYCC'&&code!=='NYCE')return
  const canal=points.find(p=>p.nyc?.id==='A34')!,hoyt=points.find(p=>p.nyc?.id==='A42')
  const {rails,stagger}=canal.nyc!.decks!
  const end=canal.d+canal.span!/2+Math.max(0,stagger)
  if(hoyt){
    const edge=hoyt.d+dir*hoyt.span!/2
    turnouts.push([end+canalLead.near-10,end+canalLead.far+10],
      [edge+dir*(dir>0?hoytLead.near:hoytLead.far)-10,edge+dir*(dir>0?hoytLead.far:hoytLead.near)+10])
  }
  // Lateral distance from the express road. The same easement drives
  // the rail meshes, the cab tangent and the train in the other direction.
  const x=(d:number)=>{
    const u=canalEnd(canal,d)
    const local=mix(rails[0]-rails[1],pitch,flare(canalLead,u))
    if(!hoyt)return local
    const leaving=d>end?move(canalLead,u):0
    const east=move(hoytLead,(d-hoyt.d)*dir-hoyt.span!/2)
    return local*(dir>0?1-leaving:leaving)+pitch*east
  }
  return (d:number)=>Math.atan((x(d+1)-x(d-1))*.5)
}
