// Midpoints of MTA DOS B1 and B2 in the local frames of the surveyed
// platform polygons. The two concavities are opposite. B3 and B4 take
// the shortcut under Prospect Park and do not visit the first curve.
import {elevation,type Course,type Track,type TrackStop} from './course.ts'
import {mix,smoothstep,type Dir} from './lines.ts'

const toChurch=904
const split=429,join=452,clearance=5.7
const bores=new WeakMap<Course,number[]>()

// The south cut is at the common boundary of Fort Hamilton and Church
// on the local. At Seventh the F and G marks differ by one metre.
export function parkBore(c:Course){
  let pair=bores.get(c)
  if(!pair){
    const at=(id:string)=>c.scenery.find(p=>p.nyc?.id===id)!.d
    pair=[at('F24')+c.dir*split,at('F27')-c.dir*join].sort((a,b)=>a-b)
    bores.set(c,pair)
  }
  return pair
}

// Both cross-sections use the same relative grade, seen from opposite
// tracks. At the north split the express is still descending at the
// portal. Ease onto that grade over the first 60 m of the ramp.
export const diveRun=228,returnRun=269
export function parkDrop(north:boolean,back:number){
  if(!north)return clearance*(1-smoothstep(0,returnRun,back))
  const u=Math.max(0,diveRun-back)
  return clearance*(u<60?u*u/120:u-30)/(diveRun-30)
}

// B3/B4 omit 15 Street and pass beneath B1/B2 at Fort Hamilton.
// Use the same local datum at each split. Fit the grade over the
// shortcut without introducing a passing stop or moving a timetable mark.
export function expressUnderPark(dir:Dir,points:TrackStop[],local:Track['profile'],
                                 marks:[string,number][]){
  const at=(id:string)=>points.find(p=>p.nyc?.id===id)!.d
  const seventh=at('F24'),church=at('F27')
  const origin=dir>0?0:marks.at(-1)![1]
  const station=(id:string)=>marks.find(m=>m[0]===id)![1]-origin
  const a=station('F24'),z=station('F27')
  const north=(u:number)=>elevation(local,dir*(a+u))-parkDrop(true,split-u)
  const south=(u:number)=>elevation(local,dir*(z-u))-parkDrop(false,join-u)
  const bottom=(church-seventh)*dir-toChurch
  const tunnel:Track['profile']=[[split,north(split),0],[bottom,south(toChurch),112]]
  return (d:number)=>{
    const u=(d-seventh)*dir
    if(u<0||(d-church)*dir>0)return
    if(u<=split)return north(u)
    if(u>=bottom)return south((church-d)*dir)
    const y=elevation(tunnel,u)
    return u>split+112?y:mix(north(u),y,smoothstep(split,split+112,u))
  }
}

export function culverBends(code:string,dir:Dir,points:TrackStop[]){
  if(code!=='NYCF'&&code!=='NYCG'&&code!=='NYCFX')return
  const at=(id:string)=>points.find(p=>p.nyc?.id===id)?.d
  const fifteen=at('F25'),church=at('F27')
  const hamilton=code==='NYCFX'&&church!==undefined?church-dir*toChurch:at('F26')
  const reverse=dir<0?Math.PI:0
  return (d:number,raw:number)=>{
    const first=fifteen!==undefined&&Math.abs(fifteen-d)<234
    const center=first?fifteen:hamilton
    if(center===undefined||Math.abs(center-d)>=234)return raw
    // Northing is in metres. At Fort Hamilton the reference stop lies
    // 47 m south of the centre of the full OSM platform outlines.
    const v=(center-d)*dir
    const a=first?.521676+Math.atan(-.029039+.00099134*v):
      -.051897+Math.atan(.003539-.00099248*(v-46.99))
    const delta=Math.PI/2+a+reverse-raw
    return raw+Math.atan2(Math.sin(delta),Math.cos(delta))*(1-smoothstep(128,234,Math.abs(v)))
  }
}
