import assert from 'node:assert/strict'
import test from 'node:test'
import * as T from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {house} from '../src/scene/nyc-houses.ts'
import {loadMasonry,masonry} from '../src/scene/nyc-masonry.ts'
import {wearMap} from '../src/scene/wear-map.ts'
import {mockKit} from './nyc-render-helpers.mjs'

const site={x:13,z:-42,base:2.75,w:5.6,l:14.2,h:7.8,yaw:.37,seed:724}
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-4,a+' vs '+b)
function batch(t,kit){
  const b=new Batch({},kit)
  t.after(()=>b.dispose())
  return b
}
function compile(kit){
  const result={...T.ShaderLib.standard,uniforms:{}}
  kit.material('nyc-house').onBeforeCompile(result,{})
  return result
}

test('residential shells share one draw with their gutters and stay on the measured ridge',t=>{
  const kit=mockKit(t),b=batch(t,kit)
  for(let i=0;i<12;i++)house(b,{...site,x:i*17,seed:site.seed+i},1,-1,false)
  b.finish(true)
  assert.equal(b.group.children.length,1)
  const [row]=b.group.children
  assert.equal(row.count,12)
  assert.equal(row.material.name,'nyc-house')
  const {position,uv}=row.geometry.attributes
  const transform=new T.Matrix4(),v=new T.Vector3()
  row.getMatrixAt(0,transform)
  let high=-Infinity,gutter=0
  for(let i=0;i<position.count;i++){
    v.fromBufferAttribute(position,i).applyMatrix4(transform)
    high=Math.max(high,v.y)
    if(uv.getX(i)>=4){
      gutter++
      assert.ok(v.y<site.base+site.h*.755)
    }
  }
  near(high,site.base+site.h)
  assert.ok(gutter>0)
  assert.ok(row.geometry.index.count/3<=48)
})

test('projecting front sills follow both house orientations and leave the door clear',t=>{
  const kit=mockKit(t)
  for(const [w,l,h] of [[5.6,14.2,7.8],[12.4,8.2,5.6]])for(const side of [-1,1]){
    const b=batch(t,kit)
    house(b,{...site,w,l,h},side,side,true)
    b.finish(true)
    assert.equal(b.group.children.length,2)
    const [row,trim]=b.group.children
    assert.equal(trim.material.name,'base')
    const inverse=new T.Matrix4(),matrix=new T.Matrix4(),v=new T.Vector3()
    row.getMatrixAt(0,inverse)
    inverse.invert()
    const columns=Math.max(2,Math.floor(Math.min(w,l)/2.57+.4)),floors=h>5.78?2:1
    const openings=[]
    for(let i=0;i<trim.count;i++){
      trim.getMatrixAt(i,matrix)
      if(Math.abs(matrix.elements[5]-.086)>.0001)continue
      v.setFromMatrixPosition(matrix).applyMatrix4(inverse)
      near((v.z-.5)*Math.max(w,l),.037)
      openings.push([(v.x+.5)*columns,v.y])
    }
    assert.equal(openings.length,columns*floors-1)
    for(const [i,[x,y]] of openings.entries()){
      near(x,(i+1)%columns+.5)
      assert.ok(y>0&&y<.755)
      assert.equal(Math.floor(y*floors/.755),Math.floor((i+1)/columns))
    }
  }
})

test('room and door atlases reuse existing textures and follow the shared night light',async t=>{
  const kit=mockKit(t),b=batch(t,kit)
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async()=>new T.Texture())
  await loadMasonry(kit)
  kit.material('bed').map=kit.keep(new T.Texture())
  kit.set('cityLamp',new T.MeshBasicMaterial())
  house(b,site,0,1,true)
  b.finish(true)
  const {uniforms}=compile(kit)
  const {rooms,entries,brick}=masonry(kit)
  assert.equal(uniforms.houseRooms.value,rooms)
  assert.equal(uniforms.houseDoors.value,entries)
  assert.equal(uniforms.houseBrick.value,brick)
  assert.equal(uniforms.houseWear.value,wearMap(kit))
  assert.equal(uniforms.houseLight.value,kit.material('cityLamp').color)
})

test('missing optional facade maps keep the procedural house and its material',t=>{
  const kit=mockKit(t),b=batch(t,kit)
  kit.material('bed').map=kit.keep(new T.Texture())
  house(b,site,1,0,false)
  b.finish(true)
  const {fragmentShader,uniforms}=compile(kit)
  assert.equal(uniforms.houseRooms,undefined)
  assert.equal(uniforms.houseDoors,undefined)
  assert.equal(uniforms.houseBrick,undefined)
  assert.equal(uniforms.houseLight.value.r,0)
  assert.doesNotMatch(fragmentShader,/#define HOUSE_/)
  assert.equal(uniforms.houseWear.value,wearMap(kit))
})
