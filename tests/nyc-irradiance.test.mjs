import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {DefaultLoadingManager,LinearFilter,MeshStandardMaterial,RGBFormat,ShaderLib} from 'three'
import {getTrainSpec} from '../src/train/fleet.ts'
import {lightCar} from '../src/train/saloon-lighting.ts'
import {decodeIrradiance,irradianceUniforms,loadIrradiance} from '../src/train/saloon-irradiance.ts'
import fleet from '../src/train/dimensions.json' with {type:'json'}
import lighting from '../src/train/saloon-lighting.json' with {type:'json'}

function pack(series){
  return decodeIrradiance(readFileSync(new URL('../public/models/trains/lighting/'+series+'.bin',import.meta.url)))
}
function at(texture,face,x,y,z){
  const {width,height,data}=texture.image
  const i=3*((z*height+y)*width+face*(width/6)+x)
  return [0,1,2].map(c=>4*(data[i+c]/255)**2)
}

test('the loader accepts URL remaps, preserves face order and skips damaged optional lighting',async t=>{
  // 2 × 2 × 2 probes with six directions, for cab and coach.
  const data=Buffer.alloc(8+2*8*6*3)
  data.write('SLI1')
  data.set([2,2,2,3],4)
  data[8+3*11]=51
  data[8+3*48+2]=153
  assert.equal(decodeIrradiance(data.subarray(0,-1)),undefined)
  assert.equal(decodeIrradiance(Buffer.from('<!doctype html>')),undefined)
  const badChannels=Buffer.from(data)
  badChannels[7]=4
  assert.equal(decodeIrradiance(badChannels),undefined)
  let requested
  t.after(()=>DefaultLoadingManager.setURLModifier(undefined))
  DefaultLoadingManager.setURLModifier(url=>{
    requested=url
    return 'data:application/octet-stream;base64,'+data.toString('base64')
  })
  const result=await loadIrradiance('R211A')
  assert.equal(requested,'/models/trains/lighting/R211A.bin')
  assert.equal(result.cab.image.data.buffer,result.coach.image.data.buffer)
  assert.deepEqual(at(result.cab,5,1,0,0),[4*.2**2,0,0])
  assert.deepEqual(at(result.coach,0,0,0,0),[0,0,4*.6**2])
  const train=getTrainSpec('A')
  for(const cab of [true,false]){
    const tex=cab?result.cab:result.coach
    const {saloonRange,saloonIrradiance}=irradianceUniforms(tex,train,cab)
    assert.equal(saloonIrradiance.value,tex)
    const end=train.length/2-train.endSetback-.16
    assert.deepEqual(saloonRange.value.toArray(),[train.width/2-.22,train.floor+.11,cab?-train.length/2+1.56:-end,end])
    tex.dispose()
  }
  DefaultLoadingManager.setURLModifier(()=>'data:text/html,missing')
  assert.equal(await loadIrradiance('R211A'),undefined)
})

test('body and door shaders bind the selected volume while lights and missing packs need no sampler',()=>{
  const {cab,coach}=pack('R211A')
  const spec=getTrainSpec('A')
  function compile(name,map,door=false){
    const material=lightCar(new MeshStandardMaterial({name}),spec,map===cab,map,door)
    const shader={...ShaderLib.standard,uniforms:{}}
    material.onBeforeCompile(shader)
    material.dispose()
    return {grid:shader.uniforms.saloonIrradiance?.value,key:material.customProgramCacheKey()}
  }
  const body=compile('steel',cab),door=compile('steel',coach,true),fallback=compile('steel')
  assert.equal(body.grid,cab)
  assert.equal(door.grid,coach)
  assert.notEqual(body.key,door.key)
  assert.notEqual(body.key,fallback.key)
  assert.equal(fallback.grid,undefined)
  assert.equal(compile('light',cab).grid,undefined)
  cab.dispose()
  coach.dispose()
})

test('every series has distinct filtered cab and coach bakes with light from above and bounce from below',()=>{
  for(const series of Object.keys(fleet.series)){
    const profile=lighting[series]
    const {cab,coach}=pack(series)
    assert.notEqual(Buffer.compare(cab.image.data,coach.image.data),0,series)
    for(const map of [cab,coach]){
      assert.ok(map.isData3DTexture)
      assert.equal(map.format,RGBFormat)
      assert.equal(map.internalFormat,'RGB8')
      assert.equal(map.unpackAlignment,1)
      assert.equal(map.minFilter,LinearFilter)
      assert.equal(map.magFilter,LinearFilter)
      assert.equal(map.generateMipmaps,false)
      const {width,height,depth}=map.image
      const up=[0,0,0],down=[0,0,0]
      for(let z=0;z<depth;z++){
        const x=Math.floor(width/12)
        const a=at(map,3,x,1,z),b=at(map,2,x,height-1,z)
        for(let c=0;c<3;c++){
          up[c]+=a[c]/depth
          down[c]+=b[c]/depth
        }
      }
      assert.ok(up[1]>down[1]&&down[1]>.25*profile.bounce,series)
      assert.ok(up[1]>.6*profile.bounce&&up[1]<2*profile.bounce,series)
      // Downward-facing receivers see the coloured seats under the lamps.
      const lamp=profile.tint[0]/profile.tint[2],bounce=down[0]/down[2]
      if(profile.tint[2]<.8)assert.ok(bounce>lamp,series)
      if(series.startsWith('R211'))assert.ok(bounce<lamp,series)
      map.dispose()
    }
  }
})

test('the baked wash at seated eye level stays warmer and dimmer on every SMEE',()=>{
  const legacy=[],modern=[]
  for(const series of Object.keys(fleet.series)){
    const smee=/^R(46|62A?|68A?)$/.test(series)
    for(const map of Object.values(pack(series))){
      const {width,height,depth}=map.image
      // Two inward-facing receivers above the benches. Skip the end
      // vestibules and compare diffuse light before exposure and paint.
      const y=Math.round(.6*(height-1)),margin=Math.ceil(depth*.1)
      const sum=[0,0,0]
      for(let z=margin;z<depth-margin;z++){
        const left=at(map,1,1,y,z),right=at(map,0,width/6-2,y,z)
        for(let c=0;c<3;c++)sum[c]+=left[c]+right[c]
      }
      const [r,g,b]=sum.map(total=>total/(2*(depth-2*margin)))
      const brightness=.2126*r+.7152*g+.0722*b
      if(smee){
        assert.ok(r>g&&g>b&&b<.75*r,series)
        legacy.push(brightness)
      }else{
        assert.ok(b>=g&&g>=r&&r>.8*b,series)
        modern.push(brightness)
      }
      map.dispose()
    }
  }
  assert.ok(Math.min(...modern)>1.5*Math.max(...legacy))
})
