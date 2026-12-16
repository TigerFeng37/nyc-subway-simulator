import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {local,position} from '../src/scene/hub-plan.ts'
import {loft,william} from '../src/scene/fulton-plan.ts'
import {crossing,pair,point} from './paid-crossing.mjs'
import {headroom} from './hub-rays.mjs'
import {passengerDoors} from '../src/scene/commuter-platform.ts'
import {intervals} from '../src/scene/nyc-barriers.ts'

const hall=(d,x=0)=>position(william(loft),d,x)
const stop=(d,x=0)=>position(william(0),d,x)
for(const dir of [1,-1])for(const route of ['2','3'])test('William Street from '+route+' '+dir,t=>{
  const scene=crossing(t,'229',route,dir)
  const {data:{nyc,keys,course,stop:platform,steps,batch},services,state:{main},path}=scene
  const {deck}=main.ctx[0]
  assert.equal(services.get('229'),'23')
  assert.ok(services.get('A38').includes('C'))
  const count=key=>{
    let total=0
    for(const group of [batch.group,steps.group])group.traverse(o=>{
      if(o.material?.name===key)total+=o.count??1
    })
    return total
  }
  for(const key of ['fulton-229-F','fulton-229-scroll','fulton-229-tablet','fulton-229-fulton-exit',
    'fulton-229-portal','irt-grate-riser','atlas-roosevelt-mesh'])assert.ok(keys.has(key)||count(key)>0,key)
  assert.equal(count(deck.panels.clock)+count(deck.panels.clockReverse),10)
  const hallModel=steps.group.getObjectByName('Fulton St / William St')
  assert.equal(hallModel.children.find(q=>q.material.name==='verdi-tap').count,19)
  assert.equal(count('atlas-booth-N098'),1)
  const stairs=main.flights.filter(q=>!q.lift&&!q.axis)
  const [a,b,...rest]=stairs.map(q=>pair(main,q))
  path('between R114 stairs',[...a,...b.toReversed()],true)
  path('north control',[a[1],hall(55.134),hall(55.134,1.662)],true)
  for(const [foot,top] of rest){
    const d=local(william(loft),top).d
    path('Fulton St exit '+d,[foot,top,hall(d,1.547),hall(25.793,1.547),hall(25.793),hall(28.812)],true)
  }
  path('William St north',[hall(-25.574,1.548),hall(-25.574,4.125),hall(-28.981,4.125)],true)
  path('William St south and John St',[hall(-42.727,4.125),hall(-48.987,4.125)],true)
  path('south lift',[hall(23.736),hall(23.736,1.549),hall(-72.894,1.549),hall(-72.894)],true)
  const [stair,down,up]=main.flights.filter(q=>q.axis)
  assert.equal(down.o.motor,-1)
  assert.equal(up.o.motor,1)
  path('transfer under the brick arch',[...pair(main,stair),point(115.482,2.842,loft),hall(23.756),
    ...rest[0].toReversed()],true)
  path('paired escalators',[...pair(main,up),point(97.126,-4.06,loft),point(97.126,-2.308,loft),
    ...pair(main,down).toReversed()])
  for(const [d,x,t,u] of [[55.133,1.739,55.133,2.736],[-29.103,4.365,-30.362,4.365],
    [-42.86,4.365,-41.365,4.365],[-49.587,4.365,-51.237,4.365],[28.616,0,30.32,0]]){
    const a=local(main.axis,hall(d,x)),z=local(main.axis,hall(t,u))
    const p=nyc.walk(a.d,a.x,z.d-a.d,z.x-a.x,a.height)
    assert.ok(Math.hypot(p.d-z.d,p.x-z.x)>.613,'fare boundary '+d)
  }
  const ray=headroom(scene.data)
  for(const k of [1,-1]){
    path('platform aisles '+k,[stop(-77,k*1.498),stop(-71,k*1.498),stop(-70.6,k*1.714),stop(-66,k*1.714),stop(-65,k*1.498),stop(12.977,k*1.498),stop(12.977,k*.677),
      stop(38.49,k*.677),stop(38.49,k*1.498),stop(76.573,k*1.498)],true)
    const spans=intervals(main.ctx[0],k)
    for(const {d} of passengerDoors(course,platform)){
      const u=k<0?d:2*platform.d-d,w=course.line.train.doorWidth/2
      assert.ok(spans.every(({a,z})=>u+w+.38<a||u-w-.38>z))
    }
    if(ray)for(const x of main.ctx[0].plan.rails)for(const y of [2.41,4.299]){
      let last
      for(let v=-91;v<=91;v+=2){
        const q=course.place(deck.d+v,x+k*1.318,y),next=new Vector3(q.x,q.y,q.z)
        if(last)ray(last,next,'William Street train '+[k,v,x,y])
        last=next
      }
    }
  }
})
