import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {hallFlow,hallPassengers,pose} from '../src/scene/hub-pedestrians.ts'
import {local,position,inside} from '../src/scene/hub-plan.ts'
import {fixture,close} from './atlas-station.mjs'
import {headroom} from './hub-rays.mjs'

const all={'127':'1','235':'2','R31':'R','D24':'Q','631':'6','635':'6',Q03:'Q',Q04:'Q',Q05:'Q',B06:'M','110':'1','111':'1','112':'1','231':'2',A05:'A',A06:'A'}
const smoke=['127','235','631','635','Q04','110','A06']

function clear(lane,flow,ray){
  if(!ray)return
  const {a,z,x,people:[who]}=lane
  const point=(d,off,h)=>{
    const p=pose(flow,{...lane,x:x+off},{...who,start:d-a},0)
    return new Vector3(p.x,p.y+h,p.z)
  }
  const n=Math.ceil((z-a)/3.14)
  for(let i=0;i<n;i++){
    const start=a+(z-a)*i/n,end=a+(z-a)*(i+1)/n-.001
    for(const side of [-.327,.327])for(const h of [.39,1.18,1.877])
      ray(point(start,side,h),point(end,side,h),lane.b.group.name+' '+start+' x='+x)
  }
}

function check(data){
  const {batch,stop:st,nyc}=data
  const station={batch,st,nyc}
  const flow=hallFlow(station)
  assert.ok(flow?.lanes.length)
  const hub=nyc.times
  if(hub)for(const line of hub.state.lines.values()){
    const q=local(hub.state.main.axis,position(line.axis,line.st.d,line.axis.x))
    hub.view(q.d,q.x,q.height)
  }
  const ray=headroom(data)
  const eye=new Vector3()
  for(const lane of flow.lanes){
    const {people,a,z,axis}=lane
    assert.ok(z-a>9.6&&people.length)
    for(const walker of people){
      assert.equal(walker.person.seat,0)
      const p=pose(flow,lane,walker,15.33),q=pose(flow,lane,walker,15.34)
      assert.ok(p.d>=a&&p.d<=z)
      const delta=lane.speed*.01
      if(Math.abs(p.d-q.d)<1)close(q.d-p.d,delta)
      if(hub&&!lane.grade){
        const at=position(axis,p.d,lane.x)
        assert.ok(hub.state.rooms.some(r=>inside(r,at,.17)),JSON.stringify(at))
        assert.ok(!hub.state.blocks.some(q=>inside(q,at,.496)),JSON.stringify(at))
      }
    }
    clear(lane,flow,ray)
  }
  const lane=flow.lanes[0],who=lane.people[0]
  const p=pose(flow,lane,who,1.23)
  eye.set(p.x,p.y+1.6,p.z)
  if(st.nyc.id==='127'){
    assert.equal(flow.lanes.filter(q=>q.grade).length,4)
    for(const d of [-236,-191.44,-134.91,-91]){
      const q=pose(flow,lane,{...who,start:d-lane.a},0)
      close(q.y,flow.frame(lane.axis,d).y+lane.grade(d)+.004)
    }
  }
  const count=(hour,low=false)=>{
    let n=0
    hallPassengers(station,{hour,weekend:false},1.23,eye,148,low,(_,matrix,alpha)=>{
      assert.ok(alpha>0&&alpha<=1&&matrix.elements.every(Number.isFinite))
      n+=alpha
    })
    return n
  }
  for(const q of flow.lanes)q.b.group.visible=true
  const peak=count(17.5)
  assert.ok(peak>=count(17.5,true))
  if(hub)assert.ok(peak>count(2.874))
  for(const q of flow.lanes)q.b.group.visible=false
  assert.equal(count(17.5),0)
}

for(const [id,route] of Object.entries(all)){
  if(!process.env.ATLAS_RAYS&&!smoke.includes(id))continue
  for(const dir of process.env.ATLAS_RAYS?[1,-1]:[1]){
    test('pedestrian aisles clear fixed objects at '+id+' dir '+dir,t=>check(fixture(t,id,route,dir)))
  }
}
