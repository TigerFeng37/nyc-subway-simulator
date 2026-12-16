import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {local,position} from '../src/scene/hub-plan.ts'
import {broadway,mezz,park,parkV,split} from '../src/scene/wtc-plan.ts'
import {crossing,pair,point} from './paid-crossing.mjs'
import {headroom} from './hub-rays.mjs'
import {passengerDoors} from '../src/scene/commuter-platform.ts'
import {intervals} from '../src/scene/nyc-barriers.ts'
import {close} from './atlas-station.mjs'

const p=(u,v=0,h=park)=>point(u,parkV+v,h)
const hall=(u,v=0)=>p(u,v,broadway)
for(const dir of [1,-1])for(const route of ['2','3'])test('Park Place from '+route+' '+dir,t=>{
  const scene=crossing(t,'228',route,dir)
  const {data:{nyc,keys,course,stop,steps,batch},services,state:{main},path}=scene
  const {deck}=main.ctx[0]
  const [left,right,middle,up,down,church,north,south]=main.flights
  assert.equal(up.o.motor,1)
  assert.equal(down.o.motor,-1)
  for(const {from,to} of [up,down])close(to-from,30*.3048)
  assert.equal(services.get('228'),'23')
  assert.equal(services.get('E01'),'E')
  assert.ok(services.get('A36').includes('C'))
  const count=key=>{
    let total=0
    for(const group of [batch.group,steps.group])group.traverse(o=>{
      if(o.material?.name===key)total+=o.count??1
    })
    return total
  }
  for(const key of ['irt-park-border','irt-park-P','irt-grate-riser','atlas-roosevelt-mesh'])assert.ok(keys.has(key),key)
  assert.equal(count(deck.panels.clock)+count(deck.panels.clockReverse),5)
  const west=steps.group.getObjectByName('World Trade Center / Park Place paid mezzanine')
  assert.equal(west.children.find(q=>q.material?.name==='verdi-tap').count,4)
  assert.equal(count('atlas-booth-R115'),1)
  for(const q of [left,right,middle,church,north,south])path('stair '+q.from,pair(main,q),true)
  for(const [k,q] of [[1,north],[-1,south]]){
    path('Broadway via fixed stair '+k,[...pair(main,middle),p(78.629,0,split),p(78.629,k*2.443,split),
      ...pair(main,q),hall(67.384,k*2.443),hall(67.384,k*3.896),hall(103.842,k*3.896),hall(103.842),hall(107.387)],true)
  }
  path('ES301 through R115 lobby to ES302',[...pair(main,up),hall(62.681),hall(62.681,3.876),hall(105.813,3.876),
    hall(105.813),...pair(main,down).toReversed()])
  const gate=local(main.axis,hall(107.34))
  const limit=nyc.walk(gate.d,gate.x,main.axis.s*3,0,gate.height)
  assert.ok(position(main.axis,limit.d,limit.x,limit.height).u<108.39)
  const foot=pair(main,church)[0]
  for(const q of [left,right]){
    const [a,z]=pair(main,q)
    path('church transfer',[a,z,point(z.u,86),foot,pair(main,church)[1],point(-10.716,97.878,mezz)],true)
  }
  const ray=headroom(scene.data)
  for(const k of [1,-1]){
    // Pass the stair on its outside, then move to the inside of the
    // support line for the fenced central section.
    for(const [a,z] of [[-50,-14],[40.24,66.114],[66.114,81.986],[81.986,105.29]])
      path('past stair '+[k,a,z],[p(a,1.547*k),p(z,1.547*k)],true)
    path('end to end '+k,[p(-50,1.547*k),p(-14.493,1.547*k),p(-14.493,.614*k),p(39.875,.614*k),
      p(39.875,1.547*k),p(105.29,1.547*k)],true)
    const spans=intervals(main.ctx[0],k)
    for(const {d} of passengerDoors(course,stop)){
      const u=k<0?d:2*stop.d-d,w=course.line.train.doorWidth/2
      assert.ok(spans.every(({a,z})=>u+w+.38<a||u-w-.38>z))
    }
    if(ray)for(const x of main.ctx[0].plan.rails)for(const y of [2.41,4.299]){
      let last
      for(let v=-91;v<=91;v+=2){
        const q=course.place(deck.d+v,x+k*1.318,y),next=new Vector3(q.x,q.y,q.z)
        if(last)ray(last,next,'Park Place road '+[k,v,x,y])
        last=next
      }
    }
  }
})
