// The southbound Dyre track crosses above W2, WM and W3 on a
// riveted span. Railheads, footwalks, opposing trains and yard walls
// must all share the same two elevations on either service.
import type {DrawRail} from './way.ts'
import {smoothstep} from '../lines.ts'
import {streetHeight} from '../nyc-land.ts'
import {chain,southFly,northFork,flyEnd,level,referenceX,wm,w3,y1,y2,unionCuts,
  northTests,testFork,testBuffer,type Site} from '../nyc-dyre.ts'
import type {Batch} from './geometry.ts'
import {edge,trunk} from './pelham-yard.ts'
import {interval} from './tunnels.ts'
import {turnoutGear} from './nyc-points.ts'
import {pier,span} from './wakefield-el.ts'

type Shift=(d:number)=>number
const west=()=>0
const tracks=[west,wm,w3,y1,y2]
const shift=(q:Site,i:number)=>(d:number)=>{
  const u=chain(q,d)
  return referenceX(q,u,tracks[i](u))
}

export function unionDeck(b:Batch,a:number,z:number,q:Site){
  const u=chain(q,(a+z)/2),k=q.k
  for(let i=0;i<tracks.length;i++){
    if(i===4&&u<northFork)continue
    const x=shift(q,i),height=(d:number)=>level(q,chain(q,d),i===3)
    b.grade(height,()=>{
      trunk(b,a,z,x)
      if(i===0&&u>307||i===3&&u>307||i===4&&u>346)edge(b,a,z,k,x)
      if(i===2&&u>346||i===3&&u>307||i===4&&u>346)edge(b,a,z,-k,x)
      if(i===3&&u>529.81&&u<667)span(b,a,z,x)
      interval(a,z,13.716,d=>{
        if(i===3&&u<727||i===4&&u<346||u<307)return
        pier(b,d,x(d),streetHeight(b.course,d)-height(d))
      })
    })
  }
  // The approach is supported from the west side of the shop leads.
  // No columns beneath the actual crossing where Y1 sweeps across WM.
  if(u>307&&u<529.81){
    const axis=shift(q,3)
    interval(a,z,13.716,d=>{
      const x=axis(d),h=level(q,chain(q,d),true),floor=level(q,chain(q,d),false)-.34
      if(h-floor<1.22)return
      b.box('column',d,x,h-1.019,4.92,.39,.612,0x496356)
      for(const s of [-1,1]){
        const v=x+s*1.541
        b.box('column',d,v,(h+floor-1.128)/2,.328,h-floor-1.128,.371,0x445d52)
        b.box('column',d,v,floor+.075,.602,.157,.78,0x655b4b)
        b.rod('column',b.coord(d,v,floor),b.coord(d,x-s*1.501,h-1.144),.092,0x586457,.162)
      }
    })
  }
}

export function dyreGap(q:Site,d:number){
  const u=chain(q,d)
  if(u>southFly&&u<flyEnd){
    if(q.five)return u<346
    return u<346||unionCuts.some(([a,z])=>u>a&&u<z)
  }
  return q.five&&(u>=q.morris+testFork[0]&&u<q.morris+testFork[2]||
    u>=q.dyre+northTests[0]&&u<q.dyre+northTests[2])
}

export function dyreTracks(b:Batch,a:number,z:number,q:Site,draw:DrawRail){
  const k=q.k,mid=(a+z)/2,u=chain(q,mid)
  const cross=(lo:number,hi:number,from:Shift,to:Shift,lead=true,trail=true)=>{
    if(u<lo||u>hi)return
    const path=(d:number)=>{
      const w=smoothstep(lo,hi,chain(q,d))
      return (1-w)*from(d)+w*to(d)
    }
    draw(path,0,true,'service')
    const p=q.mark-lo*k,r=q.mark-hi*k
    if(p<r)turnoutGear(b,a,z,p,r,from,to,path,lead,trail,true,'service')
    else turnoutGear(b,a,z,r,p,to,from,path,trail,lead,true,'service')
  }
  if(u>southFly&&u<flyEnd){
    // On a 2 ride both Y tracks are scenery. On a 5 ride keep the
    // straight three-track line below the crossing; Y2 is W3 up to 101.
    for(const i of q.five?[0,1,2]:[3,4]){
      if((i===4||i===2)&&u<northFork)continue
      b.grade(d=>level(q,chain(q,d),i===3),()=>{
        const x=shift(q,i)
        draw(x,u<346||i<3&&dyreGap(q,mid)?0:i===0||i===3?k:-k,false,i===1?'service':'running')
      })
    }
    b.grade(d=>level(q,chain(q,d),false),()=>{
      for(const [lo,hi,i,j] of unionCuts)cross(lo,hi,shift(q,i),shift(q,j))
      for(const [lo,hi,i,j] of [[southFly,303.61,0,3],[northFork,356,2,4]]){
        if(u<lo||u>hi)continue
        const x=shift(q,i),y=shift(q,j)
        const p=q.mark-lo*k,r=q.mark-hi*k
        if(p<r)turnoutGear(b,a,z,p,r,x,y,y,true,false,false)
        else turnoutGear(b,a,z,r,p,y,x,y,false,true,false)
      }
    })
    return
  }
  if(!q.five)return
  // 1013 and 1023 feed Y3 from opposite sides. Y4 leaves the
  // common point towards the fourth road at Morris Park.
  const x=(e:number)=>(_d:number)=>k>0?-e:e-11.58
  const [s0,s1,s2]=testFork.map(t=>q.morris+t)
  cross(s0,s1,x(0),x(3.86),true,false)
  cross(s0,s1,x(11.58),x(3.86))
  cross(s1,s2,x(3.86),x(7.72),true,false)
  if(Math.abs(u-q.pelham-testBuffer)<9){
    const d=q.mark-k*(q.pelham+testBuffer)
    if(d>=a&&d<z){
      const v=x(7.72)(d)
      b.box('column',d,v,.518,2.192,.217,.231,0xb94324)
      b.box('paint',d,v,.544,.851,.114,.242,0xc6b378)
      for(const s of [-1,1]){
        b.rod('column',b.coord(d,v+s*.747,.49),b.coord(d+k*.982,v+s*.747,0),.122,0x66534a,.161)
        b.box('steel',d+k*.462,v+s*.747,.073,.117,.109,1.407,0x4b4540)
      }
    }
  }
  const [n0,n1,n2]=northTests.map(t=>q.dyre+t)
  cross(n0,n2,x(3.86),x(11.58))
  cross(n1,n2,x(3.86),x(0),false,true)
}
