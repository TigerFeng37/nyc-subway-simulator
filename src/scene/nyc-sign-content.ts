// These are physical platform records, not the player's itinerary. The two
// Canal St Broadway stations and the three Union Sq levels share complexes
// but have different services on their boarding edges.
import {atlasStops} from '../nyc-atlas.ts'
import {networkData,platformPlan,edgeBoard,lexingtonBoard,sharedByDefault,type SignRecord,type ServiceBoard} from './nyc-sign-atlas.ts'

const union={wall:'14 Street–Union Square',column:'14|Street',alternate:'Union|Square'}
const canal={wall:'Canal Street',column:'Canal|Street'}
const tailored:Record<string,SignRecord>={
  '629':{wall:'59 Street',column:'59|',street:'59 Street|Lexington Av',transfer:'NRW',clocks:[-47,39]},
  '630':{wall:'51 Street',column:'51|',street:'51 St|Lexington Av',transfer:'EF',clocks:[-42,34]},
  '631':{wall:'Grand Central–42 St',column:'42',street:'42 Street|Grand Central',transfer:'7S',clocks:[-56,0,52]},
  '632':{wall:'33 Street',column:'33|Street',street:'33 Street|Park Avenue',clocks:[-40,32]},
  '633':{wall:'28 Street',column:'28',street:'28 Street|Park Av South',clocks:[-39,34]},
  '634':{wall:'23 St - Baruch College',column:'23',street:'23 Street|Park Av South',clocks:[-46,30]},
  '635':{...union,street:'14 Street|Union Square',transfer:'LNQRW',clocks:[-44,10,63]},
  '636':{wall:'Astor Place',column:'Astor|Place',alternate:'Cooper|Union',street:'Astor Place|Lafayette St',clocks:[-41,35]},
  '637':{wall:'Bleecker Street',column:'Bleecker|Street',street:'Bleecker St|Lafayette St',transfer:'BDFM',clocks:[-48,29]},
  '638':{wall:'Spring Street',column:'Spring|Street',street:'Spring Street|Lafayette St',clocks:[-34,39]},
  '639':{...canal,street:'Canal Street|Lafayette St',transfer:'NQRWJZ',clocks:[-38,33]},
  '640':{wall:'Brooklyn Bridge–City Hall',column:'Brooklyn|Bridge',alternate:'City|Hall',street:'Brooklyn Bridge|City Hall',transfer:'JZ',clocks:[-54,4,59]},
  L01:{wall:'8 Avenue',column:'8 Av|',street:'14 Street|8 Avenue',transfer:'ACE',clocks:[-44,-5,37]},
  L02:{wall:'6 Avenue',column:'6|Avenue',street:'14 Street|6 Avenue',transfer:'FM123',clocks:[-37,33]},
  L03:{...union,street:'14 Street|Broadway|Union Sq',transfer:'NQRW456',clocks:[-26,25]},
  L05:{wall:'3 Avenue',column:'3|Avenue',street:'3 Avenue|East 14 Street',clocks:[-37,39]},
  L06:{wall:'1 Avenue',column:'1|Avenue',street:'14 Street|1 Avenue',clocks:[-40,34]},
  L08:{wall:'Bedford Avenue',column:'Bedford|Avenue',street:'Bedford Avenue &|North 7 Street',clocks:[-38,29]},
  L10:{wall:'Lorimer Street',column:'Lorimer|Street',street:'Union Av|Metropolitan Av',transfer:'G',clocks:[-42,31]},
  R11:{wall:'Lexington Av–59 St',column:'Lex Av|59 St',street:'Lexington Av|59 & 60 Sts',transfer:'456',clocks:[-53,6,53]},
  R13:{wall:'5 Avenue–59 St',column:'5|Avenue',street:'5 Av & 60 St|Central Park',clocks:[-44,34]},
  R14:{wall:'57 Street–7 Avenue',column:'57|Street',street:'57 Street|7 Avenue',clocks:[-53,-4,48]},
  R15:{wall:'49 Street',column:'49|Street',street:'49 Street|7 Avenue',clocks:[-43,38]},
  R16:{wall:'Times Square–42 St',column:'42|Street',alternate:'Times|Square',street:'42 Street|Times Sq',transfer:'ACES1237',clocks:[-53,9,58]},
  R17:{wall:'34 Street–Herald Square',column:'34|Street',alternate:'Herald|Square',street:'34 Street|Herald Square',transfer:'BDFM',clocks:[-56,5,46]},
  R18:{wall:'28 Street',column:'28|Street',street:'28 Street|Broadway',clocks:[-37,36]},
  R19:{wall:'23 Street',column:'23|Street',street:'23 Street|Broadway',clocks:[-42,40]},
  R20:{...union,street:'14 Street|Broadway|Union Sq',transfer:'L456',clocks:[-46,2,66]},
  R21:{wall:'8 Street–NYU',column:'8|Street',street:'8 Street|Broadway',clocks:[-39,36]},
  R22:{wall:'Prince Street',column:'Prince|Street',street:'Prince Street|Broadway',clocks:[-42,39]},
  R23:{...canal,street:'Canal Street|Broadway',transfer:'NQJZ6',clocks:[-48,41]},
  Q01:{...canal,street:'Canal Street|Broadway',transfer:'RWJZ6',clocks:[-55,45]}
}

export const signData:Record<string,SignRecord>={...networkData,...tailored}
export const bespoke=(id:string)=>Object.hasOwn(tailored,id)

export const destinations:Record<string,[string,string]>={
  '4':['Utica Av','Woodlawn'],'5':['Flatbush Av','Eastchester–Dyre Av'],
  '6':['Brooklyn Bridge','Pelham Bay Park'],L:['Canarsie–Rockaway Pkwy','8 Av'],
  N:['Coney Island–Stillwell Av','Astoria–Ditmars Blvd'],Q:['Coney Island–Stillwell Av','96 St–2 Av'],
  R:['Bay Ridge–95 St','Forest Hills–71 Av'],W:['Whitehall St','Astoria–Ditmars Blvd']
}

// Step-free access is platform-specific. Of the three Union Square records
// only Broadway and the L have step-free boarding. At Canal only the 6 does.
export function stepFree(id:string,uptown:boolean){
  const ada=atlasStops[id].ada
  return uptown?ada.north:ada.south
}

// Route bullets in left/right pairs on an island belong to distinct tracks.
// On the Canarsie and Lexington Av/59 St BMT islands, the first board
// denotes the eastbound and southbound boarding edge respectively.
export type {ServiceBoard}
export type PlatformLevel='upper'|'lower'
export const sharedIsland=(id:string)=>bespoke(id)?['L01','L02','L03','L08','R11'].includes(id):sharedByDefault(id)
export function serviceInfo(id:string,uptown:boolean,level?:PlatformLevel):[ServiceBoard,ServiceBoard?]{
  if(!bespoke(id)){
    const [a,z]=platformPlan(id,uptown).edges
    return [edgeBoard(a),z&&edgeBoard(z)]
  }
  if(id.startsWith('6')){
    const local=lexingtonBoard(id,uptown,true),express=lexingtonBoard(id,uptown,false)
    if(id==='629'&&level)return [level==='upper'?local:express]
    return ['629','631','635','640'].includes(id)?[local,express]:[local]
  }
  if(id.startsWith('L')){
    const bk=id==='L08'||id==='L10'
    const east={via:bk?'Canarsie':id==='L06'?'Brooklyn':'East Side &|Brooklyn',
      routes:'L',lines:'To Rockaway Pkwy|Canarsie|all times'}
    const west={via:bk?'Manhattan|14 St Local':'West Side',routes:'L',lines:bk?'To 8 Avenue,|Manhattan|all times':'To 8 Avenue|all times'}
    if(id==='L01')return [east,east]
    return sharedIsland(id)?[east,west]:[uptown?west:east]
  }
  // On weekdays the N crosses between Times Sq and Herald Sq. At 49 St,
  // 57 St and Times Sq it uses the same boarding edge as the R and W.
  if(['R11','R13','R14','R15','R16'].includes(id)){
    const north={via:id==='R11'||id==='R13'?'Queens':'Uptown &|Queens via|Broadway',routes:'NRW',
      lines:'To Astoria|To Forest Hills|To Astoria',
      notes:['Ditmars Blvd','71 Av except|late nights','Ditmars Blvd|weekdays only']}
    const south={via:'Downtown &|Brooklyn via|Broadway',routes:'NRW',
      lines:'To Coney Island|To Bay Ridge|To Whitehall St',
      notes:['via Bridge except|late nights','95 St except|late nights','weekdays only']}
    if(id==='R11')return [south,north]
    const along=uptown?north:south
    if(id==='R13'||id==='R15')return [along]
    return [along,uptown?
      {via:'Uptown via|2 Avenue',routes:'Q',lines:'To 96 St–2 Av|via Lexington Av–63 St'}:
      {via:'Downtown &|Brooklyn via|Bway Express',routes:'Q',lines:'To Coney Island|via Brighton|Late nights local'}]
  }
  const local=uptown?
    {via:'Uptown &|Queens via|Broadway Local',routes:'RW',lines:'To Forest Hills|To Astoria',
      notes:['71 Av|except late nights','Ditmars Blvd|weekdays only']}:
    {via:'Downtown &|Brooklyn via|Broadway Local',routes:'RW',lines:'To Bay Ridge–95 St|To Whitehall St',
      notes:['except late nights','weekdays only']}
  const express=uptown?
    {via:'Uptown &|Queens via|Bway Express',routes:'NQ',lines:'To Astoria|To 96 St–2 Av',
      notes:['Ditmars Blvd|express weekdays','Late nights local']}:
    {via:'Downtown &|Brooklyn via|Bway Express',routes:'NQ',lines:'To Coney Island|To Coney Island',
      notes:['via Sea Beach','via Brighton']}
  if(id==='Q01')return [express]
  if(id==='R17'||id==='R20')return [local,express]
  return [local]
}
