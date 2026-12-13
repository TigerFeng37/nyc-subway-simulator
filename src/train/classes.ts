import type { TrainSpec } from './fleet.ts'

/**
 * New York car classes, with body dimensions from the public Wikipedia
 * articles for each class (see public/licenses/trains.md). Door positions
 * are evenly spaced estimates. Colours are approximations from public
 * photographs, not official specifications.
 */
export type CarClass = 'R62'|'R62A'|'R68'|'R142'|'R142A'|'R143'|'R160'|'R188'|'R211A'|'R211T'|'R211S'

export type FrontStyle = 'irt'|'bonnet'|'ntt'|'r211'
export type SeatStyle = 'bucket'|'lshape'|'bench'
export interface ClassStyle {
  id:CarClass
  division:'A'|'B'|'S'
  /** Body length over the anticlimbers, width and roof height, metres. */
  length:number; width:number; height:number; floor:number
  doorCount:number; doorWidth:number; doorPitch:number
  /** Sample car number painted on the body. */
  number:string
  front:FrontStyle
  /** Colour of the cab end and of its window surround. */
  face:number; mask:number
  /** Window band stripe (R211 blue with gold pin lines). */
  stripe?:{color:number;pin:number}
  seats:SeatStyle
  /** Seat colours; bucket seats alternate between the two. */
  seat:number; seat2:number
  /** Flip-up seats at the wheelchair space, if fitted. */
  flip?:number
  wall:number
  /** Ceiling strip colour: warm fluorescent or cool LED. */
  lamp:number
  /** Looped mid-height stanchions instead of straight poles. */
  looped:boolean
  /** Over-door information: paper strip map, lit strip map, LCD plus strip map, wide screens. */
  info:'paper'|'strip'|'find'|'screens'
  /** Side route signs in the end windows (rollsigns) or an LED sign on the letterboard. */
  sideSign:'roll'|'led'
  doorWindow:{w:number;h:number}
  windowH:number
  /** Full open gangway between cars. */
  gangway:boolean
}

const ft=(feet:number,inches=0)=>Math.round((feet*.3048+inches*.0254)*1000)/1000
const inch=(n:number)=>Math.round(n*.0254*1000)/1000
const stainless=0xc8d0d4
const orange=0xe0782a, yellow=0xf0b429
const ntt={front:'ntt' as const,face:stainless,mask:0x14181c,seats:'bench' as const,wall:0xe4e4de,lamp:0xf6f8fd,
  looped:false,info:'strip' as const,sideSign:'led' as const,doorWindow:{w:.36,h:.74},windowH:.86,gangway:false}
const irt={front:'irt' as const,face:0xbfc5c7,mask:0x15191c,seats:'bucket' as const,seat:orange,seat2:yellow,wall:0xe6e1d3,
  lamp:0xfff3dc,looped:false,info:'paper' as const,sideSign:'roll' as const,doorWindow:{w:.3,h:.6},windowH:.78,gangway:false}

export const carClasses:Record<CarClass,ClassStyle>={
  // 51 ft A division cars: 3 doors of 50 in a side.
  R62:{...irt,id:'R62',division:'A',length:15.56,width:2.621,height:3.624,floor:1.13,doorCount:3,doorWidth:inch(50),doorPitch:4.9,number:'1435'},
  R62A:{...irt,id:'R62A',division:'A',length:15.56,width:2.621,height:3.624,floor:1.13,doorCount:3,doorWidth:inch(50),doorPitch:4.9,number:'2071'},
  // 75 ft B division cars with fibreglass end bonnets and L-shaped seating.
  R68:{...irt,id:'R68',division:'B',front:'bonnet',face:0xb9bcbb,seats:'lshape',length:22.77,width:3.048,height:3.682,floor:1.13,
    doorCount:4,doorWidth:inch(50),doorPitch:5.9,number:'2722',windowH:.84},
  // New Technology Trains: 3 doors of 54 in (A division), 4 doors of 50 in (B division).
  R142:{...ntt,id:'R142',division:'A',length:15.65,width:2.68,height:3.624,floor:1.13,doorCount:3,doorWidth:inch(54),doorPitch:4.9,
    number:'6503',seat:0x3f6fb2,seat2:0x3f6fb2},
  R142A:{...ntt,id:'R142A',division:'A',length:15.65,width:2.621,height:3.623,floor:1.13,doorCount:3,doorWidth:inch(54),doorPitch:4.9,
    number:'7611',seat:0x4a74ad,seat2:0x4a74ad},
  R188:{...ntt,id:'R188',division:'A',length:15.65,width:2.621,height:3.623,floor:1.13,doorCount:3,doorWidth:inch(54),doorPitch:4.9,
    number:'7851',seat:0x4a74ad,seat2:0x4a74ad,lamp:0xffffff},
  R143:{...ntt,id:'R143',division:'B',length:ft(60,2.52),width:2.979,height:3.665,floor:1.146,doorCount:4,doorWidth:inch(50),doorPitch:4.6,
    number:'8237',seat:0x55708f,seat2:0x55708f},
  R160:{...ntt,id:'R160',division:'B',length:18.352,width:2.979,height:3.665,floor:1.146,doorCount:4,doorWidth:inch(50),doorPitch:4.6,
    number:'8713',seat:0x55708f,seat2:0x55708f,looped:true,info:'find'},
  // R211: 60 ft, 10 ft wide, four 58 in doors a side, blue front and stripe.
  R211A:{...ntt,id:'R211A',division:'B',front:'r211',face:0x1f4f9a,mask:0x0d1420,stripe:{color:0x2457a8,pin:0xd9a53a},
    length:18.35,width:3.048,height:3.658,floor:1.146,doorCount:4,doorWidth:inch(58),doorPitch:4.6,number:'3421',
    seat:0x2d5fae,seat2:0x2d5fae,flip:0xf2c230,wall:0xf2f2ef,lamp:0xffffff,looped:true,info:'screens',doorWindow:{w:.42,h:.86},windowH:.9},
  R211T:undefined as unknown as ClassStyle,
  R211S:undefined as unknown as ClassStyle,
}
carClasses.R211T={...carClasses.R211A,id:'R211T',number:'4051',gangway:true}
carClasses.R211S={...carClasses.R211A,id:'R211S',division:'S',number:'5013'}

/**
 * One class per service, picking the class that runs most of it (2024 to
 * 2026 assignments). Branch keys (A_2) and express variants (6X) share the
 * class of their route.
 */
const byRoute:Record<string,CarClass>={
  '1':'R62A','2':'R142','3':'R62','4':'R142A','5':'R142','6':'R62A','7':'R188','GS':'R62A',
  A:'R211A',C:'R211A',H:'R211A',B:'R68',D:'R68',FS:'R68',
  E:'R160',F:'R160',M:'R160',J:'R160',Z:'R160',N:'R160',Q:'R160',R:'R160',W:'R160',
  G:'R211T',L:'R143',SI:'R211S',SIR:'R211S',
}
export function classOf(route:string,division:'A'|'B'|'S'='B'):CarClass {
  const key=route.replace(/_\d+$/,'').replace(/^([0-9A-Z])X$/,'$1')
  return byRoute[key]??(division==='A'?'R142':division==='S'?'R211S':'R160')
}
/** Class style of a spec built here, or the closest one for older specs. */
export function styleOf(f:TrainSpec):ClassStyle {
  const named=carClasses[f.series as CarClass]
  if(named)return named
  return f.width<2.9?carClasses.R142:carClasses.R160
}

/**
 * Train spec for a service: real dimensions of its class. Trains keep the
 * platform length of the route, so 75 ft cars run as 8 where 60 ft cars run as 10.
 */
export function classSpec(route:string,division:'A'|'B'|'S',cars:number,override?:CarClass):TrainSpec {
  const s=carClasses[override??classOf(route,division)]
  const count=cars>4&&s.length>20?Math.max(1,Math.round(cars*18.35/s.length)):cars
  const doors=Array.from({length:s.doorCount},(_,i)=>Math.round((i-(s.doorCount-1)/2)*s.doorPitch*1000)/1000)
  return {code:s.id,series:s.id,number:s.number,count,length:s.length,width:s.width,height:s.height,floor:s.floor,
    gauge:1.435,wire:0,doors,doorWidth:s.doorWidth,body:stainless,band:s.stripe?.color??0x1d1f24,accent:0x2b2f36,
    seat:s.seat,back:s.seat2,deck:0x5d6166,grip:0xe8e8e4}
}
