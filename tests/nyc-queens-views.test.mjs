import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {archerPlace} from '../src/nyc-archer-site.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {position} from '../src/scene/hub-plan.ts'
import {headroom} from './hub-rays.mjs'
import {fixture,close} from './atlas-station.mjs'

// Catch views that are aligned to the active rail instead of station
// centre, or that put the player on top of a column or stair opening.
const stations={
  G09:['R','M'],G10:['R','M'],G11:['R','M'],G12:['R','M'],G13:['R','M'],
  G05:['E','J','Z'],G06:['E','J','Z'],G07:['E'],
  128:['1','2','3'],A28:['A','C','E'],G08:['M','R','E','F','FX'],
  F07:['F','FX'],F06:['E','F','FX'],F05:['F','FX'],F04:['F','FX'],
  F03:['F','FX'],F02:['F','FX'],F01:['F','FX']
}
for(const [id,routes] of Object.entries(stations)){
  for(const route of routes)for(const dir of [1,-1]){
    test('public views at '+id+' '+route+' '+dir+' have clear footing and headroom',t=>{
      const data=fixture(t,id,route,dir)
      const {nyc,course,stop}=data,main=nyc.times?.state.main
      const eye=p=>main?p:new Vector3().copy(archerPlace(course,stop.d,p.d,p.x,data.f+p.height+1.673))
      const shots=lookouts(course,stop),ray=headroom(data)
      assert.ok(shots.length>=3)
      if(['G05','G06','G07'].includes(id))assert.equal(shots.length,id==='G06'?8:7)
      for(const view of shots){
        const {name,offset,x,height,bearing}=view
        const d=stop.d+offset
        assert.ok(bearing>=0&&bearing<360)
        const p=main?position(main.axis,d,x,height):{u:x,v:offset,h:height}
        const label=name+' at '+[p.u,p.v,p.h].join('/')
        if((id==='F07'||id==='F05')&&!height)assert.equal(Math.sign(p.u),-dir,label)
        for(const [a,b] of [[.09,0],[-.09,0],[0,.09],[0,-.09]]){
          const q=nyc.walk(d,x,a,b,height)
          close(q.d,d+a,label+' along')
          close(q.x,x+b,label+' across')
          close(q.height,height,label+' level')
          ray?.(eye({d,x,height}),eye(q),label)
        }
      }
    })
  }
}
