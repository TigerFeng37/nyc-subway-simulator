// The two independent pairs to Jamaica Yard. s increases railway north
// from Continental. u increases downhill from the ends of the switches.
import type {Course} from './course.ts'
import {mix,smoothstep} from './lines.ts'
import {boulevard,boulevardMark,boulevardNorth,type Boulevard} from './nyc-queens-blvd.ts'
import {forestThroat,unionThroat,forestSwitch,boulevardPitch} from './nyc-queens-points.ts'

export const yardDepth=5.86
export const yardFall=8,covered=190
export type YardRamp={
  q:Boulevard;from:number;to:number;direction:number;a:number;z:number
}

export function jamaicaCuts(c:Course,a:number,z:number,cuts:number[]){
  const q=boulevard(c)
  if(!q)return
  const add=(s:number)=>{
    const d=boulevardMark(q,s)
    if(d>a&&d<z)cuts.push(d)
  }
  for(const s of [forestThroat.a,forestThroat.z,forestThroat.z+yardFall,forestThroat.z+covered,
    456.5,492.94,526.03,forestSwitch.a,forestSwitch.z])add(s)
  if(q.local)return
  for(const v of [-417,-372,-296,-262.6,-138,-48,56,169.34,196.86,
    unionThroat.a-covered,unionThroat.a-yardFall,unionThroat.a,unionThroat.z])add(q.union+v)
}

export function yardRamp(c:Course,d:number):YardRamp|undefined{
  const q=boulevard(c)
  if(!q)return
  const s=boulevardNorth(q,d),back=s>q.union
  const from=back?q.union+unionThroat.z:forestThroat.a
  const to=back?q.union+unionThroat.a:forestThroat.z
  const direction=back?-1:1
  if((s-from)*direction<0||(s-to)*direction>=covered)return
  const left=boulevardMark(q,from),right=boulevardMark(q,to)
  return {q,from,to,direction,a:Math.min(left,right),z:Math.max(left,right)}
}
export function descent(p:YardRamp,d:number){return (boulevardNorth(p.q,d)-p.to)*p.direction}
export function yardGrade(p:YardRamp,d:number){
  // The map gives the order of the levels only. Ease the model grade
  // over 24 m at both ends, holding the center to about 3.7 percent.
  const r=24,len=covered-yardFall,x=Math.max(0,Math.min(len,descent(p,d)-yardFall))
  const fall=x<r?x*x/(2*r):x>len-r?len-r-(len-x)**2/(2*r):x-r/2
  return -yardDepth*fall/(len-r)
}

// Both passages turn left under Union Turnpike. These are fitted
// transverse offsets of the bends, relative to the D3/D4 midpoint.
// Stop the hidden pair around the bend, beyond the view up the ramp.
const inbound=[[-138,8.14,2.035],[-110,5.54,2.51],[-95,1.7,2.53],[-80,-4.29,2.9],
  [-65,-12.7,3.14],[-52,-22.77,3.57],[-48,-27.16,3.92]]
const outbound=[[56,-36.7,3.2],[65,-31.1,2.98],[80,-22.5,3.12],[95,-15.54,2.85],
  [110,-10.96,2.59],[122,-8.09,2.42],[144,-5.28,2.23],[165,-3.08,2.28],[190,-.56,2.27],[197,0,2.245]]
function bend(v:number,rows:number[][]){
  const j=Math.max(1,rows.findIndex(([s])=>v<=s)),a=rows[j-1],b=rows[j]
  const f=(v-a[0])/(b[0]-a[0])
  return {x:mix(a[1],b[1],f),half:mix(a[2],b[2],f)}
}

// Offset in the rail-normal frame, positive to the right looking
// towards Jamaica. At 75 Avenue D5, D7, D8, D6 lie directly under
// D1, D3, D4, D2, respectively.
export function lowerPair(q:Boulevard,s:number){
  const v=s-q.union,half=boulevardPitch/2
  if(v>0){
    if(v<197)return bend(v,outbound)
    return {x:0,half:mix(2.245,6.385,smoothstep(197,unionThroat.a-covered,v))}
  }
  if(v> -138)return bend(v,inbound)
  const shift=smoothstep(-372,-296,v),expand=smoothstep(-296,-151,v)
  return {x:(2*shift+2*expand)*half,half:3*half-2*half*shift}
}
