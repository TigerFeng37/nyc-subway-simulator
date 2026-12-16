// Storage roads inside an otherwise continuous box. Keep the through
// tracks indexed exactly as they are on the platforms. This lets trains,
// signals and scenery follow the same rails across a station boundary.
import type {Course} from './course.ts'
import {section} from './union.ts'
import {mix,smoothstep} from './lines.ts'
import {trackPitch} from './nyc-crossovers.ts'

// Longitudinal dimensions refer to the north station's south end.
// Negative values count backwards from the south station's north end.
// Each lead runs from a through road to the center of the siding.
type Lead=['west'|'east',number,number]
type Plan={
  from:string;to:string;pair:number
  open:number;close:number;start:number;finish:number
  leads:Lead[];buffer?:'north'|'south'
}
const plans:Plan[]=[
  // South of Union Square the uptown local bows around the straight
  // storage track. MM105/107 cross only the express and the siding.
  // Distances measured from the end of the longer uptown platform.
  {from:'635',to:'636',pair:2,open:104,close:208,start:49.6,finish:163.48,
    leads:[['east',4.4,49.6],['west',138.42,157.04],['west',157.04,138.42],['east',194.58,163.48]]},
  // Fulton A5. The same directional pattern twice, from A4 to A3.
  // Centre the 50.4 m leads on LRS S177/N177 and S181. The western
  // connection to each layup lies beyond the local/express crossover.
  {from:'A43',to:'A44',pair:1,open:68.3,close:381.48,start:102.34,finish:307.93,
    leads:[['east',51.94,102.34],['west',358.33,307.93]]},
  {from:'A48',to:'A49',pair:1,open:83.248,close:390.4,start:111.21,finish:315.4,
    leads:[['east',60.81,111.21],['west',365.8,315.4]]},
  // Jackson Avenue. Both running tracks fork to the layup just beyond
  // the islands at Court Square and 21 Street. The centre road has no
  // passenger stop, and the through pair continues past Court Square.
  {from:'G22',to:'G24',pair:0,open:86.34,close:-91.07,start:62.14,finish:-60.18,
    leads:[['west',8.25,62.14],['east',8.25,62.14],
      ['west',-8.35,-60.18],['east',-8.35,-60.18]]},
  // Both ends fork into the express pair. The extra southbound
  // diagonal just south of Times Square is still shown in black.
  {from:'127',to:'128',pair:1,open:112,close:-118,start:117,finish:-81,
    leads:[['west',43,117],['east',43,117],['east',152,218],
      ['west',-9,-81],['east',-9,-81]]},
  {from:'A28',to:'A30',pair:1,open:102,close:-99,start:154,finish:-106,
    leads:[['west',86,154],['east',86,154],['west',-39,-106],['east',-39,-106]]},
  // North of 72 St a short extension survives past the connection to
  // the downtown local. The two scissors are on the express sides.
  {from:'122',to:'123',pair:0,open:-280,close:-107,start:-219,finish:-19,buffer:'south',
    leads:[['west',-277,-219],['east',-208,-143],['east',-143,-208],['west',-32,-96]]},
  {from:'123',to:'124',pair:2,open:104,close:286,start:77,finish:234,
    leads:[['east',16,77],['west',162,227],['west',227,162],['east',286,234]]},
  // The spur begins AFTER the unrailed center bay at Nevins. The two
  // express diagonals cross it before its connection near Atlantic.
  {from:'234',to:'235',pair:1,open:99,close:-83,start:12,finish:-68,buffer:'north',
    leads:[['east',-12,-68]]},
  // No mid-block crossovers to the L storage track. The old pair in
  // the middle is drawn as removed on the line diagram.
  {from:'L17',to:'L19',pair:0,open:108,close:-103,start:81,finish:-111,
    leads:[['west',10,81],['east',10,81],['west',-44,-111]]}
]

type Switch={a:number;z:number;road:number;inward:boolean;through:boolean}
export type Siding={
  from:string;to:string;pair:number;west:number;east:number
  a:number;z:number;start:number;finish:number;north:number;south:number
  open:number;close:number;entry:number[];exit:number[];body:number[]
  leads:Switch[];buffer?:number
}
const cache=new WeakMap<Course,Siding[]>()
export function sidings(c:Course){
  let items=cache.get(c)
  if(items)return items
  items=[]
  cache.set(c,items)
  if(!c.line.nyc)return items
  for(const p of plans){
    const i=c.scenery.findIndex(st=>st.nyc?.id===p.from)
    if(i<0||c.scenery[i+c.dir]?.nyc?.id!==p.to)continue
    const n=section(c.scenery[i]),s=section(c.scenery[i+c.dir])
    const entry=n.rails,exit=s.rails,count=entry.length,player=entry.indexOf(0)
    if(count!==exit.length||player!==exit.indexOf(0))continue
    const north=c.dir>0?n.z:n.a,south=c.dir>0?s.a:s.z
    const d=(u:number)=>(u>=0?north:south)+u*c.dir
    const west=c.dir>0?p.pair:count-1-p.pair,east=west+c.dir
    const pair=Math.min(west,east)
    const at=(i:number)=>i+(i>pair?1:0)
    const body=entry.map((_,i)=>trackPitch*(at(player)-at(i)))
    const leads=p.leads.map(([side,u,v])=>{
      const a=d(u),z=d(v)
      return {a:Math.min(a,z),z:Math.max(a,z),road:side==='west'?west:east,
        inward:a<z,through:v!==p.start&&v!==p.finish}
    })
    const u=d(p.start),v=d(p.finish)
    items.push({from:p.from,to:p.to,pair,west,east,entry,exit,body,north,south,leads,
      a:Math.min(north,south),z:Math.max(north,south),start:Math.min(u,v),finish:Math.max(u,v),
      open:d(p.open),close:d(p.close),buffer:p.buffer==='north'?u:p.buffer==='south'?v:undefined})
  }
  return items
}

export function sidingAt(c:Course,d:number){
  return sidings(c).find(q=>q.a<d&&d<q.z)
}

export function sidingOffsets(q:Siding,d:number){
  const enter=smoothstep(q.north,q.open,d),leave=smoothstep(q.close,q.south,d)
  if(enter<1)return q.body.map((x,i)=>mix(q.entry[i],x,enter))
  if(leave>0)return q.body.map((x,i)=>mix(x,q.exit[i],leave))
  return q.body
}

export function sidingCuts(c:Course,a:number,z:number,split:number[]){
  for(const q of sidings(c)){
    if(q.z<=a||q.a>=z)continue
    for(const d of [q.start,q.finish,q.open,q.close,...q.leads.flatMap(p=>[p.a,p.z])])
      if(d>a&&d<z)split.push(d)
  }
}

export function sidingGap(q:Siding,d:number,i:number){
  return q.leads.some(p=>p.road===i&&d>p.a&&d<p.z)
}
