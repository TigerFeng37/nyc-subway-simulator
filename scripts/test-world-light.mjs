// Run with node scripts/test-world-light.mjs. Check actual WebGL shadows
// on the same street inside, across and outside the near-map boundary.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright'
import {build} from 'vite'

const entry='world-light-fixture.js'
const [{output}]=await build({
  configFile:false,publicDir:false,logLevel:'warn',
  plugins:[{
    name:'world-light-fixture',
    resolveId:id=>id.endsWith(entry)?id:null,
    load:id=>id.endsWith(entry)?`
      export {Scene,WebGLRenderer,OrthographicCamera,PlaneGeometry,Mesh,MeshStandardMaterial,
        AmbientLight,DirectionalLight,Vector3,PCFShadowMap,DataTexture} from 'three'
      export {Batch} from './src/scene/geometry.ts'
      export {StructureLight} from './src/scene/structure-light.ts'
      export {softenShadowBoundary} from './src/scene/sun-shadow.ts'
      export {softShadowMap} from './src/scene/soft-shadows.ts'
    `:null
  }],build:{write:false,lib:{entry,formats:['iife'],name:'fixture'}}
})
const browser=await chromium.launch({
  executablePath:process.env.CHROME,
  channel:process.env.CHROME||existsSync(chromium.executablePath())?undefined:'chrome',
  args:['--enable-unsafe-swiftshader']
})
try{
  const page=await browser.newPage(),errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:output.find(o=>o.type==='chunk').code})
  const result=await page.evaluate(()=>{
    const {Scene,WebGLRenderer,OrthographicCamera,PlaneGeometry,Mesh,MeshStandardMaterial,AmbientLight,
      DirectionalLight,Vector3,PCFShadowMap,DataTexture,Batch,StructureLight,softenShadowBoundary,softShadowMap}=fixture
    const scene=new Scene(),renderer=new WebGLRenderer(),gl=renderer.getContext()
    renderer.shadowMap.enabled=true
    renderer.shadowMap.type=PCFShadowMap
    renderer.setSize(1024,128)
    const eye=new Vector3(0,2,0),camera=new OrthographicCamera(-128,128,16,-16,.1,100)
    camera.position.set(0,24,0)
    camera.up.set(0,0,-1)
    camera.lookAt(0,0,0)
    const light=new StructureLight(),mat=new MeshStandardMaterial({color:0xbababa})
    const district=mat.clone()
    const road=new Mesh(new PlaneGeometry(280,40),mat)
    road.rotation.x=-Math.PI/2
    road.receiveShadow=true
    softenShadowBoundary(mat,light)
    // An entirely shaded district mask pins down the far endpoint of
    // the blend independently of the local shadow-casting geometry.
    softenShadowBoundary(district,light,'0.')
    const beam=new DirectionalLight(0xffffff,3),sky=new AmbientLight(0xffffff,1)
    scene.add(road,beam,sky)
    beam.castShadow=true
    beam.shadow.mapSize.set(1024,1024)
    Object.assign(beam.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:160})
    beam.shadow.camera.updateProjectionMatrix()
    beam.shadow.bias=-.0002
    softShadowMap(beam)
    // The observation camera sees only the receiving surface. Both the
    // near light and the cached projections still see the elevated deck.
    const batch=new Batch({},{structureLight:light,material:()=>mat})
    batch.block('deck',48,6,0,92,.5,10)
    batch.block('deck',-62,5,0,4,10,8)
    scene.add(batch.finish(true).group)
    batch.group.children[0].layers.set(3)
    beam.shadow.camera.layers.set(3)
    const sun=new Vector3()
    const render=(direct,ambient,high,slope=.7,exterior=1)=>{
      sun.set(slope,1,0).normalize()
      beam.position.copy(sun).multiplyScalar(90)
      light.update(renderer,scene,eye,sun,direct,ambient,high,exterior)
      renderer.render(scene,camera)
      const pixels=new Uint8Array(1024*4)
      gl.readPixels(0,64,1024,1,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      return x=>pixels[(512+x*4)*4]
    }
    const rows=[]
    for(const high of [false,true]){
      const off=render(0,0,high),lit=render(1,0,high),both=render(1,1,high)
      const stable=render(1,1,high)
      // Cross the recenter threshold while the same patch of pavement
      // stays in full range. Exercise sub-texel motion on both axes.
      eye.set(30.23,3.91,-4.76)
      const shifted=render(1,1,high)
      eye.set(0,2,0)
      const moved=render(1,0,high,-.7)
      let drift=0
      for(let x=-100;x<=100;x++)drift=Math.max(drift,Math.abs(both(x)-stable(x)))
      for(let x=-40;x<=76;x+=.25)drift=Math.max(drift,Math.abs(both(x)-shifted(x)))
      // An observer above the canopy should see the untouched daylight.
      road.position.y=7
      const above=render(1,1,high)
      road.position.y=0
      road.material=district
      const remote=render(1,0,high)
      road.material=mat
      // A lightbox should emit equally under the structure and in the open.
      mat.emissive.setRGB(.16,.16,.16);beam.intensity=sky.intensity=0
      const sign=render(1,1,high)
      mat.emissive.setRGB(0,0,0);beam.intensity=3;sky.intensity=1
      const active=renderer.info.memory.textures
      light.release()
      const freed=active-renderer.info.memory.textures
      const restored=render(1,1,high)
      rows.push({high,near:lit(12),overlap:lit(32),far:lit(65),off:off(65),open:lit(-35),
        sheltered:both(65),sky:both(-35),above:above(65),west:lit(-68),east:moved(-68),
        district:[remote(-45),remote(-105),remote(-127)],emission:sign(65)-sign(-35),
        freed,restored:restored(65),drift,error:gl.getError()})
    }
    // No light on the left of the survey origin. To the right, the
    // painted line and the asphalt share the same pool of streetlight.
    const mask=new Uint8Array([0,0,0,255,0,0,0,104])
    const atlas=new DataTexture(mask,2,1),lamps=light.lamps
    atlas.needsUpdate=true
    lamps.uniforms.streetAtlas.value=atlas
    lamps.uniforms.streetCenter.value.set(1500,500)
    lamps.uniforms.lampScale.value=1/984
    const samples=Array.from({length:17},(_,i)=>({x:1500+(i-8)*32,z:500,dx:-1500,dz:-500,y:-1.82,street:i*32}))
    lamps.place(samples,8,1.82)
    const marking=new MeshStandardMaterial({color:0xdcd9c9,name:'road-marking'})
    softenShadowBoundary(marking,light)
    road.geometry.dispose()
    road.geometry=new PlaneGeometry(280,40,70,4)
    road.material=marking
    beam.intensity=0;sky.intensity=.12
    const unlit=render(0,0,false)
    lamps.power=1
    const lit=render(0,0,false)
    eye.set(32,2,0);lamps.place(samples,9,1.82)
    const shifted=render(0,0,false)
    const tunnel=render(0,0,false,.7,0)
    road.position.y=8
    const deck=render(0,0,false)
    const street={unlit:unlit(15),paint:lit(15),dark:lit(-15),shifted:shifted(15),tunnel:tunnel(15),deck:deck(15),
      error:gl.getError()}
    atlas.dispose();marking.dispose()
    light.dispose();batch.dispose();mat.dispose();district.dispose();road.geometry.dispose();beam.shadow.dispose();renderer.dispose()
    return {rows,street}
  })
  assert.deepEqual(errors,[])
  console.table(result.rows)
  const {street}=result
  console.table([street])
  assert.equal(street.error,0)
  assert.ok(street.paint>street.unlit+50,'street markings missed the pool of light')
  assert.equal(street.paint,street.shifted,'moving along the street displaced the light')
  for(const key of ['dark','tunnel','deck'])assert.equal(street[key],street.unlit,'streetlight leaked into '+key)
  for(const r of result.rows){
    assert.equal(r.error,0)
    assert.ok(r.off-r.far>50,'deck lost its shadow beyond the near map')
    assert.ok(Math.abs(r.far-r.near)<3&&Math.abs(r.far-r.overlap)<3,'double shadow at boundary')
    assert.ok(r.far-r.sheltered>8,'missing shelter from skylight')
    assert.ok(Math.abs(r.open-r.sky)<2&&Math.abs(r.open-r.above)<3,'open sky was occluded')
    assert.ok(r.east-r.west>50,'the cached building shadow did not follow the sun')
    const [local,blend,remote]=r.district
    assert.ok(Math.abs(local-r.open)<2&&Math.abs(remote-r.near)<2&&local>blend&&blend>remote,
      'district shade should only replace local shadowing beyond the covered area')
    assert.equal(r.emission,0,'shelter changed a self-lit sign')
    assert.equal(r.freed,5,'unused outdoor buffers were retained')
    assert.equal(r.restored,r.sheltered,'rebuilding the maps changed visible lighting')
    assert.ok(r.drift<=1,'a static shadow moved between frames')
  }
}finally{await browser.close()}
