// Model distances and tangents, in southbound (eastbound L) order.
// Traced against May 2026 MTA DOS Track LRS geometry in NY Long Island
// State Plane feet. Project the platform centres, not the street stairs.
// See docs/nyc-stations/Manhattan.md for source tracks and simplifications.
import {nDisplacement} from './nyc-trackwork.ts'
import {mix,type Dir,type Point} from './lines.ts'

export type Service='6'|'4'|'L'|'N'|'R'
type Mark=[id:string,metres:number,level:number]
type Tangent=[metres:number,bearing:number]
const lexNorth:Mark[]=[['629',-1430,-7],['630',-742,-7.6]]
const lex:Mark[]=[
  ['631',0,-8],['632',808,0],['633',1162,1.4],['634',1556,1],
  ['635',2210,-3],['636',2838,0],['637',3376,-1.1],['638',3834,0],
  ['639',4266,-.6],['640',5010,-2]
]
const broadwayNorth:Mark[]=[
  ['R11',-3218,-14.3],['R13',-2642,-10.1],['R14',-1810,-2.4],
  ['R15',-1204,-1.7],['R16',-578,-8.8]
]
const trunk:Mark[]=[
  ['R17',0,0],['R18',458,.3],['R19',926,.2],['R20',1554,-1],
  ['R21',2188,0],['R22',2980,-1]
]
const canarsie:Mark[]=[['L02',0,-1.6],['L03',584,0],['L05',1030,1.5]]
const williamsburg:Mark[]=[['L06',1464,-1],['L08',4054,-5.8],['L10',4740,-2]]
const broadway:Tangent[]=[
  [-3342,299.2],[-3124,299.1],[-3102,296.1],[-3066,296],[-3016,300],[-2812,300],
  [-2791,296],[-2771,286],[-2756,279],[-2531,278.9],[-2516,284],[-2490,300.8],
  [-2476,303.9],[-2428,304.1],[-2370,309.5],[-2258,309.5],[-2212,307.8],[-2188,301.3],
  [-2176,295.8],[-2110,246.3],[-2068,218.4],[-2054,212.5],[-2038,209.3],[-1980,209.3],
  [-1958,215.1],[-1942,215.1],[-1912,209.2],[-1728,208.6],[-1706,204.7],[-1670,204.7],
  [-1648,208.4],[-1608,209.1],[-1104,209.1],[-1082,207.6],[-1040,207.6],[-1016,205.2],
  [-974,205.2],[-952,202.6],[-914,202.6],[-890,199.5],[-822,199.5],[-800,196.1],[-768,196.1],
  [-748,194.7],[-714,198.4],[-700,198.4],[-676,193.8],[-508,193.6],[-484,189.6],[-440,189.6],
  [-418,192.6],[-356,192.6],[-336,190.1],[-308,190],[-286,188.1],[-150,188.3],[-126,192.1],
  [-84,192.1],[-60,188.1],
  [0,188],[710,188],[819,184],[852,185.6],[1010,185.6],[1100,191.6],[1220,191.6],
  [1310,189.4],[1955,189.4],[1978,193.2],[2004,201.3],[2031,210.2],[2054,212.7],[3168,212.7]
]
// Keep the two directional Union profiles independently fitted to the
// curved platform lips and moving plate banks, centred 96 m apart.
const south:Tangent[]=[
  [-165,210],[-46,210],[-28,200],[-10,189],[9,183],[25,176],[46,173],
  [73,164],[92,169],[128,180],[164,184],[250,190]
]
const north:Tangent[]=[
  [-190,210],[-145,201],[-120,187],[-80,174],[-40,174],[0,175],[40,179],[80,187],[150,189]
]
function headings(route:Service,dir:Dir,union:number):Tangent[]{
  if(route==='L')return [[-646,118.7],[652,118.95],[685,117.3],[763,117.3],[787,119.1],
    [1697,119.1],[1721,120.3],[1825,120.3],[1849,118.6],[2213,118.6],[2235,120.6],
    [2281,120.6],[2305,125],[2385,125],[2407,129.3],[4143,129.4],[4165,127.1],
    [4207,127.1],[4231,129.4],[4567,129.4],[4589,125.1],[4615,114.8],[4631,106],
    [4659,94.5],[4683,89.9],[4753,89.9],[4775,86.9],[4817,86.9],[4841,84]]
  if(route==='N')return [...broadway,[3540,212.8],[3560,211],[3590,195],[3610,177],[3630,157],[3658,135],[3667,133.5]]
  if(route==='R')return broadway
  return [
    [-1554,207.4],[-1466,209.1],[-400,209.1],[-378,211.8],[-318,211.8],[-296,208.9],
    [-154,208.8],[-139,214.8],[-125,222.5],[-111,234.7],[-98,248.1],[-91,253.5],[-83,255.8],
    [0,255.6],[80,255.6],[106,240],[132,222],[163,209],[271,209],[296,204],[355,204],[388,209],
    [1880,209],...(dir>0?south:north).map(([d,h]):Tangent=>[union+d,h]),
    [2615,190.4],[2662,194.4],[2692,200.2],[2720,206.1],[2750,212.5],[2779,218.2],
    [2822,221.2],[2866,217],[2908,212.8],[3160,212.8],[3250,208.2],[3330,208.2],
    [3370,212.1],[3600,212.1],[3644,206.1],[3676,200.3],[3710,194.7],
    [3744,194.7],[3770,201],[3795,207.5],[3832,213.4],[4050,213.4],[4120,214.5],
    [4605,214.5],[4640,211.3],[4660,204.8],[4678,197.7],[4700,191.3],[4800,191.3],
    [4848,197.4],[4880,205],[4910,209.8],[4950,215.4],[4994,219.2],[5040,222.2]
  ]
}

export const runs={
  '6':{stock:'Mb',title:'Lexington Av Local'},
  '4':{stock:'N',title:'Lexington Av Express'},
  N:{stock:'R46',title:'Broadway Express'},
  R:{stock:'R',title:'Broadway Local'},
  L:{stock:'I',title:'14 St–Canarsie Local'}
}

// Keep service calls distinct from local platforms alongside a through
// express. The short 6 preview is a section of the same full alignment.
export function alignmentMarks(route:Service,full:boolean):Mark[]{
  return route==='6'?(full?[...lexNorth,...lex]:lex.slice(3,6)):
    route==='4'?(full?[['629',-1430,-22.3],...lex]:lex):
    route==='L'?(full?[['L01',-560,-6],...canarsie,...williamsburg]:canarsie):
    [...(full?broadwayNorth:[]),...trunk,route==='N'?['Q01',3778,-10]:['R23',3612,-4]]
}
export function alignment(route:Service,dir:Dir,full:boolean,stagger:(id:string)=>number,change=route==='N'){
  const marks=alignmentMarks(route,full)
  const points=marks.map(([id,metres,level])=>({
    id,metres:metres+(dir<0?stagger(id):0),level,
    passing:route==='4'?!['629','631','635','640'].includes(id):route==='N'&&['R18','R19','R21','R22'].includes(id)
  }))
  if(dir<0)points.reverse()
  const start=points[0].metres,total=Math.abs(points.at(-1)!.metres-start)
  const sites=points.map(p=>({...p,d:dir*(p.metres-start)}))
  const union=sites.find(s=>['635','R20','L03'].includes(s.id))!
  const bearings=headings(route,dir,union.metres)
  const trackPath:Point[]=[]
  let x=0,z=0,i=0
  // Integrate at the same interval as Course. Include the full terminal
  // platform and the curves beyond the stop so the cab sees a true exit.
  for(let d=-200;d<=total+200;d+=2){
    const along=start+dir*(d+1)
    while(i+1<bearings.length&&bearings[i+1][0]<along)i++
    while(i>0&&bearings[i][0]>along)i--
    const a=bearings[i],b=bearings[i+1]
    const angle=b?mix(a[1],b[1],Math.max(0,(along-a[0])/(b[0]-a[0]))):a[1]
    const step=change?nDisplacement(along+dir)-nDisplacement(along-dir):0
    const theta=angle*Math.PI/180-Math.atan(step*.5)
    trackPath.push([x,z,d])
    x+=dir*2*Math.sin(theta);z-=dir*2*Math.cos(theta)
  }
  const [x0,z0]=trackPath[100]
  for(const point of trackPath){point[0]-=x0;point[1]-=z0}
  const path=trackPath.slice(100,101+total/2)
  return {path,trackPath,sites,union,total}
}
