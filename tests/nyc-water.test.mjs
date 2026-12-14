import test from 'node:test'
import assert from 'node:assert/strict'
import {LinearMipmapLinearFilter,RepeatWrapping,RGBAFormat,Scene} from 'three'
import {waves} from '../src/scene/water.ts'
import {Rivers} from '../src/scene/rivers.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

test('river and surf share one filtered wind field with independent texture lifetimes',t=>{
  const river=waves(),surf=waves()
  t.after(()=>{river.dispose();surf.dispose()})
  assert.notEqual(river,surf)
  assert.equal(river.image.data,surf.image.data)
  assert.equal(river.format,RGBAFormat)
  assert.equal(river.minFilter,LinearMipmapLinearFilter)
  assert.equal(river.generateMipmaps,true)
  assert.equal(river.wrapS,RepeatWrapping)
  assert.equal(river.wrapT,RepeatWrapping)
  const {data,width,height}=river.image
  assert.equal(data.byteLength,width*height*4)
  assert.ok(data.byteLength<=256*1024)

  // A bias in either slope tilts the reflected skyline, especially in
  // the smallest mip levels. Leave room for energetic crests to vary.
  const count=width*height
  const energy=[]
  for(let k=0;k<4;k++){
    let bias=0,power=0,clipped=0
    for(let j=k;j<data.length;j+=4){
      const v=data[j]-127.5
      bias+=v;power+=v*v
      if(Math.abs(v)===127.5)clipped++
    }
    assert.ok(Math.abs(bias/count)<.1)
    assert.ok(clipped/count<.01)
    assert.ok(Math.sqrt(power/count)>20)
    energy.push(power)
  }
  assert.ok(energy[0]>energy[1]*1.5,'wind has a preferred heading')
  for(let a=0;a<4;a++)for(let b=a+1;b<4;b++){
    let xy=0
    for(let i=0;i<data.length;i+=4)xy+=(data[i+a]-127.5)*(data[i+b]-127.5)
    assert.ok(Math.abs(xy/Math.sqrt(energy[a]*energy[b]))<.32,'distinct fields '+a+' and '+b)
  }
})

test('Flushing Creek has a wind field before it streams in, and dry routes allocate none',async t=>{
  const kit=mockKit(t)
  for(const [route,dir] of [['6',1],['7',-1],['7X',1]]){
    const c=course(route,dir),scene=new Scene()
    const water=new Rivers(c,kit,scene)
    try{
      await water.load()
      const map=water.material.uniforms.slopes.value
      if(route==='6'){
        assert.equal(map,null)
        continue
      }
      assert.ok(map?.isDataTexture)
      const at=c.scenery.find(p=>p.nyc.id==='702').d
      assert.equal(scene.getObjectByName('Flushing Creek'),undefined)
      for(const time of [0,37.7,37.7,2048]){
        water.update(at,time,'day')
        const creek=scene.getObjectByName('Flushing Creek')
        assert.equal(creek.material.uniforms.slopes.value,map)
        assert.equal(creek.material.uniforms.phase.value,time%2048)
      }
    }finally{water.dispose()}
    assert.equal(scene.getObjectByName('Flushing Creek'),undefined)
  }
})
