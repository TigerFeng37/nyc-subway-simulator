// The New York, Westchester & Boston's four-track subway under the
// Esplanade predates subway operation. The overhead wire is gone, but
// the high ceiling and the broad bays are still part of its profile.
import {trackOffsets} from '../union.ts'
import {streetHeight} from '../nyc-land.ts'
import type {Batch} from './geometry.ts'
import {interval} from './tunnels.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {railing} from './nyc-open.ts'

const ceiling=5.796,iron=0x413f39,teal=0x405950
type Shift=(d:number)=>number
const girder=(b:Batch,a:number,z:number,x:Shift,y:number)=>{
  b.sweep('column',a,z,[[-.162,y+.048],[-.162,y],[.162,y],[.162,y+.048],[.031,y+.048],[.031,y+.363],
    [.162,y+.363],[.162,y+.412],[-.162,y+.412],[-.162,y+.363],[-.031,y+.363],[-.031,y+.048]],iron,1.205,2.438,x)
}

export function irtSubway(b:Batch,a:number,z:number,rows:(d:number)=>number[]){
  const m=(a+z)/2
  const west=(d:number)=>rows(d).at(-1)!-2.391,east=()=>2.391
  const concrete=exteriorSkin(b,'concrete')
  const cross=(t:number,j:number,height:number)=>{
    const d=a+t*(z-a),x=(j?east:west)(d)
    return b.coord(d,x,height)
  }
  const n=Math.max(1,Math.ceil((z-a)*.718))
  b.ribbon('stone',0x5e5148,n,(t,j)=>[cross(t,j,-.317),j*7,t*n*.724])
  b.ribbon('cement',0x564e43,n,(t,j)=>[cross(t,1-j,ceiling),j*8,t*n*.622])
  for(const x of [west,east]){
    const s=x===west?1:-1
    b.sweep(concrete,a,z,[[s*.233,-.382],[s*.233,.27],[s*.084,.31],[s*.084,4.783],
      [s*.357,5.361],[s*.792,ceiling+.08]],0x827666,1.727,1.602,x)
    for(const y of [1.028,1.166,1.243,3.714,3.811]){
      b.sweep('column',a,z,[[-.031,y-.034],[.028,y-.034],[.028,y+.033],[-.031,y+.033]],iron,
        .654,3.048,d=>x(d)+s*.218)
    }
    interval(a,z,3.048,d=>{
      b.box('steel',d,x(d)+s*.212,2.433,.179,3.024,.047,iron)
      b.box('column',d,x(d)+s*.141,2.23,.174,4.742,.359,0x5e554b)
    })
  }
  // At the north block keep the space above the retired Y4 track
  // even though only three tracks leave the cutting.
  const count=rows(m).length
  const axes=(d:number)=>{
    const p=rows(d),width=-p.at(-1)!
    const gap=(width-3.86)*.5
    return [-gap*.5,-width*.5,-width+gap*.5]
  }
  for(let j=0;j<3;j++){
    const middle=(d:number)=>axes(d)[j]
    girder(b,a,z,middle,ceiling-.407)
    interval(a,z,6.096,(d,i)=>{
      const x=middle(d)
      if(j===1||j===0&&count<4&&b.course.dir>0||j===2&&count<4&&b.course.dir<0){
        b.box('column',d,x,2.516,.123,5.833,.311,teal)
        for(const k of [-1,1]){
          b.box('column',d,x+k*.129,2.493,.068,5.844,.384,teal)
          b.rod('column',b.coord(d,x,4.526),b.coord(d+k*.841,x,5.329),.127,teal,.166)
        }
        b.box('cement',d,x,.33,.493,1.327,.636,0x5c5141)
      }
      if(i%4!==0||j===1)return
      b.box('column',d,x,5.198,.157,.396,.159,iron)
      b.box('lamp',d,x,4.946,.192,.143,.88,i%12?0xfee7b9:0xcbd9ca)
    })
  }
  interval(a,z,2.032,d=>b.box('column',d,(west(d)+east())*.5,ceiling-.131,
    east()-west(d),.251,.187,0x403930))
}

export function dyrePortal(b:Batch,d:number,morris:boolean){
  const c=b.course,x=trackOffsets(c,d).at(-1)!*.5
  const k=c.dir*(morris?1:-1),w=morris?11.61:8.35
  const road=streetHeight(c,d)
  const y=Math.max(6.348,road+.077)
  b.box('cement',d,x,(5.54+y)*.5,2*w,y-5.54,.983,0xb1a58e)
  b.box('cement',d,x,y,2*w+.62,.223,1.256,0xaaa48e)
  b.box('column',d,x,5.494,2*w,.333,.79,teal)
  for(const v of [5.322,5.668])b.box('column',d,x,v,2*w+.153,.073,.911,0x38483f)
  for(const s of [-1,1]){
    const end=x+s*(w-.131)
    b.box('cement',d,end,2.541,.672,6.112,.999,0x928675)
    b.box('cement',d,end,5.137,.939,.377,1.147,0xa0947b)
    b.box('lamp',d+.489*k,end-.542*s,4.831,.215,.135,.168,0xffe4b8)
    for(let j=0;j<19;j++){
      const u=x+s*(.166+j*.431)
      b.rivet(d+k*.413,u,5.49,0x676756,k>0?Math.PI*.5:-Math.PI*.5,.032)
    }
  }
  for(const s of [-1,0,1]){
    const v=x+s*3.86
    b.box('column',d,v,2.525,.174,5.843,.741,teal)
    for(const side of [-1,1]){
      b.box('column',d,v+side*.119,2.525,.068,5.843,.824,teal)
      b.rod('column',b.coord(d,v,4.552),b.coord(d,v+side*.861,5.381),.118,teal,.519)
    }
    b.box('paint',d+.421*k,v,1.91,.288,.482,.048,0xe5ae27)
  }
  if(!morris){
    const lo=d-5.97*c.dir
    railing(b,Math.min(d,lo),Math.max(d,lo),()=>x-w,y,-1,teal)
    railing(b,Math.min(d,lo),Math.max(d,lo),()=>x+w,y,1,teal)
    for(let j=-5;j<=5;j++)b.box('column',d,x+j*1.647,y+.556,.059,1.165,.057,teal)
    for(const h of [.157,.575,1.114])b.box('column',d,x,y+h,2*w+.087,.049,.061,teal)
  }
}
