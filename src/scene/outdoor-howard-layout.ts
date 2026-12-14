// Local offsets are referenced to the combined GTFS point, not either
// platform. Mapped platform centres are about 64.5 metres apart.
import type {BayContext} from './nyc-bay.ts'
import {axis} from './outdoor-frame.ts'

export const rise=6.741
export const gray=0x929d9f,inside=0xe3e4de,chrome=0xbdbdbc,stud=0x536a73,
  bulk=0x343e43,sky=0x70a0af
export function howardSite(ctx:BayContext){
  const {plan,north,b,f}=ctx
  const center=(plan.decks[0].d+plan.decks[1].d)*.5
  const origin=(plan.left+plan.right)*.5
  const at=(u:number)=>center+north*u
  const cross=(east:number)=>origin+north*east
  const point=(u:number,east:number,y:number)=>b.coord(at(u),cross(east),y)
  const local=axis(b,point(0,0,0),point(33,0,0))
  const h=f+rise
  const room=(a:number,z:number,l:number,r:number)=>({
    a:Math.min(at(a),at(z)),z:Math.max(at(a),at(z)),l:Math.min(cross(l),cross(r)),r:Math.max(cross(l),cross(r))
  })
  return {h,f,at,cross,point,room,center,origin,local}
}
