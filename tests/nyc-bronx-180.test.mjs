import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {coord} from '../src/scene/geometry.ts'
import {trackOffsets} from '../src/union.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {hubChoice} from '../src/scene/hub-walk.ts'
import {berths,rail,shopDoors} from '../src/scene/bronx-180-tracks.ts'
import {storage} from '../src/scene/bronx-180-unionport.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {court,crossing,estate,irt,passage,rear,under} from '../src/scene/bronx-180-plan.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {crossLevel} from './cross-level.mjs'
import {close} from './atlas-station.mjs'
import {liftMouth,ride} from './paid-lift.mjs'

const deck=(d,x)=>position(irt.grid,d,x),mezz=(d,x)=>position(under,d,x)
const hall=(d,x=0)=>position(passage,d,x),plaza=(d,x=0)=>position(court,d,x)
test('East 180 St and Unionport berths follow the two yard fans',()=>{
  assert.equal(berths.length,7)
  assert.equal(shopDoors.length,6)
  assert.equal(storage.length,19)
  for(const fan of [berths,storage])for(const points of fan){
    for(let j=1;j<points.length;j++)assert.ok(points[j][0]>points[j-1][0])
    assert.ok(points.at(-1)[0]-points[0][0]>135)
  }
})

function formerPlatforms(data){
  const {steps,state}=data
  const group=steps.group.children.find(g=>g.name.endsWith('layup and shop leads'))
  group.updateMatrixWorld(true)
  const rails=group.children.filter(q=>q.isMesh&&!q.isInstancedMesh)
  for(const [d,x,live] of [[-33.06,27.23,true],[-46.12,50.75,true],[-31,36.33,false],[-31,40.49,false],
    [-111.23,37.04,true],[-111.23,41.2,true]]){
    const frame=state.frame(estate,d)
    for(const k of [-1,1]){
      const eye=coord(frame,x+k*.7515,rail+.184)
      const ray=new Raycaster(eye,new Vector3(0,-1,0),0,.208)
      assert.equal(ray.intersectObjects(rails,false).length>0,live,'NYW&B rail at '+[d,x,k])
    }
  }
}

function approach(data){
  const {ray,course:c,stop:st}=data
  if(!ray)return
  // At the yard the three active roads move laterally and climb at
  // different rates. Follow the actual swept car envelope in the scene.
  for(const i of [0,1,2])for(const k of [-1,1])for(const y of [.887,3.423]){
    let prev
    for(let d=-90;d<=618;d+=4){
      const t=st.d-c.dir*d,near=c.nearestScenery(t),axes=trackOffsets(c,t,near,t)
      const x=axes[i]
      if(x===undefined){prev=undefined;continue}
      const q=c.place(t,x+k*1.303,y+railElevation(c,t,i))
      const p=new Vector3(q.x,q.y,q.z)
      if(prev)ray(prev,p,'yard clearance '+[d,i,k,y])
      prev=p
    }
  }
}
for(const route of ['2','5'])for(const dir of [-1,1]){
  test('E 180 St '+route+' '+dir+' serves both islands and entrances',t=>{
    const data=crossLevel(t,'213',route,dir)
    const {state,course,stop,nyc,at,main,both,allFlights,ray}=data
    const shots=lookouts(course,stop)
    assert.equal(shots.length,2)
    const lookout=shots.map(s=>position(main,s.offset+stop.d,s.x,s.height??0))
    close(local(court,lookout[0]).height,0)
    const platform=local(irt.grid,lookout[1]),serviceX=Math.sign(platform.x)*4.014
    close(platform.height,0)
    both('Lookout to trains',[lookout[1],deck(-23.634,platform.x),deck(-23.634,serviceX),mezz(crossing,serviceX)])
    both('Morris Park Ave entrance',[
      lookout[0],plaza(78.6,-3.939),plaza(78.6,-.73),hall(71.128,-.73),
      hall(71.128),hall(57),hall(15.13),mezz(crossing,-4.014)
    ])
    for(const k of [-1,1]){
      both('ramp '+k,[
        plaza(87,k*9.021),hall(72.329,k*9.021),hall(72.329,k*6.206),hall(68.23,k*6.206),
        hall(68.23,k*2.8),hall(63,k*2.8),hall(63),hall(53)
      ])
      const x=k*4.014
      both('stair transfer '+k,[
        deck(-23.634,x),mezz(crossing,x),mezz(crossing,0),mezz(.81,0),mezz(.81,-x),deck(14.65,-x)
      ])
    }
    both('East 180 Street portal',[
      position(rear,-55.31,51.03),position(estate,-23.04,51.03),
      position(estate,-23.04,50.43),hall(50.43),hall(11.144)
    ])
    assert.equal(allFlights(),8)
    if(ray)for(const x of [-8.028,0,8.028])for(const side of [-1,1]){
      const p=d=>at(deck(d,x+side*1.283))
      ray(p(-75),p(75),'IRT train clearance '+x)
    }
    for(const side of [-1,1]){
      const q=at(deck(-23.634,side*5.786))
      const choices=hubChoice(state,q.d,q.x,q.height)
      assert.ok(choices.trains.some(service=>service.route!==route&&service.dir===-side))
      assert.equal(choices.where,dir===-side?'track':'across')
    }
    formerPlatforms(data)
    approach(data)
    const cars=hubLifts(state)
    assert.deepEqual(cars.map(q=>q.spec.code).sort(),['EL159','EL160'])
    for(const lift of cars){
      const x=lift.spec.code==='EL159'?4.014:-4.014
      const rider={data,state,transfer:p=>{
        const q=at(p)
        return nyc.transfer(q.d,q.x,q.height)
      }}
      both('el to forecourt',[
        liftMouth(lift),mezz(crossing,x),hall(40),hall(63),hall(68.31),
        hall(68.31,3.113),hall(72.16,3.113),hall(72.16,9.021),plaza(88.5,9.021)
      ])
      // Let the lower call made by the passage trace time out before
      // moving the observer to the platform for the boarding test.
      const away=at(hall(36))
      for(let j=0;j<145;j++)nyc.walk(away.d,away.x,0,0,away.height,.084)
      ride(rider,lift,true,true)
      ride(rider,lift,false,true)
    }
  })
}
