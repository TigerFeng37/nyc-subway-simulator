import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks} from '../src/union.ts'
import {districtClear,districtOrigins} from '../src/nyc-mixed-stations.ts'
import {avenue,position,local} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'
import {crossLevel} from './cross-level.mjs'
import {close} from './atlas-station.mjs'

const h=3.9624,y=7.303
const S=(d,x)=>position(avenue(0),d,x)
const U=(d,x)=>position(avenue(h),d,x)
const V=(d,x)=>position(avenue(y),d,x)

function checkRoom(data,route,dir,rails,lane,surfaces){
  const {state,course,nyc,at,stop,batch,steps,ray,allFlights,both}=data
  const {id,axis,ctx}=state.main
  const centers=ctx[0].plan.rails.map(r=>position(axis,axis.d,r).u).sort((a,b)=>a-b)
  assert.equal(centers.length,2)
  for(const [i,x] of centers.entries())close(x,i?rails:-rails)
  const survey=districtOrigins(course).filter(q=>q.site.tracks[id])
  assert.equal(survey.length,1)
  const {site}=survey[0],track=site.tracks[id]
  close(track.h,state.frame(avenue(0),0).y)
  close(track.h+y,site.street)
  for(const q of state.main.flights.filter(t=>t.axis)){
    const {u,v}=position(q.axis,q.o.ascent>0?q.o.z:q.o.a,(q.o.r+q.o.l)/2)
    const a=track.angle
    const X=track.u+Math.sin(a)*v+Math.cos(a)*u
    const Y=track.v+Math.cos(a)*v-Math.sin(a)*u
    assert.ok(districtClear(survey,site.x+X,site.z-Y),'reservation for stair at '+[u,v])
  }
  for(const k of [-1,1]){
    const p=at(S(0,k*(id==='237'?4.371:4.467)))
    const trains=nyc.choice(p.d,p.x,p.height)?.trains.map(t=>[t.route,t.dir]).sort()
    const expected=['2','3'].filter(r=>r!==route||id==='238'&&dir!==-k)
    assert.deepEqual(trains,expected.map(r=>[r,-k]))
    both('alongside the train '+k,[S(-73,k*lane),S(73,k*lane)])
  }
  assert.equal(allFlights(),6)
  const flow=hallFlow({batch,st:stop})
  assert.ok(flow.lanes.filter(l=>l.axis.h===h).length>=2)
  const materials=new Set()
  for(const group of [batch.group,steps.group])group.traverse(o=>materials.add(o.material?.name))
  for(const name of ['atlas-roosevelt-mesh','atlas-eastern-whitewash',...surfaces])assert.ok(materials.has(name),name)
  if(!ray)return
  for(const rail of ctx[0].plan.rails)for(const x of [-1.292,0,1.292]){
    let previous
    for(let d=-79.5;d<=79.5;d+=3){
      const p=course.place(stop.d+d,rail+x,4.055),v=new Vector3(p.x,p.y,p.z)
      if(previous)ray(previous,v,id+' vehicle envelope '+[rail,x,d])
      previous=v
    }
  }
}

function ride({state,at,nyc},e){
  const {axis:a,rise,code,through,depth}=e.spec
  let p=at(position(a,-1.106,0))
  const call=d=>{
    const dest=at(position(a,d,0))
    const dt=dest.d-p.d,dx=dest.x-p.x,dist=Math.max(1,Math.hypot(dt,dx)/.071)
    p=nyc.times.walk(p.d,p.x,p.height,dt/dist,dx/dist,.05)
    const q=local(a,position(state.main.axis,p.d,p.x,p.height))
    return Math.abs(q.d-d)<.001
  }
  const approach=d=>{
    for(let i=0;i<160;i++)if(call(d))return
    assert.fail(code+' blocked at '+d+' ('+JSON.stringify(p)+')')
  }
  for(const h of [rise,0]){
    approach(depth/2)
    for(let j=0;j<260&&e.stage!=='leaving';j++)call(depth/2)
    assert.equal(e.stage,'leaving',code)
    close(e.floor,h+a.h,code+' arrival')
    close(p.height,h+a.h,code+' cabin')
    approach(through&&h?depth+1.08:-1.106)
    close(p.height,h+a.h,code+' landing')
  }
}

for(const dir of [-1,1])for(const route of ['2','3']){
  test('Grand Army Plaza, '+route+' direction '+dir,t=>{
    const data=crossLevel(t,'237',route,dir)
    const {state,both}=data
    checkRoom(data,route,dir,6.945,3.399,['atlas-eastern-P-insert','bmt-plaza-relief','plaza-bicycles',
      'eastern-plaza-irt','atlas-booth-R059','eastern-entrance-plaza'])
    assert.equal(state.main.ctx.length,1)
    assert.equal(hubLifts(state).length,0)
    const middle=U(-61.044,.196)
    for(const k of [-1,1]){
      both('divided stair to R059 '+k,[
        S(-31.69,k*.74),U(-42.631,k*.74),U(-42.631,k*2.464),U(-52.431,k*2.464),U(-52.431,.196),middle
      ])
      both('second platform stair '+k,[S(-53.451,k*.69),U(-42.631,k*.69),U(-42.631,k*2.464)])
    }
    both('northeast exit',[middle,U(-62.184,.196),U(-62.184,18.6),V(-42.65,18.6)])
    both('southeast exit',[middle,U(-62.184,.196),U(-62.184,12.691),U(-52.233,12.691),U(-52.233,9.21),V(-61.776,9.21)])
    both('southwest exit',[middle,U(-61.044,-11.83),V(-70.814,-11.83)])
    both('northwest exit',[middle,U(-61.044,-17.45),V(-39.712,-17.45)])
  })
  test('Eastern Pkwy–Brooklyn Museum, '+route+' direction '+dir,t=>{
    const data=crossLevel(t,'238',route,dir)
    const {state,both}=data
    checkRoom(data,route,dir,1.93,5.24,['atlas-eastern-M-insert','atlas-eastern-museum-name',
      'atlas-eastern-fragment-niche','atlas-booth-R060','eastern-museum-front','eastern-entrance-EL755'])
    assert.equal(state.main.ctx.length,2)
    const elevators=hubLifts(state)
    assert.deepEqual(elevators.map(e=>e.spec.code).sort(),['EL755','EL756','EL757'])
    for(const k of [-1,1]){
      both('west platform stair '+k,[S(-36.86,k*5.234),S(-36.86,k*8.592),U(-50.118,k*8.592),U(-50.118,k*1.926)])
      both('east platform stair '+k,[S(-63.63,k*5.234),S(-63.63,k*8.592),U(-50.118,k*8.592),U(-50.118,k*1.926)])
      both('recessed elevator lobby '+k,[S(-38.53,k*5.11),S(-38.53,k*12.176),S(-39.494,k*12.176)])
      both('step-free via the wide fare gate '+k,[
        U(-44.26,k*12.176),U(-44.26,k*10.345),U(-50.216,k*10.345),U(-50.216,5.973),
        U(-28.668,5.973),U(-28.668,-9.27),U(-31.88,-9.27)
      ])
    }
    both('north median',[U(-50.118,1.94),U(-42.988,1.94),U(-42.988,.196),U(-28.851,.196),
      U(-28.851,23.097),V(-50.39,23.097)])
    both('museum entrance',[U(-50.118,-1.94),U(-42.988,-1.94),U(-42.988,.196),U(-28.851,.196),
      U(-28.851,-15.59),V(-44.619,-15.59)])
    both('elevator to museum plaza',[V(-31.88,-9.27),V(-29.93,-9.27),V(-29.93,-17.97),V(-44.29,-17.97)])
    for(const e of elevators){
      const {code,through,axis}=e.spec
      if(code!=='EL755'){
        assert.equal(through,true)
        assert.equal(Math.sign(axis.u),code==='EL756'?1:-1)
      }
      ride(data,e)
    }
  })
}

for(const route of ['4','5'])for(const dir of [-1,1]){
  test(route+' express stays below both local station boxes, direction '+dir,()=>{
    const {line}=unionJourney(route,dir,false,true)
    const c=new Course(line,dir,unionTracks(line))
    const franklin=c.stations.find(s=>s.nyc?.id==='239')
    for(const [id,offset,upper] of [['237',1254,27.702],['238',546,38.5]]){
      assert.ok(!c.scenery.some(s=>s.nyc?.id===id))
      assert.ok(!c.stations.some(s=>s.nyc?.id===id))
      for(const delta of [-76,0,76]){
        const d=franklin.d-dir*(offset+delta)
        assert.ok(c.tunnel(d))
        assert.ok(c.frame(d).y+4.75<upper,'clear of upper track bed')
      }
    }
  })
}
