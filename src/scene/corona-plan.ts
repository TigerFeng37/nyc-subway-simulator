import {avenue,street} from './hub-plan.ts'

// Distances along Roosevelt Av increase towards Flushing. Positive
// transverse distances run south. All heights refer to platform top.
export const rail=avenue(0),hall=avenue(-4.324),cross=street(hall.h)
// The curb slabs stand about 17 cm above the surveyed roadway.
export const streetLevel=-8.923,roof=3.046
export const walk=street(5.374)
export const junctionIsland=4.014
export const liftAt=13.796,carWidth=2.182,carDepth=2.371
export const door=liftAt+carDepth/2,lobby=door+1.811
export const galleryWidth=3.414
export const rescue={head:lobby+galleryWidth/2,foot:lobby+12.608,width:1.681}
export const stairWidth=2.131
export const bay=4.572
export const ascent=(rise:number)=>2*Math.round(Math.abs(rise)/.33)*.284+1.16
export const paint=0x204c42,teal=0x174440,edge=0x497769,green=0x1e554e
export const bronze=0x6e4037,red=0x9f3931,maroon=0x862d2d,coal=0x242923
export const cream=0xe2d9bf,white=0xebebdf,steel=0xacb2af
export const matte=0x666c6c
export const manhattan='34 St–Hudson Yards',flushing='Flushing–Main St'

export type Name='705'|'706'|'707'|'708'|'709'|'711'
export type Wing=[number,number]
export type Plan={
  id:Name;title:string;mid:number;outer:number;street:number
  color:number;cap:number;span:number;stairs:Wing[]
  across?:boolean
}
export type Canopy=Pick<Plan,'color'|'cap'|'span'|'mid'>&{id:Name|'712'|'713'|'714'}
const corners:Wing[]=[[-1,-1],[-1,1],[1,-1],[1,1]]
const three:Wing[]=[[-1,-1],[1,-1],[-1,1]]
export const sites:Record<Name,Plan>={
  '705':{id:'705',title:'111 Street',mid:-45.38,outer:13.577,street:-8.723,
    color:paint,cap:0x696e69,span:14.544,stairs:[[-1,-1],[-1,1],[1,1]]},
  '706':{id:'706',title:'103 St–Corona Plaza',mid:19.924,outer:11.132,street:-9.523,
    color:paint,cap:0x746455,span:13.213,stairs:corners},
  '707':{id:'707',title:'Junction Blvd',mid:8.864,outer:13.576,street:streetLevel,
    color:teal,cap:red,span:11.657,stairs:corners},
  '708':{id:'708',title:'90 St–Elmhurst Av',mid:10.168,outer:11.172,street:streetLevel,
    color:maroon,cap:bronze,span:12.743,stairs:[[-1,-1],[1,-1],[1,1]],across:true},
  '709':{id:'709',title:'82 St–Jackson Heights',mid:-19.138,outer:11.113,street:streetLevel,
    color:paint,cap:0x776756,span:12.11,stairs:three,across:true},
  '711':{id:'711',title:'69 Street',mid:5.918,outer:11.956,street:-9.123,
    color:teal,cap:0x356053,span:12.07,stairs:[[-1,1],[1,-1]],across:true}
}

export const stops=Object.values(sites)
export function flushingEl(id:string){
  return id in sites||id==='712'||id==='713'||id==='714'||id==='715'||id==='716'
}

export function platformX(key:Name,slot:number){
  if(key==='707')return slot===0?-junctionIsland:junctionIsland
  return (slot===0?-1:1)*(key==='705'?9.683:7.76)
}
export const stairs=(site:Plan)=>site.id==='707'?[-1]:[-1,1]
export const half=10.681
export const stairAt=(site:Plan,k:number)=>site.mid+k*(half+ascent(hall.h)/2-.124)
export const wellWidth=(site:Plan)=>site.id==='707'?stairWidth:1.919
export const forecourt=4.878
