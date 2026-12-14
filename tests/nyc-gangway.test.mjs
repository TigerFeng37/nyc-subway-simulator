import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {pathToFileURL} from 'node:url'
import test from 'node:test'
import {Group,Matrix4,ShaderLib,Texture,Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'
import {getTrainSpec} from '../src/train/fleet.ts'
import {createGangways} from '../src/train/gangway.ts'
import {RollingStock} from '../src/train/stock.ts'

const f=getTrainSpec('G')
const dir=process.env.TRAIN_MODELS?pathToFileURL(process.env.TRAIN_MODELS+'/'):new URL('../public/models/trains/',import.meta.url)
const loader=new GLTFLoader()
async function load(role){
  const bytes=readFileSync(new URL('R211T-'+role+'.glb',dir))
  return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene
}
function shader(material,kind='physical'){
  const {vertexShader,fragmentShader}=ShaderLib[kind]
  const source={uniforms:{},vertexShader,fragmentShader}
  material.onBeforeCompile(source)
  assert.match(source.vertexShader,/jointFront/)
  if(kind==='physical')assert.match(source.vertexShader,/saloonLight/)
  return source.uniforms
}

test('R211T bellows and bridge plates meet on bends, grades and the reversed trailing cab',async t=>{
  const [cab,coach]=await Promise.all([load('cab'),load('coach')])
  const stock=new RollingStock(f,cab,coach,new Texture(),new Texture())
  t.after(()=>stock.dispose())
  const cars=[cab,coach,cab].map(model=>new Group().add(model.clone()))
  cars[2].children[0].rotation.y=Math.PI
  const rubber=car=>car.getObjectByName('body').children.find(m=>m.material.name==='rubber')
  const joints=createGangways(cars,f.length,f.floor)
  const uniforms=cars.map(car=>{
    const m=rubber(car),u=shader(m.material)
    assert.equal(u.jointBack.value,shader(m.customDepthMaterial,'depth').jointBack.value)
    assert.equal(u.jointFront.value,shader(m.customDistanceMaterial,'distance').jointFront.value)
    return u
  })
  assert.equal(rubber(cars[0]).geometry,rubber(cars[2]).geometry)
  assert.notEqual(rubber(cars[0]).material,rubber(cars[2]).material)
  assert.equal(rubber(cars[0]).material.customProgramCacheKey(),rubber(cars[2]).material.customProgramCacheKey())
  assert.notEqual(rubber(cars[0]).material.customProgramCacheKey(),rubber(cab).material.customProgramCacheKey())

  // Follow the exported rubber profile, including both arches and the floor.
  const ring=(i,end)=>{
    const p=rubber(cars[i]).geometry.getAttribute('position')
    const u=uniforms[i],across=(end>0?u.jointBack:u.jointFront).value
    const vertices=new Map()
    for(let j=0;j<p.count;j++){
      const v=new Vector3().fromBufferAttribute(p,j)
      const inset=u.jointLimits.value.x-Math.abs(v.z)
      if(Math.sign(v.z)!==end||Math.abs(inset)>1e-5||v.y<u.jointLimits.value.y)continue
      const key=[i===2?-v.x:v.x,v.y].map(x=>Math.round(x*1e5)).join()
      v.lerp(v.clone().applyMatrix4(across),.5-Math.max(0,inset))
      vertices.set(key,v.applyMatrix4(cars[i].children[0].matrix).applyMatrix4(cars[i].matrix))
    }
    return vertices
  }
  for(const angle of [0,.17,-.12]){
    cars.forEach((car,i)=>{
      car.rotation.set(i*angle*.08,i*angle,i*angle*.12,'YXZ')
      if(!i)return
      car.position.copy(cars[i-1].position)
      for(const c of [cars[i-1],car])car.position.add(new Vector3(0,0,f.length/2).applyQuaternion(c.quaternion))
    })
    joints.update()
    for(let i=0;i<2;i++){
      const a=ring(i,1),b=ring(i+1,i===0?-1:1)
      assert.ok(a.size>=40&&a.size===b.size)
      for(const [key,p] of a)assert.ok(b.has(key)&&p.distanceTo(b.get(key))<2e-6,'seam at '+key)
    }
  }
  // Opposing traffic can cull a neighboring car without placing it.
  cars[1].visible=false
  cars[1].position.set(2000,0,0)
  joints.update()
  for(const u of uniforms){
    assert.deepEqual(u.jointFront.value,new Matrix4())
    assert.deepEqual(u.jointBack.value,new Matrix4())
  }
  let disposed=0
  const part=rubber(cars[0])
  for(const m of [part.material,part.customDepthMaterial,part.customDistanceMaterial,rubber(cab).material])
    m.addEventListener('dispose',()=>disposed++)
  joints.dispose()
  joints.dispose()
  assert.equal(disposed,3)
})
