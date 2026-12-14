import measurements from './dimensions.json' with {type:'json'}
import {routeColor} from '../nyc-brand.ts'

/** Metres in the local rail frame. A car's pitch includes the coupling gap. */
export interface TrainSpec {
  code:string
  series:string
  count:number
  length:number
  truckSpacing:number
  endSetback:number
  width:number
  thresholdWidth:number
  waist:number
  sideSlope:number
  lowerSlope:number
  height:number
  floor:number
  gauge:number
  wire:number
  // Unrotated cab and intermediate car positions, from front to rear.
  doors:number[]
  coachDoors:number[]
  // On R142-family intermediate cars the left bank mirrors the right
  // longitudinally. A cab car uses the right-hand pattern on both sides.
  coachLeft?:number[]
  doorWidth:number
  body:number
  band:number
  accent:number
  seat:number
  back:number
  deck:number
  grip:number
  number:string
}

// The Python generator reads this same table. A trip gets its own mutable
// copies of the door arrays so changes never leak between service selections.
const {series:dimensions,profiles}=measurements
export const {R160:r160Profile,R211:r211Profile}=profiles

// Use fixed drawbar lengths to place closed units. The R211T keeps its
// passage at the nominal pitch and lets the link take up residual travel.
export function drawgearProfile(series:string){
  if(series==='R211T'||!Object.hasOwn(dimensions,series))return
  const profile=dimensions[series as keyof typeof dimensions]
  return profiles[profile as keyof typeof profiles]
}

// Provisional equipment assignments while the original track and feed IDs
// remain in service. The second value is the route displayed on the train.
// Only the two files for the chosen class are loaded on boarding.
type Assignment=[keyof typeof dimensions,string,number,string]
const assignments:Record<string,Assignment>={
  //       Class    Route Cars   Base no.
  G:     ['R211T',  'G',  5,     '4040'],
  M:     ['R160',   'M',  8,     '8313'],
  Mb:    ['R62A',   '6',  6,     '1961'],
  H:     ['R62',    '3',  10,    '1551'],
  T:     ['R188',   '7',  11,    '7861'],
  C:     ['R211A',  'C',  10,    '4090'],
  Y:     ['R142',   '2',  10,    '6301'],
  Z:     ['R68',    'D',  8,     '2704'],
  N:     ['R142A',  '4',  10,    '7591'],
  F:     ['R160',   'F',  10,    '9013'],
  A:     ['R211A',  'A',  10,    '4060'],
  I:     ['R143',   'L',  8,     '8281'],
  S:     ['R211S',  'SIR',5,     '100'],
  E:     ['R160',   'E',  10,    '8713'],
  // Additional train selections share the existing course and timetable.
  R:     ['R160',   'R',  10,    '9193'],
  R46:   ['R46',    'N',  8,     '5482'],
  R68A:  ['R68A',   'B',  8,     '5001'],
  R160A: ['R160A',  'M',  8,     '8525'],
  R160B: ['R160B',  'F',  10,    '8888'],
  R179:  ['R179',   'C',  8,     '3138']
}
// Offer alternatives on compatible B Division test routes only. Keep feed
// keys separate so choosing a vehicle never changes service or live data.
export const stockChoices:Readonly<Partial<Record<string,readonly string[]>>>={
  Z:['Z','R68A','R46'],M:['M','R160A'],F:['F','R160B'],C:['C','R179']
}
function assignment(code:string){
  if(!Object.hasOwn(assignments,code))throw new RangeError('Unknown metro line '+code)
  return assignments[code]
}
export const nycRoute=(code:string)=>assignment(code)[1]

// R46 A–B–B–A units put their even-numbered driving cars at the ends.
export function carNumber(f:Pick<TrainSpec,'series'|'number'>,index:number){
  const offset=f.series==='R46'?[0,1,3,2][index%4]+4*Math.floor(index/4):index
  return Number(f.number)+offset
}

// A complete unit has a driving cab at each end. The two units on the 7
// have different lengths, with the C car in the six-car unit.
export function carLayout(f:TrainSpec,i:number,dir=1){
  const split=f.series==='R188'?(dir>0?6:5):f.count>=8?f.count/2:f.count
  const last=i===split-1||i===f.count-1
  const cab=i===0||i===split||last
  const type=cab?'A':f.series==='R188'&&i===(dir>0?1:f.count-2)?'C':'B'
  // R46 units are A-B-B-A. The second B faces the other way, so its
  // asymmetric row of doors must turn with the body, too.
  const reversed=last||(f.series==='R46'&&i%4===2)
  const right=cab?f.doors:f.coachDoors
  const left=cab?f.doors:f.coachLeft??right
  if(!reversed)return {type,cab,reversed,left,right}
  const flip=(row:number[])=>row.toReversed().map(x=>-x)
  return {type,cab,reversed,left:flip(right),right:flip(left)}
}

export function doorCentres(f:TrainSpec,i:number,side:number,dir=1){
  const layout=carLayout(f,i,dir)
  return side<0?layout.left:layout.right
}

export function getTrainSpec(code:string):TrainSpec {
  const [series,route,count,number]=assignment(code)
  const band=Number.parseInt(routeColor(route).slice(1),16)
  const profile=profiles[dimensions[series] as keyof typeof profiles]
  const {length,width,thresholdWidth,height,floor,doorWidth,doors}=profile
  const endSetback='endSetback' in profile?profile.endSetback:.22
  const waist='waist' in profile?profile.waist:0
  const sideSlope='sideSlope' in profile?profile.sideSlope:0
  const lowerSlope='lowerSlope' in profile?profile.lowerSlope:0
  const coachDoors='coachDoors' in profile?profile.coachDoors:doors
  const modern=series.startsWith('R211'),legacy=series==='R46'||series.startsWith('R6')
  const seat=modern?0x18268e:legacy?0xf0792e:0x969bb6
  // Match the two truck centres in scripts/train/nyc/equipment.py. The
  // overhang beyond each truck varies between the 51, 60 and 75 ft cars.
  const truckSpacing=(length<16?36:length>22?54:44+7/12)*.3048
  return {code,series,number,count,length,truckSpacing,endSetback,width,thresholdWidth,waist,sideSlope,lowerSlope,height,floor,doors:[...doors],doorWidth,
    coachDoors:[...coachDoors],
    coachLeft:'staggered' in profile&&profile.staggered?coachDoors.toReversed().map(z=>-z):undefined,
    gauge:1.435,wire:0,band,body:0xb4b7b6,accent:modern?0xffc62c:0xe3e7e6,seat,back:seat,
    deck:modern?0x343d87:series==='R46'?0x3b302a:legacy?0x232429:0x48464a,grip:series==='R160'?0xffc908:0xcbd0d1}
}
