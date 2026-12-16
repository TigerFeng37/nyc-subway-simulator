// Measurements are in the paid grid. d is north along the original
// NYW&B and x is east of the pair. The model retains the working
// west test track and the empty bed between Y3 and the eastern local.
import type {Layout,Room} from './hub-plan.ts'
import {avenue,roomFrame} from './hub-plan.ts'
import {box} from './hub-room.ts'

type House={
  h:number;roof:number;a:number;z:number;l:number;r:number;gate:number;side:number;lanes:number
  facing:'south'|'north'|'west';exit:string;entry:string
}
export const railTop=1.097
export const houses:Record<string,House>={
  '505':{h:6.5-railTop,roof:4.167,a:28.83,z:55.831,l:-11.437,r:11.437,gate:34.011,
    side:0,lanes:3,facing:'south',exit:'Paulding Av & Esplanade',entry:'Morris Park'},
  '504':{h:7.5-railTop,roof:3.683,a:-23.23,z:.938,l:-9.47,r:9.47,gate:-18.174,
    side:0,lanes:3,facing:'south',exit:'Esplanade & Pelham Pkwy North',entry:'Pelham Pkwy'},
  '503':{h:6-railTop,roof:3.636,a:29.573,z:78.69,l:-12.023,r:12.023,gate:72.954,
    side:0,lanes:6,facing:'north',exit:'Gun Hill Rd',entry:'Gun Hill Rd'},
  '502':{h:-7.8-railTop,roof:3.228,a:53.519,z:108.8,l:-11.563,r:11.698,gate:102.465,
    side:-5.28,lanes:3,facing:'north',exit:'Baychester Av',entry:'Baychester Av'},
  '501':{h:-5.7-railTop,roof:3.024,a:-63.18,z:-25.312,l:-12.63,r:3.459,gate:-7.613,
    side:-45.04,lanes:5,facing:'west',exit:'Dyre Av & Light St',entry:'Eastchester–Dyre Av'}
}

export function threshold(id:string,street=false){
  const q=houses[id],h=q.h
  if(q.facing==='west')return roomFrame(street?q.l:q.gate,q.side,h,-Math.PI/2)
  const pos=q.facing==='north'
  return roomFrame(q.side,street?pos?q.z:q.a:q.gate,h,pos?0:Math.PI)
}

export function floorOutline(state:Layout):Room{
  const {id}=state.main,{a,z,l,r,h}=houses[id]
  return box(avenue(h),a,z,l,r)
}

export function clearBent(id:string,u:number){
  return id==='501'&&u> -65.4&&u< -23.17||id==='502'&&u>51&&u<111
}
