// Published-direction distances in metres. The shore pair is the intersection
// of the local GTFS polyline with NYC Planimetric Hydrography (pjs3-c3z5).
// Approach endpoints are scenic estimates. See docs/nyc-stations/Bridges.md.
import {atlasGround} from './nyc-atlas.ts'
import {manor} from './nyc-queens-branch.ts'
import {pwLocation,roadY} from './nyc-westchester-yard.ts'
import {jackson,jacksonGround} from './nyc-white-plains.ts'
import {wtHeight} from './nyc-wakefield.ts'
import {flyGround} from './nyc-dyre.ts'
import {flushingRoad,willetsDistance} from './nyc-flushing.ts'
import {coronaGround,coronaWest} from './nyc-corona-yard.ts'
import {woodsideBridge} from './nyc-woodside.ts'
import {mix,segment,smoothstep} from './lines.ts'
import {huntersGround} from './nyc-hunters-point.ts'
import type {Course} from './course.ts'

// The canopy and the fare house can have quite different footprints.
// Values are measured north from the station, then east of the platform
// box. These regions are occupied by the modeled stair and bridge ends.
const streetBays:Record<string,number[][]>={
  // Culver. Protect the landings outside the elevated bents, including
  // the long return arms at Ditmas and the diagonal at Bay Parkway.
  F29:[[-92,-50,-23.97,12.57],[71,109,-12.71,15.91]],
  F30:[[-121,-80,-12.72,12.49],[51,91,-12.68,12.96]],
  F31:[[-120,-82,-12.46,13.58],[59,95,-13.53,12.43]],
  F32:[[-2,16,-20.08,12.53],[16,43,-12.58,9.63]],
  F33:[[-93,-58,-12.49,12.5],[81,120,-12.53,12.49]],
  F34:[[-41,5,-12.58,12.47]],
  F35:[[-103,-65,-14.75,12.07],[37,84,-12.45,13.31]],
  F36:[[-120,-81,-12.38,12.47],[46,91,-12.52,12.22]],
  F38:[[60,108,-12.41,13.06]],
  F39:[[-16,16,-9.03,8.23]],
  D26:[[-111,7,-16,13],[12,66,-12,12]],
  S03:[[-35.6,-20,-19.5,-16],[-20.5,5.8,-25.7,-6],[5.7,50.3,-12.15,-9.9]],
  '101':[[-221,-114,-295,-61],[-281,-217,-82,-32],[-329,-273,-38,-10],[59,114,-13.43,-7.04],[84,97,-11.97,37.73],[63.4,112,32.06,37.39]],
  '103':[[90,246,-32,-9],[220,333,-82,-24],[19.8,56.3,-16.76,-8.55],[38.2,92.1,9,14.22]],
  '104':[[-22.7,39.4,-17.4,-8.63],[-22.5,40.3,8.81,16.85],[-3,4,-24.1,-16],[-3.4,2.6,15.4,21.9]],
  '106':[[-61.8,-49.8,-39.8,-8.61],[-59.1,-39.9,8.7,20.8],[-43.1,-16.1,17.1,26.55]],
  '107':[[-346,-24,13,305],[-6.76,53.2,-16.81,-8.6],[-7.1,53.5,8.77,13.91]],
  '109':[[-113,-62,-16.9,16.9],[-61,69,-12,11],[65,81,-8.92,17.12]],
  '108':[[10,356,13,305],[-55.4,17.48,-16.86,-8.7],[-45.9,11.66,8.79,13.97]],
  '116':[[-47,34,-21,-7],[-47,34,7,21]],
  '201':[[-389,66,10,390],[74,102,-10,10]],
  '204':[[207,421,10,390],[197,219,-17,-6],[-13,38,-16,16]],
  '205':[[-10,49,-16,16],[28,46,-20,-14]],
  '206':[[-49,-3,-16,16]],
  '207':[[-60,-13,-16,16]],
  '208':[[-56,28,-10,10]],
  '209':[[-13,33,-16,16]],
  '210':[[-26,19,-16,16]],
  '211':[[-97,-27,-14.6,14.6],[-84,-67,-18.5,-13],[38,98,-14.6,14.6]],
  '212':[[-13,51,-16,16]],
  '214':[[-27,109,-15,15]],
  '215':[[-15,35,-26,-8],[-10,36,8,33]],
  '216':[[-14,49,-18,-8],[8,34,8,37]],
  '217':[[-5,51,-18,-8],[26,42,-25,-13],[-25,31,8,18],[-15,0,13,22]],
  '218':[[-11,42,-15,15],[6,11,-32,-12]],
  '219':[[-19,32,-26,-8],[-31,40,8,19]],
  '220':[[-4,58,-18,-8],[-43,-7,8,19]],
  '401':[[14,69,-9.22,9.22],[68,96,-17.8,12.4]],
  '402':[[-474,-360,-72,-14],[-48,-28,-19.43,17.81],[15,60,-19.63,18.81],[59,64,11.94,16.31]],
  '405':[[-25,26,-10.56,10.56],[-477,-408,-23,-3],[-421,-362,-38,-8],[-383,-310,-66,-21],[-328,-256,-95,-42],
    [-287,-32,-136,-68],[74,355,-19,-6],[340,421,-33,-8],[405,508,-72,-14]],
  '406':[[-27,17,-12.3,12.3],[415,487,-23,-3]],
  '407':[[-33,13,-15.1,15.1],[-39,-25,-15.4,-10.1],[-5,-1,-29.8,-12],[-16,-12,12,24],[8,12,12,24]],
  '408':[[-27,18,-12.3,12.3],[0,4,-22.7,-11]],
  '409':[[-24,23,-13.6,12.1]],
  '410':[[-27,18,-12.3,12.3]],
  '411':[[-6,38,-13.2,12.1]],
  '412':[[-25,12,-12.2,14.9],[34,54,-13.8,12.7],[53,64,-13.6,-10.4],[53,64,8.5,11.4]],
  '413':[[3.6,45,-12.9,11.7],[15,19,-23,18],[30,34,-23,18]],
  '414':[[-87,-52,-19,-8],[-35,-9,-14,-8],[-35,-9,8,14],[-8,9,7,16]],
  '501':[[-66,-23,-16,5],[72,102,-12,12]],
  '502':[[51,113,-14,14]],
  '503':[[27,83,-14,14]],
  '504':[[-28,4,-12,12]],
  '505':[[21,58,-14,14]],
  '601':[[17,121,-15,17],[85,154,15,101]],
  '602':[[-1,51,-14.35,14.35]],
  '603':[[-34,11,-14.35,14.35],[-468,-291,-416,-11]],
  '604':[[-24,38,-18,11],[242,425,-416,-11]],
  '606':[[24,69,-14.35,14.35]],
  '607':[[-61,-15,-14.35,14.35]],
  '608':[[-56,45,-14,14]],
  '609':[[12,58,-14.35,14.35]],
  '610':[[-33,16,-14.35,14.35]],
  '611':[[-25,23,-14.35,14.35]],
  '612':[[34,89,-14.35,14.35]],
  // Roosevelt Avenue. Reserve the covered stairs, corner landings and
  // the separate glass elevator north of the Junction Boulevard house.
  '705':[[-70,-54,-14,-10],[-70,-54,10,14],[-37,-21,10,14]],
  '706':[[5,35,-14.5,-9],[1,50,9,25]],
  '707':[[-16,33,-14,-9],[-16,33,9,14],[14,20,-23,-12]],
  '708':[[2,6,-24,-10],[14,18,-24,-10],[3,20,9,16]],
  '709':[[-28,-23,-24,-10],[-15,-11,-24,-10],[-28,-23,10,24]],
  '711':[[-21,17,9,13],[-5,33,-13,-9]],
  '712':[[-26,47,-30,10],[-32,-6,5,10]],
  '713':[[-48,-14,-9.8,9.8],[76,118,-10,10]],
  '714':[[-91,91,-10.3,10.3],[-29,-17,-28.4,-25.6]],
  '715':[[-91,91,-10.3,10.3]],
  '716':[[-91,91,-10.3,10.3]],
  '718':[[6,29,6,32],[28,49,-49,-6]],
  '720':[[19,44,-35,-12],[41,64,-27,-4],[58,84,-11,9]],
  '721':[[-64,-10,-23,23],[31,90,-17,19],[92,117,-33,-9]],
  D41:[[-99,-68,-17,-10],[-99,-68,10,17],[46,82,-17,-10],[46,82,10,17]],
  D40:[[-69,-39,-16,-10],[-69,-39,10,16],[76,112,-16,-10],[76,112,10,16]]
}
export function stationFront(id:string,u:number,v:number,halfLength:number,halfWidth:number){
  if(id==='712'&&woodsideBridge(u,v,Math.max(halfLength,halfWidth)))return true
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

// OSM 46344718 and 326119982 meet the tunnel 103.74 and 104.30 m
// south of the midpoint of Dyckman's staggered side platforms.
export const dyckmanMouth=104.02
export function streetHeight(c:Course,d:number){
  const corona=willetsDistance(c,d)
  if(corona>=coronaWest&&corona<=-99.55)return coronaGround(corona)-c.frame(d).y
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
  if(first.nyc?.id==='A61'&&(second.nyc?.id==='A63'||second.nyc?.id==='H01')&&first.ground!==undefined){
    // A continuous pavement datum under the two levels of Liberty
    // Junction. Measuring down from each rail would also bend the road.
    const v=(d-first.d)*c.dir
    if(v<800){
      const grade=mix(first.ground,10.46,smoothstep(first.half,286,v))
      const local=second.nyc.id==='H01'?grade+.28*smoothstep(330,398,v)-.81*smoothstep(435,719,v):grade
      const standard=mix(z,w,smoothstep(lo,hi,d))
      return mix(local-c.frame(d).y,standard,smoothstep(second.nyc.id==='A63'?349:707,
        second.nyc.id==='A63'?442:800,v))
    }
  }
  if(first.nyc?.id==='J14'&&second.nyc?.id==='J15'&&first.ground!==undefined&&second.ground!==undefined){
    const u=(d-first.d)*c.dir
    const street=mix(first.ground,manor.street,smoothstep(first.half,manor.crossing,u))
    return mix(street,second.ground,smoothstep(manor.crossing,Math.abs(second.d-first.d)-second.half,u))-c.frame(d).y
  }
  if(first.nyc?.id==='719'&&second.nyc?.id==='720'&&first.ground!==undefined&&second.ground!==undefined)
    return huntersGround((second.d-d)*c.dir,second.ground,first.ground)-c.frame(d).y
  if(first.nyc?.id==='109'&&second.nyc?.id==='110'){
    // The hillside rises at the south platform ends. Keep the grade
    // below rail until the arch, then join the surface over the tunnel.
    const south=(d-first.d-(first.nyc.decks?.stagger??0)/2)*c.dir
    if(south<dyckmanMouth+16)
      return -7.6+6.77*smoothstep(13,91,south)+6.47*smoothstep(dyckmanMouth,dyckmanMouth+16,south)
  }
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
  if(first.nyc?.id==='201'&&second.nyc?.id==='204')y-=wtHeight((second.d-d)*c.dir,c.dir)
  if(first.nyc?.id==='505'&&second.nyc?.id==='213')y=flyGround((second.d-d)*c.dir,y,c.dir)
  if(first.nyc?.id==='603'&&second.nyc?.id==='604'){
    const u=pwLocation(c,d)
    if(u!==undefined)y-=roadY(u,c.dir)
  }
  if(a.outside!==b.outside){
    if(first.nyc?.id==='220'&&second.nyc?.id==='221'&&(d-first.d)*c.dir<jackson.mouth)
      return jacksonGround((d-first.d)*c.dir,c.dir>0?z:w)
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
