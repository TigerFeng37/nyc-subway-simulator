import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {close} from './atlas-station.mjs'
import {crossLevel} from './cross-level.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {hubLifts,liftPanel} from '../src/scene/hub-lift.ts'
import {position,local} from '../src/scene/hub-plan.ts'
import {districtOrigins} from '../src/nyc-mixed-stations.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {levels,span,sidewalk,tunnel,georgeSites} from '../src/scene/fort-george-plan.ts'

function setup(t,id,dir){
  const data=crossLevel(t,id,'1',dir)
  const {course,state,nyc,at}=data
  const visit={state,data,transfer:p=>{
    const q=at(p)
    return nyc.times.transfer(q.d,q.x,q.height)
  }}
  assert.equal(districtOrigins(course).filter(q=>q.site===georgeSites[id]).length,1)
  const cabs=hubLifts(state)
  assert.equal(cabs.length,4)
  for(const {deck} of state.main.ctx){
    assert.equal(deck.island,false)
    const options=platformDepartures(course,state.main.st,deck,deck.inward>0?deck.left+.6:deck.right-.6)
    assert.deepEqual(options.trains.map(t=>[t.route,t.dir]),[['1',deck.uptown?-1:1]])
  }
  return {data,visit,cabs}
}
for(const dir of [1,-1]){
  test('191 St • full Tunnel Street and both sides of the through cars • '+dir,t=>{
    const {data,visit,cabs}=setup(t,'110',dir)
    const {mezz,lobby,street,grid}=levels('110')
    const M=(d,x)=>position(mezz,d,x),P=(d,x=0)=>position(tunnel,d,x)
    const B=(d,x=0)=>position(sidewalk,d,x),G=(d,x)=>position(street,d,x)
    assert.deepEqual(cabs.map(q=>q.spec.code),['EL103','EL104','EL105','EL106'])
    const end=local(grid,B(span))
    assert.ok(Math.abs(end.d+48.08)<.01&&Math.abs(end.x+299.09)<.01)
    assert.equal(data.allFlights(),6)
    const fare=M(-26,-17.866)
    data.both('footbridge and fare line',[M(-26,6.125),fare])
    const turn=M(-36.022,-17.866)
    data.both('turn outside fare control',[fare,turn])
    data.both('visitor between Broadway and elevators',[turn,P(4.916,.677),P(span-11.401,.677),
      B(span+1.319,.677),B(span+1.319,5.49)])
    for(const q of cabs){
      assert.equal(q.spec.through,true)
      const entrance=liftMouth(q),lift=local(mezz,entrance)
      data.both(q.spec.code+' lower vestibule',[fare,M(lift.d,-17.866),entrance])
      // The opposite bank may have been called from the narrow upper
      // lobby while another car was opening. Let that call complete.
      const u=data.at(entrance)
      for(let i=0;i<350&&(q.stage!=='boarding'||Math.abs(q.floor-entrance.h)>.01);i++)
        data.nyc.walk(u.d,u.x,0,0,u.height,.096)
      ride(visit,q,false,true)
      const high=liftMouth(q,true)
      data.both(q.spec.code+' to St Nicholas',[high,position(lobby,-26.115,local(lobby,high).x),
        position(lobby,-26.115,-19.254),position(lobby,-25.337,-19.254),G(-25.337,-12.419)])
      ride(visit,q,true,true)
    }
    for(let i=0;i<5;i++)assert.ok(data.batch.kit.has('tunnel-street-stencil-'+i))
  })
}


function visit181({state,nyc,at,batch,steps,main},cab){
  const {axis,labels,code,depth}=cab.spec
  const {grid,mezz,lobby}=levels('111')
  const heights=[grid.h,mezz.h,lobby.h]
  const coordinate=(d,h)=>at(position(axis,d,0,h-grid.h))
  const vestibule=i=>coordinate(-1.105,heights[i])
  function clear(a,z,where){
    if(!process.env.ATLAS_RAYS)return
    const world=p=>{
      const {x,y,z}=nyc.times.point(p.d,p.x,p.height)
      return new Vector3(x,y,z)
    }
    steps.group.updateMatrixWorld(true);batch.group.updateMatrixWorld(true)
    const from=world(a),to=world(z)
    const ray=new Raycaster(from,to.clone().sub(from).normalize(),0,from.distanceTo(to))
    const hit=ray.intersectObjects([batch.group,steps.group])[0]
    assert.ok(!hit,code+' '+where+' through '+hit?.object.parent.name+' '+hit?.object.material.name)
  }
  const door=i=>clear(coordinate(-1.105,heights[i]+1.621),coordinate(depth/2,heights[i]+1.621),'door '+i)
  let index=0,p=vestibule(0)
  const step=(d=0)=>{
    const a=coordinate(0,0),z=coordinate(d,0)
    p=nyc.times.walk(p.d,p.x,p.height,z.d-a.d,z.x-a.x,.091)
  }
  for(const target of [1,2,0]){
    for(let j=0;j<310;j++){
      if(cab.stage==='boarding'&&cab.clear>.994&&Math.abs(cab.floor-heights[index])<.001)break
      step()
    }
    assert.equal(cab.stage,'boarding')
    door(index)
    for(let j=0;j<22;j++)step(.108)
    const menu=liftPanel(state)
    assert.deepEqual(menu.options.map(q=>q.label).sort(),labels.filter((_,j)=>j!==index).sort())
    menu.options.find(q=>q.label===labels[target]).choose()
    for(let j=0;j<310&&cab.stage!=='leaving';j++)step()
    assert.equal(cab.stage,'leaving')
    close(p.height,heights[target]-main.h)
    door(target)
    if(target===2)clear(coordinate(depth/2,grid.h+1.621),coordinate(depth/2,lobby.h-.224),'shaft')
    const end=vestibule(target),dd=(end.d-p.d)/24,dx=(end.x-p.x)/24
    for(let j=0;j<24;j++)p=nyc.times.walk(p.d,p.x,p.height,dd,dx,.094)
    close(p.d,end.d);close(p.x,end.x)
    index=target
  }
}

for(const dir of [1,-1]){
  test('181 St • direct platform, iron bridge and upper exits • '+dir,t=>{
    const {data,cabs}=setup(t,'111',dir),{grid,mezz,lobby,street}=levels('111')
    const A=(d,x)=>position(grid,d,x),B=(d,x)=>position(mezz,d,x)
    const M=(d,x)=>position(lobby,d,x),G=(d,x)=>position(street,d,x)
    assert.deepEqual(cabs.map(q=>q.spec.code),['EL107','EL108','EL109','EL110'])
    assert.equal(data.allFlights(),6)
    data.both('direct uptown passage',[A(5.795,5.786),A(5.795,11.853)])
    data.both('crossing',[B(5.795,-6.353),B(5.795,11.853)])
    for(const q of cabs){
      const {d}=local(grid,liftMouth(q))
      data.both('platform door',[A(5.795,11.853),A(d,11.853),liftMouth(q)])
      data.both('bridge door',[B(5.795,11.853),B(d,11.853),B(d,12.61)])
      data.both('fare door',[M(-3.422,11.85),M(d,11.85),liftMouth(q,true)])
      visit181(data,q)
    }
    const turn=M(-9.126,12.949)
    data.both('fare control',[M(-3.422,11.85),M(-3.422,12.949),turn])
    data.both('street easement',[turn,M(-9.126,19.431),G(5.734,19.431),G(5.734,10.815)])
    data.both('southeast stair',[turn,M(-9.126,11.202),G(-60.51,11.202)])
  })
}
