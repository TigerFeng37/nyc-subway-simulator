import {test} from 'node:test'
import assert from 'node:assert/strict'
import {frameBudget} from '../src/scene/adaptive.ts'
import {dustTier} from '../src/scene/dust.ts'
import {isIOS,isMobile,textureAnisotropy} from '../src/ios.ts'
import {canvasMap} from '../src/scene/materials.ts'

test('iOS graphics limits cover Home Screen and touch iPads without changing Mac or Android',()=>{
  assert.equal(isIOS('Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X)',5),true)
  assert.equal(isIOS('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)',0),true)
  assert.equal(isIOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',5),true)
  assert.equal(isIOS('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',0),false)
  assert.equal(isIOS('Mozilla/5.0 (Linux; Android 15)',5),false)
})

test('iOS bounds the first frame even on High and keeps the quality choices distinct',()=>{
  const modes=['low','auto','high']
  const budgets=modes.map(quality=>frameBudget(quality,true))
  assert.ok(budgets.every(b=>b.samples===0&&b.pixels<=960000))
  assert.deepEqual(budgets.map(b=>b.ratio),[1,1.25,1.5])
  assert.deepEqual(frameBudget('high',false),{ratio:2,pixels:4200000,samples:4})
  assert.deepEqual(frameBudget('auto',false),{ratio:1.55,pixels:2500000,samples:4})
  assert.deepEqual(frameBudget('low',false),{ratio:1,pixels:960000,samples:0})
})

test('smaller station signs retain the original drawing coordinates',t=>{
  const ctx={scale(x,y){this.x=x;this.y=y}}
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  t.after(()=>{delete globalThis.document})
  const sign=canvasMap(1344,218,(p,w,h)=>{
    assert.deepEqual([w,h],[1344,218])
    assert.deepEqual([p.x,p.y],[.5,.5])
  },.5)
  assert.deepEqual([sign.image.width,sign.image.height],[672,109])
  sign.dispose()
})

test('mobile detection covers Android phones and tablets without changing iOS or touch laptops',()=>{
  assert.equal(isMobile('Mozilla/5.0 (iPhone; CPU iPhone OS 18_2 like Mac OS X)',5),true)
  assert.equal(isMobile('Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X)',0),true)
  assert.equal(isMobile('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',5),true)
  assert.equal(isMobile('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36',5),true)
  assert.equal(isMobile('Mozilla/5.0 (Linux; Android 14; SM-X910) AppleWebKit/537.36',5),true)
  assert.equal(isMobile('Mozilla/5.0 (Linux; Android 14; Tablet)',0),true)
  assert.equal(isIOS('Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36',5),false)
  assert.equal(isMobile('Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)',0),false)
  assert.equal(isMobile('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',10),false)
  assert.equal(isMobile('Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36',5),false)
})

test('Android shares mobile frame budgets, dust tiers, and capped texture anisotropy',()=>{
  const android=isMobile('Mozilla/5.0 (Linux; Android 15; Pixel 9)',5)
  assert.equal(android,true)
  assert.deepEqual(frameBudget('high',android),{ratio:1.5,pixels:960000,samples:0})
  assert.deepEqual(frameBudget('auto',android),{ratio:1.25,pixels:720000,samples:0})
  assert.deepEqual(frameBudget('low',android),{ratio:1,pixels:540000,samples:0})
  assert.deepEqual(dustTier('high',android,1),{haze:true,halo:true,beam:false,motes:false})
  assert.deepEqual(dustTier('auto',android,1),{haze:true,halo:true,beam:false,motes:false})
  assert.equal(textureAnisotropy(8,true),4)
  assert.equal(textureAnisotropy(8,false),8)
  assert.equal(textureAnisotropy(5,true),4)
  assert.equal(textureAnisotropy(5,false),5)
  assert.equal(textureAnisotropy(4,true),4)
  assert.equal(textureAnisotropy(2,true),2)
})
