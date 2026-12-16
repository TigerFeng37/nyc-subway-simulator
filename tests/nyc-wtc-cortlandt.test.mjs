import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {position} from '../src/scene/hub-plan.ts'
import {greenwich,mainFloor} from '../src/scene/oculus-plan.ts'
import {ride,liftMouth} from './paid-lift.mjs'
import {crossing,pair} from './paid-crossing.mjs'
import {headroom} from './hub-rays.mjs'

for(const [id,route] of [['138','1'],['E01','E']])for(const dir of [-1,1])
test('WTC Cortlandt both platforms from '+route+' '+dir,t=>{
  const scene=crossing(t,id,route,dir)
  const {path,state,data:{steps},services}=scene
  const m=state.lines.get('138')
  const {axis,ctx:[{north}],flights:[west,east,escalator,south]}=m
  assert.equal(services.get('138'),'1')
  const counts=new Map()
  const groups=[m.batch.group,steps.group.getObjectByName('World Trade Center / Greenwich Street platforms')]
  for(const g of groups)g.traverse(o=>{
    const key=o.material?.name
    if(key)counts.set(key,(counts.get(key)??0)+(o.count??1))
  })
  assert.equal(counts.get('nyc-help-controls'),16)
  assert.equal(counts.get('verdi-tap'),32)
  assert.equal(counts.get('wtc-cortlandt-name'),8)
  assert.equal(counts.get('union-ES353-tread'),37)
  assert.equal([...counts].reduce((sum,[k,n])=>sum+(/138.*clock/.test(k)?n:0),0),40)
  const cars=hubLifts(state).filter(car=>['EL712','EL713','EL736'].includes(car.spec.code))
  assert.equal(cars.length,3)
  for(const car of cars){
    ride(scene,car,false,true)
    ride(scene,car,true,true)
  }
  const at=(code,up=false)=>liftMouth(cars.find(car=>car.spec.code===code),up)
  path('Step-free connection',[at('EL712'),at('EL713')],true)
  path('Paid crossunder',[...pair(m,west).toReversed(),...pair(m,east)],true)
  path('Uptown moving stair',pair(m,escalator))
  path('South passage',pair(m,south),true)
  for(const k of [-1,1]){
    const up=(d,x)=>position(greenwich(),d,x)
    path('Full curved platform '+k,Array.from({length:77},(_,j)=>
      position(axis,axis.d+north*(j*2-76),axis.x+north*k*5.558)),true)
    path('To platform '+k,[pair(m,k<0?west:east)[1],up(39,k<0?-10.39:12.422),up(39,k*5.577)],true)
    if(id!=='138')continue
    const ray=headroom(scene.data)
    if(ray)for(const x of m.ctx[0].plan.rails)for(const y of [2.41,4.299]){
      let last
      for(let v=-78;v<=78;v+=2){
        const q=m.batch.course.place(m.st.d+v,x+k*1.318,y)
        const next=new Vector3(q.x,q.y,q.z)
        if(last)ray(last,next,'Greenwich road '+[k,v,x,y])
        last=next
      }
    }
  }
  path('South gates',[pair(m,south)[0],position(greenwich(mainFloor),-54.645,2.922)],true)
})
