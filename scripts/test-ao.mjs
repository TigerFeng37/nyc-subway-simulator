// Run with node scripts/test-ao.mjs. Test the actual shaders without loading a trip.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright'
import {build} from 'vite'

const entry='ao-fixture.js'
const [{output}]=await build({
  configFile:false,publicDir:false,logLevel:'warn',
  plugins:[{
    name:'ao-fixture',
    resolveId:id=>id.endsWith(entry)?id:null,
    load:id=>id.endsWith(entry)?`
      export {WebGLRenderer,PerspectiveCamera,Scene,Mesh,MeshBasicMaterial,PlaneGeometry} from 'three'
      export {Film} from './src/scene/post.ts'
    `:null
  }],
  build:{write:false,lib:{entry,formats:['iife'],name:'fixture'}}
})
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:
  existsSync(chromium.executablePath())?{}:{channel:'chrome'})
try{
  const page=await browser.newPage(),errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.addScriptTag({content:output.find(file=>file.type==='chunk').code})
  const results=await page.evaluate(()=>{
    const {WebGLRenderer,PerspectiveCamera,Scene,Mesh,MeshBasicMaterial,PlaneGeometry,Film}=fixture
    const renderer=new WebGLRenderer(),gl=renderer.getContext(),scene=new Scene()
    const gray=new MeshBasicMaterial({color:0x888888})
    const wall=new Mesh(new PlaneGeometry(30,30),gray)
    const strip=new Mesh(new PlaneGeometry(.32,5),gray)
    scene.add(wall,strip)
    wall.position.z=-1.5
    const results=[]
    for(const sdr of [false,true]){
      const has=renderer.extensions.has
      if(sdr)renderer.extensions.has=name=>name!=='EXT_color_buffer_float'&&has.call(renderer.extensions,name)
      const film=new Film(renderer)
      renderer.extensions.has=has
      for(const [w,h,samples,near,far] of [[512,288,4,.035,2410],[1536,864,4,.035,2410],[481,269,0,.205,23000]]){
        const camera=new PerspectiveCamera(60,w/h,near,far)
        renderer.setSize(w,h)
        function render(on){
          film.resize(w,h,on,samples)
          film.render(scene,camera)
          const pixels=new Uint8Array(w*h*4)
          gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
          return pixels
        }
        // A matte strip just in front of a wall should shade the area next
        // to it. Move it towards the eye and that contact must disappear.
        wall.rotation.y=0
        strip.position.z=-1.4
        const off=render(false),on=render(true),again=render(true)
        let contact=0,fringe=0,flat=0,unstable=0,halo=0
        if(film.colorSpace==='HDR'&&w===512){
          // Light boxes and displays should stay bright even at a joint.
          gray.color.setScalar(2)
          const bright=render(false),shaded=render(true)
          gray.color.setHex(0x888888)
          if(bright.some((v,i)=>Math.abs(v-shaded[i])>1))throw Error('bright display darkened')
        }
        strip.position.z=-.45
        wall.rotation.y=.49
        const distantOff=render(false),distantOn=render(true)
        for(let i=0;i<w*h;i++){
          // Measure the same two strips of wall at every resolution.
          // The occluder's projected edge lies 28.5 units from center.
          const x=Math.abs(i%w+.5-w/2)*512/w,k=4*i
          if(x>=31&&x<39)contact+=off[k]-on[k]
          if(x>=44&&x<60)fringe+=off[k]-on[k]
          if(x>90)flat=Math.max(flat,Math.abs(off[k]-on[k]))
          unstable=Math.max(unstable,Math.abs(on[k]-again[k]))
          halo=Math.max(halo,Math.abs(distantOff[k]-distantOn[k]))
        }
        const area=w*h/512
        results.push({color:film.colorSpace,w,samples,contact:contact/(16*area),fringe:fringe/(32*area),
          flat,unstable,halo,error:gl.getError()})
      }
      film.dispose()
    }
    renderer.dispose()
    return results
  })
  assert.deepEqual(errors,[])
  console.table(results)
  for(const result of results){
    assert.equal(result.error,0)
    assert.ok(result.contact>5,'missing soft contact shadow')
    const reference=results.find(r=>r.color===result.color&&r.w===512)
    assert.ok(Math.abs(result.fringe-reference.fringe)<1.5,'shadow radius changed with resolution')
    assert.ok(result.flat<=1,'flat wall darkened')
    assert.ok(result.halo<=1,'foreground strip bled onto sloped wall')
    assert.equal(result.unstable,0,'stationary camera shimmer')
  }
}finally{await browser.close()}
