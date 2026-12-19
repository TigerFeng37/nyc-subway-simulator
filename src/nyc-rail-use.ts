import type {Course,Platform} from './course.ts'
import {churchEast,churchWest} from './nyc-brooklyn-points.ts'
import {hoytLead} from './nyc-fulton-leads.ts'
import {churchAt,churchSouth} from './nyc-church-yard.ts'
import {prospectLead,shuttleHeel} from './nyc-brighton.ts'
import {archerFar} from './nyc-briarwood.ts'
import {southFly} from './nyc-dyre.ts'
import {jamaicaPoints} from './nyc-jamaica-line.ts'
import {parkchester} from './nyc-pelham-rail.ts'
import {stubEnd,trunk} from './nyc-trackwork.ts'
import {section} from './union.ts'

export type RailUse='running'|'service'|'disused'

// These roads have steel in place but no regular wheel polishing. Keep
// this separate from stop patterns: a bypass, closed platform, absence of
// third rail or a train on another service says nothing about rail wear.
const spareMiddle=new Set([
  // Broadway, White Plains Road north of the peak express, Lenox and Livonia
  '101','103','104','106','107','108','109','114','115','116','117','118','119',
  '201','204','205','206','207','208','209','210','211','212','224','254',
  // Jerome, Dyre test tracks and Pelham north of Parkchester
  '401','402','405','406','407','408','409','410','411','412','413','414','415',
  '501','502','503','504','505','601','602','603','604','606','607',
  // Astoria, West End, Jamaica and the Liberty Avenue elevated
  'R03','R04','R05','R06','R08','R09',
  'B12','B13','B14','B15','B16','B17','B18','B19','B20','B21','B22','B23',
  'J13','J27','J28','J29','J30','J31','A57','A59','A60','A61','A63','A64','A65',
  // Culver south of the express service and the Bedford–Nostrand pocket
  'F29','F30','F31','F32','F33','F34','F35','F36','F38','G33','H01'
])
const sparePair=new Set([
  '504','505','705','A02','A03','A05','D41','D42','F01','F02','F03','F04','F14','G33',
  'H01','H02','H03','M21','N02','N03','N04','N05','N06','N07','N08','N09','N10','R23'
])

// Index in the driver's frame, including when seen from a connecting
// station's other railway. Only classify roads present in this section.
export function platformRailUse(id:string,i:number,count:number,dir:number):RailUse{
  if(count<3)return 'running'
  const index=dir>0?i:count-1-i
  if(count===3){
    if(id==='420'&&index===0)return 'disused' // Bowling Green shuttle
    if((id==='M19'||id==='M20')&&index===2)return 'disused'
    if(id==='L28'&&index===2)return 'service'
    if(i===1&&spareMiddle.has(id))return 'service'
  }
  if(count===4){
    if(id==='D26'&&index===0)return 'service'
    if((i===1||i===2)&&sparePair.has(id))return 'service'
  }
  if(count===6){
    if(id==='A42'&&(i===0||i===5))return 'service' // Court Street
    if(id==='A14'&&(i===1||i===4))return 'service' // A5 and A6
    if((id==='A55'||id==='A57')&&i!==1&&i!==4)return 'disused' // Pitkin bulkhead
  }
  return 'running'
}

const northTails=new Set(['501','D01','F01','G05','Q05'])
// Use both peak directions for the limits of reversible express steel.
const myrtle=Math.max(...jamaicaPoints.filter(p=>p.id==='M11'&&p.running).map(p=>p.far))
const marcy=Math.min(...jamaicaPoints.filter(p=>p.id==='M16'&&p.running).map(p=>p.near))
export function railUse(c:Course,st:Platform,d:number,i:number,count:number):RailUse{
  const id=st.nyc!.id,dir=c.dir,south=(d-st.d)*dir
  // Beyond the passenger berths these continue as storage or relay
  // tracks. A short run to a stop beam is still part of the berth.
  if(id==='901'||id==='902'){
    // The 42 St shuttle retains one equipment connection at either end.
    // Grand Central's two berths are staggered, so use the full island.
    const k=id==='901'?dir:-dir
    const {a,z}=section(st)
    if(i===(k>0?0:1)&&(k>0?d>z:d<a))return 'service'
  }
  if(south< -st.half){
    if(northTails.has(id))return 'service'
    if(id==='D03'&&i===1&&count===3)return 'service'
    if(id==='A09'&&count===4&&(i===1||i===2))return 'service'
    if(id==='F05'&&south< -archerFar&&count===4&&(i===1||i===2))return 'service'
    if(id==='D26'&&c.line.code==='NYCSF'&&count===2&&i===(dir>0?0:1)&&south> -shuttleHeel)return 'service'
    if(count===3&&i===1){
      if(id==='213'&&south< -southFly)return 'service'
      if(id==='608'&&south< -parkchester.outbound.far)return 'service'
    }
  }
  if(south>st.half){
    if(id==='726'||id==='M23'||id==='257')return 'service'
    if(id==='250'&&i===(dir>0?1:0))return 'service' // Utica express relay
    if(id==='D40'&&count===4&&(i===1||i===2))return 'service'
    if(id==='A55'&&count===4&&(i===0||i===3))return 'service'
  }
  // North of the Canal Street buffers the inner pair dives to the
  // Manhattan Bridge. The storage tracks start on the other side.
  if(id==='R23'&&trunk(c,d)<stubEnd)return 'running'
  if(id==='D26'&&south>=prospectLead[0])return 'running'
  // The Court Street tracks become the working local pair at the
  // scissors east of Hoyt, including when viewed from a G train.
  if(id==='A42'&&(c.line.code==='NYCG'?-south:south)>=st.half+hoytLead.near)return 'running'
  if(id==='F27'||id==='F29'){
    const q=churchAt(c,d)
    if(q&&count===4&&(i===1||i===2)){
      const end=(dir>0?i===1:i===2)?churchWest:churchEast
      return churchSouth(q,d)>end.z?'service':'running'
    }
  }
  // The middle track ends at Marcy. From the last express turnout
  // back to Myrtle it carries the Z, including from a local's viewpoint.
  if(count===3&&i===1&&(id==='M16'||id==='M11')){
    const east=c.line.code==='NYCM'?south:-south
    if(id==='M11'?east>myrtle:east<marcy)return 'service'
  }
  return platformRailUse(id,i,count,dir)
}
