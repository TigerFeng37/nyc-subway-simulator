import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks} from '../src/union.ts'
import {cityVisibleFrom} from '../src/scene/hub-light.ts'
import {SaloonProbe} from '../src/scene/saloon-probe.ts'
import {getTrainSpec} from '../src/train/fleet.ts'

test('Union Square needs outdoor shaders on the Bronx-bound 6 only',()=>{
  for(const dir of [1,-1]){
    const {line}=unionJourney('6',dir,true,true)
    const course=new Course(line,dir,unionTracks(line))
    const start=id=>course.stations.find(s=>s.nyc.id===id).d
    assert.equal(cityVisibleFrom(course,start('635')),dir===-1)
    assert.ok(cityVisibleFrom(course,start('608')))
  }
})

test('keep scenery until the end of each outdoor section clears the rear view',()=>{
  const c={dir:1,line:{nyc:true},track:{zones:[[0,false],[9000,true]]},scenery:[]}
  assert.ok(cityVisibleFrom(c,8000))
  assert.ok(cityVisibleFrom(c,11000))
  assert.equal(cityVisibleFrom(c,12000),false)
  for(const id of ['F09','L20']){
    assert.ok(cityVisibleFrom({...c,scenery:[{nyc:{id}}]},12000))
  }
  // Bridge materials are initialized at load, even for a crossing behind us.
  const bridge=['M16','M18'].map((id,i)=>({nyc:{id},stop:{d:i*3000}}))
  assert.ok(cityVisibleFrom({...c,scenery:bridge},12000))
})

test('cab and coach captures reuse shader code with separate light grids and lifetimes',()=>{
  const car=new T.Group().add(new T.Mesh(new T.BoxGeometry(),new T.MeshStandardMaterial()))
  const lighting={cab:new T.Data3DTexture(),coach:new T.Data3DTexture()}
  const stock={spec:getTrainSpec('Mb'),cab:car,coach:car,lighting}
  const pending=[],seen=new Set(),disposed=[]
  const renderer={
    getRenderTarget:()=>null,getActiveCubeFace:()=>0,getActiveMipmapLevel:()=>0,setRenderTarget(){},
    render(scene){
      const paint=scene.children[0].material
      if(seen.has(paint))return
      seen.add(paint)
      paint.addEventListener('dispose',()=>disposed.push(paint))
    }
  }
  for(const cab of [true,false])new SaloonProbe(renderer,stock,cab,true,undefined,pending).dispose()
  assert.equal(disposed.length,0)
  assert.equal(pending.length,2)
  assert.equal(pending[0].customProgramCacheKey(),pending[1].customProgramCacheKey())
  const [cab,coach]=pending.map(paint=>{
    const shader={...T.ShaderLib.basic,uniforms:{}}
    paint.onBeforeCompile(shader,renderer)
    return shader
  })
  assert.equal(cab.vertexShader,coach.vertexShader)
  assert.equal(cab.fragmentShader,coach.fragmentShader)
  assert.equal(cab.uniforms.saloonIrradiance.value,lighting.cab)
  assert.equal(coach.uniforms.saloonIrradiance.value,lighting.coach)
  assert.notEqual(cab.uniforms.saloonRange.value.z,coach.uniforms.saloonRange.value.z)
  for(const paint of pending)paint.dispose()
  assert.equal(disposed.length,2)
  new SaloonProbe(renderer,stock,true,true).dispose()
  assert.equal(disposed.length,3)
})
