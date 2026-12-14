// Run with node scripts/test-street-lighting.mjs. Exercise the production
// material hook and Float32 light table in an actual WebGL2 context.
import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
import {chromium} from 'playwright'
import {build} from 'vite'

const entry='street-light-fixture.js'
const [{output}]=await build({
  configFile:false,publicDir:false,logLevel:'warn',
  plugins:[{
    name:'street-light-fixture',
    resolveId:id=>id.endsWith(entry)?id:null,
    load:id=>id.endsWith(entry)?`
      export {Scene,WebGLRenderer,OrthographicCamera,PlaneGeometry,Mesh,MeshStandardMaterial,
        AmbientLight,Group,Vector3} from 'three'
      export {StructureLight} from './src/scene/structure-light.ts'
      export {softenShadowBoundary} from './src/scene/sun-shadow.ts'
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
    const T=fixture,world=new T.StructureLight(),owner=new T.Group(),post=new T.Group()
    const lights=world.fixtures,scene=new T.Scene(),renderer=new T.WebGLRenderer(),gl=renderer.getContext()
    const camera=new T.OrthographicCamera(-16,16,16,-16,.1,200)
    camera.position.set(0,24,0);camera.up.set(0,0,-1);camera.lookAt(0,0,0)
    renderer.setSize(512,512)
    const eye=new T.Vector3(0,2,0)
    const road=new T.MeshStandardMaterial({name:'avenueAsphalt',color:0x646464,roughness:.86})
    const paint=new T.MeshStandardMaterial({name:'road-marking',color:0xdedede,roughness:.76})
    const rail=new T.MeshStandardMaterial({name:'sleeper',color:0x646464,roughness:.86})
    for(const mat of [road,paint,rail])T.softenShadowBoundary(mat,world)
    const plane=new T.Mesh(new T.PlaneGeometry(38,38),road)
    plane.rotation.x=-Math.PI/2
    scene.add(plane,new T.AmbientLight(0xffffff,.12))
    const pixels=new Uint8Array(512*512*4)
    function sample(x=0,z=0){
      const offset=4*((256-16*z)*512+(256+16*x))
      return Array.from(pixels.subarray(offset,offset+3))
    }
    function render(night=1,mat=road,y=0,low=false){
      plane.position.y=y;plane.material=mat
      lights.update(eye,night,low)
      renderer.render(scene,camera)
      gl.readPixels(0,0,512,512,gl.RGBA,gl.UNSIGNED_BYTE,pixels)
      return sample()[0]
    }
    const point=new T.Vector3(0,6,0)
    lights.add(owner,{point,height:6,radius:15,power:93,color:0xffe8c4,span:0,yaw:Math.PI/2})
    const day=render(0),dusk=render(.5),center=render(),edge=sample(9)[0],outside=sample(15)[0]
    const clear=sample(5)[0]
    eye.x+=25
    const shifted=render(),white=render(1,paint),deck=render(1,road,8),tunnel=render(1,road,-3)
    const unrelated=render(1,rail)
    lights.column(post,new T.Vector3(2,0,0),.34)
    render()
    const shadow=sample(5)[0],litSide=sample(5,2)[0]
    const low=render(1,road,0,true),lowShadow=sample(5)[0]
    lights.remove(post)
    render()
    const restored=sample(5)[0]
    lights.remove(owner)
    const gone=render()
    lights.add(owner,{point:new T.Vector3(0,1.6,0),height:1.6,radius:8,power:13,color:0xffac73,span:8,yaw:0})
    render()
    const front=sample(0,2),jamb=sample(3,2)[0],beside=sample(7,2)[0],behind=sample(0,-2)[0]
    const error=gl.getError()
    world.dispose()
    for(const material of [road,paint,rail])material.dispose()
    plane.geometry.dispose();renderer.dispose()
    return {day,dusk,center,edge,outside,shifted,white,deck,tunnel,unrelated,clear,shadow,litSide,
      low,lowShadow,restored,gone,front,jamb,beside,behind,error}
  })
  assert.deepEqual(errors,[])
  console.log(result)
  const m=result
  assert.equal(m.error,0)
  assert.ok(m.center>m.dusk+10&&m.dusk>m.day+15,'fixture did not fade on at twilight')
  assert.ok(m.center>m.edge+20&&m.edge>m.outside,'missing falloff')
  assert.ok(m.white>m.center+45,'road paint absorbed the light')
  assert.equal(m.shifted,m.center,'recentring the grid moved a lamp')
  assert.ok(m.clear>m.shadow+12&&m.litSide>m.shadow+10,'column shadow missing')
  assert.equal(m.restored,m.clear,'unloaded column left a shadow')
  assert.ok(m.low>m.day+30&&m.lowShadow>m.shadow+10,'Low lost diffuse lighting')
  for(const key of ['outside','deck','tunnel','unrelated','gone','behind'])assert.equal(m[key],m.day,'light leak at '+key)
  assert.ok(m.front[0]>m.front[2]+25&&m.jamb>m.beside+30,'window width or tint lost')
}finally{await browser.close()}
