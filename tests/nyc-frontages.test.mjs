import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {districts,districtAt} from '../src/scene/nyc-districts.ts'
import {building,Envelope,skin} from '../src/scene/nyc-envelope.ts'
import {constructionEra,localEra,facadeStyle,front} from '../src/scene/nyc-eras.ts'
import {loadMasonry,masonry} from '../src/scene/nyc-masonry.ts'
import {bay,windowBay} from '../src/scene/nyc-window-bays.ts'
import {frontagePlan,buildFrontage,shopRow} from '../src/scene/nyc-frontages.ts'
import {prepareBays} from '../src/scene/nyc-bay-material.ts'
import {merchant,shopsAlongBlock,shopNumber} from '../src/scene/nyc-shops.ts'
import {prepareShopSigns,shopLights} from '../src/scene/nyc-shop-signs.ts'
import {streetHeight} from '../src/nyc-land.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {worldArt} from '../scripts/art/world-files.mjs'

const publicFile=name=>readFileSync(new URL('../public/'+name,import.meta.url))
function read(name){
  const p=gunzipSync(publicFile('data/nyc-'+name+'.bin'))
  return p.buffer.slice(p.byteOffset,p.byteOffset+p.byteLength)
}
const survey=districts(new Int32Array(read('buildings')),read('districts'))
function lot(x,z){
  const id=survey.all.get(districtAt(x,z)).find(i=>survey.blocks[i]===x*4&&survey.blocks[i+1]===z*4)
  assert.notEqual(id,undefined)
  return id
}
const row=[lot(8799.25,-1411),lot(8805.5,-1411.75),lot(8811.5,-1412.5)]
const close=(a,b)=>assert.ok(Math.abs(a-b)<.0001,a+' != '+b)

test('construction cohorts preserve undated sites and the measured distribution along the lines',()=>{
  assert.deepEqual([0,1918,1919,1945,1946,1969,1970,1999,2000].map(constructionEra),[5,0,1,1,2,2,3,3,4])
  const counts=Array(6).fill(0),a=survey.blocks
  let inferred=0
  for(let i=0;i<a.length;i+=8){
    const y=a[i+7],era=constructionEra(y)
    counts[era]++
    if(y)assert.equal(localEra(survey,i),era)
    else if(localEra(survey,i)!==5){
      inferred++
      assert.equal(building(survey,i).year,0)
      assert.equal(a[i+7],0)
    }
  }
  // Includes 1,496 close street blocks on Archer, Queens Blvd and 42 St.
  assert.deepEqual(counts,[54516,93896,18589,18361,20995,1977])
  assert.equal(inferred,1218)
})

test('unknown year uses an equally tall nearby building of the same use when available',()=>{
  const sample=dist=>districts(new Int32Array([
    0,0,80,120,0,80,0,0,
    10,0,80,120,0,80,0,2004,
    50,0,80,120,0,480,0,1970,
    dist*4,0,80,120,0,87,0,1925
  ]))
  for(const distance of [72,108]){
    const t=sample(distance)
    t.storeys=new Uint8Array([2,75,2,65,15,75,3,75])
    assert.equal(localEra(t,0),distance<92?1:5)
  }
})

test('a building keeps the same use and bay rhythm on both sides of the streaming boundary',()=>{
  assert.equal(facadeStyle(0,'B',10,16),front.brownstone)
  assert.equal(facadeStyle(1,'D',32,55),front.deco)
  assert.equal(facadeStyle(2,'D',32,63),front.buff)
  assert.equal(facadeStyle(3,'O',45,11),front.ribbon)
  assert.equal(facadeStyle(4,'O',45,71),front.panel)
  for(let era=0;era<=5;era++)assert.equal(facadeStyle(era,'E',18,19),front.loft)
  const site=building(survey,row[1])
  assert.equal(site.kind,'K')
  assert.equal(site.year,1931)
  const closePlan=frontagePlan(site,Math.sin(site.yaw),Math.cos(site.yaw))
  close(closePlan.width,site.w)
  for(const far of [true,false]){
    const e=new Envelope(far)
    e.begin(site);e.box(0,site.h);e.box(site.h,site.h+.1,site.w,site.l,skin.roof)
    const g=e.geometry(),{panel,uv}=g.attributes
    const sections=new Set()
    for(let k=0;k<panel.count;k++){
      const code=panel.getX(k)
      if(Math.round(code)===site.finish){
        close((code-site.finish)*32-1,closePlan.style)
        sections.add(uv.getX(k))
      }else close(code,skin.roof)
    }
    assert.ok(sections.has(Math.round(site.w/closePlan.module)))
    g.dispose()
  }
})

test('retail choices are stable, varied on a single block and include all four new trades',()=>{
  const a=shopsAlongBlock(survey)
  assert.equal(shopsAlongBlock(survey),a)
  assert.deepEqual(shopsAlongBlock({...survey}),a)
  assert.equal(new Set(row.map(i=>a[i/8])).size,3)
  const seen=new Set()
  for(let k=0;k<a.length;k++){
    if([75,83].includes(survey.storeys[k*2+1]))seen.add(a[k])
    else assert.equal(a[k],0)
  }
  assert.equal(seen.size,merchant.count)
  for(let id=0;id<merchant.count;id++){
    assert.equal(shopNumber(id,0,true),id)
    const neighbours=Array.from({length:8},(_,j)=>shopNumber(id,j,true))
    assert.equal(new Set(neighbours).size,8)
    assert.ok(shopNumber(id,0,false)<merchant.chain)
  }
})

test('bay modules are shared, have real reveals and project awnings in metres',()=>{
  for(const type of [bay.sash,bay.pair,bay.loft,bay.panel,bay.door,bay.shop]){
    const module=windowBay(type,1)
    assert.equal(module,windowBay(type,1))
    const {normal,position,detailPart}=module.attributes
    assert.equal(position.count,detailPart.count)
    let depth
    for(let k=0;k<position.count;k++){
      close(new T.Vector3().fromBufferAttribute(normal,k).length(),1)
      if(detailPart.getX(k)===type&&depth===undefined)depth=position.getZ(k)
    }
    if(type!==bay.shop)assert.ok(depth<=-.1)
    module.computeBoundingBox()
    close(module.boundingBox.getSize(new T.Vector3()).x,1)
    assert.ok(module.boundingBox.max.z>=(type===bay.shop?.8:.11))
  }
})

async function prepared(t,omit=[]){
  const kit=mockKit(t)
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async url=>{
    if(omit.some(key=>url.includes(key)))throw Error('Missing texture')
    return new T.Texture()
  })
  if(omit.length)t.mock.method(console,'warn',()=>{})
  await loadMasonry(kit)
  prepareBays(kit,new T.Uniform(0))
  prepareShopSigns(kit,0)
  return kit
}

test('each trade fits one actual street bay with its own two-sided sign and switching pavement light',async t=>{
  const kit=await prepared(t)
  const c=course('7',1),d=4396.58,p=c.frame(d),street={d,axis:-3.86,width:10.67}
  const radius=street.axis+street.width+2.37+8
  const site={...building(survey,row[1]),w:8.6,l:16,h:10.2,storeys:3,pitch:3.4,
    x:p.x-p.dz*radius,z:p.z+p.dx*radius,yaw:Math.atan2(p.dz,-p.dx),
    base:p.y+streetHeight(c,d)-.152}
  const b=new Batch(c,kit)
  t.after(()=>b.dispose())
  for(let id=merchant.chain;id<merchant.count;id++)
    buildFrontage(b,{...site,seed:7382+id},-p.dz,p.dx,12.9,id,street)
  b.finish(true)
  const objects=key=>b.group.children.filter(m=>m.material.name===key)
  const count=key=>objects(key).reduce((n,m)=>n+m.count,0)
  const shops=new Set(),blades=new Set()
  for(const m of b.group.children){
    assert.ok(m.instanceMatrix.array.every(Number.isFinite))
    const type=m.geometry.attributes.detailPart?.getX(0)
    const sign=m.material.name==='nyc-shop-blade'
    if(type!==bay.shop&&!sign)continue
    for(let i=0;i<m.count;i++){
      const value=m.instanceColor.getX(i)
      if(sign)blades.add(Math.floor(16*value)+merchant.chain)
      else shops.add(Math.floor(merchant.count*value))
    }
  }
  assert.equal(shops.size,16)
  // One closed cigar shop is intentionally unlit.
  assert.deepEqual(blades,new Set([...shops].filter(i=>i!==23)))
  assert.equal(count('nyc-shop-light'),15)
  assert.equal(count('produce-crates'),3)
  const lights=kit.material('nyc-shop-light'),sign=kit.material('nyc-shop-blade')
  assert.equal(lights.visible,false)
  const initial=sign.emissiveIntensity
  shopLights(kit,1)
  assert.ok(lights.visible&&lights.opacity>0&&sign.emissiveIntensity>initial)
  shopLights(kit,0)
  assert.equal(lights.visible,false)
})

test('optional map failures keep a valid fallback, and every shipped atlas is a WebP',async t=>{
  for(const id of worldArt){
    const bytes=publicFile('art/nyc-'+id+'.webp')
    assert.equal(bytes.toString('ascii',0,4),'RIFF')
    assert.equal(bytes.toString('ascii',8,12),'WEBP')
    assert.equal(bytes.readUInt32LE(4),bytes.length-8)
  }
  const kit=await prepared(t,['nyc-rooms','nyc-trades'])
  assert.ok(masonry(kit).fronts)
  assert.ok(!masonry(kit).trades)
  assert.ok(!kit.has('nyc-bay')&&!kit.has('nyc-shop-blade'))
})

test('Low reuses the same addresses with one texture and one flat draw per street patch',async t=>{
  const kit=mockKit(t),files=[]
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async url=>{files.push(url);return new T.Texture()})
  await loadMasonry(kit,true)
  prepareBays(kit,new T.Uniform(0))
  assert.deepEqual(files,['/art/nyc-retail.webp'])
  assert.ok(!kit.has('nyc-bay')&&kit.has('nyc-retail'))
  const s={...building(survey,row[0]),w:19,l:11,yaw:0,h:7,pitch:3.5,storeys:2}
  const b=new Batch(course('7',1),kit)
  t.after(()=>b.dispose())
  assert.ok(shopRow(b,s,frontagePlan(s,0,1),17))
  b.finish()
  const rows=b.group.children.filter(m=>m.material.name==='nyc-retail')
  assert.equal(rows.length,1)
  assert.equal(rows[0].count,2)
  assert.equal(rows[0].geometry.index.count,6)
  for(let i=0;i<2;i++)
    assert.equal(Math.floor(rows[0].instanceColor.getX(i)*merchant.count),shopNumber(17,i,true))
})
