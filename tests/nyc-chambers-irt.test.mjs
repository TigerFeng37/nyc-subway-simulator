import test from 'node:test'
import assert from 'node:assert/strict'
import {districtOrigins} from '../src/nyc-mixed-stations.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {chambersSite} from '../src/scene/chambers-irt-site.ts'
import {chambersIRT} from '../src/scene/chambers-irt.ts'
import {gallery,pavement,top} from '../src/scene/chambers-irt-plan.ts'
import {crossing,pair,point} from './paid-crossing.mjs'
import {liftMouth,ride} from './paid-lift.mjs'

const hall=(u,v)=>point(u,v,gallery)
const outside=(u,v)=>point(u,v,pavement)
for(const route of ['1','2','3'])for(const dir of [1,-1]){
  test('Chambers IRT, West Broadway and Bogardus Plaza from '+route+' '+dir,t=>{
    const scene=crossing(t,'137',route,dir)
    const {data:{course,batch,steps},services,state,path}=scene
    const {main}=state
    assert.equal(districtOrigins(course).filter(o=>o.site===chambersSite).length,1)
    assert.equal(services.get('137'),'123')
    assert.equal(chambersIRT.daylight(outside(10.149,-1.961)).outside,1)
    assert.equal(chambersIRT.daylight(hall(-6,1)).sky,0)
    scene.tracks()
    const counts=new Map()
    for(const g of [batch.group,steps.group])g.traverse(q=>{
      const key=q.material?.name
      if(key)counts.set(key,(counts.get(key)??0)+(q.count??1))
    })
    assert.equal(counts.get('nyc-help-controls'),6)
    assert.equal(counts.get('verdi-tap'),16)
    assert.equal(counts.get('bogardus-clock'),2)
    assert.equal(counts.get('chambers-street-subway'),10)
    assert.ok(counts.get('irt-college-hall')>50)
    for(const {deck} of main.ctx){
      assert.equal(counts.get(deck.panels.clock)+counts.get(deck.panels.clockReverse),8)
    }
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(c=>c.spec.code).sort(),['EL336','EL337','EL338'])
    // Run the actual cars before walking the lift ramps. The ramp
    // walk itself calls each car to the upper landing.
    for(const car of cars){
      assert.ok(car.spec.through)
      assert.equal(car.spec.rise,car.spec.code==='EL336'?pavement-gallery:top)
      ride(scene,car,false,true)
      ride(scene,car,true,true)
    }
    assert.deepEqual(scene.flights(),{'137':15})
    const gates=hall(0,-6.123)
    for(const s of [-1,1]){
      const x=s<0?-6.019:6.009,inside=s*3.296
      const a=hall(x,-26.426),b=hall(x,-27.962),c=hall(x,1.932),d=hall(x,13.094)
      path('opposing grate flights',[a,b],true)
      const foot=hall(x,-16.474)
      path('south gate',[a,hall(inside,a.v),hall(inside,foot.v),foot],true)
      const car=cars.find(c=>c.spec.code===(s<0?'EL338':'EL337'))
      path('ramp to south gate',[liftMouth(car,true),foot,hall(inside,foot.v),
        hall(inside,-10.54),hall(s*4.131,-10.54),hall(s*4.131,gates.v),gates],true)
      path('north gate',[d,hall(inside,d.v),hall(inside,c.v),
        hall(s*2.403,c.v),hall(s*2.403,gates.v),gates],true)
      path('north turn',[c,hall(inside,c.v)],true)
      for(const u of [x+1.976,x-1.976])
        path('local and express aisles',[point(u,-71.08),point(u,76.731)],true)
    }
    const stairs=main.flights.filter(f=>f.to===pavement).map(f=>pair(main,f))
    const west=hall(-11.768,gates.v),sw=hall(-11.768,-20.025)
    path('SW West Broadway',[gates,west,sw,...stairs[2]],true)
    path('SW Chambers',[sw,...stairs[3]],true)
    const car=cars.find(c=>c.spec.code==='EL336')
    path('Hudson and street elevator',[west,hall(-18.178,gates.v),hall(-18.178,12.73),
      liftMouth(car),...stairs[4],outside(-18.013,1.908),outside(-14.171,-2.519)],true)
    const east=hall(8.163,gates.v)
    path('NE',[gates,east,hall(east.u,stairs[0][0].v),...stairs[0]],true)
    path('SE',[east,hall(east.u,stairs[1][0].v),...stairs[1]],true)
  })
}
