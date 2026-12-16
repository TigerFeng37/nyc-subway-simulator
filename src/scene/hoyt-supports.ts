// The northern pair of islands has flanged uprights, the southern pair
// has tile piers. Retain the darker end bays and painted standpipes.
import type {Batch} from './geometry.ts'
import {HALF} from './geometry.ts'
import {porcelain} from './bmt-ceramic.ts'
import type {BayContext} from './nyc-bay.ts'
import {postPair} from './nyc-sign-placement.ts'

export function tiledPier(b:Batch,d:number,x:number,f:number,y:number,w:number,shoe=0x474540){
  const tile=porcelain(b)
  const r=w/2,base=f+.159
  b.box('cement',d,x,f+.08,w+.014,.16,w+.014,shoe)
  for(const k of [-1,1]){
    b.sweep(tile,d-r,d+r,[[x+k*r,base,.714],[x+k*r,f+1.81,1.02],[x+k*r,y,.84]],0xfcf8ec,1.8288)
    b.ribbon(tile,0xfbf9f0,1,(t,v)=>[
      b.coord(d+k*r,x+(t-.5)*w,v?y:base),t*w/1.8288,v*(y-base)/1.8288])
  }
}

export function upright(b:Batch,d:number,x:number,f:number,y:number,w:number,color:number,shoe=color){
  const r=w/2-.024,h=y-f
  b.box('column',d,x,f+h/2,.044,h,w-.043,color)
  for(const k of [-1,1]){
    b.box('column',d+k*r,x,f+h/2,w,h,.048,color)
    for(const v of [.426,h-.328])for(const s of [-1,1])
      b.rivet(d+k*w/2,x+w*.328*s,f+v,color,k*HALF)
  }
  b.box('column',d,x,f+.171,w+.009,.342,w+.01,shoe)
  b.box('column',d,x,y-.048,w+.124,.096,w+.104,0x495453)
}

function pipeRack(b:Batch,d:number,x:number,y:number){
  const red=0x9e3227
  const p=(u:number,v:number)=>b.coord(d,x+u,y-v)
  for(const s of [-1,1]){
    const points=[[0,.481],[1.017,.481],[1.36,.729],[2.539,.729],[2.889,.52],[3.021,.52]]
    let a=p(s*points[0][0],points[0][1])
    for(const [u,v] of points.slice(1)){
      const z=p(u*s,v)
      b.rod('paint',a,z,.082,red)
      b.rod('paint',a.clone().lerp(z,.841),a.clone().lerp(z,.98),.098,0x80291f)
      a=z
    }
    b.pole('paint',d,x+s*2.516,y-.966,.078,.547,red)
    b.box('steel',d,x+s*1.85,y-.386,.04,.688,.076,0x524a43)
    b.pole('steel',d,x+s*1.85,y-.661,.117,.048,0x766258)
  }
  b.box('paint',d,x,y-.55,.831,.329,.06,0x922f23)
}

export function hoytColumn(ctx:BayContext,d:number,x:number,s:number,signedBay:number){
  const {deck,f,b,y,blocks,north}=ctx
  const tiled=!deck.uptown&&(d-deck.d)*north<54.84
  const w=tiled?.6096:.337
  if(tiled)tiledPier(b,d,x,f,y-.292,w,0x242424)
  else{
    const paint=deck.uptown?0x284846:0x30383d
    const cap=!deck.uptown&&signedBay===12
    upright(b,d,x,f,y-.298,w,paint,cap&&s*north>0?0xc49b29:paint)
    if(cap&&s===1)pipeRack(b,d,(deck.left+deck.right)/2,y)
  }
  if(signedBay%2===0)postPair(b,deck.panels.pole,d,x,f+1.795,w,.319,.319)
  b.face('shadow',d,x,f+.007,w+1.073,w+1.073,0,0xffffff,-HALF)
  // The post rows are close to the platform edges. Preserve a continuous
  // walking lane alongside the stair rails on both sides of every island.
  const h=w/2+.018
  blocks.push({a:d-h,z:d+h,l:x-h,r:x+h})
  return true
}
