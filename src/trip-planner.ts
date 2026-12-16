import {hasCityHallLoop,home,terminal,type Dir,type Journey,type Line,type Network,type Point,type Stop} from './lines.ts'
import paths from './data/nyc-paths.json' with {type:'json'}
import directory from './planner-data.ts'
import {displayCode} from './identity.ts'
import {selectStock} from './rolling-stock.ts'
import type {Service} from './nyc-services.ts'

export function nycNetwork():Network{
  const net:Network={}
  for(const line of structuredClone(directory.lines)){
    const route=line.code.slice(3) as keyof typeof paths
    net[line.code]={...line,path:paths[route].path as Point[]}
  }
  return net
}

export const complex=(stop:Stop)=>directory.stations[stop.code].complex
export const stationSign=(stop:Stop)=>directory.stations[stop.code].sign
const boroughs:Record<string,string>={M:'Manhattan',Bk:'Brooklyn',Bx:'The Bronx',Q:'Queens',SI:'Staten Island'}
export const borough=(stop:Stop)=>boroughs[directory.stations[stop.code].borough]
export type Call={line:Line;index:number}
export type Family=keyof typeof alternatives
const alternatives={6:['6','6X'],7:['7','7X'],A:['A','A2'],F:['F','FX'],S:['S','SF','SR']}
export const family=(line:Line)=>displayCode(line.code).replace(/X$/,'')
export const variants=(line:Line)=>alternatives[family(line) as Family]
export const lineGrid=['1','2','3','4','5','6','7','S','A','C','E','B','D','F','M','G','J','Z','L','N','Q','R','W','SIR']

// Keep calls distinct on the two A branches and on every shuttle, even
// when the public route discs are identical.
export function uniqueLines(calls:Call[]){
  const seen=new Set<string>()
  return calls.filter(({line})=>{
    const label=displayCode(line.code)
    if(seen.has(label))return false
    seen.add(label)
    return true
  })
}

export function canBoard(line:Line,start:number,dir:Dir){
  return start!==terminal(line,dir)&&!(dir>0&&line.stops[start].code==='H01')
}
export function departure(line:Line,start:number,dir:Dir):Journey{
  return {line,start,dir:canBoard(line,start,dir)?dir:dir===1?-1:1}
}
export function cityHallTrip(line:Line):Journey{
  if(!hasCityHallLoop(line))throw new RangeError('Old City Hall requires a downtown 6')
  return {line,start:line.stops.length-1,dir:1,cityHall:true}
}

// Choose the platform and direction shown in each view. Keep the planner's
// line objects so a change of rolling stock still applies to these trips.
export type FeaturedStation={trip:Journey;caption:string}
export function featuredStations(net:Network):FeaturedStation[]{
  function at(route:Service,id:string,dir:Dir,caption:string){
    const line=net['NYC'+route],start=line.stops.findIndex(s=>s.code===id)
    return {trip:departure(line,start,dir),caption}
  }
  return [
    at('7','718',-1,'Flushing-bound on the upper deck'),
    {trip:cityHallTrip(net.NYC6),caption:'Ride through from Brooklyn Bridge'},
    at('Q','D43',-1,'Past the Wonder Wheel'),
    at('A','H04',-1,'Across Jamaica Bay'),
    at('6','635',1,'Curved platforms under the gallery'),
    at('4','414',1,'A view of the stadium gates'),
    at('J','M16',1,'Over the Williamsburg Bridge'),
    at('6','636',1,'Tile mosaics and green columns'),
    at('1','116',1,'Above Broadway in Manhattanville')
  ]
}
export function directionName(line:Line,start:number,dir:Dir){
  return directory.headings[line.code][start][dir<0?1:0]
}
export function itinerary({line,start,dir}:Journey){
  const calls:Call[]=[]
  for(let index=start;index>=0&&index<line.stops.length;index+=dir){
    if(dir<0||line.stops[index].code!=='H01')calls.push({line,index})
  }
  return calls
}
export function changeLine(plan:Journey|undefined,line:Line){
  if(!plan)return home(line)
  if(plan.cityHall&&hasCityHallLoop(line))return cityHallTrip(line)
  const at=complex(plan.line.stops[plan.start])
  const index=line.stops.findIndex(s=>complex(s)===at)
  return departure(line,index<0?line.home:index,plan.dir)
}
export function initialTrip(net:Network,query:string):Journey|undefined{
  const params=new URLSearchParams(query)
  const id=params.get('station')?.toUpperCase()??''
  const entry=directory.stations[id]
  const selected=net['NYC'+params.get('line')?.toUpperCase()]
  // An unlinked visit opens the network, with no preferred line or station.
  if(!selected&&!entry)return
  const line=selected??net['NYC'+entry.service]
  const stock=params.get('stock')
  if(stock)selectStock(net,line,stock.toUpperCase())
  const dir=params.get('dir')==='-1'?-1:1
  const start=line.stops.findIndex(s=>s.code===id)
  if(id==='640'&&hasCityHallLoop(line)&&params.get('loop')==='1')return cityHallTrip(line)
  if(start>=0)return departure(line,start,dir)
  if(selected&&entry){
    const linked=line.stops.findIndex(s=>complex(s)===entry.complex)
    if(linked>=0)return departure(line,linked,dir)
  }
  return dir===1?home(line):departure(line,line.home,dir)
}

const normalize=(s:string)=>s.normalize('NFKC').toLowerCase()
  .replace(/(\d+)(st|nd|rd|th)\b/g,'$1').replace(/\bstreets?\b/g,'st').replace(/\bavenues?\b|\bave\b/g,'av')
  .replace(/\bsquare\b/g,'sq').replace(/\bboulevard\b/g,'blvd').replace(/\bparkway\b/g,'pkwy')
  .replace(/\bplace\b/g,'pl').replace(/\broad\b/g,'rd').replace(/\bcenter\b/g,'ctr')
  .replace(/\bstation$/,'').replace(/[\s.,/–—’'()-]/g,'')

// The closed platform is a special ride, never a result in the normal
// boarding directory. Let the active City Hall station keep precedence.
export function cityHallSearch(query:string){
  const q=normalize(query)
  if(q.length<3)return false
  if('oldcityhallloop'.startsWith(q)||'oldcityhallstation'.startsWith(q)||
    '6loop'.startsWith(q)||'loop'.startsWith(q)||q==='cityhallloop')return 'first'
  return 'cityhallloop'.startsWith(q)&&q.startsWith('cityh')?'also':false
}

type StationSearch={call:Call;id:string;code:string;terms:string[];area:string}
type Index={byComplex:Map<string,Call[]>;stations:StationSearch[];lines:{line:Line;terms:string[]}[]}
const indexes=new WeakMap<Network,Index>()

// Index each physical platform group once. Ranking a query should never
// walk the network again for each matching station.
function indexFor(net:Network){
  const found=indexes.get(net)
  if(found)return found
  const byComplex=new Map<string,Call[]>(),stations:StationSearch[]=[],seen=new Set<string>()
  const lines=Object.values(net).map(line=>{
    line.stops.forEach((stop,index)=>{
      const id=complex(stop),call={line,index}
      let calls=byComplex.get(id)
      if(!calls)byComplex.set(id,calls=[])
      calls.push(call)
      if(seen.has(stop.code))return
      seen.add(stop.code)
      const sign=stationSign(stop)
      const terms=[stop.name,stop.en]
      if(stop.code==='G05')terms.push('Jamaica Center–Parsons/Archer','Parsons Blvd & Archer Av')
      if(sign)terms.push(sign.join(' ').replaceAll('|',' '),sign[1].replaceAll('|',' ')+' '+sign[0])
      stations.push({call,id,code:stop.code.toLowerCase(),terms:[...new Set(terms.map(normalize))],area:normalize(borough(stop))})
    })
    return {line,terms:[line.code.slice(3),displayCode(line.code),line.en,line.name].map(normalize)}
  })
  const result={byComplex,stations,lines}
  indexes.set(net,result)
  return result
}

export function callsAt(net:Network,stop:Stop):Call[]{
  return indexFor(net).byComplex.get(complex(stop))??[]
}

function score(terms:string[],q:string){
  let best=0
  for(const text of terms){
    if(text===q)return 4
    if(text.startsWith(q)&&!(/\d$/.test(q)&&/\d/.test(text[q.length])))best=3
    else if(text.includes(q))best=Math.max(best,2)
  }
  return best
}
export function findTrips(net:Network,current:Line|undefined,query:string){
  const q=normalize(query),index=indexFor(net)
  if(!q)return {stations:[],lines:[],linesFirst:false}
  const lines=index.lines.map(({line,terms})=>({line,rank:score([...terms,line.model.toLowerCase()],q)}))
    .filter(r=>r.rank>0).sort((a,b)=>b.rank-a.rank).map(r=>r.line)
  const groups=new Map<string,{call:Call;rank:number}>()
  for(const item of index.stations){
    const rank=q===item.code?5:score(item.terms,q)||(item.area.startsWith(q)?1:0)
    if(!rank)continue
    const {id,code}=item,calls=index.byComplex.get(id)!
    const call=calls.find(c=>c.line===current&&c.line.stops[c.index].code.toLowerCase()===code)??item.call
    const priority=rank*2+Number(call.line===current)
    if(priority>(groups.get(id)?.rank??0))groups.set(id,{call,rank:priority})
  }
  const stations=[...groups.values()].sort((a,b)=>b.rank-a.rank).map(r=>r.call)
  const linesFirst=lines.length>0&&(!stations.length||lines[0].code.slice(3).toLowerCase()===q||q===lines[0].model.toLowerCase())
  return {stations,lines,linesFirst}
}
