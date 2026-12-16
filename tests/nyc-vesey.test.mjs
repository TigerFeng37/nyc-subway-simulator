import test from 'node:test'
import assert from 'node:assert/strict'
import {course} from './nyc-render-helpers.mjs'
import {section} from '../src/union.ts'

for(const dir of [1,-1])test('1 bends at the Vesey St end of WTC Cortlandt, direction '+dir,()=>{
  const c=course('1',dir),half=c.lengthOfCar/2
  const stop=c.stations.find(s=>s.nyc.id==='138')
  const {decks,rails}=section(stop)
  assert.equal(rails.length,2)
  assert.equal(decks.length,2)
  assert.ok(decks[0].left>rails[0]&&decks[1].right<rails[1])
  const f=c.frame(stop.d)
  const angle=n=>Math.atan2(dir*-c.frame(stop.d-n*dir).dx,dir*c.frame(stop.d-n*dir).dz)
  assert.ok(Math.abs(angle(0)-.2945)<.003)
  assert.ok(Math.abs(angle(79)-.3906)<.004)
  // A full-length straight south half, followed by a gentle curve
  // toward the east. The two sides of the station share its radius.
  for(const [n,x] of [[-79,0],[0,0],[48,.65],[79,2.98]]){
    const p=c.frame(stop.d-dir*n)
    assert.ok(Math.abs(dir*(f.dz*(p.x-f.x)-f.dx*(p.z-f.z))-x)<.04)
  }
  for(let d=-stop.half-half;d<=stop.half+half;d+=.8){
    for(const side of [-1,1])for(let j=0;j<=16;j++){
      const i=half*(j/8-1)
      if(Math.abs(d-i)<=stop.half)assert.ok(c.bodyEdge(stop.d+d,i,side)<stop.edge-.06)
    }
  }
})
