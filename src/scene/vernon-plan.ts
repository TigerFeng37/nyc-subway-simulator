import {roomFrame} from './hub-plan.ts'
import {stairRun} from './atlas-stack-stairs.ts'

// d increases towards Flushing. Negative x is the north sidewalk and
// the Manhattan train. Coordinates are measured from the stop reference.
export const tracks=roomFrame(0,0,0)
export const curb=7.305,street={...tracks,h:curb}
export const wallX=7.07,westGate=8.151,westCeiling=2.789
export const ochre=0xcd903a,cream=0xebe3c6,black=0x252528
export const vernon=(k:number)=>k<0?-18.713:-35.955
export const westOpening=10.146
export const jackson=(k:number)=>k<0?78.781:59.63
export const eastOpening=4.562,eastGate=4.433,eastCeiling=2.719
export const rise=(k:number)=>k<0?1.458:.486
export const tread=(k:number)=>k<0?2.556:.852
export const base=7.832
export const landing=(k:number)=>roomFrame(0,0,rise(k))
export const stepAxis=(k:number)=>roomFrame(0,jackson(k),0,k*Math.PI/2)
export const exitAxis=(k:number)=>roomFrame(0,vernon(k),0,-k*Math.PI/2)
export const control=(k:number)=>roomFrame(k*(base+tread(k)+2.272),jackson(k),rise(k),Math.PI/2)
export const vernonExit='Vernon Blvd & 50 Av',jacksonExit='Jackson Av & 50 Av'

// The heads follow the eight entrance positions in the MTA directory.
// At the far northeast corner the stairs turn to run up Jackson Avenue.
export function stairs(k:number,east:boolean){
  const q=east?landing(k):tracks
  const run=stairRun(curb-q.h)
  function stair(d:number,x:number,s:number,cross=false,unmarked=false){
    const axis=cross?{...q,s:1,c:0}:q
    const head=cross?x:d
    return {axis,head,x:cross?-d:x,center:head-s*run/2,s,run,unmarked}
  }
  if(east)return k<0?[stair(60.01,-11.8,-1),stair(110.34,-26.31,-1,true)]:
    [stair(39.99,10.9,-1),stair(79.67,9.981,1)]
  return k<0?[stair(-37.95,-11.31,-1),stair(-29.22,-14.29,-1)]:
    [stair(-54.56,10.296,-1),stair(-54.37,16.34,-1,false,true)]
}
