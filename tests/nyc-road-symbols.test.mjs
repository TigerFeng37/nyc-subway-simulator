import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {asphaltMap} from '../src/scene/nyc-asphalt.ts'
import {roadSymbol,symbolSize} from '../src/scene/nyc-road-symbols.ts'
import {wearMap} from '../src/scene/wear-map.ts'
import {mockKit} from './nyc-render-helpers.mjs'

const inch=.0254
const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-5,a+' vs '+b)
const flat=(u,v)=>new T.Vector3(u,0,-v)
function build(t,kit,draw){
  const b=new Batch({},kit)
  t.after(()=>b.dispose())
  draw(b)
  b.finish(true)
  assert.equal(b.group.children.length,1)
  return b.group.children[0]
}
function upright({geometry}){
  const {index,attributes:{position}}=geometry
  const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
  for(let i=0;i<index.count;i+=3){
    a.fromBufferAttribute(position,index.getX(i))
    b.fromBufferAttribute(position,index.getX(i+1))
    c.fromBufferAttribute(position,index.getX(i+2))
    assert.ok(b.sub(a).cross(c.sub(a)).y>0,'paint must face up and have area')
  }
}

test('markings are centred, full length and fit narrow lanes on the plain paint fallback',t=>{
  const kit=mockKit(t)
  for(const [kind,[width,height]] of Object.entries(symbolSize)){
    const mesh=build(t,kit,b=>roadSymbol(b,kind,flat,.82))
    assert.equal(mesh.material.name,'paint')
    upright(mesh)
    mesh.geometry.computeBoundingBox()
    const {min,max}=mesh.geometry.boundingBox
    near(min.x,-width*.41)
    near(max.x,width*.41)
    near(min.z,-height/2)
    near(max.z,height/2)
  }
})

test('all strokes share the worn road paint and follow a skew street at long-route coordinates',t=>{
  const kit=mockKit(t)
  asphaltMap(kit,kit.keep(new T.Texture()))
  const mesh=build(t,kit,b=>{
    for(const [i,kind] of Object.keys(symbolSize).entries())roadSymbol(b,kind,(u,v)=>{
      const x=i*4+u+.61*v,z=-v
      return new T.Vector3(x+44000.25,7.01+.032*x+.057*z,z-41500.125)
    })
  })
  assert.equal(mesh.material,kit.material('road-marking',true))
  assert.equal(mesh.material.map,wearMap(kit))
  assert.ok(mesh.geometry.index.count/3<500)
  upright(mesh)
  const {position,uv}=mesh.geometry.attributes
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i)
    assert.ok(Math.abs(position.getY(i)-7.01-.032*(x-44000.25)-.057*(z+41500.125))<.0002)
    assert.equal(uv.getX(i),x)
    assert.equal(uv.getY(i),z)
  }
})

// Sample inside the paint, in inches from the back left corner.
function painted(mesh,kind,x,y){
  const [w,h]=symbolSize[kind]
  const from=new T.Vector3(x*inch-w/2,5,h/2-y*inch)
  return new T.Raycaster(from,new T.Vector3(0,-1,0)).intersectObject(mesh).length>0
}

test('road lettering reads in the direction of travel with open counters and equal gaps',t=>{
  const kit=mockKit(t)
  for(const kind of ['STOP','ONLY']){
    const mesh=build(t,kit,b=>roadSymbol(b,kind,flat))
    near(symbolSize[kind][1],96*inch)
    for(const x of [20,44,68])for(const y of [7,52,87])assert.ok(!painted(mesh,kind,x,y))
    const o=kind==='STOP'?56:8
    assert.ok(painted(mesh,kind,o,89)&&painted(mesh,kind,o,7))
    assert.ok(!painted(mesh,kind,o,47))
    if(kind==='STOP'){
      assert.ok(painted(mesh,kind,27,87)&&!painted(mesh,kind,27,7)) // T
      assert.ok(painted(mesh,kind,86,67)&&!painted(mesh,kind,80,67)) // P
    }else{
      assert.ok(painted(mesh,kind,60,7)&&!painted(mesh,kind,60,88)) // L
      assert.ok(painted(mesh,kind,80,14)&&!painted(mesh,kind,80,90)) // Y
    }
  }
})

test('through and turning branches point forward and mirror across the lane',t=>{
  const kit=mockKit(t)
  const arrow=kind=>build(t,kit,b=>roadSymbol(b,kind,flat))
  const through=arrow('through')
  assert.ok(painted(through,'through',20,111)&&!painted(through,'through',9,11))
  for(const prefix of ['','through-']){
    const l=prefix+'left',r=prefix+'right'
    const left=arrow(l),right=arrow(r)
    assert.ok(painted(left,l,4,64)&&!painted(left,l,4,7))
    if(prefix)assert.ok(painted(left,l,68,137)&&painted(right,r,22,137))
    const a=left.geometry.attributes.position,b=right.geometry.attributes.position
    assert.equal(a.count,b.count)
    for(let i=0;i<a.count;i++){
      near(a.getX(i),-b.getX(i^1))
      near(a.getZ(i),b.getZ(i^1))
    }
  }
})
