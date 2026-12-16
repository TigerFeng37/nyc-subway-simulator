import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster} from 'three'
import {networkData} from '../src/scene/nyc-sign-atlas.ts'
import {position,local,inside} from '../src/scene/hub-plan.ts'
import {tracks,vernon,jackson,base,rise,tread,westGate,curb,stairs,landing} from '../src/scene/vernon-plan.ts'
import {pitch} from '../src/scene/steinway-stiles.ts'
import {crossLevel} from './cross-level.mjs'
import {close} from './atlas-station.mjs'

const T=(d,x,h=0)=>position(tracks,d,x,h)
for(const route of ['7','7X'])for(const dir of [1,-1]){
  test('Vernon Blvd–Jackson Av '+route+'/'+dir+' • four fare areas and eight entrances',t=>{
    const {state,keys,both,allFlights,batch,steps}=crossLevel(t,'721',route,dir)
    assert.equal(state.main.flights.length,10)
    assert.equal(allFlights(),10)
    assert.equal(networkData['721'].column,'Vernon|Blvd–|Jackson|Avenue')
    assert.equal(networkData['721'].alternate,undefined)
    const entries=new Set()
    steps.group.traverse(m=>{if(m.material)entries.add(m.material.name)})
    for(const key of ['name','band'])assert.ok(keys.has('bmt-vernon-'+key),key)
    for(const key of ['bmt-vernon-women','vernon-district','vernon-heet'])assert.ok(entries.has(key),key)
    if(process.env.ATLAS_RAYS){
      // At rail level the pier and the opening must be distinguishable
      // from either side. The arched slot is open low and solid above.
      const axis=state.main.axis
      function across(d,height){
        const a=local(axis,T(d,-.651)),z=local(axis,T(d,.651))
        const from=batch.coord(a.d,a.x,height),to=batch.coord(z.d,z.x,height)
        const ray=new Raycaster(from,to.clone().sub(from).normalize(),0,from.distanceTo(to))
        return ray.intersectObjects(batch.group.children,true).length
      }
      assert.equal(across(0,1.44),0)
      assert.ok(across(0,2.071))
      assert.ok(across(1.118,1.44))
    }
    for(const k of [-1,1]){
      const d=vernon(k),n=k<0?4:3,center=jackson(k),h=rise(k)
      const A=(u,x)=>T(u,x*k)
      const J=(u,x)=>position(landing(k),u,x*k)
      const hall=base+tread(k)+2.272
      both('platform',[A(-85.433,3.914),A(85.44,3.914)])
      for(let i=0;i<n;i++){
        const u=d+(i+.5-n/2)*pitch
        both('Vernon fare '+i,[A(u,6.482),A(u,westGate+1.443)])
      }
      const westAisle=westGate+1.632
      const lane=d+(k<0?.5:0)*pitch
      for(const q of stairs(k,false)){
        const foot=q.head+q.run+.861
        both('Vernon doorway',[A(lane,5.926),A(lane,westAisle),A(foot,westAisle),
          T(foot,q.x),T(q.head-.818,q.x,curb)])
      }
      for(const [i,q] of stairs(k,true).entries()){
        const s=i===0?-1:1,u=center+s*.721
        const foot=q.head-q.s*(q.run+.72)
        const turn=position(q.axis,foot,q.x)
        const landing=T(turn.v,hall*k,h)
        both('Jackson fare '+i,[A(u,6.211),J(u,hall),landing,turn,
          position({...q.axis,h:curb},q.head+q.s*.863,q.x)])
      }
    }
    // No street, platform or stair landing spans the tracks.
    for(const q of state.rooms)for(let u=-88;u<113;u+=.26)
      assert.equal(inside(q,T(u,0,q.axis.h)),false)
    close(state.daylight(T(-38,-11.3,curb)).outside,1)
  })
}
