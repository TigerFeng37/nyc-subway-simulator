import assert from 'node:assert/strict'
import test from 'node:test'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import * as T from 'three'
import {districts,districtAt,districtSize} from '../src/scene/nyc-districts.ts'
import {Envelope,building,skin} from '../src/scene/nyc-envelope.ts'
import {crownHeight} from '../src/scene/nyc-canopy.ts'
import {Architecture,mass} from '../src/scene/nyc-architecture.ts'
import {signatureTower} from '../src/scene/nyc-crowns.ts'
import {relief} from '../src/scene/nyc-relief.ts'
import {tankOnRoof,tankProbes} from '../src/scene/nyc-rooftops.ts'
import {Batch} from '../src/scene/geometry.ts'
import {landmarkRange,StationViews,surveyOrigin} from '../src/scene/nyc-vistas.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {solarPosition} from '../src/scene/solar.ts'
import {RailWorld} from '../src/scene/world.ts'
import {streetElevation} from '../src/nyc-atlas.ts'
import {section} from '../src/union.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

const file=name=>{
  const bytes=gunzipSync(readFileSync(new URL('../public/data/nyc-'+name+'.bin',import.meta.url)))
  return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)
}
const input=new Int32Array(file('buildings')),extra=file('districts')
const atlas=districts(input,extra)
const row=(x,z)=>atlas.all.get(districtAt(x,z))?.find(i=>atlas.blocks[i]===x*4&&atlas.blocks[i+1]===z*4)
const near=(a,b,d=.02)=>assert.ok(Math.abs(a-b)<d,a+' vs '+b)

test('district extension is aligned with the original survey and rejects a changed base',()=>{
  assert.ok(atlas.blocks.length>input.length)
  assert.deepEqual(atlas.blocks.subarray(0,input.length),input)
  assert.equal(atlas.storeys.length,atlas.blocks.length/4)
  assert.ok(atlas.roofs.size>5000)
  assert.ok(atlas.distant.length>8000)
  const survey=input.slice()
  survey[160]+=1
  assert.throws(()=>districts(survey,extra),/survey differ/)
  const bare=districts(input)
  assert.equal(bare.blocks,input)
  assert.equal(bare.canopy.length,0)
  assert.ok(bare.distant.length>3000)
  const height=building(atlas,row(4023.25,-1735.75))
  assert.equal(height.storeys,44)
  near(height.pitch*height.storeys,146.6)
})

test('all roof zones are keyed to a valid parcel and face outwards',()=>{
  for(const [idx,zones] of atlas.roofs){
    assert.ok(idx%8===0&&idx>=0&&idx<atlas.blocks.length)
    assert.ok(atlas.blocks[idx+5]>=350)
    for(const a of zones){
      assert.ok(a[0]>=0&&a[1]>a[0]&&a[2]>=3)
      assert.equal(a.length,a[2]*2+3)
      let area=0
      for(let i=3;i<a.length;i+=2){
        const k=i+2<a.length?i+2:3
        area+=a[i]*a[k+1]-a[k]*a[i+1]
      }
      assert.ok(area>0,'reversed or collapsed footprint at '+idx)
    }
  }
})

test('the complete skyline has finite, indexed surfaces and coherent per-vertex attributes',()=>{
  let triangles=0
  for(let j=0;j<atlas.distant.length;j+=128){
    const e=new Envelope(true)
    for(const i of atlas.distant.slice(j,j+128))mass(e,building(atlas,i),atlas.roofs.get(i))
    const g=e.geometry()
    for(const attr of Object.values(g.attributes)){
      assert.equal(attr.count,g.attributes.position.count)
      assert.ok(attr.array.every(Number.isFinite))
    }
    assert.ok(g.index.array.every(i=>i<g.attributes.position.count))
    assert.equal(g.index.count,3*e.triangles)
    triangles+=e.triangles
    g.dispose()
  }
  assert.ok(triangles>200000&&triangles<670000,'unexpected skyline complexity '+triangles)
})

test('major landmark crowns have distinct geometry and defensible tip dimensions',()=>{
  for(const [x,z,top] of [[-1954.5,2447.5,541.32],[357.5,-1501.25,443.2],[1236,-1850.75,319],
       [965.75,-2001,427],[1546.5,-2954.25,425.5],[768,-3496,472.4],[1689.75,-2600.75,279],
       [1182.5,-2337.75,423.07],[1601,-2832.5,262.2],[2423.25,-2590.5,258.2],[790.5,-2168,304.8],
       [3881.5,-1532,229.8],[4285.25,-1445.25,250.9],[266.75,-1850,239.3],[999,-2984.75,320],
       [-1546.75,2508.5,241.4],[-1670,3112.75,282.6],[-1495.25,3174.75,290.3]]){
    const e=new Envelope(true),s=building(atlas,row(x,z))
    e.begin(s)
    assert.ok(signatureTower(e,atlas.roofs.get(row(x,z))))
    const g=e.geometry()
    g.computeBoundingBox()
    near(g.boundingBox.max.y-s.base,top)
    if(x===-1954.5){
      const normals=new Set(),a=g.attributes
      for(let i=0;i<a.position.count;i++)if(a.panel.getX(i)===skin.crystal)
        normals.add([a.normal.getX(i),a.normal.getZ(i)].join(','))
      assert.equal(normals.size,8)
    }
    g.dispose()
  }
})

test('the roof map can sample negative and positive survey coordinates and releases GPU resources',()=>{
  const tex=relief(atlas),{width,data}=tex.image
  assert.ok(width<=4096&&data.length===width*width*2)
  const second=relief(atlas)
  assert.notEqual(tex,second)
  assert.equal(tex.image.data,second.image.data)
  for(const [x,z] of [[-1954.5,2447.5],[965.75,-2001],[1182.5,-2337.75],[1546.5,-2954.25],[5955.75,-4019]]){
    const s=building(atlas,row(x,z))
    const u=Math.floor(x/5),v=Math.floor(z/5)
    const d=2*(Math.floor(u/64)+128+width*(Math.floor(v/64)+128))
    assert.ok(data[d+1]>0)
    const p=2*((u&63)+64*data[d]+width*((v&63)+64*data[d+1]))
    near(data[p]**2/121,s.h+s.base,2.1)
    assert.equal(data[p+1],1+Math.round(s.seed%65521/65521*254))
  }
  tex.dispose();second.dispose()
})

test('water tanks are supported by real roof faces, with no invented tanks overlooking Hoyt Avenue',t=>{
  assert.ok(atlas.tanks?.size>2500)
  const b=new Batch(course('7',-1),mockKit(t),'Tank cross-check')
  const count=[0,0,0]
  let candidates=0
  for(const [k,items] of atlas.tanks){
    const site=building(atlas,k),e=new Envelope(),probes=tankProbes(items)
    mass(e,site,atlas.roofs.get(k),probes)
    candidates+=items.length
    for(const [i,p] of probes.entries()){
      const a=items[i],x=site.x+p.x,z=site.z+p.z
      assert.ok(a[3]>a[2]&&a[4]>0)
      if(Math.hypot(x-6087,z+3926)<260)count[0]++
      if(Math.hypot(x-4200,z+1735)<610&&tankOnRoof(b,a,p,site.x,site.z,site.base,site.h,true)){
        assert.ok(p.level>0)
        count[1]++
      }
      if(!Number.isFinite(p.level)){
        assert.equal(tankOnRoof(b,a,p,site.x,site.z,site.base,site.h,false),false)
        count[2]++
      }
    }
  }
  assert.ok(candidates>4000)
  assert.equal(count[0],0)
  assert.ok(count[1]>10&&count[2]>0)
  b.finish()
  assert.ok(b.group.children.some(o=>o.material.name==='Cedar tank staves'))
  b.dispose()
  assert.ok(!b.kit.has('Cedar tank staves'))
})

test('tree positions, crown sizes and variations are deterministic near the three platforms',()=>{
  const t=atlas.canopy
  let street=0,grove=0
  for(let k=2;k<t.length;k+=3){
    const h=crownHeight(t[k],k)
    assert.ok(h>4&&h<24&&h===crownHeight(t[k],k))
    if(t[k]<0)grove++
    else street++
  }
  assert.ok(grove>175000&&street>110000)
  for(const [x,z] of [[6087,-3926],[4200,-1735],[-503,6834]]){
    let a=0,b=0
    for(let i=0;i<t.length;i+=3){
      if((t[i]-x)**2+(t[i+1]-z)**2>580**2)continue
      if(t[i+2]<0)b++
      else a++
    }
    assert.ok(a>100&&b>100)
  }
})

test('HANAC hands over between the district and Astoria on precisely the same frame',t=>{
  const kit=mockKit(t)
  for(const direction of [1,-1]){
    const c=course('N',direction),st=c.scenery.find(s=>s.nyc.id==='R03')
    const views=new StationViews(new T.Scene(),c,kit)
    const layer=new Architecture(c,kit,atlas,undefined,views)
    const distant=layer.group.children.find(o=>o.name.startsWith('Landmark beyond station'))
    assert.ok(distant)
    let released=false
    distant.geometry.addEventListener('dispose',()=>{released=true})
    const step=range=>{
      const d=st.d+direction*range
      layer.locate(d)
      const near=views.replaces(5955.75,-4019,d)
      assert.equal(near,!distant.visible)
      assert.equal(near,range<=landmarkRange)
      return views.coverage(d)
    }
    assert.notEqual(step(landmarkRange+1),step(landmarkRange))
    step(854);step(0);step(landmarkRange+60)
    layer.dispose();views.dispose()
    assert.ok(released)
  }
})

test('distant geometry follows the track survey, stays fixed on a platform and is released',t=>{
  const c=course('F',1),st=c.stations.find(s=>s.nyc.id==='F22')
  const layer=new Architecture(c,mockKit(t),atlas)
  const here=surveyOrigin(c,st.d)
  here.y-=streetElevation(st.nyc.id)
  for(const offset of [-105.6,0,104]){
    layer.locate(st.d+offset)
    near(layer.group.position.distanceTo(here),0,.001)
  }
  layer.update(-4,41,true)
  const at=layer.group.children.filter(mesh=>mesh.visible)
  assert.ok(at.length>4)
  assert.ok(at.some(o=>o.name.includes('Jersey City')))
  assert.equal(layer.material.uniforms.localCell.value.x,-4)
  const selected=at.map(o=>o.geometry)
  let released=0
  for(const g of selected)g.addEventListener('dispose',()=>released++)
  layer.light(solarPosition(Date.UTC(2026,5,21,17)))
  near(layer.material.uniforms.night.value,0)
  layer.light(solarPosition(Date.UTC(2026,5,21,3)))
  near(layer.material.uniforms.night.value,1)
  layer.update(0,Math.floor(6834/districtSize),false)
  assert.ok(!layer.group.visible)
  layer.dispose()
  assert.equal(released,selected.length)
  assert.equal(layer.group.children.length,0)
})

test('featured camera presets stay on the correct island and cycle only in platform mode',()=>{
  for(const [id,route,dir,num] of [['718','7',-1,3],['R09','N',-1,3],['F22','F',1,4],
      ['F22','G',-1,1],['R03','W',1,5],['R03','N',-1,4]]){
    const c=course(route,dir),st=c.stations.find(s=>s.nyc.id===id)
    const plan=section(st),deck=plan.decks[0],shots=lookouts(c,st,true)
    assert.equal(shots.length,num)
    const mock=Object.assign(Object.create(RailWorld.prototype),{
      course:c,mode:'cab',stations:new Map(),camera:new T.PerspectiveCamera(63,1.75),train:{length:18,cars:[],update(){}},
      sim:{position:st.d,stopped:true,current:st,elapsed:0,speed:0}})
    assert.equal(mock.showLookout(),undefined)
    mock.mode='platform'
    for(const shot of shots){
      assert.deepEqual(mock.showLookout(undefined,true),shot)
      mock.locate()
      const {d,x}=mock.platformEye
      assert.ok(d>=plan.a+1.8&&d<=plan.z-1.8)
      assert.ok(x>=deck.left+.41&&x<=deck.right-.41)
      near(mock.camera.fov,shot.fov)
      const ray=mock.camera.getWorldDirection(new T.Vector3())
      near((Math.atan2(ray.x,-ray.z)*180/Math.PI+360)%360,shot.bearing)
      assert.ok(mock.camera.near>.1)
    }
    assert.equal(mock.showLookout(undefined,true).name,shots[0].name)
    mock.sim.stopped=false
    assert.equal(mock.showLookout(),undefined)
  }
  for(const [id,route,dir] of [['718','7',1],['R09','N',1]]){
    const c=course(route,dir)
    assert.equal(lookouts(c,c.stations.find(s=>s.nyc.id===id)).length,0)
  }
  const c=course('W',1)
  assert.deepEqual(lookouts(c,c.stations.find(s=>s.nyc.id==='R03')).map(s=>s.name),['Hell Gate Bridge'])
})
