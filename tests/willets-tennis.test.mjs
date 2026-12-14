import {test} from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {streetElevation} from '../src/nyc-atlas.ts'
import {tennisCenter,inTennisCenter} from '../src/scene/willets-tennis.ts'

function near(a,b,tolerance=.15){
  assert.ok(Math.abs(a-b)<tolerance,a+' expected near '+b)
}

test('the eight campus footprints are replaced without erasing the adjacent rail land',()=>{
  for(const [x,z] of [[12287.75,-1687.75],[12058.5,-1657.5],[12220.5,-1589.75],[11984.75,-1453.25],
    [12350.75,-1760.5],[12160.25,-1592.25],[12196.25,-1782.25],[12042.75,-1550.5]])
    assert.ok(inTennisCenter(x,z))
  for(const [x,z] of [[12178.14,-2184.63],[12190.5,-1916],[12156.5,-2055.5],[12360.5,-1958]])
    assert.ok(!inTennisCenter(x,z))
})

test('Mets–Willets Point sees Armstrong to the left of Ashe with open courts under both roofs',t=>{
  const model=tennisCenter(course('7',-1),mockKit(t))
  t.after(()=>model.dispose())
  model.group.updateMatrixWorld(true)
  const site=model.group.getObjectByName('USTA • grounds')
  const position=(x,z)=>site.localToWorld(new T.Vector3(x,110,z))
  function elevation(x,z){
    const ray=new T.Raycaster(position(x,z),new T.Vector3(0,-1,0))
    return ray.intersectObject(site,true)[0].point.y+streetElevation('702')
  }
  const bearing=p=>(360+Math.atan2(p.x-12178.14,-2184.63-p.z)*180/Math.PI)%360
  near(bearing(position(0,0)),192.8,.24)
  near(bearing(position(176,-61)),177.6,.24)
  // Each crown includes the local plaza elevation. Open center shots
  // strike the service boxes between the net and the serving line.
  for(const side of [-1,1]){
    near(elevation(side*57,0),4.18+205*.3048)
    near(elevation(176+side*40,-61),3.23+124*.3048)
  }
  near(elevation(0,-77),50.56)
  near(elevation(0,6),4.33)
  near(elevation(176,-55),3.49)
  near(elevation(-150,165),5.34)
  near(elevation(159,162),4.31)
  near(elevation(245,45),19.43)
  // No projecting stair landing or frame can touch the north access
  // strip ahead of the Port Washington Branch.
  let count=0
  const tri=new T.Triangle()
  for(const mesh of site.children){
    const g=mesh.geometry,idx=g.index.array,points=g.getAttribute('position')
    count+=idx.length/3*(mesh.count??1)
    const shape=mesh.isInstancedMesh?mesh:g
    shape.computeBoundingBox()
    assert.ok(shape.boundingBox.min.z> -111)
    for(let i=0;i<idx.length;i+=3){
      tri.setFromAttributeAndIndices(points,idx[i],idx[i+1],idx[i+2])
      assert.ok(tri.getArea()>1e-7,mesh.name+' triangle '+i/3)
    }
  }
  assert.ok(site.children.length<=16)
  assert.ok(count<37000)
})

test('stadium uplights fade with evening and the final batch releases all generated maps',t=>{
  const c=course('7',1),kit=mockKit(t),a=tennisCenter(c,kit),b=tennisCenter(c,kit)
  const screen=kit.material('USTA louvers',true),canopy=kit.material('USTA canopy ends',true)
  const lamps=kit.material('USTA lamps'),shade=kit.material('USTA shaded glass',true)
  assert.notEqual(screen.map,screen.emissiveMap)
  const maps=[screen.map,screen.emissiveMap,canopy.map,shade.map]
  let released=0
  for(const map of maps)map.addEventListener('dispose',()=>released++)
  a.update(0,0)
  assert.equal(screen.emissiveIntensity+canopy.emissiveIntensity+lamps.emissiveIntensity,0)
  a.update(1,.35)
  const twilight=screen.emissiveIntensity
  assert.ok(twilight>0)
  a.dispose()
  assert.equal(released,0)
  assert.ok(kit.has('USTA louvers'))
  b.update(2,1)
  assert.ok(screen.emissiveIntensity>twilight)
  assert.ok(canopy.emissiveIntensity>0&&lamps.emissiveIntensity>1)
  assert.equal(shade.emissiveIntensity,0)
  b.dispose()
  assert.equal(released,maps.length)
  assert.ok(!kit.has('USTA lamps')&&!kit.has('USTA louvers'))
})
