import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {crossLevel} from './cross-level.mjs'
import {close} from './atlas-station.mjs'
import {liftMouth,ride} from './paid-lift.mjs'
import {utrechtSite} from '../src/nyc-utrecht.ts'
import {local,position,roomFrame} from '../src/scene/hub-plan.ts'
import {hubLifts,liftPanel} from '../src/scene/hub-lift.ts'
import {bridge,cross,house,landing,seaBeach,stairX,street,wellX,westEnd} from '../src/scene/utrecht-plan.ts'

const N=(d,x)=>position(seaBeach.grid,d,x),D=(d,x)=>position(westEnd.grid,d,x)
const streetHall=(d,x)=>position(house,d,x),gallery=(d,x)=>position(landing,d,x)
const mezz=(d,x)=>position(cross,d,x)
const overpass=[gallery(97.37,-5.423),gallery(99.6,-5.423),mezz(-90.51,9.41)]

// EL739 has a rear opening at both upper landings. Carry the observer
// through the game walker, checking the *moving* geometry separately
// from the cached sightlines used to test the stairs and passages.
function ride739(data,lift,from,to){
  const {state,nyc,steps,batch,at,main}=data
  const {axis,depth,labels}=lift.spec
  const levels=[seaBeach.grid.h,street,bridge]
  const door=i=>i?depth:0
  const mouth=i=>position(axis,door(i)+(i?1:-1)*1.374,0,levels[i]-axis.h)
  let p=at(mouth(from))
  const here=()=>position(main,p.d,p.x,p.height)
  const step=(along=0)=>{
    const q=local(axis,here())
    const goal=at(position(axis,q.d+along,0,q.height))
    p=nyc.walk(p.d,p.x,goal.d-p.d,goal.x-p.x,p.height,.084)
  }
  function wait(stage){
    for(let j=0;lift.stage!==stage&&j<261;j++)step()
    assert.equal(lift.stage,stage)
    close(here().h,lift.floor,'standing on EL739')
  }
  function opening(i){
    if(!process.env.ATLAS_RAYS)return
    const eye=pt=>{
      const q=at(pt),{x,y,z}=nyc.times.point(q.d,q.x,q.height+1.621)
      return new Vector3(x,y,z)
    }
    batch.group.updateMatrixWorld(true)
    steps.group.updateMatrixWorld(true)
    const a=eye(mouth(i)),z=eye(position(axis,depth/2,0,levels[i]-axis.h))
    const ray=new Raycaster(a,z.clone().sub(a).normalize(),0,a.distanceTo(z))
    const hit=ray.intersectObjects([batch.group,steps.group])[0]
    assert.ok(!hit,'EL739 level '+i+' obstructed by '+hit?.object.material.name+' in '+hit?.object.parent.name)
  }
  wait('boarding')
  opening(from)
  for(let j=0;j<24;j++)step(from?-.105:.105)
  const menu=liftPanel(state)
  assert.equal(menu.floor,labels[from])
  assert.deepEqual(menu.options.map(o=>o.label),labels.filter((_,i)=>i!==from).reverse())
  menu.options.find(o=>o.label===labels[to]).choose()
  assert.equal(liftPanel(state),undefined)
  wait('travelling')
  wait('leaving')
  close(lift.floor,levels[to])
  opening(to)
  for(let j=0;j<20;j++)step(to?.102:-.102)
  const end=at(mouth(to))
  p=nyc.walk(p.d,p.x,end.d-p.d,end.x-p.x,p.height,.16)
  close(p.d,end.d,'leave EL739')
  close(p.x,end.x)
  close(p.height,end.height)
  return here()
}

for(const [id,route] of [['B16','D'],['N04','N']])for(const dir of [-1,1]){
  test(id+' '+dir+' walks every 62 St transfer, stair and elevator',t=>{
    const data=crossLevel(t,id,route,dir)
    const {state,at,nyc,allFlights,both,batch,steps}=data
    assert.deepEqual([...state.lines.keys()].sort(),['B16','N04'])
    assert.equal(allFlights(),10)
    assert.equal(state.lines.get('N04').ctx.every(q=>!q.deck.island),true)
    assert.equal(state.lines.get('B16').ctx.every(q=>q.deck.island),true)
    if(id==='B16'){
      // The secondary view must agree with the streamed N route.
      // Sample the two rail tops directly with a short vertical ray.
      const line=state.lines.get('N04'),floor=line.ctx[0].plan.site.floor
      const group=line.batch.group
      group.updateMatrixWorld(true)
      const rails=group.children.filter(q=>q.isMesh&&!q.isInstancedMesh)
      for(const x of [-5.79,-1.93,1.93,5.79])for(const k of [-1,1]){
        const q=at(position(seaBeach.grid,0,x+k*.7515,-floor))
        const a=nyc.times.point(q.d,q.x,q.height)
        const ray=new Raycaster(new Vector3(a.x,a.y+.22,a.z),new Vector3(0,-1,0),0,.242)
        const hit=ray.intersectObjects(rails,false)[0]
        assert.equal(!!hit,x!==-1.93,'satellite Sea Beach rail '+x)
        if(hit)close(hit.distance,.22)
      }
    }
    // Sweep side and roof sight lines along the N through both houses
    // and under the skew crossing, and along the three elevated roads.
    if(data.ray)for(const [axis,tracks,a,z] of [
      [seaBeach.grid,[-5.79,5.79],-102,154],
      [westEnd.grid,[-8.394,0,8.394],-92,92]
    ]){
      for(const x of tracks)for(const k of [-1,1]){
        const corner=d=>at(position(axis,d,x+k*1.367,2.527-1.673))
        data.ray(corner(a),corner(z),'train clearance '+x)
      }
    }
    if(data.ray){
      // The freight cut has one running road. It stays below both
      // skew avenue bridges even when New Utrecht is a satellite.
      const {u,v,h,angle}=utrechtSite.tracks.BayRidge,frame=roomFrame(u,v,h,angle)
      for(const k of [-1,1]){
        const p=d=>at(position(frame,d,2.271+k*1.427,4.601-1.673))
        data.ray(p(-52),p(52),'freight clearance '+k)
      }
      // The surviving inner N road passes the stacked ties on E3.
      const p=d=>at(position(seaBeach.grid,d,1.93,.21))
      data.ray(p(-89),p(88),'Sea Beach express road')
    }
    const transfer=p=>{
      const q=at(p)
      return nyc.transfer(q.d,q.x,q.height)
    }
    // Let doors that were called while tracing a lobby close before
    // starting a ride at a different landing.
    const closeDoors=()=>{
      const q=at(streetHall(80,0))
      for(let i=0;i<145;i++)nyc.walk(q.d,q.x,0,0,q.height,.084)
    }
    const cars=Object.fromEntries(hubLifts(state).map(q=>[q.spec.code,q]))
    assert.deepEqual(Object.keys(cars).sort(),['EL738','EL739','EL740','EL741'])
    for(const k of [-1,1]){
      const x=k*4.197,n=k*wellX,lane=stairX+k*.49
      const dCar=k>0?cars.EL740:cars.EL741
      both('Sea Beach to West End '+k,[
        N(67.14,n),streetHall(77.275,n),streetHall(77.275,lane),streetHall(81.84,lane),
        gallery(92.672,lane),...overpass,mezz(-90.51,k*6.53),mezz(-79.33,k*6.53),
        mezz(-79.33,x),D(-65.64,x)
      ])
      both('D elevator to bridge '+k,[liftMouth(dCar),mezz(-90.51,x),...overpass.toReversed()])
      both('D train to elevator '+k,[D(-62,k*6.215),D(-81.233,k*6.215),D(-81.233,x),liftMouth(dCar,true)])
      const nCar=k>0?cars.EL738:cars.EL739
      const bottom=liftMouth(nCar),u=local(seaBeach.grid,bottom).d
      both('N train to elevator '+k,[N(62,k*8.028),N(u,k*8.028),bottom])
      const other=route==='N'?D(0,k*5.83):N(0,k*8.32),q=at(other)
      const choice=nyc.choice(q.d,q.x,q.height)
      assert.equal(choice.where,'track')
      assert.equal(choice.returnTo,route)
      assert.equal(choice.trains[0].route,route==='N'?'D':'N')
      assert.equal(choice.trains[0].dir,-k)
      closeDoors()
      const rider={data,state,transfer}
      ride(rider,dCar,true,true)
      ride(rider,dCar,false,true)
    }
    both('T stair over the north extension',[N(87.495,-wellX),streetHall(77.275,-wellX)])
    both('15 Av control',[N(-75.715,wellX),streetHall(-87.411,wellX),
      streetHall(-87.411,-wellX),N(-75.715,-wellX)])
    both('60 St control',[D(69.883,-4.197),mezz(84.71,-4.197),mezz(84.71,4.197),D(69.883,4.197)])
    closeDoors()
    ride({data,state,transfer},cars.EL738,false,true)
    ride({data,state,transfer},cars.EL738,true,true)
    closeDoors()
    const top=ride739(data,cars.EL739,0,2)
    both('upper elevator lobby',[top,gallery(95.263,-wellX),...overpass])
    closeDoors()
    const middle=ride739(data,cars.EL739,2,1)
    both('accessible crossing between the two N elevators',[
      middle,streetHall(92.669,wellX),liftMouth(cars.EL738,true)
    ])
    closeDoors()
    ride739(data,cars.EL739,1,0)
    ride739(data,cars.EL739,0,1)
    ride739(data,cars.EL739,1,2)
    ride739(data,cars.EL739,2,0)
    let artwork=0,rail=0
    for(const group of [batch.group,steps.group])group.traverse(mesh=>{
      if(!mesh.isMesh)return
      if(mesh.material.name==='utrecht-glass-mosaic')artwork+=mesh.geometry.index.count/6
      if(mesh.material.name==='utrecht-pierced-steel')rail+=mesh.geometry.index.count/6
      if(!mesh.isInstancedMesh)return
      assert.ok(mesh.instanceMatrix.array.every(Number.isFinite),'finite '+mesh.material.name)
    })
    assert.equal(artwork,14)
    assert.ok(rail>=70)
    assert.equal(batch.kit.has('utrecht-62-entrance'),true)
    assert.equal(batch.kit.has('utrecht-60-entrance'),true)
    assert.equal(batch.kit.has('utrecht-15-entrance'),true)
  })
}
