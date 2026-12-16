import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Matrix4,Raycaster,Vector3} from 'three'
import {districtClear,districtOrigins} from '../src/nyc-mixed-stations.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {hubRuns} from '../src/scene/hub-traffic.ts'
import {botanic} from '../src/scene/botanic.ts'
import {crossLevel} from './cross-level.mjs'

const s=botanic.tracks.S04.grid,i=botanic.tracks['239'].grid
const xy=axis=>(d,x)=>position(axis,d,x)
const S=xy(s),I=xy(i),U=xy({...s,h:39.99}),M=xy({...i,h:35.322})
const T=xy({...i,h:s.h}),W=xy({...i,h:35.454})

function trains({state,ray}){
  if(!ray)return
  for(const line of state.lines.values()){
    const half=line.id==='S04'?1.482:1.318
    for(const rail of line.ctx[0].plan.rails)for(const x of [-half,0,half]){
      let previous
      for(let d=-120;d<=120;d+=3){
        const p=line.batch.course.place(line.st.d+d,rail+x,4.299)
        const v=new Vector3(p.x,p.y,p.z)
        if(previous)ray(previous,v,line.id+' train roof '+[d,rail+x])
        previous=v
      }
    }
  }
}

function shelter(line){
  const {group,course}=line.batch
  const keys=new Set(group.children.map(m=>m.material?.name))
  for(const key of ['bmt-botanic-frieze','bmt-botanic-garden','botanic-curtain'])assert.ok(keys.has(key),key)
  const roof=(d,x)=>{
    const p=local(line.axis,S(d,x)),v=course.place(p.d,p.x,2.43)
    return new Raycaster(new Vector3(v.x,v.y,v.z),new Vector3(0,1,0),.01,4.01).intersectObject(group)
  }
  for(const [d,x] of [[-83,1.93],[-45,-1.93],[-22,5.53],[0,1.93],[29,-5.53]])
    assert.ok(roof(d,x).some(hit=>hit.object.material.name==='cement'),'covered at '+[d,x])
  const arch=roof(40,.02)[0]
  assert.match(arch.object.material.name,/running bond/)
  assert.ok(arch.distance-roof(40,3.345)[0].distance>1.17,'vault falls to springing')
  for(const d of [-98,62])assert.equal(roof(d,1.93).length,0,'daylight beyond portal')
}

function franklinFinish(line){
  const {group,course}=line.batch,q=course.frame(line.st.d)
  const m=new Matrix4(),p=new Vector3()
  // Keep the vertical glazed bays at the physical west end even on
  // reversed journeys and the satellite course behind the shuttle.
  for(const [name,a,z] of [['atlas-239-west-name',64,79.5],['atlas-239-insert',-79.5,64]]){
    const mesh=group.children.find(o=>o.material?.name===name)
    assert.ok(mesh?.count>=10,name)
    for(let j=0;j<mesh.count;j++){
      mesh.getMatrixAt(j,m)
      p.setFromMatrixPosition(m)
      const d=((p.x-q.x)*q.dx+(p.z-q.z)*q.dz)*line.ctx[0].north
      assert.ok(a<d&&d<z,name+' at '+d)
    }
  }
}

const routes=process.env.ATLAS_ALL?['SF','2','3','4','5']:['SF','2','4']
for(const route of routes)for(const dir of [-1,1]){
  const id=route==='SF'?'S04':'239'
  test('Botanic Garden paid transfer via '+route+' direction '+dir,t=>{
    const data=crossLevel(t,id,route,dir)
    const {state,both,course,allFlights,at,nyc,visit}=data
    assert.equal(state.lines.size,2)
    const survey=districtOrigins(course).filter(q=>q.site.site==='626')
    assert.equal(survey.length,1)
    const {site}=survey[0]
    for(const d of [-11.68,11.68])for(const x of [-8.45,8.45]){
      const p=U(d,x)
      assert.ok(districtClear(survey,site.x+p.u,site.z-p.v),'no street scenery over the crossover')
    }
    assert.equal(allFlights(),11)
    const a=state.lines.get('S04'),b=state.lines.get('239')
    assert.equal(a.flights.filter(q=>q.link==='to-239').length,2)
    assert.equal(b.flights.filter(q=>q.link==='to-S04').length,2)
    for(const {o} of a.flights)assert.ok(Math.abs(o.r-o.l-2.387)<.001)
    for(const {o} of b.flights.filter(f=>!f.axis&&!f.link))assert.ok(Math.abs(o.r-o.l-2.4384)<.001)
    const materials=new Set()
    data.steps.group.traverse(o=>materials.add(o.material?.name))
    for(const code of ['R412','R123'])assert.ok(materials.has('atlas-booth-'+code))
    const runs=hubRuns(id==='S04'?b:a)
    assert.deepEqual(runs.map(v=>v.route).sort(),id==='S04'?['2','3','4','5']:['SF','SF'])
    assert.ok(runs.every(v=>v.marks[0].call))
    assert.equal(state.daylight(S(0,0)).sky,1)
    assert.equal(state.daylight(I(0,0)).sky,0)
    visit(S(16,6.52))
    assert.ok(a.batch.group.visible&&!b.batch.group.visible)
    visit(W(74,0))
    assert.ok(a.batch.group.visible&&b.batch.group.visible)
    visit(I(-22,5.944))
    assert.ok(!a.batch.group.visible&&b.batch.group.visible)
    trains(data)
    shelter(a)
    franklinFinish(b)

    function link(p){
      const {d,x,height}=at(p)
      return nyc.transfer(d,x,height)
    }
    assert.equal(link(S(32.5,6.52)),'to-239')
    assert.equal(link(S(32.5,-6.52)),undefined)
    assert.equal(link(U(2.222,-6.912)),'to-239')
    for(const k of [-1,1]){
      // Begin on the Prospect Park-bound platform. All four steps and
      // both halves of the short flight must work from either origin.
      both('shuttle to IRT '+k,[
        S(12,-6.912),U(0,-6.912),U(0,6.912),S(12,6.912),S(12,6.52),S(34.125,6.52),
        T(78.625+k*.49,7.174),W(78.625+k*.49,1.145),W(70.51,1.145),
        W(70.51,k*5.944),I(58.38,k*5.944)
      ])
      both('shuttle aisle',[S(-29,k*4.63),S(29,k*4.63)])
      both('Franklin Av fare control',[I(4.56,k*5.944),M(-8.481,k*5.944),M(-8.481,0),M(-21.946,0)])
      both('second central stair',[I(-21.18,k*5.944),M(-8.481,k*5.944),M(-8.481,0)])
      assert.equal(link(W(69.411,k*5.944)),'to-S04')
      assert.equal(link(M(-8.481,k*5.944)),undefined)
      const options=id==='S04'?[[I(50,k*4.55),['4','5']],[I(50,k*7.55),['2','3']]]:[[S(0,k*5),['SF']]]
      for(const [p,expected] of options){
        const {d,x,height}=at(p)
        const choice=nyc.choice(d,x,height)
        assert.equal(choice.where,'track')
        assert.deepEqual(choice.trains.map(v=>v.route).sort(),expected)
        assert.ok(choice.trains.every(v=>v.dir===-k))
      }
    }
    // A gate at the other north end prevents a shortcut across the rails.
    const p=at(S(30,-6.52)),target=at(S(34,-6.52))
    const stopped=nyc.walk(p.d,p.x,target.d-p.d,target.x-p.x,p.height)
    const limit=local(s,position(state.main.axis,stopped.d,stopped.x,stopped.height))
    assert.ok(limit.d<31)
  })
}
