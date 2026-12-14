import test from 'node:test'
import assert from 'node:assert/strict'
import {Color,Matrix4,MeshStandardMaterial,Vector3} from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {produceStand} from '../src/scene/nyc-produce.ts'
import {mockKit} from './nyc-render-helpers.mjs'

test('produce fits the front setback in either orientation and batches across storefronts',t=>{
  const kit=mockKit(t),b=new Batch({},kit)
  const anchors=[[0,0,0,0,4678],[-21.3,-7,114.4,1.23,684621],[14,1.22,-102,-Math.PI,4678]]
  for(const args of anchors)produceStand(b,...args)
  b.finish(true)
  t.after(()=>b.dispose())
  const [racks,piles]=b.group.children
  assert.equal(b.group.children.length,2)
  assert.ok(racks.isInstancedMesh&&piles.isInstancedMesh)
  assert.ok(racks.material.map.isCanvasTexture)
  assert.equal(piles.material.map,racks.material.map)
  assert.equal(racks.count,anchors.length)
  assert.equal(piles.count,3*anchors.length)
  assert.ok((racks.geometry.index.count+3*piles.geometry.index.count)/3<2400)
  const m=new Matrix4(),p=new Vector3(),colour=new Color()
  const palettes=anchors.map(([x,y,z,yaw],i)=>{
    const inverse=new Matrix4().makeRotationY(yaw).setPosition(x,y,z).invert()
    const colours=[]
    for(const mesh of [racks,piles]){
      const n=mesh===racks?1:3,positions=mesh.geometry.attributes.position
      for(let j=0;j<n;j++){
        mesh.getMatrixAt(n*i+j,m)
        m.premultiply(inverse)
        if(mesh===piles){
          mesh.getColorAt(n*i+j,colour)
          colours.push(colour.getHex())
        }
        for(let k=0;k<positions.count;k++){
          p.fromBufferAttribute(positions,k).applyMatrix4(m)
          assert.ok(Math.abs(p.x)<=.775&&p.z>=.02&&p.z<=.68)
          assert.ok(p.y>=-1e-5&&p.y<=1.1)
          if(mesh===piles)assert.ok(Math.abs(p.x-(j-1)*.5)<.217&&p.y>.62)
        }
      }
    }
    assert.equal(new Set(colours).size,3)
    return colours
  })
  assert.deepEqual(palettes[0],palettes[2])
  assert.notDeepEqual(palettes[0],palettes[1])
})

test('the display still batches with just a base material in a headless scene',t=>{
  const base=new MeshStandardMaterial()
  const b=new Batch({},{has:name=>name==='base',material:name=>{
    assert.equal(name,'base')
    return base
  }})
  t.after(()=>{b.dispose();base.dispose()})
  produceStand(b,0,0,0,0,91)
  b.finish()
  assert.deepEqual(b.group.children.map(m=>m.count),[1,3])
  assert.ok(b.group.children.every(m=>m.material===base))
})
