import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {streetTiles} from '../src/city.ts'
import {Batch,random} from '../src/scene/geometry.ts'
import {leafCrown} from '../src/scene/leaf-crown.ts'
import {loadTrees,tree,treeDetail} from '../src/scene/streetscape.ts'
import {Canopy,sideStreetTrees,treeClearance} from '../src/scene/nyc-canopy.ts'
import {groveDetail} from '../src/scene/grove-detail.ts'
import {streetScene} from '../src/scene/nyc-open.ts'
import {TreeSites} from '../src/scene/tree-sites.ts'
import {districts,districtAt} from '../src/scene/nyc-districts.ts'
import {shoulderPlants} from '../src/scene/understory.ts'
import {streetHeight} from '../src/nyc-land.ts'
import {course,mockKit} from './nyc-render-helpers.mjs'

function textures(t,available=true){
  const requests=[]
  t.mock.method(T.TextureLoader.prototype,'loadAsync',async url=>{
    requests.push(url)
    if(!available&&url.endsWith('.webp'))throw Error('optional texture unavailable')
    return new T.Texture({width:1254,height:1254})
  })
  return requests
}

test('all tree habits keep roots and leader, with bounded width and a cheaper middle distance mesh',()=>{
  const face=new T.PlaneGeometry()
  for(let species=0;species<4;species++)for(const compact of [true,false]){
    const g=leafCrown(face,species,compact)
    const {position:p,normal:n,growth}=g.attributes
    assert.ok(g.index.count/3<=(compact?250:1800))
    let roots=0,leader=0,tips=0
    for(let j=0;j<p.count;j++){
      const radius=Math.hypot(p.getX(j),p.getZ(j)),y=p.getY(j)
      assert.ok(radius<.64&&y>=-.5&&y<.66)
      assert.ok(Math.abs(Math.hypot(n.getX(j),n.getY(j),n.getZ(j))-1)<1e-5)
      if(growth.getZ(j)<0){
        if(y===-.5)roots++
      }else{
        if(radius<.21&&y>.36)leader++
        if(growth.getZ(j)===1)tips++
      }
    }
    assert.ok(roots>=3&&leader>0&&tips>50)
    g.dispose()
  }
  face.dispose()
})

test('outdoor foliage loads once per world and retains the original distant tree fallback',async t=>{
  const kit=mockKit(t),requests=textures(t,false)
  const base=await loadTrees(kit)
  assert.deepEqual(requests,['/art/riverside-trees.png'])
  const details=await Promise.all([loadTrees(kit,true),loadTrees(kit,true)])
  assert.ok(details.every(map=>map===base))
  assert.equal(requests.length,3)
  assert.ok(kit.has('cityTree')&&!kit.has('cityBranch')&&!kit.has('cityWild'))
  const b=new Batch(course('7',1),kit)
  tree(b,0,0,0,10,random(385),true)
  b.finish(true);t.after(()=>b.dispose())
  const [low]=b.group.children
  low.geometry.computeBoundingBox()
  const size=low.geometry.boundingBox.getSize(new T.Vector3())
  assert.ok(size.z>.7&&low.count===2&&low.geometry.index.count/3<=64)
})

test('moving past a track chunk swaps only the full trees and restores the same geometry and pose',async t=>{
  const kit=mockKit(t)
  textures(t);await loadTrees(kit,true)
  const b=new Batch(course('7',1),kit)
  tree(b,5,1,7,10,random(327),true,4)
  tree(b,7,1,12,10,random(327),'mid')
  b.finish(true);t.after(()=>b.dispose())
  const [near,mid]=b.group.children
  const original=near.geometry,pose=near.instanceMatrix.array.slice()
  assert.equal(original.userData.streetTree,true)
  assert.ok(Math.hypot(...pose.slice(0,3))<=4.001)
  treeDetail(b,185)
  assert.equal(near.geometry,mid.geometry)
  treeDetail(b,135)
  assert.equal(near.geometry,mid.geometry)
  treeDetail(b,90)
  assert.equal(near.geometry,original)
  assert.notEqual(mid.geometry,original)
  assert.deepEqual(near.instanceMatrix.array,pose)
})

test('yard roots meet the nearby cut street while trees further away stay on the terrain',async t=>{
  const kit=mockKit(t),c=course('Q',1),d=20070,scene=new T.Scene()
  textures(t);await loadTrees(kit,true)
  const data=districts(new Int32Array([40,40,40,200,1571,80,0,0]))
  data.canopy=new Int16Array([52,68,11,76,94,14,32,46,10])
  data.trees.set(districtAt(52,68),[0,3,6])
  const grove=new Canopy(scene,kit,c,data)
  t.after(()=>grove.dispose())
  assert.equal(treeClearance(kit,18,10),0)
  assert.ok(Math.abs(treeClearance(kit,10,18)-6)<.001)
  grove.select(0,0,true,x=>x===52?{d,dx:31,dz:0}:x===32)
  assert.equal(grove.plants.length,2)
  let reads=0
  const p=c.frame(d)
  grove.place({surface(x,z){reads++;return {x:p.x+x,y:-23,z:p.z+z}}})
  groveDetail(kit,p)
  assert.equal(reads,1)
  const meshes=scene.children[0].children.filter(o=>o.visible)
  assert.equal(meshes.length,2)
  const matrix=new T.Matrix4()
  for(const mesh of meshes){
    assert.equal(mesh.material.name,'cityBranch')
    mesh.getMatrixAt(0,matrix)
    const y=matrix.elements[13]-.495*matrix.elements[5]
    const expected=mesh.castShadow?c.frame(d).y+streetHeight(c,d)-.29:-23.14
    assert.ok(Math.abs(expected-y)<1e-4)
  }
})

test('each tree keeps its pose across district boundaries and shares the transition bands on a round trip',async t=>{
  const kit=mockKit(t),scene=new T.Scene(),data=districts(new Int32Array())
  textures(t);await loadTrees(kit,true)
  const points=[16,31,46,60,73,81,99,115,131,151]
  data.canopy=new Int16Array(points.flatMap(x=>[x,40,14]))
  data.trees.set(districtAt(16,40),points.map((_,i)=>i*3))
  const grove=new Canopy(scene,kit,course('7',1),data)
  t.after(()=>grove.dispose())
  const visit=(i,eye)=>{
    if(i!==undefined){
      grove.select(i,0,true,()=>false)
      grove.place({surface:(x,z)=>({x,y:0,z})})
    }
    groveDetail(kit,{x:eye,z:40})
    const count=new Map(),snapshot=[]
    for(const mesh of scene.children[0].children)if(mesh.visible)for(let j=0;j<mesh.count;j++){
      const x=mesh.instanceMatrix.array[16*j+12]
      const kind=mesh.material.name==='cityTree'?'far':mesh.geometry.userData.streetTree?'near':'mid'
      assert.equal(mesh.geometry.attributes.treeLevel.getX(0),kind==='near'?1:kind==='mid'?2:3)
      const keys=count.get(x)??{near:0,mid:0,far:0}
      keys[kind]+=kind==='far'?.5:1
      count.set(x,keys)
      snapshot.push([kind,...mesh.instanceMatrix.array.slice(j*16,j*16+16),...mesh.instanceColor.array.slice(j*3,j*3+3)].join('/'))
    }
    assert.equal(count.size,points.length)
    for(const x of points){
      const d=Math.abs(x-eye)
      assert.deepEqual(count.get(x),{near:+(d<63),mid:+(d>=47&&d<208),far:+(d>=182)})
    }
    return snapshot.sort()
  }
  const start=visit(0,83)
  assert.deepEqual(visit(1,83),start)
  for(const x of [120,240,382,365,302,213,155,47,-126,-312])visit(undefined,x)
  assert.deepEqual(visit(undefined,83),start)
})

test('avenue and backyard trees keep their longitudinal position, height and species on reverse runs',async t=>{
  const kit=mockKit(t)
  textures(t);await loadTrees(kit,true)
  for(const [route,mark] of [['7',5104],['J',5540],['Q',21310]]){
    const capture=dir=>{
      const c=course(route,dir),d=dir===1?mark:c.length-mark,p=c.frame(d),b=new Batch(c,kit)
      streetScene(b,d-74,d+74,false)
      b.finish(true);t.after(()=>b.dispose())
      const trees=[]
      for(const m of b.group.children)if(m.material.name==='cityBranch')for(let i=0;i<m.count;i++){
        const a=m.instanceMatrix.array,k=i*16
        const along=((a[k+12]-p.x)*p.dx+(a[k+14]-p.z)*p.dz)*dir
        trees.push({along,species:m.geometry.id,height:a[k+5]})
      }
      return trees.sort((a,b)=>a.along-b.along)
    }
    const forward=capture(1),reverse=capture(-1)
    assert.ok(forward.length>3)
    assert.equal(forward.length,reverse.length)
    for(let i=0;i<forward.length;i++){
      // The two smoothed rail tangents differ slightly in a curve.
      assert.ok(Math.abs(forward[i].along-reverse[i].along)<.4)
      assert.equal(forward[i].species,reverse[i].species)
      assert.equal(forward[i].height,reverse[i].height)
    }
  }
})

test('the census and inferred canopy on 77 and 78 St move from the lane to the same sidewalk across district changes',async t=>{
  globalThis.Path2D=class{moveTo(){}lineTo(){}closePath(){}}
  t.after(()=>{delete globalThis.Path2D})
  t.mock.method(globalThis,'fetch',async file=>new Response(readFileSync(new URL('../public'+file,import.meta.url))))
  const data=districts(new Int32Array())
  data.canopy=new Int16Array([8631,-1417,8,8535,-1428,-155])
  data.trees.set(districtAt(8631,-1417),[0,3])
  const grove=new Canopy(new T.Scene(),{},course('7',1),data,await streetTiles())
  t.after(()=>grove.dispose())
  grove.select(52,-9,true,()=>false)
  const first=grove.plants
  assert.equal(first.length,2)
  for(const [x,z] of first){
    // 78 St was 1.2 metres inside the asphalt. The 77 St canopy centre
    // was 20 centimetres from the centreline beyond the modelled strip.
    if(x>8600)assert.ok(x>8632.7&&x<8634&&Math.abs(z+1417)<1)
    else assert.ok(Math.abs(x-8535)>4.9&&Math.abs(x-8535)<6&&Math.abs(z+1428)<1)
  }
  grove.select(51,-9,true,()=>false)
  assert.deepEqual(grove.plants,first)
})

test('street tree pits follow the slanted curb and the lane check honours wider near asphalt',async t=>{
  const kit=mockKit(t),c=course('7',1)
  textures(t);await loadTrees(kit,true)
  const b=new Batch(c,kit),arm={side:1,d:5093,skew:.52,half:6.9}
  const roots=[],stretch=Math.hypot(1,arm.skew)
  const at=(x,z,y)=>new T.Vector3(x,y,z*stretch+x*arm.skew)
  sideStreetTrees(b,arm,10,5.2,60,at)
  b.finish(true);t.after(()=>b.dispose())
  const m=new T.Matrix4()
  for(const mesh of b.group.children)if(mesh.material.name==='cityBranch')for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,m)
    const x=m.elements[12],z=m.elements[14]
    roots.push([x,(z-x*arm.skew)/stretch])
  }
  assert.equal(roots.length,4)
  assert.ok(roots.every(([x,z])=>x>=19&&x<56&&Math.abs(Math.abs(z)-6.28)<.001))
  assert.ok(roots.some(([,z])=>z<0)&&roots.some(([,z])=>z>0))
  const sites=new TreeSites()
  sites.arm(arm,14.88,60,5.2,x=>[x,arm.skew*x])
  sites.index([],48,48)
  const [x,z]=sites.site(31,31*arm.skew,()=>true)
  const offset=Math.abs(z-arm.skew*x)/Math.hypot(1,arm.skew)
  assert.ok(offset>6&&offset<7)
  assert.ok(sites.sidewalk(x,z).width>=1)
  assert.equal(sites.sidewalk(31,31*arm.skew),undefined)
  assert.equal(sites.sidewalk(x+28,z+28*arm.skew),undefined)
})

test('cut growth is stable across chunk splits and stays clear of the passing train',async t=>{
  const kit=mockKit(t),c=course('Q',1)
  textures(t);await loadTrees(kit,true)
  const generate=chunks=>{
    const b=new Batch(c,kit)
    b.onRail(d=>({x:0,y:0,z:-d,dx:0,dz:-1,yaw:0}),()=>{
      for(const [a,z] of chunks)shoulderPlants(b,a,z,1,()=>2.598,7,[])
    })
    b.finish(true);t.after(()=>b.dispose())
    const matrix=new T.Matrix4(),v=new T.Vector3(),placements=[]
    for(const mesh of b.group.children)for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,matrix)
      placements.push(matrix.toArray().join(','))
      const p=mesh.geometry.attributes.position
      for(let j=0;j<p.count;j++)assert.ok(v.fromBufferAttribute(p,j).applyMatrix4(matrix).x>1.93)
    }
    assert.ok(placements.length>12)
    return placements.sort()
  }
  assert.deepEqual(generate([[20030,20120]]),generate([[20030,20073],[20073,20120]]))
})
