import assert from 'node:assert/strict'
import test from 'node:test'
import {Box3,Matrix4,Vector3} from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {roofline,rowRoof} from '../src/scene/nyc-rooftops.ts'
import {mockKit} from './nyc-render-helpers.mjs'

test('narrow roof fittings sit on the membrane and clear parapets and chimneys on both axes',t=>{
  const kit=mockKit(t),x=186.14,z=-447.63,top=26.85
  const cube=new Box3(new Vector3(-.5,-.5,-.5),new Vector3(.5,.5,.5))
  for(const [w,l] of [[3.9,6.4],[4.1,16],[6,10.3],[6.5,7],[22.6,6.1],[28,4.2]]){
    let bare=0
    for(let key=0;key<80;key++){
      const yaw=key*.17,home=new Matrix4().makeRotationY(yaw).setPosition(x,top+.173,z).invert()
      const boxes=[]
      const b={kit,block:(_,x,y,z,w,h,l,_color,yaw)=>{
        const pose=new Matrix4().makeRotationY(yaw).scale(new Vector3(w,h,l))
        boxes.push(cube.clone().applyMatrix4(pose.setPosition(x,y,z).premultiply(home)))
      }}
      roofline(b,x,z,w,l,top,yaw,1923,key,true)
      const chimney=boxes.splice(0)
      rowRoof(b,x,z,w,l,top,yaw,key)
      if(!boxes.length)bare++
      assert.ok(boxes.length<=15)
      const attached=[]
      for(const box of boxes){
        assert.ok(box.min.x>-w*.5+.43&&box.max.x<w*.5-.43)
        assert.ok(box.min.z>-l*.5+.43&&box.max.z<l*.5-.43)
        assert.ok(box.min.y>-.012&&box.max.y<1.18)
        assert.ok(chimney.every(c=>!c.intersectsBox(box)))
        assert.ok(box.min.y<=0||attached.some(other=>other.intersectsBox(box)),'floating fitting')
        attached.push(box)
      }
    }
    assert.ok(bare>=10&&bare<32)
  }
})

test('narrow roofs share existing boxes and materials, are repeatable and skip unsuitable plans',t=>{
  const kit=mockKit(t)
  function build(){
    const b=new Batch({},kit)
    for(let i=0;i<36;i++)rowRoof(b,i*7,4,5.5,18,9,.56,i)
    t.after(()=>b.dispose())
    return b.finish().group.children
  }
  const first=build(),second=build()
  assert.deepEqual(first.map(m=>m.material.name).sort(),['base','roof-air-handler'])
  first.forEach((m,i)=>{
    assert.ok(m.isInstancedMesh)
    assert.equal(m.geometry,first[0].geometry)
    assert.deepEqual(m.instanceMatrix.array,second[i].instanceMatrix.array)
    assert.deepEqual(m.instanceColor.array,second[i].instanceColor.array)
  })
  const unused={block:()=>assert.fail('unsuitable plan')}
  for(const [w,l] of [[3.5,8],[4.2,4.2],[12,8],[25,3.5]])
    for(let i=0;i<20;i++)rowRoof(unused,0,0,w,l,8,0,i)
})
