import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import test from 'node:test'
import {DepthFormat,DirectionalLight,Mesh,MeshBasicMaterial,MeshStandardMaterial,NearestFilter,RedFormat,SpotLight,Texture,UnsignedIntType,Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'
import {getTrainSpec,makeTrain} from '../src/train/index.ts'
import {RollingStock} from '../src/train/stock.ts'
import {softCore,softShadowMap} from '../src/scene/soft-shadows.ts'

const dir=new URL('../public/models/trains/',import.meta.url)
const loader=new GLTFLoader()
async function loadStockFor(code){
  const f=getTrainSpec(code)
  const parse=async kind=>{
    const bytes=readFileSync(new URL(`${f.series}-${kind}.glb`,dir))
    return (await loader.parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.length),'')).scene
  }
  return new RollingStock(f,await parse('cab'),await parse('coach'),new Texture(),new Texture())
}

function collectByRole(train){
  const runningRe=/^(truck_|wheelset_|drawgear_)/
  const exteriorDecalRe=/^(end_decals|sign_|mta_|ntt_placards|smee_placards|storm_|indicator_|pilot_|lamp_)/
  const interiorDecalRe=/^(ad_|rider_|strip_map|display_|ntt_cab_labels)/
  const guardRe=/^(irt_gate_|guard_)/
  return train.cars.map(car=>{
    const groups={
      shell:[],
      floor:[],
      gel:[],
      cabControls:[],
      running:[],
      guards:[],
      exteriorDecals:[],
      interiorDecals:[],
      nonLitOrGlass:[]
    }
    car.traverse(o=>{
      if(!(o instanceof Mesh))return
      const m=o.material,parent=o.parent?.name??''
      if(!(m instanceof MeshStandardMaterial)||m.transparent||m.name==='light'){
        groups.nonLitOrGlass.push(o)
        return
      }
      if(runningRe.test(o.name)||runningRe.test(parent))groups.running.push(o)
      else if(guardRe.test(o.name)||/^guard_/.test(parent)||o.name.endsWith('_side_guards'))groups.guards.push(o)
      else if(exteriorDecalRe.test(o.name)||m.name==='nyc_door_notices')groups.exteriorDecals.push(o)
      else if(interiorDecalRe.test(o.name))groups.interiorDecals.push(o)
      else if(m.name==='floor')groups.floor.push(o)
      else if(m.name==='gel')groups.gel.push(o)
      else if((o.name.startsWith('cab_')||parent.startsWith('cab_'))&&!/^cab_(screen|speed|systems|velocity)$/.test(o.name))groups.cabControls.push(o)
      else if((parent==='body'||parent.startsWith('door_'))&&/^(steel|paint|rubber|chrome|door_trim)$/.test(m.name))groups.shell.push(o)
    })
    return groups
  })
}

function assertCarState(groups,carIndex,inside){
  const out=inside<0,on=carIndex===inside
  assert.ok(groups.shell.length>0)
  for(const o of groups.shell){
    assert.equal(o.castShadow,out||on,`car ${carIndex} shell ${o.name}/${o.material.name} cast`)
    assert.equal(o.receiveShadow,out||on,`car ${carIndex} shell ${o.name}/${o.material.name} recv`)
  }
  for(const o of groups.floor){
    assert.equal(o.castShadow,false,`car ${carIndex} floor cast`)
    assert.equal(o.receiveShadow,on,`car ${carIndex} floor recv`)
  }
  for(const o of groups.gel){
    assert.equal(o.castShadow,on,`car ${carIndex} gel cast`)
    assert.equal(o.receiveShadow,on,`car ${carIndex} gel recv`)
  }
  for(const o of groups.cabControls){
    assert.equal(o.castShadow,on,`car ${carIndex} cab ${o.name} cast`)
    assert.equal(o.receiveShadow,on,`car ${carIndex} cab ${o.name} recv`)
  }
  for(const o of groups.running){
    assert.equal(o.castShadow,false,`car ${carIndex} running ${o.name} cast`)
    assert.equal(o.receiveShadow,out,`car ${carIndex} running ${o.name} recv`)
  }
  for(const o of groups.guards){
    assert.equal(o.castShadow,false,`car ${carIndex} guard ${o.name} cast`)
    assert.equal(o.receiveShadow,out,`car ${carIndex} guard ${o.name} recv`)
  }
  for(const o of groups.exteriorDecals){
    assert.equal(o.castShadow,false,`car ${carIndex} ext decal ${o.name} cast`)
    assert.equal(o.receiveShadow,out||on,`car ${carIndex} ext decal ${o.name} recv`)
  }
  for(const o of groups.interiorDecals){
    assert.equal(o.castShadow,false,`car ${carIndex} int decal ${o.name} cast`)
    assert.equal(o.receiveShadow,on,`car ${carIndex} int decal ${o.name} recv`)
  }
  for(const o of groups.nonLitOrGlass){
    assert.equal(o.castShadow,false,`car ${carIndex} non-lit ${o.name} cast`)
    assert.equal(o.receiveShadow,false,`car ${carIndex} non-lit ${o.name} recv`)
  }
}

test('makeTrain configures shadow flags across platform/exterior, cab, and passenger views without wasteful casters',async t=>{
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class {}
  t.after(()=>{delete globalThis.document;delete globalThis.Path2D})

  // Cover both modern NTT (R160: door_trim, cab_controller, r160_side_guards) and SMEE/IRT (R62: cab_power/brake/air, irt_gate_*).
  for(const code of ['M','H']){
    const stock=await loadStockFor(code)
    t.after(()=>stock.dispose())
    const train=makeTrain(stock,'Test','S')
    t.after(()=>train.dispose())
    const f=stock.spec
    train.cars.forEach((car,i)=>{
      car.position.set(0,0,i*f.length)
      car.updateMatrixWorld(true)
    })
    const roles=collectByRole(train)
    assert.ok(roles[0].running.length>0)
    assert.ok(roles[0].cabControls.length>0)
    assert.ok(roles[0].exteriorDecals.length>0)
    assert.ok(roles[0].interiorDecals.length>0)
    assert.ok(roles[0].nonLitOrGlass.some(o=>o.material instanceof MeshBasicMaterial))
    assert.ok(roles[0].nonLitOrGlass.some(o=>o.material.transparent))
    assert.ok(roles[0].nonLitOrGlass.some(o=>o.material.name==='light'))
    assert.ok(roles.some(g=>g.guards.length>0))

    // Initial state before updateDetail & first updateDetail from platform/exterior view (-1)
    for(let i=0;i<train.cars.length;i++)assertCarState(roles[i],i,-1)
    const outsideEye=new Vector3(f.width+2,f.floor+1.6,0)
    train.updateDetail(outsideEye)
    for(let i=0;i<train.cars.length;i++)assertCarState(roles[i],i,-1)

    // Inside lead cab (0)
    const cabEye=train.cars[0].localToWorld(train.cab.clone())
    train.updateDetail(cabEye)
    for(let i=0;i<train.cars.length;i++)assertCarState(roles[i],i,0)

    // Switch occupied car to 2 (passenger)
    train.setInteriorCar(2)
    const passengerEye=train.cars[2].localToWorld(train.passenger.clone())
    train.updateDetail(passengerEye)
    for(let i=0;i<train.cars.length;i++)assertCarState(roles[i],i,2)

    // Transition back to exterior/platform (-1) restores exterior shells and running gear receivers
    train.updateDetail(outsideEye)
    for(let i=0;i<train.cars.length;i++)assertCarState(roles[i],i,-1)

    // Low-detail traffic trains keep all shadow flags off
    const traffic=makeTrain(stock,'Traffic','S',[],{lowDetail:true,direction:-1})
    t.after(()=>traffic.dispose())
    traffic.updateDetail(new Vector3(0,f.floor+1.5,0))
    for(const car of traffic.cars)car.traverse(o=>{
      if(o instanceof Mesh){
        assert.equal(o.castShadow,false)
        assert.equal(o.receiveShadow,false)
      }
    })
  }
})

test('softShadowMap creates a RedFormat target with a comparison-free DepthTexture',()=>{
  const sun=new DirectionalLight()
  sun.name='sun'
  sun.shadow.mapSize.set(2048,2048)
  softShadowMap(sun)
  assert.ok(sun.shadow.map)
  assert.equal(sun.shadow.map.width,2048)
  assert.equal(sun.shadow.map.height,2048)
  assert.equal(sun.shadow.map.texture.format,RedFormat)
  const depth=sun.shadow.map.depthTexture
  assert.ok(depth?.isDepthTexture)
  assert.equal(depth.format,DepthFormat)
  assert.equal(depth.type,UnsignedIntType)
  assert.equal(depth.compareFunction,null)
  assert.equal(depth.minFilter,NearestFilter)
  assert.equal(depth.magFilter,NearestFilter)
  sun.shadow.map.dispose()

  const spot=new SpotLight()
  spot.name='lamp'
  spot.shadow.mapSize.set(1024,1024)
  softShadowMap(spot)
  assert.equal(spot.shadow.map.texture.format,RedFormat)
  assert.equal(spot.shadow.map.depthTexture.compareFunction,null)
  spot.shadow.map.dispose()
})

test('softCore queries textureSize once in orthoShadow and perspShadow and never inside softCompare or softFilter*',()=>{
  const slice=(start,end)=>{
    const a=softCore.indexOf(start)
    assert.ok(a>=0,start)
    const b=end?softCore.indexOf(end,a):softCore.length
    assert.ok(b>a,end)
    return softCore.slice(a,b)
  }
  const compareFn=slice('float softCompare(','float softFilter(')
  const filterFn=slice('float softFilter(','float softFilterSun(')
  const filterSunFn=slice('float softFilterSun(','float orthoShadow(')
  const orthoFn=slice('float orthoShadow(','float perspShadow(')
  const perspFn=slice('float perspShadow(','#endif')

  assert.equal((compareFn.match(/textureSize/g)??[]).length,0)
  assert.equal((filterFn.match(/textureSize/g)??[]).length,0)
  assert.equal((filterSunFn.match(/textureSize/g)??[]).length,0)
  assert.equal((orthoFn.match(/textureSize\s*\(\s*map\s*,\s*0\s*\)/g)??[]).length,1)
  assert.equal((perspFn.match(/textureSize\s*\(\s*map\s*,\s*0\s*\)/g)??[]).length,1)
  assert.equal((softCore.match(/textureSize/g)??[]).length,2)
})
