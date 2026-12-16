import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'

// MTA station amenities, November 2026. Exit-only rotors are counted
// separately using photographs and the current entrance inventory.
const equipment={
  //   Tripod, high entry/exit, high exit, AutoGate, OMNY, Help Point
  A43:[6,4,0,0,1,8],
  A44:[9,2,0,0,2,9],
  A46:[8,0,0,0,4,20],
  A47:[6,0,0,0,1,7],
  A48:[8,1,0,2,2,8],
  A49:[4,0,1,0,1,6],
  A50:[3,2,2,1,2,7],
  A52:[3,0,0,0,1,6],
  A53:[3,0,0,0,1,6],
  A54:[3,0,0,0,1,6],
  A55:[6,0,0,1,3,6]
}
for(const [id,expected] of Object.entries(equipment))for(const dir of [1,-1]){
  test('Fulton control equipment at '+id+' direction '+dir,t=>{
    const {steps,batch}=fixture(t,id,id==='A46'&&dir>0?'A':'C',dir)
    const totals={}
    for(const root of [steps,batch])root.group.traverse(m=>{
      const key=m.material?.name
      if(m.count)totals[key]=(totals[key]??0)+m.count
    })
    const high=totals['bergen-heet']??0,exit=totals['bergen-hxt']??0
    const signs=totals['culver-autogate']??0
    const waist=totals['bergen-tap']-high-signs
    assert.deepEqual([waist,high,exit,signs/2,totals['verdi-vendor'],totals['nyc-help-controls']],expected)
  })
}
