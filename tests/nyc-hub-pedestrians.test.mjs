import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {hallFlow,hallPassengers,pose} from '../src/scene/hub-pedestrians.ts'
import {local,position,inside} from '../src/scene/hub-plan.ts'
import {fixture,close} from './atlas-station.mjs'
import {headroom} from './hub-rays.mjs'

const all={B13:'D',B14:'D',B15:'D',B17:'D',B18:'D',B19:'D',B20:'D',B21:'D',B22:'D',B23:'D',D25:'Q',D27:'Q',D28:'Q',D29:'Q',D30:'Q',D31:'Q',D32:'Q',D33:'Q',D34:'Q',D35:'Q',D37:'Q',D38:'Q',D39:'Q',D43:'Q',F01:'F',F02:'F',F03:'F',F04:'F',F05:'F',F06:'E',F07:'F',G08:'F',G09:'R',G10:'R',G11:'R',G12:'R',G13:'R','127':'1','235':'2','R31':'R','D24':'Q','631':'6','635':'6',Q03:'Q',Q04:'Q',Q05:'Q',B06:'M','110':'1','111':'1','112':'1','231':'2',A05:'A',A06:'A',
  '128':'1',A28:'A',A41:'A',R29:'R','222':'2','415':'4','232':'2','423':'4',R28:'R',
  N04:'N',B16:'D',M08:'M',L17:'L','239':'2',S04:'SF',A45:'C',S01:'SF',A42:'G',F20:'F','123':'1','124':'1','126':'1',
  D26:'Q',S03:'SF',F18:'F',A40:'A','701':'7','213':'2',
  F29:'F',F30:'F',F31:'F',F32:'F',F33:'F',F34:'F',F35:'F',F36:'F',F38:'F',F39:'F',
  A43:'C',A44:'C',A47:'C',A48:'A',A49:'C',A50:'C',A52:'C',A53:'C',A54:'C',A55:'A',
  A57:'A',A59:'A',A60:'A',A61:'A',A63:'A2',A64:'A2',A65:'A2',
  F21:'F',F22:'F',F24:'F',F25:'F',F26:'G',F27:'FX','726':'7','237':'2','238':'2'}
const smoke=['B13','B14','B15','B17','B18','B19','B20','B21','B22','B23','D25','D27','D28','D29','D30','D31','D32','D33','D34','D35','D37','D38','D39','D43','F01','F02','F03','F04','F05','F06','F07','G08','G09','G10','G11','G12','G13','127','235','631','635','Q04','110','A06','128','A28','A41','222','232','N04','M08','239','S01','A42','F20','123','124','126',
  'F29','F30','F31','F32','F33','F34','F35','F36','F38','F39',
  'A43','A44','A47','A48','A49','A50','A52','A53','A54','A55',
  'A57','A59','A60','A61','A63','A64','A65',
  'D26','S03','F18','A40','701','213','F21','F22','F24','F25','F26','F27','726','237','238']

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
