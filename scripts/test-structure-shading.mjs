// Run with node scripts/test-structure-shading.mjs. Inspect the normals fed
// into Three's physical lighting, including the non-instanced sweep path.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright'
import {build} from 'vite'

const entry='structure-fixture.js'
const [{output}]=await build({
  configFile:false,publicDir:false,logLevel:'warn',
  plugins:[{
    name:'structure-fixture',
    resolveId:id=>id.endsWith(entry)?id:null,
    load:id=>id.endsWith(entry)?`
      export {WebGLRenderer,OrthographicCamera,Scene,Mesh,InstancedMesh,MeshStandardMaterial,
        PlaneGeometry,BoxGeometry,CylinderGeometry,Matrix4,DoubleSide,DataTexture} from 'three'
      export {weathering,metricFaces} from './src/scene/surface-finish.ts'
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
  const {faces,thin,filtered,unchanged,concrete,error}=await page.evaluate(()=>{
    const T=fixture,renderer=new T.WebGLRenderer({alpha:true}),gl=renderer.getContext()
    const scene=new T.Scene(),camera=new T.OrthographicCamera(-.256,.256,.256,-.256,.1,2)
    camera.position.z=1
    renderer.setSize(512,512)
    const flat=new T.DataTexture(new Uint8Array([40,40,40,255]),1,1)
    flat.needsUpdate=true
    function probe(name){
      const m=new T.MeshStandardMaterial({name,side:T.DoubleSide,roughness:.16})
      if(name==='cement'){
        m.map=flat
        m.normalMap=new T.DataTexture(new Uint8Array([157,128,251,255]),1,1)
        m.normalMap.needsUpdate=true
        T.metricFaces(m,1.82)
      }else if(name!=='plain')T.weathering(m,flat,flat,.3,name==='column'?flat:undefined)
      const compile=m.onBeforeCompile
      m.customProgramCacheKey=()=>name
      m.onBeforeCompile=(shader,r)=>{
        compile.call(m,shader,r)
        shader.fragmentShader=shader.fragmentShader.replace('#include <lights_physical_fragment>',
          'gl_FragColor=vec4(normal*.5+.5,roughnessFactor); return;\n#include <lights_physical_fragment>')
      }
      return m
    }
    const plain=probe('plain'),finished=probe('base'),enamel=probe('column'),box=new T.BoxGeometry()
    function render(shape,matrix,material=finished,instance=true){
      const mesh=instance?new T.InstancedMesh(shape,material,1):new T.Mesh(shape,material)
      if(instance)mesh.setMatrixAt(0,matrix)
      else mesh.applyMatrix4(matrix)
      scene.add(mesh)
      renderer.render(scene,camera)
      const data=new Uint8Array(512*512*4)
      gl.readPixels(0,0,512,512,gl.RGBA,gl.UNSIGNED_BYTE,data)
      scene.remove(mesh)
      mesh.dispose?.()
      return data
    }
    const scale=(depth=.044)=>new T.Matrix4().makeScale(.256,.128,depth)
    function sample(matrix,pixel=1,material=finished){
      camera.zoom=1/pixel;camera.updateProjectionMatrix()
      const image=render(box,matrix,material)
      const at=(x,y,c)=>image[4*((256+y)*512+256+x)+c]
      const x=128/pixel,y=64/pixel
      return {pixel,left:at(-x,0,0),right:at(x-1,0,0),top:at(0,y-1,1),bottom:at(0,-y,1),
        center:at(0,0,2),normalX:at(0,0,0),roughness:at(x-1,0,3)}
    }
    const faces=[0,1,2,3].map(k=>sample(scale().multiply(new T.Matrix4().makeRotationY(k*Math.PI/2))))
    for(const k of [-1,1])faces.push(sample(scale().multiply(new T.Matrix4().makeRotationX(k*Math.PI/2))))
    faces.push(sample(scale(),1,enamel))
    const concrete=sample(scale(),1,probe('cement'))
    const thin=sample(scale(.001))
    const filtered=[1,2,4,8,16,32].map(pixel=>sample(scale(),pixel))
    camera.zoom=1;camera.updateProjectionMatrix()
    const unchanged=[]
    for(const [shape,instance] of [[new T.PlaneGeometry(),true],[new T.CylinderGeometry(.5,.5,1,24),true],[box,false]]){
      const raw=render(shape,scale(),plain,instance),coated=render(shape,scale(),enamel,instance)
      unchanged.push(raw.every((v,i)=>i%4===3||Math.abs(v-coated[i])<=1))
    }
    const error=gl.getError()
    renderer.dispose()
    return {faces,thin,filtered,unchanged,concrete,error}
  })
  assert.deepEqual(errors,[])
  assert.equal(error,0)
  console.table(filtered)
  for(const f of faces){
    assert.ok(f.left<60&&f.right>195&&f.top>195&&f.bottom<60,'bevel faces inwards or is absent')
    assert.equal(f.center,255,'flat face deflected')
  }
  assert.ok(thin.right<160,'bevel wider than a thin sheet')
  assert.ok(concrete.left<70&&concrete.right>205,'concrete perimeter is flat')
  assert.ok(Math.abs(concrete.normalX-157)<=1,'bevel overwrote the concrete normal map')
  assert.ok(filtered.every((f,i)=>i===0||f.right<filtered[i-1].right),'subpixel bevel did not fade')
  assert.ok(filtered[3].roughness>filtered[0].roughness,'subpixel glints left sharp')
  assert.deepEqual(unchanged,[true,true,true],'flat panel, round pole or sweep acquired a false edge')
}finally{await browser.close()}
