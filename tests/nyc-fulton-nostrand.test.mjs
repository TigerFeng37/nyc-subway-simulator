import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture,close} from './atlas-station.mjs'
import {stationLevels} from '../src/scene/atlas-levels.ts'
import {section} from '../src/union.ts'
import {serviceLevel} from '../src/nyc-stacks.ts'
import {headroom} from './hub-rays.mjs'

for(const route of ['A','C'])for(const dir of [1,-1])test('A46 east controls, '+route+' '+dir,t=>{
  const data=fixture(t,'A46',route,dir)
  const {course,stop,plan,nyc,batch}=data
  const other=serviceLevel(course,stop)
  const h=Math.max(0,other.track.y)
  const upper=h>0?section(other.platform):plan
  const levels=stationLevels(batch)
  const ray=headroom(data)
  const eye=p=>batch.coord(p.d,p.x,nyc.f+p.height+1.668)
  assert.equal(levels.flights.filter(q=>!q.o.ramp).length,8)
  for(const deck of upper.decks){
    const s=deck.inward,up=dir*s<0
    const gate=up?-51.612:-59.943
    const d=deck.d-dir*gate
    const wall=s>0?deck.right:deck.left
    const point=u=>({d,x:wall+u*s,height:h})
    let p=point(-2.214)
    for(let i=0;i<16;i++){
      const q=nyc.walk(p.d,p.x,0,s*.269,p.height)
      close(q.x,p.x+s*.269)
      close(q.height,h)
      ray?.(eye(p),eye(q),'A46 Nostrand Avenue to paid side')
      p=q
    }
    const end=nyc.walk(p.d,p.x,0,s*3.572,p.height)
    assert.ok((end.x-wall)*s<2.731)
  }
})
