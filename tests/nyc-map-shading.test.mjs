import test from 'node:test'
import assert from 'node:assert/strict'
import {Blocks,outlines} from '../src/map-blocks.ts'

function recordPaths(t){
  const original=globalThis.Path2D
  globalThis.Path2D=class {
    rings=[]
    moveTo(x,y){this.rings.push([[x,y]])}
    lineTo(x,y){this.rings.at(-1).push([x,y])}
    closePath(){}
  }
  t.after(()=>{if(original)globalThis.Path2D=original;else delete globalThis.Path2D})
}

test('height bands lengthen continuous shadows without shifting roofs or filling courtyards',t=>{
  recordPaths(t)
  const bands=[0,1,2,3]
  // A metre-wide wing in each band and a large hollow building.
  const data=new Int16Array([
    ...bands.flatMap(i=>[16+i,0,0,2,0,0,40,-2,0]),
    19,60,0,80,0,0,80,-80,0,
    19,70,10,0,60,60,0,0,-60
  ])
  const cast=bands.map(()=>new Path2D()),rim=bands.map(()=>new Path2D())
  const roofs=outlines({x:0,y:0,data},{cast,rim})
  let lastX=1,lastY=20
  for(const i of bands){
    assert.deepEqual(roofs[i].rings[0],[[0,0],[1,0],[1,20],[0,20]])
    assert.deepEqual(rim[i].rings.slice(0,2),[[[0,0],[1,0]],[[0,20],[0,0]]])
    const wing=cast[i].rings[0]
    assert.deepEqual(wing.slice(0,2),[[0,0],[1,0]])
    const x=Math.max(...wing.map(p=>p[0])),y=Math.max(...wing.map(p=>p[1]))
    assert.ok(x>lastX&&y>lastY)
    lastX=x;lastY=y
  }
  // Count signed intersections of an eastward ray as in a nonzero fill.
  function covered(x,y){
    let winding=0
    for(const ring of cast[3].rings)for(let j=0;j<ring.length;j++){
      const [a,b]=ring[j],[u,v]=ring[(j+1)%ring.length]
      if((b>y)!==(v>y)&&x<a+(u-a)*(y-b)/(v-b))winding+=v>b?1:-1
    }
    return winding!==0
  }
  assert.ok(covered(1.5,10)) // Between the thin wing and its projected edge.
  assert.ok(covered(36,20)) // Courtyard wall.
  assert.ok(!covered(50,20)) // Open centre.
})

test('street relief is cached and respects overhanging buildings and nearby labels',async t=>{
  recordPaths(t)
  const road=['Park Ave',300,550,0,80,10]
  const index=JSON.stringify([[1,0,9,[]],[0,1,9,[road]]])
  const n=index.length+index.length%2,raw=new ArrayBuffer(4+n+36)
  new DataView(raw).setUint32(0,n,true)
  new Uint8Array(raw,4,n).set(new TextEncoder().encode(index.padEnd(n)))
  // Only the first cell has geometry reaching into the atlas from outside.
  new Int16Array(raw,4+n).set([16,-40,0,96,0,0,40,-96,0,16,0,0,40,0,0,40,-40,0])
  const blocks=new Blocks(async()=>raw,()=>{})
  const view={x:300,y:150,z:2,cx:200,cy:200,ratio:1}
  const drawn=[]
  const c={save(){},restore(){},setTransform(){},translate(){},
    fill(p){if(p.rings.length)drawn.push(p)},stroke(p){if(p.rings.length)drawn.push(p)}}
  blocks.paint(c,view)
  await new Promise(resolve=>setImmediate(resolve))
  blocks.paint(c,view)
  assert.deepEqual(blocks.roads,[road])
  const once=drawn.splice(0)
  assert.ok(once.length>0&&once.every(p=>p.rings[0][0][0]===492))
  blocks.paint(c,{...view,ratio:2})
  assert.equal(drawn.length,once.length)
  drawn.forEach((path,i)=>assert.equal(path,once[i]))
})
