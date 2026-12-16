import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Raycaster,Vector3} from 'three'
import {stationLevels} from '../src/scene/atlas-levels.ts'
import {hubLifts,liftPanel} from '../src/scene/hub-lift.ts'
import {position} from '../src/scene/hub-plan.ts'
import {lowerDrop,upperRise,plazaGround} from '../src/scene/outdoor-plaza-access.ts'
import {fixture,close} from './atlas-station.mjs'

// One common local orientation for all four routes. The complete journey
// must work from an Astoria train as well as from a Flushing train.
function rider(t,route,dir){
  const {nyc,batch,f,steps}=fixture(t,route[0]==='7'?'718':'R09',route,dir)
  const deck=nyc.decks[0],mid=(deck.left+deck.right)/2
  const levels=stationLevels(batch),site=levels.liftSite,cars=hubLifts(site)
  const lower=dir===1?0:-upperRise,hall=lower-lowerDrop,street=lower+plazaGround-f
  const models=[batch.group,steps.group]
  const solids=models.flatMap(m=>m.children.filter(q=>q.isMesh))
  const at=(u,v,height=hall)=>({d:deck.d-dir*u,x:mid-dir*v,height})
  const eye=p=>batch.coord(p.d,p.x,p.height+f+1.614)
  const where=p=>[dir*(deck.d-p.d),dir*(mid-p.x),p.height].map(n=>+n.toFixed(3)).join(' / ')
  function clear(p,q,meshes=models){
    if(!process.env.ATLAS_RAYS)return
    const a=eye(p),end=eye(q),distance=a.distanceTo(end)
    if(distance<.0001)return
    const ray=new Raycaster(a,end.clone().sub(a).normalize(),0,distance)
    const hit=ray.intersectObjects(meshes)[0]
    assert.ok(!hit,where(p)+' to '+where(q)+' hit '+hit?.object.material.name+' after '+hit?.distance)
  }
  function move(p,q,stairs=false){
    const count=stairs?15:1
    for(let j=0;j<count;j++){
      const to=nyc.walk(p.d,p.x,(q.d-p.d)/(count-j),(q.x-p.x)/(count-j),p.height,.062)
      clear(p,to)
      p=to
    }
    close(p.d,q.d,'stopped '+where(p)+' toward '+where(q))
    close(p.x,q.x,'stopped '+where(p)+' toward '+where(q))
    close(p.height,q.height,'elevation '+where(p)+' toward '+where(q))
    return p
  }
  function ride(p,code,from,to){
    const car=cars.find(q=>q.spec.code===code)
    assert.ok(car,code)
    const {spec}=car,{axis,depth}=spec
    const stops=[{height:0},...spec.intermediate??[],{height:spec.rise,through:spec.through}]
    function door(i,d){
      const q=position(axis,stops[i].through?depth-d:d,0,stops[i].height)
      return {d:q.v,x:q.u,height:q.h}
    }
    const root=models.map(m=>m.getObjectByName('Elevator / '+code)).find(Boolean)
    const step=()=>p=nyc.walk(p.d,p.x,0,0,p.height,.08)
    function until(stage){
      const ready=()=>car.stage===stage&&(stage!=='boarding'||car.clear>.999)
      for(let n=0;n<208&&!ready();n++)step()
      assert.equal(car.stage,stage,'waiting for '+stage+' at '+code+' '+where(p))
      root.updateWorldMatrix(true,true)
    }
    p=move(p,door(from,-1.07))
    until('boarding')
    p=move(p,door(from,depth/2))
    if(stops.length>2){
      const panel=liftPanel(site)
      assert.equal(panel.floor,spec.labels[from])
      assert.deepEqual(panel.options.map(q=>q.label),spec.labels.filter((_,i)=>i!==from).reverse())
      panel.options.find(q=>q.label===spec.labels[to]).choose()
    }
    until('travelling')
    clear(p,door(to,depth/2),solids)
    for(let j=0;j<14;j++){
      step()
      close(p.height,car.floor,'car carries rider')
      assert.equal(nyc.choice(p.d,p.x,p.height),undefined)
    }
    root.updateWorldMatrix(true,true)
    const down=new Raycaster(eye(p),new Vector3(0,-1,0),0,2)
    const sill=down.intersectObject(root)[0]
    close(sill.distance,1.614,'floor of '+code)
    until('leaving')
    p=move(p,door(to,-1.07))
    assert.equal(car.stage,'boarding')
    return p
  }
  return {at,move,ride,nyc,lower,hall,street,cars,levels}
}

for(const route of ['7','7X','N','W'])for(const dir of [-1,1]){
  test('Queensboro Plaza accessible path '+route+' '+dir,t=>{
    const {at,move,ride,nyc,lower}=rider(t,route,dir)
    const first=dir>0?1:2
    const side=route[0]==='7'?1.88:-1.88
    let p=at(61.894,side,0)
    p=move(p,at(61.894,0,0))
    p=ride(p,'EL479',first,0)
    p=move(p,at(60.027,0))
    p=ride(p,'EL479',0,3-first)
    const landing=lower+(first===1?upperRise:0)
    p=move(p,at(61.894,0,landing))
    p=move(p,at(61.894,-side,landing))
    assert.deepEqual(nyc.choice(p.d,p.x,p.height).trains.map(q=>q.route),side>0?['N','W']:['7','7X'])
    p=move(p,at(61.894,0,landing))
    p=ride(p,'EL479',3-first,first)
    close(p.height,0)
  })
}

// Walk the full length of each bridge. Descend by lift and come back
// on foot, crossing the new return landing inside 25-17 on the north.
for(const [route,dir] of [['7',1],['N',-1],['7X',-1],['W',1]])for(const north of [false,true]){
  test('Queensboro Plaza '+(north?'north':'south')+' entrance '+route+' '+dir,t=>{
    const {at,move,ride,street,hall,cars,levels}=rider(t,route,dir)
    assert.deepEqual(cars.map(c=>c.spec.code).sort(),['EL478','EL479','EL791X'])
    assert.equal(levels.flights.length,11)
    const first=dir>0?1:2
    const mezza=north?45.355:24.429
    const path=[[61.962,0],[61.962,-1.857],[mezza,-1.857],...north?
      [[mezza,-4.89],[40.38,-4.89],[40.38,-43.487]]:
      [[mezza,3.832],[14.584,3.832],[14.584,9.842],[13.728,26.421],[13.728,28.014]]]
    let p=ride(at(61.961,0,0),'EL479',first,0)
    const go=(u,v,y=hall,s=false)=>p=move(p,at(u,v,y),s)
    for(const [u,v] of path)go(u,v)
    if(north){
      go(44.877,-43.487)
      p=ride(p,'EL791X',1,0)
      go(44.877,-43.819,street)
      go(41.329,-43.819,street)
      go(41.329,-39.245,street)
      go(41.329,-44.573,street)
      go(39.354,-44.573,street)
      go(33.326,-44.573,(street+hall)/2,true)
      go(33.326,-46.617,(street+hall)/2)
      go(39.361,-46.617,hall,true)
      go(40.38,-46.617)
      go(40.38,-43.487)
    }else{
      p=ride(p,'EL478',1,0)
      go(7.535,28.014,street)
      go(7.535,30.435,street)
      go(27.206,30.435,street)
      go(27.206,28.014,street)
      go(25.197,28.014,street)
      go(13.728,28.014,hall,true)
    }
    for(const [u,v] of path.reverse())go(u,v)
    p=ride(p,'EL479',0,first)
    close(p.height,0)
  })
}

