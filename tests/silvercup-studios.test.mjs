import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {streetElevation} from '../src/nyc-atlas.ts'
import {plazaRail,plazaRunning} from '../src/nyc-plaza.ts'
import {trackOffsets} from '../src/union.ts'
import {surveyOrigin} from '../src/scene/nyc-vistas.ts'
import {isSilvercup,silvercupStudios} from '../src/scene/silvercup-studios.ts'

function near(a,b,tolerance=.1){
  assert.ok(Math.abs(a-b)<tolerance,a+' expected near '+b)
}

test('Silvercup occupies the two bakery footprints and exposes the backs of the letters to the platform',t=>{
  assert.ok(isSilvercup(3905.25,-1813.25))
  assert.ok(isSilvercup(3866,-1817.5))
  assert.ok(isSilvercup(4070.25,-1812.5))
  assert.ok(!isSilvercup(3904,-1814))
  const model=silvercupStudios(course('7',-1),mockKit(t))
  t.after(()=>model.dispose())
  model.group.updateMatrixWorld(true)
  const sign=model.group.getObjectByName('Silvercup • rooftop sign')
  const letters=sign.children.find(m=>m.geometry.type==='ExtrudeGeometry')
  const origin=letters.localToWorld(new T.Vector3(0,0,.17))
  near(origin.x,3905.42)
  near(origin.z,-1819.28)
  near(origin.y+streetElevation('718'),28.48)
  const facing=new T.Vector3(0,0,1).transformDirection(letters.matrixWorld)
  assert.ok(facing.x<-.8&&facing.z<-.5)
  const shapes=letters.geometry.parameters.shapes
  assert.equal(shapes.length,16)
  assert.equal(shapes.reduce((n,s)=>n+s.holes.length,0),4)
  assert.equal(letters.geometry.groups.length,3)
  const bounds=new T.Box3().setFromObject(sign)
  near(bounds.max.y+streetElevation('718'),48.25,.2)
  letters.geometry.computeBoundingBox()
  const size=letters.geometry.boundingBox.getSize(new T.Vector3())
  near(size.x,45.72,.2)
  assert.ok(size.z>.25)
  const [face,rear,edge]=letters.material
  // The office lights in Manhattan must be occluded by the metal backs.
  assert.ok(!rear.transparent&&rear.depthWrite)
  assert.ok(edge.vertexColors&&letters.geometry.hasAttribute('color'))
  const building=model.group.getObjectByName('Silvercup Studios • main lot')
  const sashes=building.children.find(m=>m.material?.name==='silvercup-lit-glass').material
  const prism=building.children.find(m=>m.material?.name==='silvercup-block-glass').material
  model.update(0,0)
  assert.equal(face.emissiveIntensity,0)
  assert.equal(sashes.emissiveIntensity,0)
  model.update(0,1)
  assert.ok(face.emissiveIntensity>rear.emissiveIntensity&&rear.emissiveIntensity>0)
  assert.ok(sashes.emissiveIntensity>0&&prism.emissiveIntensity===0)

  // Compare the actual mesh against the local 3DEP elevation clusters.
  // Exclude the sign and the bridge, which overlap parts of the roof in plan.
  const blocks=building.children.filter(m=>m.isInstancedMesh)
  function elevation(x,z){
    const ray=new T.Raycaster(building.localToWorld(new T.Vector3(x,50,z)),new T.Vector3(0,-1,0))
    return ray.intersectObjects(blocks,false)[0].point.y+streetElevation('718')
  }
  near(elevation(-10,8),28.5)
  near(elevation(29,11),29.56,.18)
  near(elevation(3.8,6),32.3,.14)
  near(elevation(5.5,6),32.3,.14)
  near(elevation(14,-4.2),31.41)
})

test('two grades cross 22nd Street, traffic moves reproducibly and generated surfaces release with their final owner',t=>{
  const kit=mockKit(t),c=course('7',-1)
  const model=silvercupStudios(c,kit),other=silvercupStudios(c,kit)
  const finish=['silvercup-buff-brick','silvercup-approach-weathering','silvercup-sashes',
    'silvercup-lit-glass','silvercup-block-glass','silvercup-membrane']
  let releasedMaps=0
  for(const key of finish)kit.material(key).map.addEventListener('dispose',()=>releasedMaps++)
  try{
    model.group.updateMatrixWorld(true)
    const bridge=model.group.getObjectByName('Ed Koch Queensboro Bridge')
    const road=bridge.children.find(m=>m.isMesh&&!m.isInstancedMesh)
    const ray=new T.Raycaster(road.localToWorld(new T.Vector3(0,40,63.88)),new T.Vector3(0,-1,0))
    const levels=ray.intersectObject(road,false).map(hit=>40-hit.distance)
    assert.ok(levels.some(y=>Math.abs(y-24.32)<.1))
    assert.ok(levels.some(y=>Math.abs(y-16.03)<.1))
    const roof=bridge.getObjectByName('Queensboro Plaza • hipped roof')
    roof.geometry.computeBoundingBox()
    near(roof.geometry.boundingBox.max.y,28.78)
    const traffic=bridge.getObjectByName('Queensboro upper roadway • traffic')
    const body=traffic.getObjectByName('Sedans'),vans=traffic.getObjectByName('Vans')
    const shade=traffic.getObjectByName('Road contact shadows')
    assert.ok(vans.count>0&&body.count>vans.count)
    assert.equal(shade.count,body.count+vans.count)
    assert.ok(shade.material.transparent&&!shade.material.depthWrite)
    const checkShadows=()=>{
      const data=shade.instanceMatrix.array
      assert.deepEqual(body.instanceMatrix.array,data.subarray(0,body.count*16))
      assert.deepEqual(vans.instanceMatrix.array,data.subarray(body.count*16))
    }
    model.update(70,.3)
    checkShadows()
    const start=body.instanceMatrix.array.slice()
    model.update(71,.3)
    checkShadows()
    assert.notDeepEqual(body.instanceMatrix.array,start)
    model.update(70,.3)
    assert.deepEqual(body.instanceMatrix.array,start)
    let released=0
    road.geometry.addEventListener('dispose',()=>released++)
    model.dispose()
    assert.equal(released,1)
    assert.equal(model.group.children.length,0)
    assert.equal(releasedMaps,0)
    for(const key of finish)assert.ok(kit.has(key))
  }finally{other.dispose()}
  assert.equal(releasedMaps,finish.length)
  for(const key of finish)assert.ok(!kit.has(key))
})

// Check installed geometry against the actual smoothed tracks on each
// deck. A 4 m wide corridor includes the ties below the car's floor.
test('Queensboro Bridge approach decks and supports clear both directions on the IRT and BMT',t=>{
  const kit=mockKit(t),size=new T.Vector3(4,5.4,4)
  for(const route of ['7','7X','N','W'])for(const dir of [-1,1]){
    const c=course(route,dir),site=silvercupStudios(c,kit)
    const stop=c.scenery.find(st=>['718','R09'].includes(st.nyc?.id))
    const origin=surveyOrigin(c,stop.d),bridge=site.group.getObjectByName('Ed Koch Queensboro Bridge')
    site.group.updateMatrixWorld(true)
    const spans=[]
    for(let i=0;i<=830;i+=2){
      if(i%32===0)spans.push({bounds:new T.Box3(),boxes:[]})
      const span=spans.at(-1)
      const d=stop.d+i*dir,p=c.frame(d)
      // Both running pairs are rendered here. Check the independent
      // curve on the far side of the island as well as the player's line.
      const include=point=>{
        const box=new T.Box3().setFromCenterAndSize(bridge.worldToLocal(point.sub(origin)),size)
        span.boxes.push(box)
        span.bounds.union(box)
      }
      // way.ts renders the four independent frames through the
      // junction. Use the generic offsets only beyond that section.
      const plaza=plazaRunning(c,d)
      if(plaza&&(d-plaza.st.d)*plaza.k>=-435){
        for(const line of ['718','R09'])for(const upper of [true,false]){
          const q=plazaRail(c,plaza,d,line,upper)
          include(new T.Vector3(q.x,q.y+1.4,q.z))
        }
      }else for(const x of trackOffsets(c,d,c.nearestScenery(d))){
        include(new T.Vector3(p.x-p.dz*x,p.y+1.4,p.z+p.dx*x))
      }
    }
    function overlaps(box,triangle){
      for(const span of spans)if(span.bounds.intersectsBox(box))
        for(const b of span.boxes)if(b.intersectsBox(box)&&(!triangle||b.intersectsTriangle(triangle)))return true
      return false
    }
    const note=route+' '+dir+' by Queensboro Plaza'
    const instance=new T.Matrix4(),box=new T.Box3(),tri=new T.Triangle()
    for(const mesh of bridge.children){
      if(!mesh.isMesh)continue
      const g=mesh.geometry
      if(mesh.isInstancedMesh){
        g.computeBoundingBox()
        for(let i=0;i<mesh.count;i++){
          mesh.getMatrixAt(i,instance)
          box.copy(g.boundingBox).applyMatrix4(instance)
          assert.ok(!overlaps(box),note+' support '+i)
        }
      }else{
        const vertices=g.getAttribute('position'),indices=g.index.array
        for(let i=0;i<indices.length;i+=3){
          tri.setFromAttributeAndIndices(vertices,indices[i],indices[i+1],indices[i+2])
          box.setFromPoints([tri.a,tri.b,tri.c])
          assert.ok(!overlaps(box,tri),note+' deck '+i)
        }
      }
    }
    site.dispose()
  }
})
