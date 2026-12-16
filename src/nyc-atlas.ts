// Runtime subset of the research atlas, compiled offline from MTA data.
// See scripts/nyc-stations/atlas.py for the reproducible source selection.
import grades from './data/nyc-ground.json' with {type:'json'}
import elevations from './data/nyc-outdoor-elevations.json' with {type:'json'}
import data from './data/nyc-atlas.json' with {type:'json'}

export type Structure='Subway'|'Elevated'|'At Grade'|'Open Cut'|'Viaduct'|'Embankment'
export type AtlasStop={
  gtfs:string;stationId:string;complexId:string;name:string;borough:string;line:string
  division:'IRT'|'IND'|'BMT'|'SIR';structure:Structure
  routes:string[];lat:number;lon:number;north:string;south:string
  ada:{north:boolean;south:boolean;notes:string|null};layout:string;decks:string[];stairs:string
  gapFillers:{island:string;edge:string;trainSide:string}[]
  wall:string|null;column:string|null;band:string|null;border:string|null;note:string|null;art:string|null
  lighting:string|null;signage:string|null;displays:string|null;spatial:string|null;vertical:string|null
  curve:string|null;clockReference:string
}
export type AtlasEntrance={
  type:string;entry:boolean;exit:boolean;lat:number;lon:number;stationId:string;gtfs:string
  review:string|null;hold:boolean;eastM:number;northM:number
}
export type AtlasEquipment={
  code:string;stationId:string;type:string;landings:string;rise:string|null;street:string|null;status:string
}
export type AtlasComplex={stops:string[];entrances:AtlasEntrance[];equipment:AtlasEquipment[]}
export const atlasStops=data.stops as Record<string,AtlasStop>
export const atlasComplexes:Record<string,AtlasComplex>=data.complexes
export const atlasRoutes:Record<string,string[]>=data.routes
export const atlasVersion=data.version

export {routeLabel} from './nyc-services.ts'

// Street in metres NAVD88, railhead relative to that street, optional
// source and measured separation between stacked outdoor levels.
// See scripts/nyc-stations/elevations.py and Station-Elevations.md.
type Survey=[street:number,rise:number|null,source?:'published'|'interpolated'|'approach'|'lidar',separation?:number]
const surveyed=elevations as unknown as Record<string,Survey>
const survey=(id:string)=>surveyed[id==='R09'?'718':id]
const terrain:Record<string,number>=grades
export function streetElevation(id:string){
  // The shared Yankee Stadium stair towers reach the plaza under
  // the Jerome Avenue viaduct, not the higher end of the IND island.
  if(id==='D11')id='414'
  return survey(id)?.[0]??terrain[id]
}

export function outdoorLevelRise(id:string){
  return survey(id)?.[3]??0
}
export function outdoorRailSource(id:string){
  if(id==='601'||id==='608'||id==='211')return 'published'
  const row=survey(id)
  return row?row[2]??'lidar':undefined
}
export function outdoorRailRise(id:string){
  // Pelham terminal EL121 and EL122, and the Parkchester through
  // cars EL521/EL522. Convert the landing rise to railhead height.
  if(id==='601')return 29.5*.3048-1.097
  if(id==='608')return 338.75*.0254-1.097
  // Pelham Parkway ES122 (street) and ES123 (Manhattan platform).
  if(id==='211')return 5.08+3.518-1.097
  // The published Smith–9 Sts dimension ends at the rail base.
  // railsAt in scene/way.ts puts that base 150 mm below the wheel contact.
  if(id==='F22')return 87.5*.3048+.15
  return survey(id)?.[1]??undefined
}

// Street to running rail. The first four depths use the NYU Transit
// Costs Project case study (table 3). Remaining figures are design fits
// from the atlas guides, with allowances for conflicting depth datums.
const depth:Record<string,number>={
  Q03:30.48,Q04:25.6,Q05:16.46,B08:39.32,B06:31.61,
  '110':54.9,'111':36.6,'112':34.4,'123':5.3,'127':12.2,'138':6.1,'142':15.24,
  '228':18.3,'229':15.2,'231':26.2,'232':5.1,'235':6.1,'239':11.1,'423':5.1,
  '626':8.9,'629':7,'631':15.2,'639':6.1,
  '701':12.2,'723':24.4,'724':22,'725':18.3,'726':38.1,'901':6.1,'902':6.1,
  A05:42.7,A06:35.5,A07:22.5,A24:14,A27:9.1,A31:6.1,A36:6.1,A38:18.3,A40:21.3,
  B10:10.7,D11:8.46,D13:14.1,D14:9,D17:12.2,D20:17.9,D22:9.1,D24:15.2,
  // The E is the upper floor. Include the platform height over the
  // railhead and the rises to the Parsons and 89 Av station houses.
  G05:13.098,G06:11.37,G07:13.631,
  E01:6.1,F11:24,F12:18,F16:17.4,F18:25.4,G14:10.123,G24:14.1,G26:12.9,
  R11:14.3,R16:15.2,R17:6.1,R20:9.1,R23:12.2,R25:6.1,R28:12.2,R31:12.2,Q01:15.2,
  M20:6.1,M22:6.1,L17:11.3,L20:-4.63
}
export function atlasGround(id:string){
  // Shared grade profiles are anchored to the lower outdoor deck.
  const rise=outdoorRailRise(id)
  if(rise!==undefined)return outdoorLevelRise(id)-rise
  if(id in depth)return depth[id]
  switch(atlasStops[id].structure){
    case 'Subway':return 8.4
    case 'At Grade':return -.56
    case 'Embankment':return -5
    case 'Open Cut':return 5.5
    default:return -8.6
  }
}
