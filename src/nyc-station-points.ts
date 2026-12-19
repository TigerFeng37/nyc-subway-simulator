// Fixed switches visible from a station, including the diagonals used
// by scheduled trains. See docs/nyc-stations/Track-Map.md.
import type {Course} from './course.ts'
import {physicalNorth} from './nyc-decks.ts'
import {section} from './union.ts'
import {brightonLocal} from './nyc-crossovers.ts'
import {prospectLead} from './nyc-brighton.ts'
import {queensPoints} from './nyc-queens-points.ts'
import {westEndPoints} from './nyc-west-end.ts'
import {brooklynPoints} from './nyc-brooklyn-points.ts'
import {canalLead} from './nyc-fulton-leads.ts'
import {libertyPoints} from './nyc-liberty.ts'
import {rockawayPoints} from './nyc-rockaway-junction.ts'
import {jacksonPoints,willetsPoints} from './nyc-willets-points.ts'
import {huntersPoints} from './nyc-hunters-point.ts'
import {jamaicaPoints} from './nyc-jamaica-line.ts'
import {heraldPoints} from './nyc-herald-points.ts'
import {washingtonPoints} from './nyc-fort-washington.ts'
import {inwoodPoints} from './nyc-inwood-yard.ts'
import {harlemPoints} from './nyc-ind-harlem-rails.ts'
import {dyckmanPoints} from './nyc-ind-inwood.ts'
import {westSidePoints} from './nyc-broadway-yard.ts'
import {jeromePoints} from './nyc-jerome-yard.ts'
import {pelhamPoints} from './nyc-pelham-rail.ts'
import {bedfordPoints} from './nyc-bedford-park.ts'
import {whitePlainsPoints} from './nyc-white-plains.ts'
import {wakefieldPoints} from './nyc-wakefield.ts'
import {whitehallPoints} from './nyc-whitehall.ts'
import {ayThroat} from './nyc-canarsie-yard.ts'

// Pair zero starts at the west (diagram left) edge looking north. The
// single variant names the destination road when moving away from the
// platform. Measure from the end of the entire box unless a lead shares
// a midpoint-based distance with a route that actually takes it.
export type PointPlan={
  id:string;end:1|-1;pair:number;near:number;far:number;single?:'west'|'east'
  midpoint?:boolean;running?:string;runningDir?:1|-1;roads?:number
}
export type StationPoint=PointPlan & {a:number;z:number;i:number;j:number}
const eightLead:PointPlan={id:'N02',end:1,pair:1,near:218,far:288,single:'west'}
const kingsLead:PointPlan={id:'N08',end:1,pair:1,near:134,far:178,single:'east'}
const plans:PointPlan[]=[
  ayThroat,
  // S223 connects G and T on both levels under 63 Street. The C555
  // and C556 diagonals span the full island width south of 72 Street.
  {id:'B08',end:-1,pair:0,midpoint:true,near:327.9,far:372},
  {id:'Q03',end:-1,pair:0,midpoint:true,near:95.77,far:173.4},
  // S406 has its own east-side siding (see nyc-sidings). Immediately
  // beyond closed 18 St only the N406 133/135 scissors are still in use.
  {id:'635',end:1,pair:0,near:116.99,far:153.08},
  // Q123 / Q125 in the road west of 3 Av, 325.5 m from the L island.
  {id:'L05',end:1,pair:0,midpoint:true,near:108.78,far:132.7},
  // MTA DOS IRT-E-541/543 west of Utica, E-507/509 east. Each
  // directional pair has its own scissors, shared by the 3 and 4.
  {id:'250',end:1,pair:0,midpoint:true,near:116.1,far:161.9},
  {id:'250',end:-1,pair:0,midpoint:true,near:113.18,far:199.72},
  ...brooklynPoints,
  {id:'A34',end:1,pair:2,...canalLead},
  {id:'A34',end:-1,pair:0,...canalLead},
  ...libertyPoints,
  ...rockawayPoints,
  ...westEndPoints,
  ...queensPoints,
  ...willetsPoints,
  ...jacksonPoints,
  huntersPoints,
  ...jamaicaPoints,
  ...heraldPoints,
  {id:'244',end:-1,pair:0,midpoint:true,near:98.17,far:122.75},
  ...westSidePoints,
  ...inwoodPoints,
  ...dyckmanPoints,
  ...harlemPoints,
  // Columbus Circle north throat. A1 towards A3, the A4/A2 scissors,
  // then the express-to-express lead and A3 back out to A1.
  {id:'A24',end:1,pair:0,midpoint:true,near:113.09,far:159.94,single:'east'},
  {id:'A24',end:1,pair:2,midpoint:true,near:117.565,far:155.08},
  {id:'A24',end:1,pair:1,midpoint:true,near:183.87,far:218.57,single:'west'},
  {id:'A24',end:1,pair:0,midpoint:true,near:241.76,far:262.29,single:'west'},
  // S146, the 855 / 857 scissors just past the southern escalators.
  {id:'A06',pair:0,midpoint:true,end:-1,near:135.045,far:160.555},
  ...washingtonPoints,
  ...jeromePoints,
  ...pelhamPoints,
  ...bedfordPoints,
  ...whitePlainsPoints,
  ...wakefieldPoints,
  ...whitehallPoints,
  {id:'D26',end:-1,pair:0,midpoint:true,near:prospectLead[0],far:prospectLead[1],single:'east'},
  {id:'D26',end:-1,pair:2,midpoint:true,near:prospectLead[0],far:prospectLead[1],single:'west'},
  {id:'D26',end:-1,pair:1,midpoint:true,near:302.5,far:361.5},
  {id:'D26',end:-1,pair:0,midpoint:true,near:brightonLocal[0],far:brightonLocal[1],single:'west',running:'NYCQ'},
  {id:'D26',end:-1,pair:2,midpoint:true,near:brightonLocal[0],far:brightonLocal[1],single:'east',running:'NYCQ'},
  // Kings Highway. The south edge is 107 m beyond the centre of
  // the staggered pair. The express-to-express diagonal sits between
  // the two inward and two outward local leads.
  {id:'D35',end:-1,pair:2,near:1.56,far:40.93,single:'west'},
  {id:'D35',end:-1,pair:0,near:43.69,far:86,single:'east'},
  {id:'D35',end:-1,pair:1,near:71.15,far:112.73,single:'west'},
  {id:'D35',end:-1,pair:2,near:98.7,far:140.18,single:'east'},
  {id:'D35',end:-1,pair:0,near:137.13,far:178.36,single:'west'},
  // Broadway locals flank the centre layup tracks from Canal. The
  // scissors between the storage roads are farther down the block.
  {id:'R23',end:-1,pair:0,near:21,far:85},
  {id:'R23',end:-1,pair:2,near:21,far:85},
  {id:'R23',end:-1,pair:1,near:122,far:188},
  // Local-to-express connections before the Grant leads diverge.
  // The C's terminal plan ends here and owns its own turnback.
  {id:'A55',end:-1,pair:0,midpoint:true,near:116,far:175,single:'east',running:'NYCC'},
  {id:'A55',end:-1,pair:2,midpoint:true,near:116,far:175,single:'west',running:'NYCC'},
  {id:'A28',end:-1,pair:0,near:8,far:75,single:'east'},
  {id:'A28',end:-1,pair:2,near:8,far:75,single:'west'},
  {id:'120',end:1,pair:0,near:19,far:61},
  {id:'120',end:1,pair:2,near:19,far:61},
  {id:'120',end:1,pair:1,near:79,far:108},
  // IRT V north of Chambers. Both V2 to V3 links face the same way.
  // The outer pairs share a crossing line at 155.6 m (S327).
  {id:'137',end:1,pair:1,midpoint:true,near:86.99,far:115.57,single:'east'},
  {id:'137',end:1,pair:0,midpoint:true,near:142.37,far:168.88},
  {id:'137',end:1,pair:2,midpoint:true,near:142.11,far:169.06},
  {id:'137',end:1,pair:1,midpoint:true,near:195.79,far:224.4,single:'east'},
  // The local scissors at the museum are above the through 4/5
  // tracks. President is a separate installation on the Nostrand line.
  {id:'238',end:-1,pair:0,midpoint:true,near:191.3,far:227.4},
  {id:'241',end:-1,pair:0,midpoint:true,near:156.38,far:181.75},
  {id:'234',end:-1,pair:2,near:4,far:47},
  {id:'234',end:-1,pair:0,near:79,far:122,single:'east'},
  {id:'234',end:-1,pair:1,near:129,far:201},
  {id:'234',end:-1,pair:0,near:208,far:259},
  {id:'234',end:-1,pair:2,near:208,far:252,single:'east'},
  // Grand Central, N402. 245 and 257 share a heel on L3.
  // The 263/265 scissors start beside the outbound 247 diagonal.
  {id:'631',end:1,pair:2,midpoint:true,near:154.03,far:177.66,single:'west'},
  {id:'631',end:1,pair:1,midpoint:true,near:177.66,far:201.98,single:'west'},
  {id:'631',end:1,pair:2,midpoint:true,near:201.29,far:224.9,single:'east'},
  {id:'631',end:1,pair:0,midpoint:true,near:202.05,far:225.74},
  // River Avenue. J-433 joins the uptown local to the center, followed
  // by J-435 from the downtown local as the line bends onto Jerome.
  {id:'413',end:1,pair:1,near:4.815,far:27.485,single:'west'},
  {id:'413',end:1,pair:0,near:29.005,far:51.565,single:'east'},
  // Burnside. The J1 connection uses two separate leads south of the
  // islands (205/207). J4 connects north of them at 231 and 233.
  {id:'409',end:-1,pair:0,midpoint:true,near:246.73,far:276.99,single:'east'},
  {id:'409',end:-1,pair:0,midpoint:true,near:178.35,far:208.51,single:'west'},
  {id:'409',end:1,pair:1,midpoint:true,near:202.36,far:225.49,single:'west'},
  {id:'409',end:1,pair:1,midpoint:true,near:260.67,far:290.93,single:'east'},
  {id:'415',end:1,pair:0,near:55,far:91},
  {id:'415',end:1,pair:1,near:100,far:136},
  {id:'B16',end:-1,pair:0,near:132,far:182},
  // Sea Beach. At 8 Av and Kings Hwy the E3 road itself bends into
  // E4. There is no parallel straight rail at those two switches.
  {id:'N02',end:1,pair:2,near:296,far:369,single:'east'},
  eightLead,
  {id:'N08',end:1,pair:0,near:75,far:119,single:'east'},
  {id:'N08',end:1,pair:2,near:75,far:119,single:'west'},
  kingsLead,
  {id:'N08',end:-1,pair:0,near:47,far:90,single:'east'},
  {id:'N08',end:-1,pair:2,near:25,far:66,single:'west'},
  {id:'N08',end:-1,pair:1,near:100,far:143,single:'west'},
  {id:'B16',end:-1,pair:1,near:203,far:251,single:'west'},
  {id:'128',end:1,pair:0,near:9,far:47,single:'east'},
  {id:'128',end:1,pair:2,near:9,far:47,single:'west'},
  {id:'127',end:-1,pair:0,near:54,far:90,single:'east'},
  {id:'127',end:-1,pair:2,near:54,far:90,single:'west'}
]
// The rebuilt E4 remains in place beside the bare trackway. Use the
// same limits as the switches so no rail is left hanging at a chunk cut.
export function emptySeaBeachRoad(id:string,north:number,dir:number){
  if(id[0]!=='N'||id<'N02'||id>'N08')return -1
  if(id==='N02'&&north>=eightLead.far||id==='N08'&&north<=kingsLead.near)return -1
  return dir>0?1:2
}
const cache=new WeakMap<Course,StationPoint[]>()
export function stationPoints(c:Course){
  const known=cache.get(c)
  if(known)return known
  const points:StationPoint[]=[]
  if(c.line.nyc)for(const p of plans){
    // A train using the diagonal already draws it along its running
    // path. At 74 St the two 7X directions take different diagonals.
    const active=c.line.code===p.running||c.line.code==='NYCFX'&&p.running==='NYCF'&&p.id==='G08'
    if(active&&(!p.runningDir||p.runningDir===c.dir))continue
    // The M leaves Broadway at Myrtle. East of that junction its
    // branch no longer follows the J/Z tracks to Kosciuszko Street.
    if(p.id==='M11'&&c.line.code==='NYCM')continue
    if(p.id==='250'&&p.end===c.dir)continue
    const st=c.scenery.find(s=>s.nyc?.id===p.id)
    if(!st)continue
    const plan=section(st)
    // A diagonal can be beyond a merge, e.g. the last switch north of 145.
    const roads=p.roads??plan.rails.length
    if(p.pair+1>=roads)continue
    const n=p.id==='M16'&&c.line.code==='NYCM'?c.dir:physicalNorth(c,p.id)
    const k=n*p.end,edge=p.midpoint?st.d:k>0?plan.z:plan.a
    const a=edge+k*(k>0?p.near:p.far),z=edge+k*(k>0?p.far:p.near)
    const west=n<0?p.pair:roads-1-p.pair,east=west-n
    const startWest=p.single?(p.single==='east')===(k>0):n<0
    points.push({...p,a,z,i:startWest?west:east,j:startWest?east:west})
  }
  cache.set(c,points)
  return points
}
