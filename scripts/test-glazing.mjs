// Exercise the district wall shader in WebGL without loading an entire trip.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright'
import {build} from 'vite'

const entry='glazing-fixture.js'
const [{output}]=await build({
  configFile:false,publicDir:false,logLevel:'warn',
  plugins:[{
    name:'glazing-fixture',
    resolveId:id=>id.endsWith(entry)?id:null,
    load:id=>id.endsWith(entry)?`
      export {WebGLRenderer,PerspectiveCamera,Scene,Group,Mesh,BoxGeometry,MeshBasicMaterial,
        Vector3,TextureLoader,SRGBColorSpace} from 'three'
      export {Envelope,skin} from './src/scene/nyc-envelope.ts'
      export {glazing,illuminate} from './src/scene/nyc-glazing.ts'
      export {relief} from './src/scene/nyc-relief.ts'
      export {StructureLight} from './src/scene/structure-light.ts'
    `:null
  }],
  build:{write:false,lib:{entry,formats:['iife'],name:'fixture'}}
})
const browser=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:
  existsSync(chromium.executablePath())?{}:{channel:'chrome'})
try{
  const page=await browser.newPage(),errors=[]
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  await page.route('http://glazing.test/',r=>r.fulfill({contentType:'text/html',body:'<body>'}))
  for(const img of ['facades','nyc-facades']){
    await page.route('http://glazing.test/'+img,r=>r.fulfill({path:'public/art/'+img+'.png'}))
  }
  await page.goto('http://glazing.test/')
  await page.addScriptTag({content:output.find(o=>o.type==='chunk').code})
  const results=await page.evaluate(async()=>{
    const {WebGLRenderer,PerspectiveCamera,Scene,Group,Mesh,BoxGeometry,MeshBasicMaterial,Vector3,TextureLoader,SRGBColorSpace,
      Envelope,skin,glazing,illuminate,relief,StructureLight}=fixture
    const renderer=new WebGLRenderer(),gl=renderer.getContext(),scene=new Scene(),n=512
    renderer.setSize(n,n)
    const loader=new TextureLoader()
    const [sheet,atlas]=await Promise.all(['/facades','/nyc-facades'].map(path=>loader.loadAsync(path)))
    sheet.colorSpace=atlas.colorSpace=SRGBColorSpace
    const kit={facades:sheet,sky:atlas,darkSky:atlas},structureLight=new StructureLight()
    const roof=relief({blocks:[],roofs:new Map()})
    const results=[]
    for(const finish of [skin.deco,skin.limestone]){
      const photo=finish===skin.limestone,w=photo?24:17.04
      const e=new Envelope()
      e.begin({east:0,south:0,x:0,z:-3,base:0,w,l:6,h:w,yaw:0,seed:7862,pitch:w/8,finish})
      e.box(0,w)
      const mat=photo?glazing({...kit,structureLight},atlas,roof):glazing(kit,atlas)
      const mesh=new Mesh(e.geometry(),mat)
      scene.add(mesh)
      const camera=new PerspectiveCamera(2*Math.atan(w/40)*180/Math.PI,1,.1,512)
      function render(eye,windows,sun=0,height=w/2){
        // Offset the frustum to keep the outer face exactly registered
        // on an 8x8 grid while the eye moves left and right.
        camera.position.set(eye,height,20)
        camera.setViewOffset(n,n,-eye*n/w,(height-w/2)*n/w,n,n)
        illuminate(mat,{x:sun*.8,y:0,z:.6,direct:Math.abs(sun),skyLight:Math.abs(sun),windows})
        renderer.render(scene,camera)
        const pixels=new Uint8Array(n*n*4)
        gl.readPixels(0,0,n,n,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
        return pixels
      }
      function brickPane(u,v){
        // Glass boundaries in the top-left 627 px brick tile.
        const x=5+617*(u%3)/3,y=622-617*(v%3)/3
        return [127,316,510].some(c=>Math.abs(x-c)<40)&&[122,341,552].some(c=>Math.abs(y-c)<68)
      }
      function lamps(eye){
        const dark=render(eye,0),lit=render(eye,1),again=render(eye,1)
        let mass=0,offset=0,leak=0,unstable=0
        for(let i=0;i<n*n;i++){
          unstable=Math.max(unstable,Math.abs(lit[i*4]-again[i*4]))
          const gain=lit[i*4]-dark[i*4]
          if(gain<5)continue
          const u=8-(i%n+.5)/64,v=(Math.floor(i/n)+.5)/64
          mass+=gain
          offset+=gain*(.5-u%1)
          if(photo){
            if(!brickPane(u,v))leak+=gain
          }else if(Math.abs(u%1-.5)>.29||Math.abs(v%1-.5)>.35)leak+=gain
        }
        return {mass,center:offset/mass,leak:leak/mass,unstable}
      }
      const left=lamps(-20),right=lamps(20)
      const morning=render(20,0,1),evening=render(20,0,-1)
      let change=0
      for(let i=0;i<n*n;i++)change+=Math.abs(morning[4*i]-evening[4*i])
      let shimmer=0,shadow=0,spill=0,reflection
      if(photo){
        // A beam at (+4, +3) relative to the wall lies directly on the
        // sun ray (.8, 0, .6) from its centre. Hide it from the viewer.
        const group=new Group(),block=new Mesh(new BoxGeometry(6,w+1,.25),new MeshBasicMaterial())
        block.layers.set(3);block.position.set(4,w*.5,3);block.castShadow=true
        group.add(block);scene.add(group);structureLight.batches.add(group)
        structureLight.update(renderer,scene,camera.position,new Vector3(.8,0,.6),1,0,false)
        const shaded=render(20,0,1)
        for(let i=0;i<n*n;i++){
          const off=Math.abs(i%n+.5-n*.5)
          const loss=morning[i*4]-shaded[i*4]
          if(off<n/12)shadow+=loss
          if(off>n/4)spill+=Math.abs(loss)
        }
        group.removeFromParent();block.geometry.dispose();block.material.dispose()
        // The low and high settings use the same lamp irradiance. Only
        // the reflection should move across the glass with the observer.
        const {fixtures}=structureLight
        fixtures.add(group,{point:new Vector3(0,7,6),height:7,color:0xffe7c3,power:139,
          radius:19,span:0,yaw:Math.PI*.5})
        function glint(eye){
          fixtures.update(camera.position,1,true)
          const diffuse=render(eye,0,0,2)
          fixtures.update(camera.position,1,false)
          const polished=render(eye,0,0,2)
          let mass=0,center=0,leak=0
          for(let i=0;i<n*n;i++){
            const gain=polished[i*4]-diffuse[i*4]
            if(gain<2)continue
            const x=(i%n+.5)/n,y=(Math.floor(i/n)+.5)/n
            mass+=gain;center+=x*gain
            if(!brickPane(8*(1-x),8*y))leak+=gain
          }
          return {mass,center:center/mass,leak:leak/mass}
        }
        reflection=[glint(-9),glint(9)]
        fixtures.remove(group)
      }else{
        // Project six bays per pixel. A quarter-pixel change of phase
        // should leave the mean light of the unresolved offices intact.
        const uv=mesh.geometry.attributes.uv
        for(let i=0;i<uv.array.length;i++)uv.array[i]*=384
        uv.needsUpdate=true
        const far=render(0,1)
        for(let i=0;i<uv.array.length;i++)uv.array[i]+=1.5
        uv.needsUpdate=true
        const shifted=render(0,1)
        for(let i=0;i<n*n;i++)shimmer+=Math.abs(far[4*i]-shifted[4*i])
      }
      results.push({photo,left,right,change:change/(n*n),shimmer:shimmer/(n*n),reflection,
        shadow:6*shadow/(n*n),spill:2*spill/(n*n),draws:renderer.info.render.calls,error:gl.getError()})
      mesh.removeFromParent();mesh.geometry.dispose();mat.dispose()
    }
    sheet.dispose();atlas.dispose();roof.dispose();structureLight.dispose();renderer.dispose()
    return results
  })
  assert.deepEqual(errors,[])
  for(const {photo,left,right,change,shimmer,shadow,spill,reflection,draws,error} of results){
    assert.equal(error,0)
    assert.equal(draws,1)
    for(const lamp of [left,right]){
      assert.ok(lamp.mass>10000,'expected occupied rooms')
      assert.ok(lamp.leak<.01,'lamps outside the frame '+lamp.leak)
      assert.ok(lamp.unstable<=1,'stationary lights changed')
    }
    if(photo){
      assert.ok(shadow>12&&spill<1,'misplaced cast shadow on brick '+JSON.stringify({shadow,spill}))
      assert.ok(reflection.every(r=>r.mass>1000&&r.leak<.01),'misplaced glass highlights '+JSON.stringify(reflection))
      assert.ok(reflection[1].center-reflection[0].center>.08,'static lamp reflection '+JSON.stringify(reflection))
    }
    else assert.ok(right.center-left.center>.045,'no visible jamb parallax')
    assert.ok(shimmer<1.5,'unresolved light banks shimmer '+shimmer)
    assert.ok(change>.1,'sun direction did not affect the windows')
    console.log(photo?'Brick atlas':'Recessed stone', 'passed in one draw')
  }
}finally{await browser.close()}
