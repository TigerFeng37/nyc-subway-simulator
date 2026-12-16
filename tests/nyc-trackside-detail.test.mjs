import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix4,Raycaster,Texture,Triangle,Vector3} from 'three'
import {prefs} from '../src/preferences.ts'
import {Batch} from '../src/scene/geometry.ts'
import {ballastBed,looseRock,tiePitch} from '../src/scene/track-ballast.ts'
import {cutWall} from '../src/scene/cut-wall.ts'
import {armPitch,walkway} from '../src/scene/el-walk.ts'
import {railDetail} from '../src/scene/rail-seats.ts'
import {tunnelFinish} from '../src/scene/nyc-tunnel-finish.ts'
import {bay,frameStyle,wallFrame} from '../src/scene/nyc-cut-cover.ts'
import {trackSection} from '../src/scene/way.ts'
import {mockKit,course} from './nyc-render-helpers.mjs'

const straight={line:{nyc:true},frame:d=>({x:0,y:0,z:-d,dx:0,dz:-1,yaw:0})}
const find=(b,name)=>b.group.children.find(m=>m.material.name===name)
function surface(t){
  const kit=mockKit(t)
  const map=kit.keep(new Texture())
  for(const name of ['cement','stone','bed','sleeper']){
    const mat=kit.material(name)
    mat.map=mat.normalMap=map
  }
  kit.material('stone').aoMap=map
  const old=prefs.quality
  prefs.quality='high'
  t.after(()=>{prefs.quality=old})
  return kit
}
function section(t,kit,draw){
  const b=new Batch(straight,kit)
  draw(b)
  t.after(()=>b.dispose())
  return b.finish(true)
}

test('ballast pieces stay embedded and deterministic through cuts, grades and quality changes',t=>{
  const kit=surface(t),a=15971.123,z=a+60
  const make=cuts=>section(t,kit,b=>b.grade(()=>.18,()=>{
    for(let i=1;i<cuts.length;i++)ballastBed(b,cuts[i-1],cuts[i],()=>0)
  }))
  const whole=make([a,z]),split=make([a,a+.204,16000,16004.593,z])
  const rock=find(whole,'loose-ballast'),other=find(split,'loose-ballast')
  assert.equal(rock.geometry,looseRock)
  assert.equal(whole.group.children.length,2,'one bed and one instanced draw')
  assert.deepEqual(rock.instanceMatrix.array,other.instanceMatrix.array)
  assert.deepEqual(rock.instanceColor.array,other.instanceColor.array)
  assert.ok(rock.count>=3*60/tiePitch&&rock.count<=4*60/tiePitch)
  assert.ok(rock.count*looseRock.index.count/3<=14000,'close triangle budget per road')
  const p=looseRock.attributes.position,idx=looseRock.index.array
  const m=new Matrix4(),v=new Vector3(),triangle=new Triangle()
  for(let i=0;i<idx.length;i+=3){
    triangle.setFromAttributeAndIndices(p,idx[i],idx[i+1],idx[i+2])
    assert.ok(triangle.getNormal(v).y>0,'exterior facets face up')
  }
  for(let i=0;i<rock.count;i++){
    rock.getMatrixAt(i,m)
    for(let j=0;j<p.count;j++){
      v.fromBufferAttribute(p,j).applyMatrix4(m)
      assert.ok(Math.abs(v.x)<1.82&&v.y-.18<-.17&&v.y-.18>-.36)
    }
  }
  railDetail(whole,true)
  assert.equal(rock.visible,true)
  assert.equal(rock.castShadow,false)
  assert.equal(rock.receiveShadow,true)
  railDetail(whole,false)
  assert.equal(rock.visible,false)
  prefs.quality='low'
  railDetail(whole,true)
  assert.equal(rock.visible,false)
  assert.equal(find(whole,'track-ballast').visible,true)
})

test('elevated walk planks are staggered over supports and continue across a streaming cut',t=>{
  const kit=surface(t)
  const seam=44217.19,arm=Math.floor(seam/armPitch/2)*2*armPitch
  for(const k of [-1,1]){
    const b=section(t,kit,b=>{
      for(const [a,z] of [[arm-.5,seam],[seam,arm+5]])walkway(b,a,z,k,()=>0)
    })
    const deck=find(b,'el-plank'),{position,uv}=deck.geometry.attributes
    const hits=(d,j)=>new Raycaster(b.coord(d,k*(1.479+.0745+.161*j),.1),
      new Vector3(0,-1,0),0,.21).intersectObject(deck)
    for(let j=0;j<6;j++){
      assert.equal(!!hits(arm,j).length,j%2===1)
      assert.equal(!!hits(arm+armPitch,j).length,j%2===0)
      for(const offset of [-.012,.012])assert.ok(hits(seam+offset,j).length)
    }
    const phases=new Set()
    for(let i=0;i<uv.count;i++){
      assert.ok(position.getX(i)*k>=1.478&&position.getX(i)*k<=2.434)
      assert.ok(uv.getY(i)>=0&&uv.getY(i)<2*armPitch)
      phases.add(Math.floor(uv.getX(i)))
    }
    assert.ok(phases.size>=6,'grain is offset independently per plank')
  }
})

test('cut panels, brackets and cable sweeps clear both running envelopes and share weather maps',t=>{
  const kit=surface(t)
  const maps=m=>{
    const shader={uniforms:{},vertexShader:'',fragmentShader:'#include <lights_fragment_end>'}
    m.onBeforeCompile(shader)
    return shader.uniforms
  }
  for(const k of [-1,1]){
    const b=section(t,kit,b=>{
      for(const [a,z] of [[.13,4.52],[4.52,16]])cutWall(b,a,z,k,()=>k*2.598,()=>4.7,0xadaaa2)
    })
    const concrete=find(b,'cut-concrete')
    const wall=maps(concrete.material)
    const tunnel=maps(kit.material(tunnelFinish(kit,'wall').key,true))
    assert.equal(wall.cutGrain.value,tunnel.tunnelWear.value)
    assert.equal(wall.cutRain.value,tunnel.waterTraces.value)
    for(const d of [2,3.048,4.52,7.44,9.144,12.1])for(const y of [.38,.61,1.56,2.31,3.9]){
      const ray=new Raycaster(b.coord(d,0,y),new Vector3(k,0,0),0,3)
      const [hit]=ray.intersectObjects(b.group.children)
      assert.ok(hit&&hit.distance>2.11&&hit.distance<2.61,k+' at '+d+' height '+y)
    }
  }
})

test('NYC ballast and elevated walk appear on the appropriate running sections',t=>{
  const kit=surface(t)
  for(const [route,d,stones,planks] of [['Q',20070,true,false],['A',43385,true,false],['7',5080,false,true]]){
    const b=trackSection(course(route,1),kit,d-6,d+6)
    t.after(()=>b.dispose())
    assert.equal(!!find(b,'track-ballast'),stones,route)
    assert.equal(!!find(b,'loose-ballast'),stones,route)
    assert.equal(!!find(b,'el-plank'),planks,route)
    if(route==='A'){
      const blocks=find(b,'shore-rock')
      railDetail(b,true)
      const near=blocks.geometry
      railDetail(b,false)
      assert.ok(blocks.geometry.attributes.position.count<near.attributes.position.count)
      railDetail(b,true)
      assert.equal(blocks.geometry,near)
    }
  }
})

test('service fittings clear signal posts and yield to junction cabinets on either wall',t=>{
  const kit=surface(t)
  for(const [side,clear,occupied] of [[1,36,344],[-1,52,272]]){
    const b=section(t,kit,b=>{
      for(const i of [clear,occupied])wallFrame(b,i*bay,i,4.7,side*2.6,side,frameStyle('635'))
    })
    const valve=b.group.children.find(m=>m.geometry.type==='TorusGeometry')
    assert.equal(valve.count,1)
    const pose=new Matrix4()
    valve.getMatrixAt(0,pose)
    const centre=new Vector3().setFromMatrixPosition(pose)
    assert.ok(Math.abs(centre.z+clear*bay)<.001)
    assert.ok(side*centre.x>2.6-.44&&side*centre.x<2.6-.37)
  }
})
