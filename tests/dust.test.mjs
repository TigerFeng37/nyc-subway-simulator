import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dustTier, dustDensity, hazeCoefficient, haloGain, STATION_DUST } from '../src/scene/dust.ts'

test('density is zero outdoors, full in tunnels, station level in stations',()=>{
  assert.equal(dustDensity({underground:false,outside:1,station:0}),0)
  assert.equal(dustDensity({underground:true,outside:0,station:0}),1)
  assert.equal(dustDensity({underground:true,outside:0,station:1}),STATION_DUST)
})
test('density ramps monotonically to zero across the portal',()=>{
  let previous=Infinity
  for(let i=0;i<=20;i++){
    const d=dustDensity({underground:true,outside:i*.05,station:0})
    assert.ok(d<=previous)
    previous=d
  }
  assert.equal(dustDensity({underground:true,outside:1,station:0}),0)
})
test('tiers follow quality, platform and resolution scale',()=>{
  assert.deepEqual(dustTier('low',false,1),{haze:true,halo:false,beam:false,motes:false})
  assert.deepEqual(dustTier('high',true,1),{haze:true,halo:true,beam:false,motes:false})
  assert.deepEqual(dustTier('auto',true,1),{haze:true,halo:true,beam:false,motes:false})
  assert.equal(dustTier('high',false,.5).beam,true)
  assert.equal(dustTier('auto',false,.6).beam,false)
  assert.deepEqual(dustTier('auto',false,.64),{haze:true,halo:true,beam:false,motes:false})
  assert.deepEqual(dustTier('auto',false,.72),{haze:true,halo:true,beam:true,motes:true})
  assert.equal(dustTier('auto',false,.8).beam,true)
})
test('halo and haze scale from density',()=>{
  assert.equal(haloGain(0),1)
  assert.equal(hazeCoefficient(1),.002)
})
test('hazeCoefficient grows with density and stays under the station cap',()=>{
  const legacy=.0011
  assert.ok(Math.abs(hazeCoefficient(STATION_DUST)-legacy)/legacy<=.15)
  assert.ok(hazeCoefficient(1)>hazeCoefficient(STATION_DUST))
})
test('density is continuous across the portal boundary',()=>{
  const a=dustDensity({underground:false,outside:.56,station:0}),b=dustDensity({underground:true,outside:.56,station:0})
  assert.ok(Math.abs(a-b)<1e-9&&a>.4)
  assert.equal(dustDensity({underground:false,outside:1,station:0}),0)
})

test('Film result shader compiles without HDR_GLOW and carries dustHalo',async()=>{
  const {Film}=await import('../src/scene/post.ts')
  const film=new Film({extensions:{has:()=>false},capabilities:{maxSamples:4}})
  assert.equal(film.colorSpace,'SDR')
  const {uniforms,fragmentShader,defines}=film.result
  assert.equal(uniforms.dustHalo.value,1)
  assert.equal(defines.HDR_GLOW,undefined)
  const decl=fragmentShader.indexOf('uniform float dustHalo;')
  assert.ok(decl>=0)
  const before=fragmentShader.slice(0,decl)
  assert.equal((before.match(/#ifdef/g)??[]).length,(before.match(/#endif/g)??[]).length)
  film.dust=1.8
  assert.equal(uniforms.dustHalo.value,1.8)
})

test('beamMaterial exposes the uniforms Film writes',async()=>{
  const {beamMaterial,spotConeGlsl}=await import('../src/scene/dust-beam.ts')
  const {uniforms,fragmentShader}=beamMaterial()
  for(const k of ['zMap','planes','invProj','camToWorld','spotPos','spotDir','spotCos','spotColor','shaftPos','shaftColor','density'])
    assert.ok(k in uniforms,k)
  assert.equal(uniforms.density.value,0)
  assert.match(spotConeGlsl,/float dustSpot\(vec3 p\)/)
  assert.ok(fragmentShader.includes('float dustSpot(vec3 p)'))
})

const stubFilm=async()=>{
  const {Film}=await import('../src/scene/post.ts')
  const T=await import('three')
  const film=new Film({extensions:{has:()=>false},capabilities:{maxSamples:4}})
  const targets=[]
  const r={setRenderTarget:t=>targets.push(t)}
  film.quad={material:null,render(){}}
  return {film,T,r,targets}
}
const camera=T=>{const c=new T.PerspectiveCamera(60,1.6,.1,120);c.updateMatrixWorld();return c}

test('Film.beam(null) binds the black texture and skips the pass',async()=>{
  const {film,T,r,targets}=await stubFilm()
  film.beam(null)
  const tex=film.scatter(r,camera(T))
  assert.equal(tex,film.noBeam)
  assert.equal(targets.length,0)
  assert.equal(film.beamTarget,undefined)
  assert.equal(film.result.uniforms.beamTex.value,film.noBeam)
  assert.equal(film.result.uniforms.useBeam.value,false)
  film.beam({density:0,spot:new T.SpotLight()})
  assert.equal(film.scatter(r,camera(T)),film.noBeam)
  assert.equal(targets.length,0)
})

test('Film.beam writes density and spot uniforms from a SpotLight',async()=>{
  const {film,T,r,targets}=await stubFilm()
  const spot=new T.SpotLight(0xfff4dd,240,147,.38,.64,1.23)
  spot.position.set(1,2,3);spot.target.position.set(1,2,-27)
  spot.updateMatrixWorld();spot.target.updateMatrixWorld()
  film.main.depthTexture=film.main.depthTexture
  film.beam({density:.5,spot})
  const tex=film.scatter(r,camera(T))
  assert.equal(targets.length,1)
  assert.equal(tex,film.beamTarget.texture)
  assert.equal(film.result.uniforms.useBeam.value,true)
  film.beam(null);film.scatter(r,camera(T))
  assert.equal(film.result.uniforms.useBeam.value,false)
  film.beam({density:.5,spot})
  film.scatter(r,camera(T))
  const u=film.beamPass.uniforms
  assert.equal(u.density.value,.5)
  assert.ok(Math.abs(u.spotCos.value.x-Math.cos(.38))<1e-9)
  assert.ok(Math.abs(u.spotCos.value.y-Math.cos(.38*(1-.64)))<1e-9)
  assert.deepEqual(u.spotPos.value.toArray(),[1,2,3])
  assert.ok(Math.abs(u.spotDir.value.z+1)<1e-9&&Math.abs(u.spotDir.value.x)<1e-9)
  assert.ok(Math.abs(u.spotColor.value.x-spot.color.r*240)<1e-6)
})

test('beam shader marches to min(eyeDepth,60.) and resolves depth-aware',async()=>{
  const {beamMaterial}=await import('../src/scene/dust-beam.ts')
  const {Film}=await import('../src/scene/post.ts')
  assert.match(beamMaterial().fragmentShader,/min\(eyeDepth\(textureLod\(zMap,vUv,0\.\)\.r\),REACH\)/)
  assert.match(beamMaterial().fragmentShader,/const float REACH=60\./)
  const film=new Film({extensions:{has:()=>false},capabilities:{maxSamples:4}})
  assert.match(film.result.fragmentShader,/vec3 beamLight\(vec2 tc,float d\)/)
})

test('beamLight is gated behind useBeam in the result shader',async()=>{
  const {Film}=await import('../src/scene/post.ts')
  const film=new Film({extensions:{has:()=>false},capabilities:{maxSamples:4}})
  assert.match(film.result.fragmentShader,/uniform bool useBeam/)
  assert.match(film.result.fragmentShader,/if\(useBeam\)hdr\+=beamLight\(tc,d\)/)
  assert.equal((film.result.fragmentShader.match(/rawDepth\(tc\)/g)??[]).length,1)
  assert.equal(film.result.uniforms.useBeam.value,false)
})

test('motes are flagged out of photo mode and hideForPhoto restores them',async()=>{
  const T=await import('three')
  const {DustMotes}=await import('../src/scene/dust-motes.ts')
  const {hideForPhoto}=await import('../src/scene/photo-render.ts')
  const motes=new DustMotes(),scene=new T.Scene()
  scene.add(motes.points)
  motes.points.visible=true
  const restore=hideForPhoto(scene)
  assert.equal(motes.points.visible,false)
  restore()
  assert.equal(motes.points.visible,true)
  motes.dispose()
})

test('aerial haze cap derives from HAZE_MAX',async()=>{
  const {HAZE_MAX,hazeCoefficient}=await import('../src/scene/dust.ts')
  assert.equal(hazeCoefficient(1),HAZE_MAX)
})
