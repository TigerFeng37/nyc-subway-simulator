// Distances from the first station in each published-direction pair.
// See scripts/nyc-stations/tubes.py and docs/nyc-stations/Crossings.md.
// The grade and extents are fits, not engineering limits or survey levels.
import type {Course} from './course.ts'
import {mix,smoothstep} from './lines.ts'

export type Lining='iron'|'encased'|'concrete'|'canarsie'|'immersed'|'bored'
type TubeSpec={
  name:string;kind:Lining;range:[number,number];gap:number;radius:number
  low?:[at:number,z:number];tracks?:number
}
const iron=(name:string,a:number,b:number,gap:number,at:number,low:number,radius=2.743):TubeSpec=>
  ({name,kind:'iron',range:[a,b],gap,low:[at,low],radius})
const enclosed=(spec:TubeSpec,kind:Lining):TubeSpec=>({...spec,kind})
export const tubePlans:Record<string,TubeSpec>={
  '222/224':enclosed(iron('149 St',354,776,5.04,553,-15.24,2.45),'encased'),
  '416/621':enclosed({...iron('Lexington Av',318,717,5.19,519,-18.29,2.5),tracks:4},'encased'),
  '619/621':enclosed({...iron('Lexington Av',660,1060,5.19,861,-18.29,2.5),tracks:4},'encased'),
  'D11/D12':{...iron('161 St',349,902,8.53,735,-16.76),tracks:3},
  '230/231':iron('Clark St',271,1731,9.22,1010,-27.43,2.67),
  '420/423':iron('Joralemon St',390,2100,7.92,1164,-30.48,2.59),
  '721/723':iron('Steinway',334,1910,8.54,926,-32.0,2.59),
  'A38/A40':iron('Cranberry St',303,1735,8.54,1033,-27.43),
  'F09/F11':iron('53 St',402,2100,9.16,1186,-28.96),
  'F16/F18':iron('Rutgers St',203,1277,8.73,750,-27.43,2.78),
  'G24/G26':enclosed(iron('Newtown Creek',307,1218,9.24,740,-24.38),'concrete'),
  'L06/L08':{name:'Canarsie',kind:'canarsie',range:[344,2418],gap:8.83,radius:2.743},
  'B04/B06':enclosed(iron('63 St east',256,927,4.43,778,-26,2.19),'immersed'),
  'B06/B08':enclosed(iron('63 St west',113,546,4.43,212,-26,2.19),'immersed'),
  'R09/R11':iron('60 St',975,2447,9.34,1428,-33.53),
  'G21/R11':iron('60 St',1523,2995,9.34,1976,-33.53),
  'R27/R28':iron('Montague St',294,1830,9.14,912,-27.43),
  'Q05/Q04':{name:'Second Av north',kind:'bored',range:[135,694],gap:12.19,radius:2.88},
  'Q04/Q03':{name:'Second Av south',kind:'bored',range:[128,1014],gap:11.95,radius:2.88},
  '725/726':{name:'Hudson Yards',kind:'bored',range:[258,1326],gap:10.32,radius:2.85}
}

export type Tube=TubeSpec&{from:number;to:number;begin:number;end:number;origin:number;key:string}
const tubeCache=new WeakMap<Course,Tube[]>()
export function tubeSections(c:Course){
  let list=tubeCache.get(c)
  if(list)return list
  list=[]
  if(c.line.nyc||c.line.code==='NYCL'){
    const points=c.dir===1?c.scenery:[...c.scenery].reverse()
    for(let j=1;j<points.length;j++){
      const a=points[j-1],z=points[j],key=a.nyc!.id+'/'+z.nyc!.id
      const site=tubePlans[key]
      if(!site)continue
      const origin=a.d+(a.nyc!.decks?.stagger??0)/2
      const u=origin+c.dir*site.range[0],v=origin+c.dir*site.range[1]
      const from=Math.min(u,v),to=Math.max(u,v)
      const before=c.dir>0?a:z,after=c.dir>0?z:a
      const begin=Math.max(before.d+before.half+6,from-158)
      const end=Math.min(after.d-after.half-6,to+158)
      list.push({...site,from,to,begin,end,origin,key})
    }
    list.sort((a,b)=>a.from-b.from)
  }
  tubeCache.set(c,list)
  return list
}
export function tubeAt(c:Course,d:number){
  if(!c.line.nyc&&c.line.code!=='NYCL')return
  return tubeSections(c).find(t=>d>=t.from&&d<=t.to)
}

// Preserve the detailed Canarsie fit. Elsewhere bring both tracks to
// their tube spacing before the collar. The unused outside branches end
// at a separate cut, away from the passenger platform.
export function tubeTransition(c:Course,d:number){
  if(!c.line.nyc||c.line.code==='NYCL')return
  return tubeSections(c).find(t=>d>=t.begin&&d<=t.end)
}
export function tubeOffsets(c:Course,p:Tube,d:number,native:number,branch=d){
  let gap=p.gap
  const u=(d-p.origin)*c.dir
  if(p.name==='Clark St')gap+=6.28*(1-smoothstep(409,860,u))
  if(p.name==='Montague St')gap=12.87-5.05*smoothstep(558,1586,u)
  const w=smoothstep(p.begin,p.from,d)*(1-smoothstep(p.to,p.end,d))
  // Three separate single-track bores at the Concourse crossing.
  if(p.tracks===3){
    const v=mix(native,-2*gap,w)
    return [0,v/2,v]
  }
  const other=mix(native,-gap,w)
  if(p.tracks===4&&branch>=p.from&&branch<=p.to){
    // Two pairs of tracks, side by side within a concrete casing. Keep
    // the outer pair beyond its dividing wall, out of the running bore.
    if(c.line.code.startsWith('NYC6'))return [0,other,other-gap,other-gap*2]
    return [gap*2,gap,0,other]
  }
  return [0,other]
}
