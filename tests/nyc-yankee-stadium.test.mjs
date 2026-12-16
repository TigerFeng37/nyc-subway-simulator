import assert from 'node:assert/strict'
import test from 'node:test'
import {MeshStandardMaterial,Raycaster,Vector3} from 'three'
import {readFileSync} from 'node:fs'
import {pointAt} from '../src/lines.ts'
import {streetTiles} from '../src/city.ts'
import {CityGround} from '../src/scene/city-ground.ts'
import {curbSurvey} from '../src/scene/curbs.ts'
import {Batch} from '../src/scene/geometry.ts'
import {hubApertures} from '../src/scene/hub-ground.ts'
import {streetScene} from '../src/scene/nyc-open.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {concourse,jerome,river} from '../src/scene/river-avenue.ts'
import {crossing} from './paid-crossing.mjs'
import {liftMouth,ride} from './paid-lift.mjs'
import {threeStops} from './paid-three-stop.mjs'

async function pavement(t,{data:{course,batch:{kit},stop},state},{spec:{axis,depth,rise}}){
  globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
  t.mock.method(globalThis,'fetch',async url=>new Response(readFileSync(new URL('../public'+url,import.meta.url))))
  const tiles=await streetTiles(),d=stop.d
  const q=pointAt(course.line.path,course.dir===1?d:course.length-d)
  curbSurvey(course,tiles)
  kit.set('asphalt',new MeshStandardMaterial())
  const ground=new CityGround(kit,course,tiles),road=new Batch(course,kit)
  try{
    ground.update(q.x,q.y,d,[])
    streetScene(road,d-56,d+56,false)
    road.finish(true)
    const cut=hubApertures(course,true)
    assert.ok(cut.includes('alongCut'))
    for(const key of ['cityGround','avenueAsphalt'])assert.ok(kit.material(key).customProgramCacheKey().includes(cut))
    const [,x,z]=cut.match(/fromCut = .*?vec2\(([-.\d]+), ([-.\d]+)\)/).map(Number)
    const seen=new Set()
    for(const u of [.29,depth/2,depth-.29])for(const side of [-.86,0,.86]){
      const p=state.frame(axis,u)
      const v=new Vector3(p.x-p.dz*side,p.y+rise+.4,p.z+p.dx*side)
      const hits=new Raycaster(v,new Vector3(0,-1,0),0,rise).intersectObjects([ground.mesh,road.group])
      for(const {object,uv} of hits){
        const key=object.material.name
        assert.ok(['cityGround','avenueAsphalt'].includes(key),'uncut '+key+' across EL132')
        const east=uv.x-x,south=uv.y-z
        assert.ok(Math.abs(east*axis.s-south*axis.c)<1.227,'north/south shaft edge')
        assert.ok(Math.abs(east*axis.c+south*axis.s)<1.172,'east/west shaft edge')
        seen.add(key)
      }
    }
    assert.deepEqual(seen,new Set(['cityGround','avenueAsphalt']))
  }finally{road.dispose();ground.dispose()}
}

function shaft({state,data:{batch,steps}},{spec:{axis,code,depth,rise}}){
  for(const group of [batch.group,steps.group])group.updateMatrixWorld(true)
  const p=state.frame(axis,depth/2)
  const ray=new Raycaster(new Vector3(p.x,p.y+.31,p.z),new Vector3(0,1,0),0,rise+1.61)
  const hit=ray.intersectObjects([batch.group,steps.group]).find(h=>h.object.parent.name!==code+' / Cabin')
  assert.ok(!hit,code+' shaft obstructed by '+hit?.object.material.name+' at '+hit?.distance)
}

for(const route of ['4','B','D'])for(const dir of [-1,1]){
  test('161 Street • step-free 4 and B/D transfer from '+route+' direction '+dir,async t=>{
    const exam=crossing(t,route==='4'?'414':'D11',route,dir)
    const {state,path}=exam
    const ind=state.lines.get('D11'),irt=state.lines.get('414')
    assert.deepEqual(Object.fromEntries(exam.services),{'414':'4',D11:'BD'})
    for(const line of [ind,irt]){
      assert.equal(line.ctx[0].plan.rails.length,3)
      assert.deepEqual(line.ctx.map(ctx=>ctx.deck.island),[false,false])
    }
    const cars=Object.fromEntries(hubLifts(state).map(car=>[car.spec.code,car]))
    assert.deepEqual(Object.keys(cars).sort(),['EL132','EL133','EL134','EL135'])
    const {EL132,EL133,EL134,EL135}=cars
    const Q=(d,x)=>position(concourse,d,x)
    const J=(d,x)=>position(jerome,d,x)
    const R=(d,x)=>position(river,d,x)
    for(const k of [-1,1]){
      const level=ind.axis.h-concourse.h
      path('folded tile seats',[-33,-26].map(d=>position(concourse,d,k*10.116,level)),true)
    }
    path('displaced station tablet',[Q(-57.111,11.921),Q(-46.257,11.921)],true)
    path('Jerome Avenue mosaic',[J(-25.946,-5.84),J(-25.946,5.84)],true)
    const deck=(p,line,up)=>{
      const q=local(line.axis,p)
      const side=line.ctx.find(c=>c.deck.left<q.x&&c.deck.right>q.x).deck
      assert.ok(Math.abs(q.height)<.001)
      assert.equal(side.uptown,up)
    }
    for(const car of [EL134,EL135]){
      const a=liftMouth(car),z=liftMouth(car,true)
      deck(a,ind,car===EL135)
      const x=car===EL135?6.05:-6.05,level=ind.axis.h-concourse.h
      path('B D boarding lane to '+car.spec.code,[position(concourse,-24.183,x,level),
        position(concourse,-24.183,Math.sign(x)*8.682,level),a],true)
      path('IND lift through River Avenue passage',[z,Q(-17.732,.12),Q(-27.74,.12),Q(-27.74,-12.37),
        R(-3.231,4.934),R(1.295,4.934),liftMouth(EL132)],true)
    }
    path('4 mezzanine to southbound 4 elevator',[J(-3.943,8.182),J(-3.943,0),J(-9.283,0),liftMouth(EL133)],true)
    for(const car of [EL132,EL133]){
      const p=liftMouth(car,true)
      deck(p,irt,car===EL132)
      const {d,height,x}=local(jerome,p)
      path('4 platform to '+car.spec.code,[position(jerome,d,Math.sign(x)*6.18,height),p],true)
    }
    const check=dir<0&&route!=='B'
    if(check&&process.env.ATLAS_RAYS)for(const car of Object.values(cars))shaft(exam,car)
    for(const car of [EL133,EL134,EL135]){
      ride(exam,car,false,check)
      ride(exam,car,true,check)
    }
    threeStops(exam,EL132,route==='4'?[2,1,0,2]:[0,1,2,0],check,(i,p)=>{
      if(i===2)deck(p,irt,true)
      else assert.equal(p.h,i===1?jerome.h:river.h)
    })
    if(route==='4'&&process.env.ATLAS_RAYS)await pavement(t,exam,EL132)
  })
}
