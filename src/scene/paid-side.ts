// A side platform can open into a paid gallery at the same height.
// Keep the wall opening, aisle and quick transfer in one coordinate set.
import type {Connection} from '../nyc-selection.ts'
import type {Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import type {Line,Layout} from './hub-plan.ts'
import {box} from './hub-room.ts'
import {registerSharedGallery,type SharedPortal} from './union-gallery-layout.ts'
import {along} from './nyc-sign-placement.ts'
import {connector} from './union-gallery-signs.ts'

type Door={q:SharedPortal;axis:Line['axis'];edge:number;side:number}
const doors=new WeakMap<Batch,Door[]>()

export function sideEntry(ctx:BayContext,line:Line,center:number,w:number,street:string,link:Connection){
  const {deck,north,b,f,y}=ctx
  const k=deck.inward,x=k>0?deck.right:deck.left
  const d=line.axis.d+north*center
  ctx.fare((d-deck.d)*north,street,w,undefined,true)
  const q:SharedPortal={a:d-w/2+.19,z:d+w/2-.19,l:Math.min(x-.09*k,x+1.86*k),
    r:Math.max(x-.09*k,x+1.86*k),station:link,height:0}
  const entries=doors.get(b)??[]
  entries.push({q,axis:line.axis,edge:x,side:k})
  doors.set(b,entries)
  registerSharedGallery(b,0,[],[],[],entries.map(v=>v.q))
  for(const u of w>13?[-.23,.23]:[0]){
    along(b,{d:d+w*u,x:x-.078*k,floor:f,roof:y,width:2.812,height:.428,clearance:2.17},
      connector(b,link),-k)
  }
}

export function sideSeams(state:Layout,line:Line){
  for(const {q,axis,edge,side} of doors.get(line.batch)??[]){
    state.rooms.push(box(axis,q.a,q.z,edge-side*.944,edge+side*1.132))
  }
}
