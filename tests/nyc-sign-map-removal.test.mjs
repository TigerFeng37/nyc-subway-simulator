import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Matrix4,Raycaster,Vector3} from 'three'
import {physicalNorth} from '../src/nyc-decks.ts'
import {concourse} from '../src/scene/outdoor-concourse.ts'
import {fixture,close} from './atlas-station.mjs'

// A deleted sign must leave neither an invisible walk barrier nor an empty
// cabinet. Cross the former site and cast a second check at the panel height.
function cross({nyc,batch,f},d,from,to,height=0){
  const result=nyc.walk(d,from,0,to-from,height)
  close(result.x,to,'blocked aisle')
  close(result.height,height)
  const eye=batch.coord(d,from,f+height+1.36)
  const offset=batch.coord(d,to,f+height+1.36).sub(eye)
  const ray=new Raycaster(eye,offset.clone().normalize(),0,offset.length())
  const hit=ray.intersectObjects(batch.group.children)[0]
  assert.ok(!hit,'empty cabinet or post at '+d+' ('+hit?.object.material.name+')')
}

function withoutDiagrams(t,route,id,dir){
  const scene=fixture(t,id,route,dir)
  for(const deck of scene.nyc.decks)assert.ok(!('map' in deck.panels),id+' diagram allocated')
  for(const key of scene.keys)assert.doesNotMatch(key,/[-_]map$/,id+' diagram mounted')
  return scene
}

// The freestanding cases used the middle of every eleventh column bay.
// These bays stay clear of the stairs, seats and Help Points.
for(const [route,id,dir,bays] of [
  ['6','635',1,[5,16]],['R','R20',-1,[16,27]],['L','L03',-1,[27]],
  ['A','A27',1,[16,38]],['Q','D40',1,[5,16,27,38]]
])test(id+' island aisle is open at the former diagram sites',t=>{
  const scene=withoutDiagrams(t,route,id,dir)
  if(id==='R20'||id==='L03'){
    assert.ok(!scene.keys.has('union-bmt-wall-notice'),'unverified caution card on track wall')
    assert.ok(scene.keys.has('union-'+id+'-frieze')&&scene.keys.has('union-'+id+'-faience'))
  }
  const deck=scene.nyc.decks[0],middle=(deck.left+deck.right)/2
  const pitch=4.572,start=deck.d-Math.floor((deck.d-deck.a)/pitch)*pitch
  for(const i of bays)cross(scene,start+(i+.5)*pitch,middle-.8,middle+.8)
  if(id==='D40'){
    // The Brighton Beach waiting room used to have two more cases.
    const north=physicalNorth(scene.course,id),drop=4.8878
    const {at,x}=concourse({b:scene.batch,plan:scene.plan,f:scene.f,north},drop)
    for(const side of [-1,1])cross(scene,at(65.179),x(side*9.3),x(side*10.34),-drop)
  }
})

test('yellow railings carry one passenger-facing notice per two mesh panels',t=>{
  for(const [id,route,dir] of [['110','1',1],['621','6',-1]]){
    const {batch,keys}=fixture(t,id,route,dir)
    assert.ok(!keys.has('irt-barrier-plate'))
    const mesh=key=>batch.group.children.find(m=>m.material?.name===key)
    const grid=mesh('nyc-expanded-steel'),sign=mesh('nyc-railing-notice')
    assert.ok(grid&&sign&&sign.count>0,id)
    assert.equal(sign.count*2,grid.count)
    const at=(m,i)=>{
      const mat=new Matrix4()
      m.getMatrixAt(i,mat)
      return mat
    }
    for(let i=0;i<sign.count;i++){
      const a=at(grid,i*2),b=at(grid,i*2+1),face=at(sign,i)
      const center=new Vector3().setFromMatrixPosition(a).lerp(new Vector3().setFromMatrixPosition(b),.5)
      const normal=new Vector3(0,0,1).transformDirection(face)
      assert.ok(normal.dot(new Vector3(0,0,1).transformDirection(a))>.999,'notice faces out to the aisle')
      const offset=new Vector3().setFromMatrixPosition(face).sub(center)
      assert.ok(offset.dot(new Vector3(1,0,0).transformDirection(face))>0,'right half of railing')
      assert.ok(offset.y>.29&&offset.y<.36,'just below the top rail')
    }
  }
})

for(const [route,id] of [['6','633'],['4','629'],['6','630'],['1','116'],['S','901'],['N','R15']])
  test(id+' walls and fare controls omit the wide route diagram',t=>{
    const {keys}=withoutDiagrams(t,route,id,1)
    if(id==='R15')assert.ok(keys.has('nyc-r15-service'),'49 St information display retained')
  })

test('Times Square keeps the historical display and the lintel clear of the transfer walls',t=>{
  const {batch}=withoutDiagrams(t,'S','902',1)
  const meshes=batch.group.children
  for(const key of ['shuttle-history','shuttle-knickerbocker']){
    const signs=meshes.filter(m=>m.material.name===key)
    assert.ok(signs.length,key)
    for(const mesh of signs)for(let j=0;j<mesh.count;j++){
      const m=new Matrix4()
      mesh.getMatrixAt(j,m)
      for(const u of [-.46,0,.46])for(const v of [-.45,.45]){
        const n=new Vector3(0,0,1).transformDirection(m)
        const eye=new Vector3(u,v,0).applyMatrix4(m).addScaledVector(n,.45)
        const hit=new Raycaster(eye,n.negate(),0,.5).intersectObjects(meshes)[0]
        assert.equal(hit?.object.material.name,key,'obscured panel')
      }
    }
  }
})
