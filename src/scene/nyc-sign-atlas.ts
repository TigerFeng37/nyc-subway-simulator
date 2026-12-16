// Passenger information uses the physical platform, not just the route
// selected in the cab. One complex can have several unrelated platforms.
import {atlasComplexes,atlasRoutes,atlasStops,routeLabel,type AtlasStop} from '../nyc-atlas.ts'
import {exitStreets} from './nyc-sign-exits.ts'

export type BoardPair=[string,string?]
// The direction block reads across all the services on this edge. Each
// bullet has its own destination and (when needed) a short service note.
// The single-route layout may wrap the destination itself using '|'.
export type ServiceBoard={via:string;routes:string;lines:string;notes?:string[];layout?:'second-avenue'}
export type PlatformKind='side'|'single'|'shared'|'paired'
export type SignRecord={
  wall:string
  column:string
  alternate?:string
  street:string
  transfer?:string
  clocks:number[]
}

// Printed bullets. A branch code, three shuttles and the SIR wordmark
// cannot be decomposed into the letters that make up their internal IDs.
export function bulletsOf(group:string){
  if(group==='SF'||group==='SR'||group==='A2')return [routeLabel(group)]
  return group.match(/SIR|[67F]X|[A-Z1-7]/g)??[]
}

const expand=(name:string)=>name.replace(/-/g,'–').replace(/\bSt(?=$|[–/])/g,(s,i)=>i?'Street':s)
  .replace(/\bAv\b/g,'Avenue').replace(/\bSq\b/g,'Square')
  .replace(/\bPl\b/g,'Place').replace(/\bCtr\b/g,'Center')
  .replace(/\bAvs\b/g,'Avenues').replace(/\bSts\b/g,'Streets')
  .replace(/\bHwy\b/g,'Highway').replace(/\bPkwy\b/g,'Parkway')
  .replace(/\bRd\b/g,'Road').replace(/\bDr\b/g,'Drive')
const titles:Record<string,string>={
  '138':'WTC Cortlandt','726':'34 Street–Hudson Yards','S31':'St George',
  'A32':'West 4 Street–Washington Square','D20':'West 4 Street–Washington Square',
  'A40':'High St–Brooklyn Bridge',
  'A63':'104 Street–Oxford Avenue','H03':'Howard Beach–JFK',
  'B08':'Lexington Av–63 St','F11':'Lexington Av–53 St','F12':'5 Av–53 St',
  'G06':'Sutphin Blvd–Archer Av–JFK','G14':'Roosevelt Av–Jackson Heights',
  'D43':'Coney Island–Stillwell Av','D16':'42 Street–Bryant Park',
  'A17':'Cathedral Parkway–110 Street','118':'Cathedral Parkway–110 Street',
  '213':'East 180 Street','615':'East 149 Street','616':'East 143 Street–St Mary’s Street',
  'D42':'West 8 Street–NY Aquarium','H02':'Aqueduct–North Conduit Avenue'
}

// On the long enamel boards the street is the main identifier. A smaller
// caption to its right names the landmark or neighbourhood. Use lettering
// independent of the longer GTFS title and the square post faces below.
export const nameFields:Record<string,[string,string]>={
  '101':['242 Street','Van Cortlandt|Park'],'106':['225 Street','Marble|Hill'],
  '112':['168 Street','Washington|Heights'],'118':['110 Street','Cathedral|Parkway'],
  '115':['137 Street','City|College'],'117':['116 Street','Columbia|University'],
  '124':['66 Street','Lincoln|Center'],'125':['59 Street','Columbus|Circle'],
  '127':['42 Street','Times|Square'],'128':['34 Street','Penn|Station'],
  '133':['Christopher St','Stonewall'],'201':['241 Street','Wakefield'],
  '214':['West Farms Sq','East|Tremont Av'],'222':['149 Street','Hostos'],
  '227':['110 Street','Malcolm X|Plaza'],
  '235':['Atlantic Av','Barclays|Center'],'238':['Eastern Pkwy','Brooklyn|Museum'],
  '239':['Franklin Av','Medgar Evers|College'],'241':['President St','Medgar Evers|College'],
  '246':['Newkirk Av','Little Haiti'],'247':['Flatbush Av','Brooklyn|College'],
  '250':['Utica Av','Crown|Heights'],'251':['Sutter Av','Rutland|Road'],
  '301':['148 Street','Harlem'],
  '405':['Bedford Pk Blvd','Lehman|College'],'414':['161 Street','Yankee|Stadium'],
  '415':['149 Street','Hostos'],'416':['138 Street','Grand|Concourse'],
  '501':['Dyre Avenue','Eastchester'],'604':['Westchester Sq','East|Tremont Av'],
  '610':['Morrison Av','Soundview'],'616':['East 143 St','St Mary’s|Street'],
  '628':['68 Street','Hunter|College'],'631':['Grand Central','42 Street'],
  '635':['14 Street','Union|Square'],'640':['Brooklyn Bridge','City|Hall'],
  '701':['Main Street','Flushing'],'706':['103 Street','Corona|Plaza'],
  '708':['90 Street','Elmhurst|Avenue'],'709':['82 Street','Jackson|Heights'],
  '710':['74 Street','Broadway'],'712':['61 Street','Woodside'],
  '714':['46 Street','Bliss Street'],'715':['40 Street','Lowery Street'],
  '716':['33 Street','Rawson Street'],'723':['Grand Central','42 Street'],
  '725':['42 Street','Times|Square'],'726':['34 Street','Hudson|Yards'],
  '901':['Grand Central','42 Street'],'902':['42 Street','Times|Square'],
  A02:['207 Street','Inwood'],A10:['163 Street','Amsterdam|Avenue'],
  A17:['110 Street','Cathedral|Parkway'],A21:['81 Street','Museum of|Natural History'],
  A24:['59 Street','Columbus|Circle'],A27:['42 Street','Port Authority|Bus Terminal'],
  A28:['34 Street','Penn|Station'],A32:['West 4 St','Washington|Square'],
  A40:['High St','Brooklyn|Bridge'],A41:['Jay Street','MetroTech'],A63:['104 Street','Oxford|Avenue'],
  A65:['Lefferts Blvd','Ozone|Park'],B04:['21 Street','Queensbridge'],
  D01:['205 Street','Norwood'],
  D11:['161 Street','Yankee|Stadium'],D15:['47–50 Sts','Rockefeller|Center'],
  D16:['42 Street','Bryant|Park'],D17:['34 Street','Herald|Square'],
  D20:['West 4 St','Washington|Square'],D24:['Atlantic Av','Barclays|Center'],
  D42:['West 8 Street','NY|Aquarium'],D43:['Stillwell Av','Coney|Island'],
  F01:['179 Street','Jamaica'],F06:['Union Tpke','Kew|Gardens'],
  F25:['15 Street','Prospect|Park'],G05:['Jamaica Center','York College'],
  G06:['Sutphin Blvd','Archer Av|JFK Airport'],G08:['71 Avenue','Forest|Hills'],
  G10:['63 Drive','Rego|Park'],G12:['Grand Av','Newtown'],G14:['Roosevelt Av','Jackson|Heights'],
  H02:['Aqueduct','N Conduit|Avenue'],H03:['Howard Beach','JFK|Airport'],
  H11:['Mott Avenue','Far|Rockaway'],H15:['Beach 116 St','Rockaway|Park'],
  J16:['85 Street','Forest|Parkway'],J17:['75 Street','Elderts|Lane'],
  L03:['14 Street','Union|Square'],L29:['Rockaway Pkwy','Canarsie'],
  M01:['Metropolitan Av','Middle|Village'],R01:['Ditmars Blvd','Astoria'],
  R08:['39 Avenue','Dutch|Kills'],R16:['42 Street','Times|Square'],
  R17:['34 Street','Herald|Square'],R20:['14 Street','Union|Square'],
  R21:['8 Street','NYU'],R27:['Whitehall St','South|Ferry'],
  R29:['Jay Street','MetroTech'],R31:['Atlantic Av','Barclays|Center'],
  R45:['95 Street','Bay|Ridge']
}

const short:Record<string,string>={
  '101':'242|Street','106':'225|Street','118':'110|Street','201':'241|Street',
  '208':'Gun Hill|Road','221':'149|Street','250':'Utica|Avenue','301':'148|Street','501':'Dyre|Avenue',
  '503':'Gun Hill|Road','720':'Hunters|Point Av','721':'Vernon|Blvd–|Jackson|Avenue',
  '619':'138|Street','701':'Main|Street','702':'Mets|Willets Point','R01':'Ditmars|Blvd',
  'A02':'207|Street','A17':'110|Street','A65':'Lefferts|Blvd','D01':'205|Street',
  'F01':'179|Street','G14':'Roosevelt|Avenue','H11':'Mott|Avenue','H15':'Beach 116|Street',
  'L17':'Myrtle–|Wyckoff|Avs','L29':'Rockaway|Pkwy','M01':'Metropolitan|Avenue',
  'M08':'Myrtle–|Wyckoff|Avs','M18':'Essex|Street','R45':'95|Street','R09':'Queensboro|Plaza',
  'D43':'Stillwell|Avenue','F22':'Smith|Street','D21':'Broadway|Lafayette St',
  'A40':'High St|Brooklyn|Bridge','A42':'Hoyt–|Schermerhorn|Street',
  'F09':'Court Sq|23 St','F11':'Lexington|Av–53 St','F12':'5 Avenue|53 Street',
  'G07':'Jamaica|Van Wyck','G08':'71|Forest|Hills','G32':'Myrtle|Avenue','F06':"Union|T'pke",
  'G33':'Bedford|Avenue','G35':'Clinton|Avenue','A44':'Clinton|Avenue','A47':'Kingston|Avenue',
  'B13':'Ft Hamilton|Pkwy','F26':'Ft Hamilton|Pkwy','N03':'Ft Hamilton|Pkwy',
  'M04':'Fresh Pond|Road','H02':'N Conduit|Avenue',
  '127':'42|Street','725':'42|Street','902':'42|Street','723':'Grand|Central','901':'Grand|Central',
  '128':'34 St|Penn|Station','138':'WTC|Cortlandt','D15':'47–50|Streets','D17':'34|St','A32':'West 4|Street','D20':'West 4|Street',
  'D06':'182|Street','D08':'174|Street','A55':'Euclid|Avenue',
  'A57':'Grant|Avenue','718':'Queensboro|Plaza','B08':'Lexington|Av–63 St',
  'S31':'St|George','S15':'Prince’s|Bay','J27':'Broadway|Junction','L22':'Broadway|Junction','A51':'Broadway|Junction'
}
const alt:Record<string,string>={
  '118':'Cathedral|Pkwy','125':'Columbus|Circle',
  '221':'3|Avenue','619':'3|Avenue',
  'A17':'Cathedral|Pkwy','A24':'Columbus|Circle','A28':'Penn|Station',
  'D16':'Bryant|Park',
  'D43':'Coney|Island','F22':'9|Street',
  '127':'Times|Square','725':'Times|Square','902':'Times|Square','723':'42|Street','901':'42|Street',
  'D06':'183|Street','D08':'175|Street','L21':'Aberdeen|Street',
  'R03':'Columbus|Square','A63':'Oxford|Avenue','A47':'Throop|Avenue','G32':'Willoughby|Avenue',
  'G33':'Nostrand|Avenue','G35':'Washington|Avenue','A44':'Washington|Avenue',
  'H02':'Aqueduct|','F23':'9|Street','R33':'9|Street','R27':'South|Ferry'
}

// Most post faces use two compact lines. Keep a street number with its cardinal
// and split compound names near the middle, leaving orphan words out.
function split(text:string){
  const choices=Array.from(text.matchAll(/ /g),m=>m.index)
  if(!choices.length)return text+'|'
  const i=choices.sort((a,b)=>Math.abs(a-text.length/2)-Math.abs(b-text.length/2))[0]
  return text.slice(0,i)+'|'+text.slice(i+1)
}

export function connections(id:string){
  const s=atlasStops[id]
  const routes=atlasComplexes[s.complexId]?.stops.flatMap(key=>atlasStops[key].routes)??[]
  return [...new Set(routes.filter(r=>!s.routes.includes(r)))].join('')
}

function record(stop:AtlasStop):SignRecord{
  const {gtfs:id,name,structure,division}=stop
  const regular=structure==='Subway'&&division!=='SIR'
  const pillar=expand(name.split(/[-/]/)[0])
  return {
    wall:titles[id]??expand(name),
    column:short[id]??split(pillar),
    alternate:alt[id],
    street:(exitStreets[id]??name).replace(' & ',' &|'),
    transfer:connections(id)||undefined,
    clocks:id==='230'?[-54,-25,1,34,55]:id==='137'?[-48,-2,43]:
      id==='138'?[-68,-46,-22,3,28,54]:regular?[-39,38]:[-24,22]
  }
}

export const networkData:Record<string,SignRecord>=Object.fromEntries(
  Object.values(atlasStops).map(stop=>[stop.gtfs,record(stop)]))
export const isMatrix=(id:string)=>atlasStops[id].clockReference==='Legacy dot matrix'

const toBowlingGreen='Evenings & wknds|to Bowling Green'
const toDyre='or Nereid Av (PM)|except late nights'

// The Lexington line uses both the single-service and multi-service
// platform edge layouts shown in the MTA Sign Manual (§1.11, §3.2).
// The 4 uses the local platform overnight. It is upstairs at 59 and 86.
export function lexingtonBoard(id:string,north:boolean,local:boolean):ServiceBoard{
  if(local){
    if(north)return {via:'Uptown &|The Bronx via|Lex Av Local',routes:'6',
      lines:'To Pelham Bay Park|or Parkchester,|The Bronx'}
    if(id==='640')return {via:'Downtown|Local',routes:'6',lines:'Last stop|No boarding'}
    return {via:'Downtown via|Lexington Av|Local',routes:'6',
      lines:'To Brooklyn Bridge|Late nights ④ to|Brooklyn stops here'}
  }
  const late=id==='626'||id==='629'?'Late nights upstairs|on local track':
    north?'Late nights via local':'Late nights via|local to New Lots Av'
  return north?
    {via:'Uptown &|The Bronx via|Lex Av Express',routes:'45',lines:'To Woodlawn|To Dyre Av',
      notes:[late,toDyre]}:
    {via:'Downtown &|Brooklyn via|Lex Av Express',routes:'45',lines:'To Utica Av|To Flatbush Av',
      notes:[late,toBowlingGreen]}
}

const endpoint:Record<string,string>={
  '101':'Van Cortlandt Pk–242 St','142':'South Ferry','201':'Wakefield–241 St','247':'Flatbush Av–Brooklyn College',
  '301':'Harlem–148 St','257':'New Lots Av','401':'Woodlawn','250':'Utica Av','501':'Eastchester–Dyre Av',
  '601':'Pelham Bay Park','640':'Brooklyn Bridge','701':'Flushing–Main St','726':'34 St–Hudson Yards',
  '901':'Grand Central','902':'Times Square','R01':'Astoria–Ditmars Blvd','R27':'Whitehall St','R45':'Bay Ridge–95 St',
  'D03':'Bedford Park Blvd','D01':'Norwood–205 St','D40':'Brighton Beach','D43':'Coney Island–Stillwell Av',
  'A02':'Inwood–207 St','A65':'Lefferts Blvd','H11':'Far Rockaway–Mott Av','H15':'Rockaway Park–Beach 116 St',
  'F01':'Jamaica–179 St','G05':'Jamaica Center','M01':'Middle Village–Metropolitan Av','M23':'Broad St',
  'L01':'8 Av, Manhattan','L29':'Canarsie–Rockaway Pkwy','G08':'Forest Hills–71 Av','Q05':'96 St–2 Av',
  'S31':'St George Ferry','S09':'Tottenville'
}
const shuttle=(id:string)=>id==='901'||id==='902'?'S':id[0]==='H'?'SR':'SF'
const rockawayPark=(id:string)=>/^H1[2-5]$/.test(id)
const lefferts=(id:string)=>['A63','A64','A65'].includes(id)
const nereidBranch=(id:string)=>/^2(0[4-9]|1[012])$/.test(id)

// Jamaica-bound J/Z and Middle Village-bound M run east together between
// Essex and Myrtle. They have opposite GTFS directions on this segment.
const reversedM=new Set(['M11','M12','M13','M14','M16','M18'])
export const routeNorth=(id:string,route:string,north:boolean)=>route==='M'&&reversedM.has(id)?!north:north

export function pattern(id:string,route:string,active=''){
  if(route==='S')return shuttle(id)
  if(route==='A'&&(lefferts(id)||active==='A2'&&atlasRoutes.A2.includes(id)))return 'A2'
  return route
}
export function destination(id:string,route:string,north:boolean,active=''){
  const key=pattern(id,route,active)
  if(route==='5'&&nereidBranch(id)&&north)return 'Nereid Av'
  if(route==='A'&&!north&&rockawayPark(id))return endpoint.H15
  const stops=atlasRoutes[key]
  const end=routeNorth(id,route,north)?stops[0]:stops.at(-1)!
  return endpoint[end]??atlasStops[end].name.replace(/-/g,'–')
}

export function heading(id:string,north:boolean){
  const stop=atlasStops[id]
  if(id==='726')return north?'Queens':'Last Stop'
  if(id==='H01')return 'Manhattan'
  const raw=north?stop.north:stop.south
  if(['Inbound','Outbound','Northbound','Southbound'].includes(raw)){
    if(stop.line==='Flushing')return north?'Flushing':'Manhattan'
    if(stop.line==='Queens Blvd'||stop.line==='Queens - Archer')return north?'Jamaica':'Manhattan'
    if(stop.line==='Jamaica')return north?'Queens':'Manhattan'
    if(stop.line==='Myrtle Av')return north?'Manhattan':'Middle Village'
    if(stop.line==='Rockaway')return north?'Manhattan':'Rockaways'
    if(stop.line==='Broadway - Brighton')return north?'Manhattan':'Brighton Beach'
    if(stop.line==='Lenox - White Plains Rd')return 'The Bronx'
    if(stop.line==='Eastern Pky'||stop.line==='Clark St')return 'Brooklyn'
    if(stop.line==='Jerome Av')return 'Woodlawn'
    if(stop.line==='Pelham')return 'Pelham Bay Park'
    if(stop.line==='Broadway'||stop.line==='4th Av')return 'Bay Ridge'
    if(stop.line==='West End')return 'Coney Island'
    if(stop.line==='8th Av - Fulton St')return 'East New York'
    if(stop.line==='Liberty Av')return 'Queens'
    if(stop.line==='Concourse')return 'The Bronx'
    if(stop.line==='63rd St')return 'Queens'
    if(stop.line==='6th Av - Culver')return north?'Manhattan & Queens':'Coney Island'
    if(stop.line==='Crosstown')return 'Church Av'
  }
  return raw
}

export type AtlasEdge={
  id:string
  routes:string[]
  scheduled?:string[]
  north:boolean
  heading:string
  via:string
  ends:string[]
  unloading:boolean
  alternateA:boolean
  peak?:boolean
}
export type AtlasPanelPlan={
  id:string
  kind:PlatformKind
  key:string
  firstRight:boolean
  edges:[AtlasEdge,AtlasEdge?]
}

export function sharedByDefault(id:string){
  // With no deck context the two co-directional faces at Queensboro
  // Plaza are kept distinct. A single island can also serve both ways.
  const station=atlasStops[id]
  return station.decks.length===1&&['TIT','XTITX'].includes(station.decks[0])
}

// A line in the source atlas can describe several different services.
// Use the path ahead of this platform. For example the F and the A/C
// share Jay St but split for Culver and Fulton St on leaving the station.
function corridor(id:string,routes:string[],north:boolean){
  const {line,division,borough}=atlasStops[id]
  const route=routes[0]
  if(route==='S')return {S:'42 Street Shuttle',SF:'Franklin Av Shuttle',SR:'Rockaway Park Shuttle'}[shuttle(id)]
  if(division==='SIR')return 'Staten Island Railway'
  if(id==='D43'){
    return ({N:'via Sea Beach',Q:'via Brighton',D:'via West End',
      F:'via Culver',FX:'Culver Express'} as Record<string,string>)[route]??'via Brooklyn'
  }
  if(id==='718'||id==='R09')return route.startsWith('7')?route==='7X'?'Flushing Express':'Flushing Local':'Astoria'
  if(id==='D14')return route==='E'?north?'Queens Blvd Express':'via 8 Av Local':
    north?'via Central Pk West':'via 6 Av Express'
  if(id==='B08')return north?route==='M'?'Queens Blvd Local':'via 2 Avenue':route==='M'?'via 6 Av Local':'Broadway Express'
  if(id==='A42'&&route==='G')return 'Crosstown Local'
  if(id==='A41'&&route.startsWith('F'))return north?'via 6 Av Local':'via Culver'
  if(id==='D42'&&route==='F')return 'via Culver'
  if(id==='D42'&&route==='Q')return 'via Brighton'
  if(id==='M18')return north?'via Williamsburg Br':'via 6 Av & Nassau St'
  if(line==='Jamaica'&&borough==='M')return north?'via Williamsburg Br':'via Nassau St'
  if(line==='Jamaica')return north?'via Jamaica Av':'via Williamsburg Br'
  if(line==='Lexington Av')return 'Lex Av '+(route==='6'||route==='6X'?'Local':'Express')
  if(line==='Flushing')return route==='7X'?'Flushing Express':'Flushing Local'
  if(line==='Pelham')return route==='6X'?'Pelham Express':'Pelham Local'
  if(line==='Queens - Archer')return north?'via Archer Av':route==='E'?'via Queens Blvd':'via Jamaica Av'
  if(line==='Queens Blvd'){
    if(id==='F11'||id==='F12')return north?'Queens Blvd Express':'via 53 Street'
    if(id==='F06')return north?route==='E'?'via Archer Av':'via Hillside Av':'Queens Blvd Express'
    if(/^F0[1-4]$/.test(id))return north?'via Hillside Av':'via Queens Blvd'
    if(id==='F05'||id==='F07')return 'via Queens Blvd'
    return route==='F'||route==='E'?'Queens Blvd Express':'Queens Blvd Local'
  }
  if(line==='Broadway - 7Av')return route==='1'?'via 7 Av Local':'via 7 Av Express'
  if(line==='Lenox - White Plains Rd')return borough==='M'?north?'via Lenox Av':'via 7 Av Express':'Bronx Local'
  if(line==='Clark St')return north?'via 7 Av Express':'via Clark St'
  if(line==='Eastern Pky')return north?route==='2'||route==='3'?'via 7 Av Express':'via Lex Av Express':
    route==='2'||route==='3'?'Eastern Pkwy Local':'Eastern Pkwy Exp'
  if(line==='Nostrand')return north?'via 7 & Lex Avs':'via Nostrand Av'
  if(line==='Jerome Av')return north?id==='416'?'via 149 Street':'via Jerome Av':'via Lex Av Express'
  if(line==='Dyre Av')return north?'via Dyre Av':'via Lex Av Express'
  if(line==='Concourse')return 'Concourse Local'
  if(line==='Broadway - Brighton'){
    if(id==='R30'&&route==='R')return north?'via Montague St':'via 4 Av Local'
    if(id==='R30'&&north)return 'via Manhattan Bridge'
    return routes.length>1?'via Brighton':route==='B'?'Brighton Express':'Brighton Local'
  }
  if(line==='Broadway')return !north&&route==='R'&&(borough==='Bk'||id==='R27')?'via 4 Av Local':'via Broadway Local'
  if(line==='4th Av')return route==='R'?'via 4 Av Local':'via 4 Av Express'
  if(line==='8th Av - Fulton St'){
    const n=+id.slice(1)
    if(north&&n<=9)return 'Inwood'
    if(n>=40)return routes.length>1?north?'via 8 Avenue':'via Fulton St':route==='A'?'Fulton St Express':'Fulton St Local'
    if(n>=14&&(n<24||n===24&&north))return route==='C'?'Central Pk West Local':'Central Pk West Express'
    if(n===24)return 'via 6 & 8 Avenues'
    if(n>=36)return north?'via 8 Avenue':'via Fulton St'
    return route==='A'?'via 8 Av Express':'via 8 Av Local'
  }
  if(line==='6th Av - Culver'){
    if(borough==='M')return route==='D'||route==='B'?'via 6 Av Express':'via 6 Av Local'
    return route==='FX'?'Culver Express':routes.length>1?'Culver Local':north?'via 6 Av Local':'via Culver'
  }
  if(line==='Canarsie')return '14 St Local'
  if(line==='Crosstown')return 'Crosstown Local'
  if(line==='Second Av')return north?'via 2 Avenue':'Broadway Express'
  if(line==='63rd St')return north?'Queens Blvd Local':'via 6 Av Local'
  if(line==='Astoria')return north?'via 31 Street':'via Broadway'
  if(line==='Rockaway')return north?/^H0[1-4]$/.test(id)?'via Fulton St':'via Broad Channel':'The Rockaways'
  if(line==='Liberty Av')return north?'via Fulton St':'via Liberty Av'
  if(line==='West End'||line==='Sea Beach')return 'via '+line
  return line
}

export function lineHeading(id:string,route:string,north:boolean){
  if(route==='S'){
    if(shuttle(id)==='SR')return north?'Broad Channel':'Rockaway Park'
    return destination(id,route,north)
  }
  if(route==='SIR')return north?'St George Ferry':'Tottenville'
  if(id==='D14')return north?route==='E'?'Queens':'Uptown & The Bronx':'Downtown'
  if(id==='B08')return north?route==='Q'?'Uptown':'Queens':'Downtown'
  if(id==='718'||id==='R09')return north?route.startsWith('7')?'Flushing':'Astoria':'Manhattan'
  if(id==='A41'&&route.startsWith('F'))return north?'Manhattan':'Coney Island'
  if(id==='A42'&&route==='G')return north?'Queens':'Church Av'
  if(id==='M18')return north?'Brooklyn & Queens':route==='M'?'Uptown':'Downtown'
  if(id==='D43')return north?'Manhattan':'Last stop'
  if(id==='416'&&north&&route==='5')return 'Eastchester'
  if(id==='R27'&&route==='W')return north?'Uptown & Queens':'Last stop'
  const {line,borough}=atlasStops[id]
  if(line==='Broadway - Brighton'&&borough==='Bk')return north?'Manhattan':
    route==='R'?'Bay Ridge':route==='B'?'Brighton Beach':'Coney Island'
  if(line==='4th Av')return north?'Manhattan':route==='R'?'Bay Ridge':'Coney Island'
  if(line==='Clark St'&&borough==='Bk'||line==='Eastern Pky'){
    if(north)return 'Manhattan'
    return route==='3'?'New Lots Av':route==='4'?'Utica Av':'Flatbush Av'
  }
  if(line==='Lenox - White Plains Rd'&&borough==='Bx'&&north)
    return route==='2'?'Wakefield':destination(id,route,north)==='Nereid Av'?'Nereid Av':'Eastchester'
  if(line==='Concourse'&&borough==='Bx'&&north)return route==='B'?'Bedford Park Blvd':'Norwood'
  if(line==='6th Av - Culver'&&route==='G')return north?'Queens':'Church Av'
  if(line==='8th Av - Fulton St'){
    if(route==='E')return north?'Uptown & Queens':'Downtown'
    if(borough==='Bk')return north?'Manhattan':route==='A'?'Queens':'Euclid Av'
  }
  if(line==='Pelham'&&north)return 'Pelham Bay Park'
  if(line==='Canarsie'){
    if(borough==='M')return north?'8 Avenue':id==='L06'?'Brooklyn':'East Side & Brooklyn'
    return north?'Manhattan':'Canarsie'
  }
  if(line==='Rockaway')return north?'Manhattan':rockawayPark(id)?'Rockaway Park':'Far Rockaway'
  if(line==='Myrtle Av')return north?'Manhattan':'Middle Village'
  if(line==='Queens Blvd'&&north&&'MR'.includes(route))return 'Forest Hills'
  if(line==='Jamaica'&&north&&route==='M')return 'Middle Village'
  return heading(id,north)
}

// Direction words on the permanent sign refer to the whole boarding
// edge. Clocks use the shorter route-specific labels in lineHeading().
// Name the destination boroughs on through routes. Once in the borough
// of the terminal, use the neighbourhood or the last station instead.
function boardHeading(id:string,routes:string[],north:boolean){
  const route=routes[0],group=routes.join('')
  const {line,borough}=atlasStops[id]
  if(route==='S'||route==='SIR')return lineHeading(id,route,north)
  if(id==='M18')return north?'Brooklyn & Queens':routes.length>1?'Uptown & Downtown':route==='M'?'Uptown':'Downtown'
  if(id==='D43')return route==='D'?'Manhattan & The Bronx':route==='Q'?'Manhattan':'Manhattan & Queens'
  if(id==='718'||id==='R09')return route.startsWith('7')?north?'Flushing':'Manhattan':
    north?'Astoria':'Manhattan & Brooklyn'
  if(id==='A41'&&route.startsWith('F'))return north?'Manhattan & Queens':'Coney Island'
  if(id==='A42'&&route==='G')return north?'Queens':'Church Av'
  if(id==='R27'&&!north&&route==='R')return 'Brooklyn'
  if(id==='416'&&north)return 'Woodlawn & Dyre Av'
  if(line==='Liberty Av'&&borough==='Q'&&!north&&!lefferts(id))return 'Ozone Park & The Rockaways'
  if(line==='Rockaway'&&routes.includes('S'))return north?id==='H04'?'Manhattan':'Broad Channel & Manhattan':
    id==='H04'?'Far Rockaway & Rockaway Park':'Rockaway Park'
  if(line==='8th Av - Fulton St'){
    if(borough==='Bk')return !north&&group==='AC'?'Euclid Av & Queens':lineHeading(id,route,north)
    if(!north)return group==='E'?'Downtown':id==='A36'||id==='A38'?'Brooklyn & Queens':'Downtown & Brooklyn'
    if(routes.includes('E'))return 'Uptown & Queens'
    if(routes.includes('B')||routes.includes('D'))return 'Uptown & The Bronx'
  }
  if(line==='6th Av - Culver'){
    if(borough==='M')return north?route==='D'||route==='B'?'Uptown & The Bronx':'Uptown & Queens':'Downtown & Brooklyn'
    if(north)return 'Manhattan & Queens'
    if(routes.includes('G')&&id!=='F27')return 'Church Av & Coney Island'
  }
  if(line==='Second Av')return north?'Uptown':'Downtown & Brooklyn'
  if(line==='63rd St')return north?route==='Q'?'Uptown':'Queens':borough==='Q'?'Manhattan & Brooklyn':'Downtown & Brooklyn'
  if(line==='Queens Blvd'&&!north){
    if(borough==='Q')return group==='E'?'Manhattan':'Manhattan & Brooklyn'
    return group==='E'?'Downtown':'Downtown & Brooklyn'
  }
  if(line==='Queens - Archer'&&!north&&group==='JZ')return 'Brooklyn & Manhattan'
  if(line==='Jamaica'){
    if(borough==='M')return north?'Brooklyn & Queens':'Downtown'
    if(north&&routes.includes('M'))return 'Queens'
    if(!north&&borough==='Q')return 'Brooklyn & Manhattan'
  }
  if(line==='Astoria'&&!north)return 'Manhattan & Brooklyn'
  if(line==='Broadway'||line==='4th Av'){
    if(north&&group==='DN')return 'Manhattan'
    if(north)return borough==='M'?'Uptown & Queens':'Manhattan & Queens'
    if(borough==='M')return 'Downtown & Brooklyn'
  }
  if(line==='Broadway - Brighton'&&borough==='Bk'){
    if(!north&&group==='BQ')return 'Brighton Beach & Coney Island'
    if(north&&route==='R')return 'Manhattan & Queens'
    if(north&&group==='F')return 'Manhattan & Queens'
    if(north&&group==='B')return 'Manhattan & The Bronx'
  }
  if((line==='West End'||line==='Sea Beach')&&north)return route==='D'?'Manhattan & The Bronx':'Manhattan & Queens'
  if(line==='Lexington Av')return north?'Uptown & The Bronx':route==='6'?'Downtown':'Downtown & Brooklyn'
  if(line==='Broadway - 7Av'&&borough==='M')return north?'Uptown & The Bronx':route==='1'?'Downtown':'Downtown & Brooklyn'
  if(line==='Concourse'||line==='Lenox - White Plains Rd'||line==='Jerome Av'||line==='Dyre Av'){
    if(borough==='M')return north?group==='3'?'Harlem':'Uptown & The Bronx':'Downtown & Brooklyn'
    if(!north)return 'Manhattan & Brooklyn'
    if(group==='BD')return 'Bedford Park & Norwood'
    if(group==='25')return nereidBranch(id)?'Wakefield':'241 St & Dyre Av'
  }
  if(line==='Clark St'||line==='Eastern Pky'||line==='Nostrand'){
    if(borough==='M')return north?'Uptown & The Bronx':'Brooklyn'
    if(north)return group==='3'?'Manhattan':'Manhattan & The Bronx'
    if(group==='23')return 'Flatbush & New Lots'
    if(group==='45')return 'Utica Av & Flatbush Av'
  }
  return lineHeading(id,route,north)
}

function atEnd(id:string,route:string,north:boolean){
  if(route==='A'&&rockawayPark(id))return id==='H15'&&!north
  if(route==='5'&&id==='204')return north
  const path=atlasRoutes[pattern(id,route)]
  return routeNorth(id,route,north)?path[0]===id:path.at(-1)===id
}

function makeEdge(id:string,raw:string,north:boolean,active:string,turns:boolean):AtlasEdge{
  let routes=bulletsOf(raw)
  const stop=atlasStops[id]
  if(!routes.length)routes=stop.routes
  // A diamond running on the local track changes the live display, but
  // cannot turn its permanent enamel board into an express platform.
  const alias=['6X','7X','FX'].includes(active)&&atlasRoutes[active].includes(id)&&
    routes.includes(active[0])&&!routes.includes(active)
  const scheduled=alias?routes.map(r=>r===active[0]?active:r):undefined
  if(id==='H01')north=true
  const terminates=routes.every(route=>atEnd(id,route,north))
  const unloading=terminates&&!turns
  if(turns&&terminates)north=!north
  const heading=unloading?'Last stop':boardHeading(id,routes,north)
  const via=routes.length>1&&reversedM.has(id)&&id!=='M18'?'Broadway Local':corridor(id,routes,north)
  const ends=routes.map(route=>atEnd(id,route,north)?'Last stop':destination(id,route,north))
  const alternateA=!north&&routes.includes('A')&&atlasRoutes.A.includes(id)&&atlasRoutes.A2.includes(id)
  return {id,routes,scheduled,north,heading,via,ends,unloading,alternateA}
}

export function platformPlan(id:string,north:boolean,active='',dir=1,boards?:BoardPair,platform?:PlatformKind,
                             firstRight?:boolean):AtlasPanelPlan{
  const stop=atlasStops[id]
  const inferred=sharedByDefault(id)?'shared':'side'
  const kind=platform??(boards?.[1]?'paired':inferred)
  const shared=kind==='shared'
  const island=shared||kind==='paired'
  const first=boards?.[0]||stop.routes.join('')
  const second=boards?.[1]||first
  const turns=stop.north==='Last Stop'||stop.south==='Last Stop'
  const separate=island&&(bulletsOf(first).includes(active)||bulletsOf(second).includes(active))
  // Mets–Willets Point has an independent Manhattan local platform.
  // The diamond belongs on the center track even from a 7X cab.
  const selected=separate||id==='702'?'':active
  const a=makeEdge(id,first,shared?false:north,selected,turns||first==='S')
  // The inner edge at Hoyt carries a G in the opposite timetable
  // direction. Its printed destinations, departures and choices all
  // consume this same edge.
  const across=shared?true:id==='A42'&&second==='G'?!north:north
  const z=island?makeEdge(id,second,across,selected,turns||second==='S'):undefined
  // The current 7X pattern calls on the local side through Woodside.
  // The center express track retains its permanent diamond signage.
  if(id==='712'&&a.routes[0]==='7'&&z?.routes[0]==='7X'){
    a.scheduled=['7','7X']
    z.scheduled=[]
  }
  if(z&&kind==='paired'&&['213','D04','D05','D07','D13','M11'].includes(id)){
    z.peak=true
    z.via=id==='M11'?'Broadway Express':id==='213'?'Bronx Express':'Concourse Express'
    a.via=id==='M11'?'Broadway Local':id==='213'?'Bronx Local':'Concourse Local'
  }
  const right=firstRight??(shared?dir>0:(dir<0)===north)
  const key=kind+'-'+[a,z].map(edge=>edge?(edge.scheduled??edge.routes).join('')+(edge.north?'n':'s'):'').join('-')+(kind!=='side'&&right?'-r':'')
  return {id,kind,key,firstRight:right,edges:[a,z]}
}

// A rush-hour sign may describe a second path for the same service.
// In this build each journey uses only one physical path. Do not offer
// that same run again on an adjacent track or forecast a second arrival.
export function regularRoutes(plan:AtlasPanelPlan,edge:AtlasEdge){
  return edge.scheduled??(edge.peak?edge.routes.filter(r=>!plan.edges[0].routes.includes(r)):edge.routes)
}

export function tripEnd(edge:AtlasEdge,route:string){
  const index=edge.routes.indexOf(route)
  return edge.ends[index<0?edge.routes.indexOf(route.replace(/X$/,'')):index]
}

// Printed service descriptions differ from a countdown clock's single
// trip destination. Keep regular branches, hours and part-time workings
// together under the corresponding bullet (MTA Sign Manual §3.2).
function serviceText(edge:AtlasEdge,route:string,end:string):[string,string]{
  const {id,north,routes,peak}=edge
  const {borough,line}=atlasStops[id]
  const to='To '+end
  if(end==='Last stop')return [end,'No boarding']
  const morning='AM rush hours only',afternoon='PM rush hours only'
  const rush=north?afternoon:morning
  const except='except late nights'
  const weekdays='weekdays only'
  const fVia='via 53 St weekdays|via 63 St other times'
  const nassauEnd=north&&routes.length===3?'To Jamaica Ctr':to
  switch(route){
    case '1':return north?['To 242 St','Van Cortlandt Park']:['To South Ferry','all times']
    case '2':{
      let note=north?'':'Brooklyn College'
      if(line==='Broadway - 7Av')note='Late nights local'
      if(routes.includes('5')&&(north?borough==='Bk':borough==='Bx'))note='via 7 Av Express'
      return [north?'To Wakefield–241 St':'To Flatbush Av',note]
    }
    case '3':{
      const late=line==='Lenox - White Plains Rd'||line==='Broadway - 7Av'&&(+id<128||id==='128'&&north)
      return [to,late?north?'':'Late nights to|34 St–Penn Station':except]
    }
    case '4':return [to,north?line==='Jerome Av'?'':'Late nights local':'Late nights local|to New Lots Av']
    case '5':{
      if(nereidBranch(id))return [north?'To Nereid Av':'To Flatbush Av',rush]
      if(peak)return [north?'To Dyre Av':'To Flatbush Av',rush]
      if(line==='Dyre Av')return north?['To Dyre Av','all times']:['To Flatbush Av','weekdays. Late nights|to E 180 St']
      if(north){
        if(+id>=214&&+id<=220)return ['To Dyre Av','except PM rush|and late nights']
        const note=line==='Nostrand'?'via Lex Av Express|weekdays only':weekdays
        return ['To Dyre Av',borough==='Bk'?note:toDyre]
      }
      if(borough==='Bk'||id==='420')return ['To Flatbush Av',weekdays]
      if(routes.includes('2'))return ['To Flatbush Av','via Lex Av Express|weekdays only']
      return ['To Flatbush Av',toBowlingGreen]
    }
    case '6':return [to,north&&+id>608?'or Parkchester':'']
    case '6X':case '7X':return [to,north?'weekday afternoons|and evenings':'weekday mornings']
    case '7':return [to,'all times']
    case 'A':{
      if(edge.alternateA)return ['To Far Rockaway','or Lefferts Blvd']
      if(rockawayPark(id))return [north?'To Inwood–207 St':'To Beach 116 St',north?morning:afternoon]
      if(!north)return lefferts(id)?[to,except]:['To Far Rockaway','Mott Av']
      return [to,edge.via.endsWith('Express')?'Late nights local':'']
    }
    case 'B':{
      if(!north||borough==='Bx'||id==='D12'||id==='D13')return [to,weekdays]
      return ['To 145 St','weekdays. Also to|Bedford Park Blvd']
    }
    case 'C':return [to,except]
    case 'D':{
      if(peak)return [north?to:'To Coney Island',rush]
      if(!north)return ['To Coney Island',line==='West End'?'Stillwell Av':'via West End']
      return [to,routes.includes('N')?'via 6 Av Express':'']
    }
    case 'E':return [to,routes.includes('F')?north?'via Archer Av':'via 8 Av Local':'']
    case 'F':{
      if(['F09','F11','F12','G21'].includes(id))return [north?to:'To Coney Island',weekdays]
      if(north)return [to,line!=='Queens Blvd'?fVia:routes.includes('E')?'via Hillside Av':'']
      if(line==='Queens Blvd')return ['To Coney Island',fVia]
      return ['To Coney Island','Stillwell Av']
    }
    case 'FX':return [north?to:'To Coney Island',north?morning:afternoon]
    case 'G':return [to,'all times']
    case 'J':{
      if(id==='M18'&&!north)return [to,'via Nassau St']
      return [nassauEnd,peak?north?'weekday afternoons|and evenings':'weekday mornings':'']
    }
    case 'Z':{
      if(id==='M18'&&!north)return [to,'via Nassau St|AM rush only']
      return [nassauEnd,north?'PM rush only|skip-stop':'AM rush only|skip-stop']
    }
    case 'M':{
      // An M toward Forest Hills runs opposite the Jamaica-bound J/Z.
      if(routeNorth(id,route,north)){
        if(line==='Myrtle Av'||reversedM.has(id)&&id!=='M18')return ['To Forest Hills','weekdays. Wknds|to Essex St']
        if(id==='M18')return ['To Forest Hills','via 6 Av|weekdays only']
        return ['To Forest Hills',line==='6th Av - Culver'?'71 Av via 63 St|weekdays only':'71 Av|weekdays only']
      }
      if(id==='M11')return ['To Metropolitan Av','all times']
      return ['To Metropolitan Av',line==='Myrtle Av'?'Middle Village':reversedM.has(id)?except:'Middle Village|weekdays only']
    }
    case 'N':{
      if(north)return borough==='Q'?['To Ditmars Blvd','all times']:['To Astoria',routes.includes('D')?'Ditmars Blvd|via Broadway':'Ditmars Blvd']
      return ['To Coney Island',line==='Sea Beach'?'Stillwell Av':'via Sea Beach']
    }
    case 'Q':return north?[to,'']:['To Coney Island',line==='Broadway - Brighton'?'Stillwell Av':'via Brighton|Late nights local']
    case 'R':{
      if(north)return borough==='Bk'?['To Forest Hills–71 Av','Late nights to|Whitehall St']:['To Forest Hills','71 Av|except late nights']
      return [to,borough==='Bk'||id==='R27'?'all times':except]
    }
    case 'W':return north&&borough==='M'?['To Astoria','Ditmars Blvd|weekdays only']:[north?'To Ditmars Blvd':to,weekdays]
    case 'S':if(shuttle(id)==='SR')return [north?to:'To Beach 116 St',north?'all times':'Rockaway Park|all times']
  }
  return [to,'']
}

function direction(edge:AtlasEdge){
  const {id,heading,via,north}=edge
  const title=heading.replace(' & ',' &|')
  if(id==='M18'&&!north)return title
  if(via.startsWith('Central Pk West ')){
    const service=via.split(' ').at(-1)
    return (north?'Uptown & The Bronx|via Central Pk West':'Downtown via|Central Pk West')+'|'+service
  }
  if(via==='Astoria')return north?'Astoria':'Manhattan &|Brooklyn via|Broadway'
  if(heading==='Flushing')return via.replace(' ','|')
  if(atlasStops[id].line==='Rockaway')return id==='H04'&&north?'Manhattan|via Fulton St':title
  return title+'|'+via
}

export function edgeBoard(edge:AtlasEdge):ServiceBoard{
  const {id,north}=edge
  const routes=edge.routes.join('')
  if(edge.unloading)return {via:'Last stop',routes,lines:edge.routes.map(()=>'No boarding').join('|')}
  if(+id>=621&&+id<=640&&(routes==='6'||routes==='45'))return lexingtonBoard(id,north,routes==='6')
  if(routes==='S'){
    const via=edge.via.replace(' Shuttle','|Shuttle')
    // Park Place has one reversible track serving both directions.
    const to=id==='S03'?'To Franklin Av|or Prospect Park':'To '+edge.ends[0]
    return {via,routes,lines:to+(shuttle(id)==='S'?'|except late nights':'|all times')}
  }
  // Long, two-block blades in the Second Avenue caverns. The trunk
  // and late-night service sit beside the bullet on the downtown side.
  if(routes==='Q'&&!north&&atlasStops[id].line==='Second Av')
    return {layout:'second-avenue',via:'Downtown &|Brooklyn',routes,lines:'Broadway Express|To Coney Island–Stillwell Avenue|Late Nights Broadway Local'}
  if(routes==='SIR')return {via:'Staten Island|Railway',routes,lines:'To '+edge.ends[0]}
  if(routes==='L')return north?{via:'Manhattan|14 St Local',routes,lines:'To 8 Avenue,|Manhattan|all times'}:
    {via:'Canarsie',routes,lines:'To Rockaway Pkwy|Canarsie|all times'}
  const text=edge.routes.map((route,i)=>serviceText(edge,route,edge.ends[i]))
  const lines=text.map(([to])=>to).join('|')
  const notes=text.map(([,note])=>note)
  return {via:direction(edge),routes,lines,...(notes.some(Boolean)?{notes}:{})}
}

export function displayedRoutes(plan:AtlasPanelPlan){
  const edges=plan.edges.flatMap(e=>e?.scheduled??e?.routes??[])
  return [...new Set(edges)]
}
export function exitLinks(plan:AtlasPanelPlan){
  const {id}=plan
  const served=displayedRoutes(plan).map(r=>r.replace(/X$/,''))
  const stop=atlasStops[id]
  const routes=atlasComplexes[stop.complexId].stops.flatMap(key=>atlasStops[key].routes)
  return [...new Set(routes.filter(route=>!served.includes(route)))].join('')
}

// A regular stair may connect other floors of the same station. A route
// in a separate station of the complex gets its own signed passage.
export function stairLinks(plan:AtlasPanelPlan){
  const served=displayedRoutes(plan).map(r=>r.replace(/X$/,''))
  return atlasStops[plan.id].routes.filter(route=>!served.includes(route)).join('')
}
