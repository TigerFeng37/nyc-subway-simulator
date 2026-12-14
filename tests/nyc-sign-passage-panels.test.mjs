import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Vector3} from 'three'
import {Batch} from '../src/scene/geometry.ts'
import {passageSigns,updatePassage} from '../src/scene/times-signs.ts'
import {mockKit} from './nyc-render-helpers.mjs'

const close=(a,b,eps=.0001)=>assert.ok(Math.abs(a-b)<eps,a+' vs '+b)
const vector=m=>new Vector3(0,0,1).transformDirection(m)
const origin=m=>new Vector3().setFromMatrixPosition(m)

for(const north of [-1,1])test('41 Street displays and enamel arrows share a fixed direction on course '+north,t=>{
  const kit=mockKit(t)
  const course={frame:d=>({dx:0,dz:-1,yaw:0,x:0,y:0,z:-d})}
  const b=new Batch(course,kit),at=u=>north*u,x=v=>-north*v
  passageSigns(b,at,x,()=>1.2,north,'A27')
  b.finish()
  const list=b.group.children
  const display=list.find(m=>m.material.name==='times-41-wall')
  assert.equal(display.count,4)
  const {position,uv}=display.geometry.attributes
  assert.equal(position.count/4*display.count,44)
  for(let row=0;row<4;row++){
    const pose=new Matrix4()
    display.getMatrixAt(row,pose)
    close(vector(pose).x,north)
    for(let i=0;i<11;i++){
      const lower=new Vector3().fromBufferAttribute(position,4*i).applyMatrix4(pose)
      const upper=new Vector3().fromBufferAttribute(position,4*i+2).applyMatrix4(pose)
      close(lower.distanceTo(upper),65*.0254)
      close(uv.getX(4*i),i/11)
      close(uv.getX(4*i+2),(i+1)/11)
      assert.ok(-north*lower.z>=-196&&-north*upper.z<=-146)
      assert.ok(-north*lower.z< -north*upper.z,'reversed slice')
      assert.ok(lower.y>1.2+.23&&upper.y<1.2+2.45,'tile band collision')
      close(lower.x,x(3.015-.141))
    }
  }
  for(const s of [-1,1]){
    const key='times-41-'+(s>0?'east':'west')
    const mesh=list.find(o=>o.material.name===key)
    assert.equal(mesh.count,2)
    for(let i=0;i<mesh.count;i++){
      const m=new Matrix4()
      mesh.getMatrixAt(i,m)
      close(vector(m).z,north*s)
      const size=new Vector3().setFromMatrixScale(m)
      assert.ok(origin(m).y-size.y/2>=1.2+2.13)
      assert.ok(origin(m).y+size.y/2<=1.2+2.665)
    }
  }
  const panels=list.filter(o=>o.material.name.startsWith('times-41-porcelain-'))
  assert.equal(panels.length,9)
  let before
  for(const pane of panels){
    const m=new Matrix4()
    pane.getMatrixAt(0,m)
    close(vector(m).z,north)
    const u=-north*origin(m).z
    if(before)close(u-before,5*1.524)
    before=u
    close(origin(m).y,1.2+2.819)
  }
  const texture=display.material.map
  const initial=texture.version
  for(let i=0;i<12;i++){
    updatePassage(b,i*15)
    updatePassage(b,i*15+14.999)
    close(texture.version,initial+i)
  }
  updatePassage(b,180)
  close(texture.version,initial+12)
  updatePassage(b,0)
  close(texture.version,initial+12)
  b.dispose()
  assert.ok(!kit.has('times-41-wall'))
})
