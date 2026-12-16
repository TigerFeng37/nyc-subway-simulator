import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,point} from './paid-crossing.mjs'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'

for(const dir of [1,-1])test('Wakefield · fare bank behind both stop beams · '+dir,t=>{
  const exam=crossing(t,'201','2',dir)
  const {data,path,state:{main}}=exam
  assert.equal(data.plan.rails.length,2)
  assert.equal(data.plan.remnants.length,2)
  assert.equal(data.plan.decks.length,1)
  assert.equal(data.plan.decks[0].island,true)
  const q=terminalPlan(data.batch.course).ends.find(q=>q.id==='201')
  assert.equal(q.buffers.length,2)
  for(const {d} of q.buffers)assert.ok(Math.abs(d-main.axis.d)<84.45)
  for(const s of [-1,1]){
    path('boarding to waiting area',[point(s*2.047,-69.3),point(s*2.047,76.527),point(s*.917,76.527),
      point(s*.917,86.839),point(s*7.243,86.839),point(s*7.243,92.891)],true)
  }
  path('both sides',[point(-6.072,92.912),point(6.072,92.912)],true)
  assert.equal(hallFlow({batch:data.batch,st:data.stop,nyc:data.nyc}).lanes.length,2)
})
