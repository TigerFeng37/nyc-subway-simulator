import {test} from 'node:test'
import assert from 'node:assert/strict'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {roomFrame,position,local} from '../src/scene/hub-plan.ts'
import {surface,heads,stairAxis} from '../src/scene/fort-washington-plan.ts'
import {crossing,pair} from './paid-crossing.mjs'
import {liftMouth,ride} from './paid-lift.mjs'

for(const [id,service,dir] of [['112','1',1],['112','1',-1],['A09','A',1],['A09','A',-1],['A09','A2',1],['A09','A2',-1],['A09','C',1],['A09','C',-1]]){
  test('168 Street both lobbies, elevators, ramp and IND mezzanine on '+service+' '+dir,t=>{
    const fixture=crossing(t,id,service,dir)
    const {services,state,transfer,path,tracks,flights}=fixture
    assert.equal(services.get('112'),'1')
    assert.equal(services.get('A09'),'AA2C')
    tracks()
    assert.deepEqual(flights(),{'112':2,A09:18})
    const cars=hubLifts(state)
    const lift=key=>cars.find(q=>q.spec.code===key)
    assert.deepEqual(cars.map(q=>q.spec.code).sort(),['EL111','EL112','EL113','EL114','EL139','EL140','EL141'])
    const west=roomFrame(0,0,0,.10611),east=roomFrame(40.05,55.76,30.635,-.213)
    const at=(d,x,h=31.174)=>position(west,d,x,h),ind=(d,x)=>position(east,d,x)
    const irt=lift('EL112'),indLift=lift('EL141')
    const a=liftMouth(irt),z=liftMouth(irt,true)
    assert.equal(transfer(a),'to-A09')
    assert.equal(transfer(z),'to-112')
    assert.equal(transfer({...a,h:0}),undefined)
    path('IRT southbound platform to raised vestibule',[at(27.18,-6.362,0),at(27.18,-11.134,.672),at(19.7385,-11.134,.672),a],true)
    ride(fixture,irt,false,true)
    const line=state.lines.get('A09')
    const [high,low]=pair(line,line.flights.find(q=>q.o.ramp))
    path('Broadway bank to St Nicholas Avenue',[z,at(19.7385,-8),at(28,-8),at(28,3),
      high,low,ind(-26,-9.227),ind(26.659,-9.227),ind(26.659,-6.127),liftMouth(indLift,true)],true)
    const bottom=ride(fixture,indLift,true,true)
    path('IND car to express track',[bottom,ind(21.541,-4.431)].map(q=>({...q,h:26})),true)
    // Walk both directions through each control, alongside the open
    // gate leaves and from the actual head of each flight to the curb.
    const streets=[...state.lines.values()].flatMap(l=>l.flights.filter(q=>q.to===surface).map(q=>[l,q]))
    assert.equal(streets.length,7)
    function entrance(name,points){
      const axis=stairAxis(name),pt=position(axis,0,0)
      const list=streets.filter(([,q])=>Math.abs(local(q.axis,pt).d)<.05&&Math.abs(local(q.axis,pt).x)<.05)
      assert.equal(list.length,1,name)
      const [l,q]=list[0]
      assert.equal(l.id,heads[name].id)
      path(name+' street walk',[...points,...pair(l,q),position(axis,1.69,0,surface-axis.h)],true)
    }
    const broad=[z,at(19.7385,-8),at(28,-8),at(28,-.737),at(39.925,-.737),at(40.544,-15.447)]
    entrance('north',[...broad,at(42.381,-17.918)])
    entrance('south',broad)
    const gates=[ind(-6.547,2.118),ind(-6.547,10.25)]
    entrance('se',[...gates,ind(-6.547,14.882)])
    const cab=lift('EL139')
    path('stair-free street car',[...gates,ind(-8.412,9.613),liftMouth(cab)],true)
    const curb=ride(fixture,cab,false,true)
    path('street car to sidewalk',[curb,position(east,-8.02,9.613,surface-east.h)],true)
    ride(fixture,cab,true,true)
    entrance('park',[ind(-6.712,-1.128),ind(-6.712,-15.421)])
    const end=[ind(79.232,0),ind(97.869,0)]
    entrance('ne',[...end,ind(98.024,12.881)])
    entrance('sw',[...end,ind(103.623,0),ind(103.623,-16.735)])
    entrance('nw',[...end,ind(103.623,0),ind(103.623,-12.389),ind(109.241,-12.389)])
    ride(fixture,indLift,false)
    ride(fixture,irt,true)
    if(id==='112'&&dir===1)for(const q of cars)if(q!==irt&&q!==indLift){
      ride(fixture,q,true,true)
      ride(fixture,q,false)
    }
  })
}
