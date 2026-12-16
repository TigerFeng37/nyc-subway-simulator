// The subway follows Roosevelt Av in increasing d toward Flushing.
// The LIRR cuts diagonally beneath the mezzanine, east towards Jamaica.
import {avenue,roomFrame} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {ascent,hall,rail,manhattan,flushing,carDepth,carWidth,junctionIsland} from './corona-plan.ts'
import {tower} from './flushing-lift.ts'
import {woodsideBearing as bearing,woodsideOffset} from '../nyc-woodside.ts'
export {rail,hall,roof,cross} from './corona-plan.ts'

export const curb=avenue(-14.821),landing=avenue(-11.562)
export const lirr=roomFrame(0,woodsideOffset,-8.658,bearing)
export const lower=roomFrame(lirr.u,lirr.v,curb.h,bearing)
export const mid=roomFrame(lirr.u,lirr.v,landing.h,bearing)
export const entry=roomFrame(7.284,0,curb.h)
export const rise=hall.h-curb.h
export const west=-25.94,east=46.711,north=-29.692,south=9.594
export const fare={d:-3.015,x:-7.782}
export const concourse=box(hall,west,east,north,south)
export const up=ascent(hall.h-lirr.h)
export const islands=[
  {code:'EL416X',to:manhattan,d:30.567,x:-junctionIsland},
  {code:'EL417X',to:flushing,d:35.204,x:junctionIsland}
].map(t=>({...t,shaft:tower(rail,t.d,t.x,carDepth/2,carWidth/2)}))
export const stairs=[{d:5.211,k:-1},{d:23.197,k:1}]
export const tracks=[-8.338,-3.888,3.888,8.146,12.405,16.663]
export const railway=[
  {name:'A',l:18.289,r:23.032,stair:-34.762,x:21.414,d:-30.164,
    title:'Track 4 • Jamaica',code:'EL415X'},
  {name:'B',l:-2.262,r:2.262,stair:-20.856,x:0,d:-16.116,
    title:'Tracks 2 & 3',code:'EL418X'},
  {name:'C',l:-14.492,r:-9.964,stair:-15.822,x:-12.971,d:-11.26,
    title:'Track 1 • Manhattan',code:'EL419X'}
].map(t=>({...t,shaft:tower(lirr,t.d,t.x,1.19,1.023)}))
export const fan={x:27.637,a:-45.694,z:-32.442,width:3.837}
export const exit={x:-10.121,a:-14.873,z:-11.379,width:1.981}
export const step=ascent(landing.h-curb.h)
export const es=-27.278
