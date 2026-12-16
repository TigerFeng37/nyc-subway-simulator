import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture} from './atlas-station.mjs'

// MTA station amenities, November 2026. The Gowanus FEIS distinguishes
// the high exits and gives the split at Bergen Street by entrance.
const equipment={
  //   Waist, high-both, high-exit, AutoGate, OMNY, Help Point
  F20:[7,5,2,0,2,9],
  F21:[6,5,4,0,2,8],
  F22:[4,0,0,1,1,5],
  F24:[7,0,0,1,2,8],
  F25:[3,7,3,1,2,10],
  F26:[3,3,1,1,2,8],
  F27:[7,3,2,2,4,8],
  // Both landings outside the sealed house at Avenue I and Avenue U
  // are listed for entry and exit in the current entrance inventory.
  F29:[3,3,1,1,2,6],
  F30:[3,2,0,1,2,8],
  F31:[3,2,0,0,1,4],
  F32:[3,0,0,0,1,4],
  F33:[3,2,1,1,2,6],
  F34:[3,0,0,0,1,4],
  F35:[7,2,0,2,2,9],
  F36:[3,2,0,0,1,4],
  F38:[3,0,0,0,1,4],
  F39:[3,0,1,0,1,2]
}
for(const [id,expected] of Object.entries(equipment))for(const dir of [1,-1]){
  test('Culver fare control and Help Points at '+id+' direction '+dir,t=>{
    const {steps,batch}=fixture(t,id,id<'F29'?'G':'F',dir)
    const totals={}
    for(const root of [steps,batch])root.group.traverse(m=>{
      const key=m.material?.name
      if(m.count)totals[key]=(totals[key]??0)+m.count
    })
    const high=totals['bergen-heet']??0,exit=totals['bergen-hxt']??0
    // AutoGates have a sign and a reader on each side. A high entry
    // and exit gate has only one reader, and a high exit has none.
    const signs=totals['culver-autogate']??0
    const waist=totals['bergen-tap']-high-signs
    assert.deepEqual([waist,high,exit,signs/2,totals['verdi-vendor'],totals['nyc-help-controls']],expected)
  })
}
