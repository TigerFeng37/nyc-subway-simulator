import {west} from '../src/scene/brighton-kings-plan.ts'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {coord} from '../src/scene/geometry.ts'
import {close} from './atlas-station.mjs'
import {trackOffsets} from '../src/union.ts'
import {brightonSites} from '../src/nyc-brighton-kings.ts'
import {ground} from '../src/scene/sheepshead-plan.ts'

export const floor=(v,u,h=0)=>({u,v,h})
export function streetAndRail({ray,stop,course:c,nyc,state,main},crossings,viewCount=3){
  const id=stop.nyc.id,{lo,hi}=brightonSites[id]
  const views=lookouts(c,stop)
  assert.equal(views.length,viewCount)
  for(const v of views){
    const at=stop.d+v.offset
    for(const k of [-1,1]){
      const next=nyc.walk(at,v.x,k*.173,0,v.height)
      close(next.d,at+k*.173,v.name+' walking surface')
      close(next.height,v.height,v.name+' floor')
      ray?.({d:at,x:v.x,height:v.height},next,v.name)
    }
  }
  assert.equal(views.at(-1).height,0)
  if(!ray)return
  const at=(d,x,y)=>coord(state.frame(ground,d),x,y)
  for(const d of crossings??(id==='D34'?[51.451,118.961]:id==='D37'?[-45.23]:[-314.969,31.51,201.64])){
    const skew=d===31.51?.392:0
    for(const k of [-1,1]){
      const u=d+2.178*k
      ray(at(u-27*skew,-27,2.873),at(u+27*skew,27,2.873),'road '+d)
    }
  }
  for(const h of [1.546,3.816])for(const k of [-1,1])for(const i of [0,1,2,3]){
    let prior
    for(let d=lo;d<=hi;d+=2){
      const pos=main.d+main.c*d,offsets=trackOffsets(c,pos)
      assert.equal(offsets.length,4)
      const p=c.place(pos,offsets[i]+k*1.519,h)
      const to=new Vector3(p.x,p.y,p.z)
      if(prior)ray(prior,to,id+' '+d+' on track '+i)
      prior=to
    }
  }
}

export function oneWay({nyc,at,trace,main},d,k){
  const start=floor(d-2.166*k,west),exit=floor(d+5.189*k,west)
  trace('west exit',[start,exit])
  const p=at(exit),q=nyc.walk(p.d,p.x,-k*main.c*7.175,0,p.height)
  assert.ok(Math.abs(q.d-p.d)<5.535,'the western rotor must remain exit-only')
}
