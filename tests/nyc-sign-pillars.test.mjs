import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Matrix4,Raycaster,Vector3} from 'three'
import {fixture} from './atlas-station.mjs'

// Resolve the local track axis at the actual mesh, including curved
// platforms and staggered islands. A station-wide compass heading would
// give wrong results at the downtown Lexington and shuttle curves.
function localAxis(b,d,pt){
  for(let i=0;i<7;i++){
    const p=b.frame(d)
    d+=(pt.x-p.x)*p.dx+(pt.z-p.z)*p.dz
  }
  const {dx,dz}=b.frame(d)
  return {d,along:new Vector3(dx,0,dz)}
}

const pillar=/^(?:union-.*-(?:pole|alternate)|nyc-moving-card--?1|shuttle-(?:track[14]|ada)|atlas-deep-number-110|atlas-A55-block-.-1)(?:-fit-\d+)?$/
const samples=[
  ['6','635',1],['6','629',-1],['4','629',1],['6','633',-1],['6','637',1],
  ['N','R16',1],['R','R20',1],['R','R17',-1],['L','L08',1],['L','L20',-1],
  ['A','A24',1],['A','A55',-1],['1','110',1],['2','231',-1],['E','F12',1],
  ['7','718',-1],['Q','D40',1],['Q','D42',-1],['D','D43',1],['S','901',1],['S','902',-1]
]
for(const [route,id,dir] of samples)test(id+' on '+route+' has paired pillar labels facing along the track',t=>{
  const {batch,steps,stop}=fixture(t,id,route,dir)
  const m=new Matrix4(),plates=[]
  for(const owner of [batch,steps])for(const item of owner.group.children){
    // Connected concourses are child groups with their own local axes.
    if(!item.isInstancedMesh)continue
    const key=item.material.name
    if(!pillar.test(key))continue
    // A wrapped label exposes lettering to both cross-platform views.
    assert.equal(item.geometry.type,'PlaneGeometry',key)
    for(let i=0;i<item.count;i++){
      item.getMatrixAt(i,m)
      const pt=new Vector3().setFromMatrixPosition(m)
      const face=new Vector3(0,0,1).transformDirection(m)
      const {along}=localAxis(owner,stop.d,pt)
      assert.ok(Math.abs(face.dot(along))>.999,key+' faces across the platform')
      plates.push({key:key.replace(/moving-card--?1/,'moving-card'),pt,face})
    }
  }
  assert.ok(plates.length>=2,'no station plates')
  for(const {key,pt,face} of plates){
    const neighbors=plates.filter(q=>q.key===key&&Math.abs(q.pt.y-pt.y)<.05&&pt.distanceTo(q.pt)<.79)
    assert.equal(neighbors.length,2,key+' count at one attachment')
    assert.ok(neighbors.some(q=>face.dot(q.face)<-.999),key+' missing reverse')
  }
})

test('the long Broadway exit panels clear the post row and its flanges',t=>{
  const {batch,stop}=fixture(t,'R16','N',1)
  const matrix=new Matrix4()
  let count=0
  for(const panel of batch.group.children){
    if(!panel.isInstancedMesh||!panel.material.name.startsWith('nyc-times-'))continue
    for(let i=0;i<panel.count;i++){
      panel.getMatrixAt(i,matrix)
      const point=new Vector3().setFromMatrixPosition(matrix)
      const normal=new Vector3(0,0,1).transformDirection(matrix)
      const {d}=localAxis(batch,stop.d,point)
      const bay=(d-stop.d)/4.572
      assert.ok(Math.abs(bay-Math.round(bay))>.48,'exit should be between columns')
      for(const x of [-.43,-.25,0,.25,.43]){
        const eye=new Vector3(x,0,0).applyMatrix4(matrix).addScaledVector(normal,1.041)
        const hit=new Raycaster(eye,normal.clone().negate(),0,1.06).intersectObjects(batch.group.children)[0]
        assert.equal(hit?.object.material.name,panel.material.name)
      }
      count++
    }
  }
  assert.equal(count,12)
})


test('Broadway alternates street and square on every other column in both directions',t=>{
  const bay=4.572
  for(const dir of [-1,1]){
    const {batch,stop}=fixture(t,'R20','R',dir)
    const matrix=new Matrix4(),rows=new Map()
    for(const panel of batch.group.children){
      const key=panel.material.name
      if(!/^union-R20-(pole|alternate)$/.test(key))continue
      for(let i=0;i<panel.count;i++){
        panel.getMatrixAt(i,matrix)
        const pt=new Vector3().setFromMatrixPosition(matrix)
        const normal=new Vector3(0,0,1).transformDirection(matrix)
        const {d,along}=localAxis(batch,stop.d,pt)
        if(normal.dot(along)<0)continue
        const origin=batch.frame(d)
        const x=Math.round(10*((pt.x-origin.x)*along.z-(pt.z-origin.z)*along.x))
        if(!rows.has(x))rows.set(x,[])
        rows.get(x).push({d,key})
      }
    }
    assert.ok(rows.size>=2,'expected both sides of the island')
    for(const row of rows.values()){
      row.sort((a,b)=>a.d-b.d)
      assert.ok(row.length>=16)
      for(let i=1;i<row.length;i++){
        const spacing=row[i].d-row[i-1].d
        assert.ok(Math.abs(spacing-2*bay)<.01,'one unsigned bay between pairs, found '+spacing+' m')
        assert.notEqual(row[i].key,row[i-1].key)
      }
    }
  }
})
