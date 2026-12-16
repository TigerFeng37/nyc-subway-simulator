// Longitudinal positions increase toward Flushing. The old station
// houses bridge the cross streets under the Queens Boulevard viaduct.
import {avenue} from './hub-plan.ts'
import {ascent,hall} from './corona-plan.ts'
export {rail,hall,roof,cross} from './corona-plan.ts'

export type House={title:string;mid:number;full:boolean;ends:number[];lanes:number;span:number;separate?:boolean}
export type Sunnyside={
  id:'714'|'715'|'716';title:string;street:number;houses:House[]
  west:number;east:number;half:number;letters:string[];plaza?:number
}
export const bliss:Sunnyside={
  id:'714',title:'46 St–Bliss St',street:-10.023,west:-58.217,east:73.154,
  half:91.2,letters:['QRST','UVWX'],plaza:-23.146,
  houses:[
    {title:'46 St',mid:-23.146,full:true,ends:[-1,1],lanes:4,span:6.753},
    {title:'47 St',mid:56.28,full:false,ends:[-1],lanes:4,span:6.838}
  ]
}
export const lowery:Sunnyside={
  id:'715',title:'40 St–Lowery St',street:-10.523,west:-57.214,east:57.214,
  half:91.2,letters:['IJKL','MNOP'],plaza:-21.791,
  houses:[{title:'40 St',mid:-21.791,full:true,ends:[-1,1],lanes:3,span:7.345,separate:true}]
}
export const rawson:Sunnyside={
  id:'716',title:'33 St–Rawson St',street:-10.323,west:-76.183,east:51.207,
  half:90.5,letters:['ABCD','EFGH'],
  houses:[
    {title:'33 St',mid:-59.466,full:true,ends:[-1,1],lanes:3,span:7.123,separate:true},
    {title:'34 St',mid:19.802,full:false,ends:[-1],lanes:0,span:7.083}
  ]
}
export const viaductSites=[bliss,lowery,rawson]
export const edge=9.182,outer=9.52,xStair=7.748,stairWidth=1.907
export const offset=10.127,door=offset-ascent(hall.h)/2
export const gate=9.594
export const stone=0xb1a997,warm=0xc7c0ac,grey=0x777467,base=0x655f54
export const steel=0xb1af9b,teal=0x23534a,green=0x153e39,black=0x292d2b
export const tile=0x7995a1,cream=0xd4d0b4,ochre=0xc2a655
export const curb=(site:Sunnyside)=>avenue(site.street)
export function entrances(site:Sunnyside,h:House){
  const rise=hall.h-site.street
  return h.ends.flatMap(k=>[-1,1].map(s=>{
    const foot=h.mid+k*h.span,top=foot+k*ascent(rise),x=s*7.481
    return {foot,top,x,k,s,rise,width:2.164}
  }))
}
export function limits(site:Sunnyside,h:House){
  const reach=h.span+ascent(hall.h-site.street)+3.617
  const a=h.mid-(h.ends.includes(-1)?reach:offset+4.556)
  const z=h.mid+(h.ends.includes(1)?reach:offset+4.556)
  return {a,z}
}
