import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {gunzipSync} from 'node:zlib'
import {project} from '../src/city.ts'
import {Blocks,readBlocks} from '../src/map-blocks.ts'
import {lineMask,mapComplex,platformPlan} from '../src/map-detail.ts'
import {atlasComplexes,atlasStops} from '../src/nyc-atlas.ts'
import {measurements} from '../src/nyc-dimensions.ts'
import {nycNetwork,complex,callsAt} from '../src/trip-planner.ts'
import keys from '../src/data/nyc-blocks.json' with {type:'json'}
import rings from '../src/data/nyc-map-platforms.json' with {type:'json'}

function read(key){
  const compressed=readFileSync(new URL('../public/data/blocks/'+key+'.bin',import.meta.url))
  const {buffer,byteOffset,byteLength}=gunzipSync(compressed)
  return buffer.slice(byteOffset,byteOffset+byteLength)
}

test('street detail decodes in the correct region and includes all five boroughs',()=>{
  const cells=new Set(),bands=new Set(),names=new Set()
  let rings=0
  for(const key of keys){
    const raw=read(key)
    let end=4+new DataView(raw).getUint32(0,true)
    for(const {x,y,data,roads} of readBlocks(raw)){
      const id=x+','+y
      assert.ok(!cells.has(id))
      cells.add(id)
      const region=m=>Math.floor(m/8192+.5)
      assert.equal(region(x)+'_'+region(y),key)
      assert.equal(data.byteOffset,end)
      end+=data.byteLength
      for(let i=0;i<data.length;){
        const header=data[i++]&65535,n=header>>2
        assert.ok(n>=3&&i+2*n<=data.length)
        bands.add(header&3)
        rings++
        i+=n*2
      }
      for(const [name,u,v,angle,len] of roads){
        assert.ok(name&&u>=x&&u<x+512&&v>=y&&v<y+512&&Math.abs(angle)<=90&&len>0)
        names.add(name)
      }
    }
    assert.equal(end,raw.byteLength)
  }
  assert.equal(bands.size,4)
  assert.ok(names.has('Broadway')&&names.has('Queens Blvd'))
  assert.ok(rings>800000)
  for(const id of ['635','712','L08','601','S30']){
    const stop=atlasStops[id],{x,y}=project(stop.lon,stop.lat)
    assert.ok(cells.has(Math.floor(x/512)*512+','+Math.floor(y/512)*512),id)
  }
})

test('the network overview requests no building geometry and a street view shares pending loads',async()=>{
  const requests=[]
  const blocks=new Blocks(async url=>{requests.push(url);return read(url.split('/').at(-1).slice(0,-4))},()=>{})
  const ctx=new Proxy({},{get:()=>()=>{}})
  const view={x:0,y:0,z:.014,cx:580,cy:400,ratio:1}
  blocks.paint(ctx,view)
  assert.deepEqual(requests,[])
  view.z=.139
  blocks.paint(ctx,view)
  assert.deepEqual(requests,['/data/blocks/city.bin'])
  view.z=1
  blocks.paint(ctx,view)
  blocks.paint(ctx,view)
  await new Promise(resolve=>setImmediate(resolve))
  assert.deepEqual(requests,['/data/blocks/city.bin','/data/blocks/0_0.bin'])
})

test('neighbourhood landmarks stay in the correct pack on both sides of its boundary',async()=>{
  for(const key of ['city','outer']){
    const cells=readBlocks(read(key))
    assert.ok(cells.length>0)
    for(const {x,y} of cells){
      const central=x>=-8192&&x<8192&&y>=-8192&&y<8192
      assert.equal(central,key==='city')
    }
  }
  const requests=[]
  const blocks=new Blocks(async url=>{requests.push(url);return read(url.split('/').at(-1).slice(0,-4))},()=>{})
  const ctx=new Proxy({},{get:()=>()=>{}})
  const view={x:-16500,y:19900,z:.139,cx:460,cy:400,ratio:1}
  blocks.paint(ctx,view)
  assert.deepEqual(requests,['/data/blocks/outer.bin'])
  blocks.paint(ctx,{...view,x:8192,y:0})
  assert.deepEqual(requests,['/data/blocks/outer.bin','/data/blocks/city.bin'])
  await new Promise(resolve=>setImmediate(resolve))
})

test('platform polygons stay associated with the mapped station and close once',t=>{
  let closes=0
  globalThis.Path2D=class {
    moveTo(){}
    lineTo(){}
    closePath(){closes++}
  }
  t.after(()=>{delete globalThis.Path2D})
  const ways=new Set()
  let count=0
  for(const [id,levels] of Object.entries(measurements)){
    const stop=atlasStops[id],p=project(stop.lon,stop.lat)
    for(const deck of levels.flat())for(const way of deck?.ways??[]){
      ways.add(way)
      const ring=rings[way]
      assert.ok(ring?.length>=6&&ring.length%2===0,id)
      let nearest=Infinity
      for(let i=0;i<ring.length;i+=2)
        nearest=Math.min(nearest,Math.hypot(ring[i]/4-p.x,ring[i+1]/4-p.y))
      assert.ok(nearest<300,id+' '+way)
      count++
    }
    assert.equal(platformPlan(id),platformPlan(id))
  }
  assert.equal(closes,count)
  assert.equal(ways.size,Object.keys(rings).length)
})

test('Union Square keeps its three station markers and only public entrances',()=>{
  const net=nycNetwork(),st=net.NYC6.stops.find(s=>s.code==='635')
  const id=complex(st),calls=callsAt(net,st)
  const hub=mapComplex(id,calls)
  assert.deepEqual(hub.stops.map(p=>p.code).sort(),['635','L03','R20'])
  assert.equal(hub.links.length,2)
  assert.ok(hub.calls.length>hub.stops.length)
  assert.ok(hub.entries.length>=10)
  for(const [id,group] of Object.entries(atlasComplexes)){
    const entries=mapComplex(id,[]).entries
    assert.equal(entries.length,group.entrances.filter(e=>e.entry&&!e.hold).length)
    assert.ok(entries.every(e=>Number.isFinite(e.x+e.y)))
    if(entries.some(e=>e.type==='Elevator'))assert.equal(entries[0].type,'Elevator')
  }
  const masked=lineMask([net.NYC6],{x:st.x,y:st.y,z:1,cx:400,cy:300,w:800,h:600})
  assert.equal(masked(400,300),true)
  assert.equal(masked(90,300),false)
})
