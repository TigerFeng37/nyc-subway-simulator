// Published-direction distances in metres. The shore pair is the intersection
// of the local GTFS polyline with NYC Planimetric Hydrography (pjs3-c3z5).
// Approach endpoints are scenic estimates. See docs/nyc-stations/Bridges.md.
import {atlasGround} from './nyc-atlas.ts'
import {flushingRoad} from './nyc-flushing.ts'
import {mix,segment,smoothstep} from './lines.ts'
import type {Course} from './course.ts'

// The canopy and the fare house can have quite different footprints.
// Values are measured north from the station, then east of the platform
// box. These regions are occupied by the modeled stair and bridge ends.
const streetBays:Record<string,number[][]>={
  '116':[[-47,34,-21,-7],[-47,34,7,21]],
  '414':[[-87,-52,-19,-8],[-35,-9,-14,-8],[-35,-9,8,14],[-8,9,7,16]],
  '718':[[9,29,6,30.5],[28,47,-45,-6]],
  D40:[[-69,-39,-16,-10],[-69,-39,10,16],[76,112,-16,-10],[76,112,10,16]]
}
export function stationFront(id:string,u:number,v:number,halfLength:number,halfWidth:number){
  return streetBays[id==='R09'?'718':id]?.some(([a,z,l,r])=>
    u+halfLength>a&&u-halfLength<z&&v+halfWidth>l&&v-halfWidth<r)??false
}

export type Crossing='manhattan'|'williamsburg'|'northChannel'|'southChannel'|'broadChannel'|'broadway'|'gowanus'
export type Span={from:number;to:number;shore:number;farShore:number;kind:Crossing}
type Reach=[kind:Crossing,entry:number,exit:number,shore:number,farShore:number]
const source:Record<string,Reach[]>={
  'D22/R30':[['manhattan',340,2540,1040.34,1642.27]],
  'Q01/R30':[['manhattan',390,2750,1265.78,1850.01]],
  'M16/M18':[['williamsburg',262,2492,1061.78,1636.19]],
  'M18/M16':[['williamsburg',262,2492,1117.81,1692.22]],
  'H03/H04':[['northChannel',461,5608,1389.84,2377.61]],
  'H04/H06':[['broadChannel',112,602,139.36,496.81],['southChannel',850,1993,1162.74,1729.69]],
  'H04/H12':[['broadChannel',112,602,139.4,496.96],['southChannel',850,1993,1163.11,1730.24]],
  '106/107':[['broadway',81.4,268,93.77,204.73]],
  // The canal lies beneath the northern end of Smith–9 Sts.
  'F21/F22':[['gowanus',740,784,749.51,776.05]]
}
const spans=new WeakMap<Course,Span[]>()
export function citySpans(c:Course){
  let cache=spans.get(c)
  if(cache)return cache
  cache=[]
  spans.set(c,cache)
  if(!c.line.nyc)return cache
  const points=c.dir>0?c.scenery:[...c.scenery].reverse()
  for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    const rows=source[a.nyc!.id+'/'+b.nyc!.id]
    if(!rows)continue
    // st.d can be an individual staggered platform center. The survey
    // distances are relative to the common two-direction GTFS mark.
    const mark=c.dir===1?a.stop.d:c.length-a.stop.d
    const at=(u:number)=>mark+c.dir*u
    for(const [kind,start,end,lo,hi] of rows){
      cache.push({from:at(c.dir===1?start:end),to:at(c.dir===1?end:start),
        shore:at(c.dir===1?lo:hi),farShore:at(c.dir===1?hi:lo),kind})
    }
  }
  return cache.sort((a,b)=>a.from-b.from)
}
export function spanAt(c:Course,d:number){
  return citySpans(c).find(p=>d>=p.from&&d<=p.to)
}

// The Manhattan Bridge has a second pair on the other side of the road.
// That pair is built into the separate deck. The train and its opposing
// service always use the rails in the selected pair.
export function bridgeOffsets(c:Course,d:number){
  if(!c.line.nyc)return
  const span=spanAt(c,d)
  if(span&&span.kind!=='broadway'&&span.kind!=='gowanus')return [0,-3.86]
}

// A water surface must stay level even as the rail grades into a portal.
export function waterLevel(kind:Crossing){
  switch(kind){
    case 'manhattan':case 'williamsburg':
    case 'broadway':case 'gowanus':return 0
    default:return -1.93
  }
}

// Upper-rail datum alongside the L's separate freight cut and cemetery.
// Unlike an ordinary open cut the two street-level entrances and the
// portal crowns do not share the same vertical relationship to rail.
export function wilsonRise(u:number){
  return 4.8*smoothstep(274,457,u)+5.1*smoothstep(326,425,-u)
}

// Metres north of Smith–9 Sts. In the USGS returns the descending track
// remains visible through the open cut approaching 2 Place.
export const culverPortal=650

export function streetHeight(c:Course,d:number){
  const i=segment(c.scenery,d,s=>s.d),a=c.scenery[i],b=c.scenery[i+1]
  const coney=a.nyc?.id==='D43'?a:b.nyc?.id==='D43'?b:undefined
  if(coney&&coney.ground!==undefined){
    const u=(coney.d-d)*c.dir
    const line=c.line.code[3]
    if(u>103&&(line==='D'||line==='N')){
      const west=line==='D',next=a===coney?b:a
      const ground=mix(coney.ground,2.657,smoothstep(128,510,u))
      const road=mix(ground,next.ground??ground,
        smoothstep(west?871:1320,west?1180:1598,u))
      return road-c.frame(d).y
    }
  }
  const wilson=a.nyc?.id==='L20'?a:b.nyc?.id==='L20'?b:undefined
  if(wilson){
    const u=(d-wilson.d)*c.dir
    if(u>=-424&&u<=470)return (c.dir===1?-4.63:1.07)+wilsonRise(u)
  }
  const lo=a.d+a.half,hi=b.d-b.half
  const z=a.ground!==undefined&&a.railZ!==undefined?a.ground-a.railZ:atlasGround(a.nyc!.id)
  const w=b.ground!==undefined&&b.railZ!==undefined?b.ground-b.railZ:atlasGround(b.nyc!.id)
  const first=c.dir===1?a:b,second=c.dir===1?b:a
  if(first.nyc?.id==='F21'&&second.nyc?.id==='F22'&&second.ground!==undefined&&first.ground!==undefined){
    const carroll=first,smith=second
    const north=(smith.d-d)*c.dir
    const platform=Math.abs(carroll.d-smith.d)-carroll.half
    // Hold Ninth Street at the truss, then follow the surveyed grade
    // from Huntington Street to Luquer Street and up the hill to the cut.
    const hill=5.3+.022*(north-250)+.004*Math.max(0,north-400)
    const street=mix(second.ground,hill,smoothstep(191,250,north))
    return mix(street,first.ground,smoothstep(560,platform,north))-c.frame(d).y
  }
  let y=mix(z,w,smoothstep(lo,hi,d))
  if(a.outside!==b.outside){
    const cut=c.track.zones.find(([v],j,arr)=>v>lo&&v<hi&&j&&arr[j-1][1]!==arr[j][1])?.[0]??(lo+hi)/2
    y=a.outside?mix(z,5.64,smoothstep(lo,cut,d)):mix(5.64,w,smoothstep(cut,hi,d))
  }
  if(first.nyc?.id==='701'&&second.nyc?.id==='702')
    return flushingRoad((second.d-d)*c.dir,c.frame(d).y,y)
  // Queens Plaza continues beneath both decks and over the BMT cut.
  // Hold the surveyed level through the approaches, then ease it back
  // into the ordinary street over the next 100 m at either end.
  const plaza=a.nyc?.id==='718'||a.nyc?.id==='R09'?a:b.nyc?.id==='718'||b.nyc?.id==='R09'?b:undefined
  if(plaza?.ground!==undefined){
    const u=(d-plaza.d)*c.dir,end=plaza.nyc?.id==='R09'?620:240
    const past=Math.max(-280-u,u-end)
    if(past<100)return mix(plaza.ground-c.frame(d).y,y,smoothstep(0,100,past))
  }
  const span=spanAt(c,d)
  if(span){
    const {from,to,kind,shore,farShore}=span
    const fraction=smoothstep(from,shore,d)*(1-smoothstep(farShore,to,d))
    if(kind==='manhattan'||kind==='williamsburg'){
      // Match the adjoining street and its slope at either end. Fade
      // into the bridge's under-deck clearance before reaching the shore.
      const approach=smoothstep(0,180,Math.min(d-from,to-d))
      return mix(mix(y,-6.84,approach),waterLevel(kind)+1.14-c.frame(d).y,fraction)
    }
    if(kind==='northChannel'||kind==='southChannel'||kind==='broadChannel'){
      return mix(y,waterLevel(kind)+.89-c.frame(d).y,fraction)
    }
  }
  return y
}
