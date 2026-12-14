// Run with node scripts/test-road-lights.mjs. The scene has no external
// lighting, so bright pixels can only come from the fleet shaders.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright'
import {build} from 'vite'

const entry='road-light-fixture.js'
const [{output}]=await build({
  configFile:false,publicDir:false,logLevel:'warn',
  plugins:[{
    name:'road-lights',resolveId:id=>id.endsWith(entry)?id:null,
    load:id=>id.endsWith(entry)?`
      export {Scene,Group,Matrix4,WebGLRenderer,OrthographicCamera} from 'three'
      export {Surfaces} from './src/scene/materials.ts'
      export {VehiclePool} from './src/scene/vehicle-pool.ts'
      export {updateVehicleLights} from './src/scene/vehicle-lights.ts'
      export {park} from './src/scene/parked-car.ts'
      export {Batch} from './src/scene/geometry.ts'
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
  page.on('pageerror',e=>errors.push(e.message))
  await page.addScriptTag({content:output.find(o=>o.type==='chunk').code})
  for(const reduced of [false,true]){
    await page.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'})
    const counts=await page.evaluate(()=>{
      const {Scene,Group,Matrix4,WebGLRenderer,OrthographicCamera,Surfaces,VehiclePool,
        updateVehicleLights,Batch,park}=fixture
      const scene=new Scene(),group=new Group(),kit=new Surfaces(),matrix=new Matrix4()
      scene.add(group)
      const n=320,renderer=new WebGLRenderer()
      renderer.setSize(n,n)
      const camera=new OrthographicCamera(-2,2,2,-2,.1,34)
      const gl=renderer.getContext(),pixels=new Uint8Array(n*n*4)
      const pools=new Map()
      const read=(kind,{brake=0,turn=0,night=1,time=0,back=false,parked=false,pool=false,far=false}={})=>{
        group.clear()
        const id=kind+(far?' far':'')
        if(!pools.has(id))pools.set(id,new VehiclePool(group,kit,kind,1,undefined,far))
        const vehicle=pools.get(id)
        let batch
        if(parked){
          batch=new Batch({},kit)
          park(batch,matrix,kind,0x37597a,far)
          group.add(batch.finish().group)
        }else{
          group.add(vehicle.mesh,vehicle.contact)
          vehicle.add(matrix,0x37597a,0,brake,turn)
          vehicle.finish()
        }
        if(pool){
          camera.position.set(0,9,-5.2);camera.lookAt(0,0,-5.21)
        }else{
          camera.position.set(0,1.62,back?8:-8);camera.lookAt(0,1.62,0)
        }
        updateVehicleLights(kit,time,night)
        renderer.render(scene,camera)
        gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        let white=0,red=0,blue=0,amber=0,total=0,hash=0
        for(let i=0;i<pixels.length;i+=4){
          const r=pixels[i],g=pixels[i+1],b=pixels[i+2]
          white+=r>180&&g>180&&b>180
          red+=r>165&&g<112&&b<112
          blue+=b>165&&r<90&&g<156
          amber+=r>185&&g>126&&b<92
          total+=r+g+b
          hash=Math.imul(hash^r^(g<<8)^(b<<16),16777619)
        }
        batch?.dispose()
        return {white,red,blue,amber,total,hash}
      }
      const lamps={}
      for(const kind of ['patrol','ambulance','coned','verizon','mta']){
        lamps[kind]=Array.from({length:10},(_,i)=>read(kind,{parked:true,time:i*.116}))
      }
      const results={
        day:read('sedan',{night:0}),night:read('sedan'),parked:read('sedan',{parked:true}),
        farNight:read('sedan',{far:true}),rear:read('hatch',{back:true}),
        brake:read('hatch',{back:true,brake:1}),beam:read('suv',{pool:true}),
        unlit:read('suv',{pool:true,parked:true}),repeat:read('sedan'),
        indicators:[0,.38].map(time=>read('suv',{night:0,turn:1,time})),lamps
      }
      for(const v of pools.values())v.dispose()
      kit.dispose();renderer.dispose()
      return results
    })
    assert.deepEqual(errors,[])
    const {day,night,farNight,parked,rear,brake,beam,unlit,repeat,lamps,indicators}=counts
    console.log(reduced?'Reduced motion':'Normal', {day,night,farNight,parked,rear,brake,beam,unlit})
    assert.ok(day.white>0&&night.white>day.white&&farNight.white>0)
    assert.equal(parked.white,0)
    assert.ok(brake.red>rear.red&&rear.red>0)
    assert.ok(beam.total>unlit.total)
    assert.deepEqual(night,repeat)
    assert.equal(indicators[0].hash===indicators[1].hash,reduced)
    for(const [kind,samples] of Object.entries(lamps)){
      assert.equal(samples.every(sample=>sample.hash===samples[0].hash),reduced,kind)
      if(kind==='patrol')assert.ok(samples.some(s=>s.blue>20)&&samples.some(s=>s.red>20))
      else if(kind==='ambulance')assert.ok(samples.some(s=>s.red>20)&&samples.some(s=>s.white>20))
      else assert.ok(samples.some(s=>s.amber>20),kind)
    }
  }
}finally{await browser.close()}
