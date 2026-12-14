import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group,Scene,Vector3} from 'three'
import {Course} from '../src/course.ts'
import {counterEdge,counterMark,counterPlace} from '../src/nyc-counter.ts'
import {Traffic} from '../src/scene/traffic.ts'
import {carLayout,getTrainSpec} from '../src/train/fleet.ts'
import {nycNetwork} from '../src/trip-planner.ts'
import {unionTracks} from '../src/union.ts'

const net=nycNetwork()

// Use the actual runtime train and door commands without textures or a browser.
function stock(spec){
  const model=new Group(),body=new Group()
  body.name='body'
  model.add(body)
  for(const side of ['L','R']){
    const leaf=new Group()
    leaf.name='door_'+side+'1_a'
    model.add(leaf)
  }
  return {spec,cab:model,coach:model,distant:new Map()}
}

// Independently walk the counter rail in 10 cm increments from the service
// position.
function rail(c,d,s){
  const sample=x=>counterPlace(c,x)
  let p=sample(d),remaining=Math.abs(s)
  while(remaining>0){
    d+=Math.sign(s)*.1
    const q=sample(d)
    const length=Math.hypot(q.x-p.x,q.y-p.y,q.z-p.z)
    if(remaining<=length)return sample(d-Math.sign(s)*.1*(1-remaining/length))
    remaining-=length
    p=q
  }
  return p
}

function checkTrucks(c,traffic,d){
  const f=c.line.train
  for(const [i,car] of traffic.cars.entries()){
    assert.ok(car.visible)
    const center=(i+.5)*f.length-c.halfTrain
    for(const z of [-f.truckSpacing/2,f.truckSpacing/2]){
      const truck=car.localToWorld(new Vector3(0,0,z))
      const p=rail(c,d,center+z)
      const error=truck.distanceTo(new Vector3(p.x,p.y,p.z))
      assert.ok(error<.015,f.series+' car '+i+' truck error '+error+' m')
    }
  }
}

// Island, side, staggered and curved platforms, including the counter
// berth on the opposite side of the player's platform.
for(const [code,key,dir,id] of [
  ['NYCM','M',-1,'M11'],['NYCM','M',1,'M18'],['NYC7','T',1,'718'],
  ['NYCN','R46',-1,'R17'],['NYCN','R46',-1,'N06'],['NYCG','G',1,'G26']
]){
  test(key+' opposing consist follows the return rails and boards at '+id,t=>{
    const f=getTrainSpec(key),c=new Course({...net[code],train:f},dir,unionTracks(net[code]))
    const st=c.stations.find(s=>s.nyc.id===id),mark=counterMark(c,st),side=counterEdge(c,st)
    const train={line:code,dir:-dir,from:st.i,to:null,destinationIndex:c.stations[0].i,id:'opposing'}
    const traffic=new Traffic(new Scene(),c,stock(f),st.d,[train])
    t.after(()=>traffic.dispose())
    traffic.update(st.d,0)
    checkTrucks(c,traffic,mark)
    for(const [i,car] of traffic.cars.entries()){
      const layout=carLayout(f,i,-dir)
      assert.equal(car.userData.carType,layout.type)
      const center=(i+.5)*f.length-c.halfTrain
      const row=side<0?layout.left:layout.right
      for(const z of [-f.length/2,...row,f.length/2]){
        const p=rail(c,mark,center+z)
        const sill=car.localToWorld(new Vector3(side*f.thresholdWidth/2,0,z))
        const gap=st.edge-side*((sill.x-p.x)*p.dz-(sill.z-p.z)*p.dx)
        assert.ok(gap>.02,'car '+i+' platform clearance '+gap+' m')
      }
      for(const leafSide of ['L','R']){
        const leaf=car.getObjectByName('door_'+leafSide+'1_a')
        const onRight=(leafSide==='R')!==layout.reversed
        assert.equal(leaf.position.z,onRight===(side>0)?-f.doorWidth/2:0)
      }
    }
  })
}

// The M climbs to the Williamsburg Bridge at over 4 percent.
test('the return train pitches downhill when the player track climbs',t=>{
  const c=new Course(net.NYCM,1,unionTracks(net.NYCM)),d=20960
  const traffic=new Traffic(new Scene(),c,stock(c.line.train),d-775)
  t.after(()=>traffic.dispose())
  traffic.update(d,0)
  assert.ok(c.grade(d)>.03)
  checkTrucks(c,traffic,d)
})
