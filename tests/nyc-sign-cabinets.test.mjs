import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Matrix4,Raycaster,Vector3} from 'three'
import {close,fixture} from './atlas-station.mjs'

// Inspect the actual mounted surfaces as well as the lettering canvases.
// A correctly drawn sign can still be hidden by the back of its cabinet.
function mounted(batch,pattern){
  const faces=[]
  const children=batch.group.children
  for(const mesh of children){
    const name=mesh.material.name
    if(!mesh.isInstancedMesh||!pattern.test(name))continue
    for(let i=0;i<mesh.count;i++){
      const m=new Matrix4()
      mesh.getMatrixAt(i,m)
      const at=new Vector3().setFromMatrixPosition(m)
      const n=new Vector3(0,0,1).transformDirection(m)
      const size=new Vector3().setFromMatrixScale(m)
      for(const x of [-.46,0,.46]){
        const pt=new Vector3(x,0,0).applyMatrix4(m).addScaledVector(n,.19)
        const ray=new Raycaster(pt,n.clone().negate(),0,.2)
        const hit=ray.intersectObjects(children,false)[0]
        assert.ok(hit?.object===mesh,name+' hidden by '+hit?.object.material.name)
      }
      faces.push({name,at,n,size})
    }
  }
  return faces
}

for(const dir of [1,-1]){
  for(const id of ['901','902'])test('shuttle arcade uses one panel per transfer and a single return arrow at '+id+' dir '+dir,t=>{
    const {batch,keys}=fixture(t,id,'S',dir)
    assert.ok(![...keys].some(k=>k.endsWith('-shuttle-hall')))
    const faces=mounted(batch,/^nyc-transfer-/)
    const groups=faces.map(f=>f.name.slice('nyc-transfer-'.length)).sort()
    assert.deepEqual(groups,id==='902'?['123-4','7-2','ACE-6','NQRW-5','S-Grand Central-6']:['456-6','7-2','S-Times Square-6'])
    const reverse=faces.find(f=>f.name.startsWith('nyc-transfer-S-'))
    for(const f of faces){
      close(f.size.x,Number(f.name.at(-1))*.3048)
      close(f.size.y,13.625*.0254)
      if(f!==reverse)close(f.n.dot(reverse.n),-1)
    }
  })

  for(const id of ['Q03','Q04','Q05'])test('each '+id+' stair header has an unobstructed two-sided LED cabinet, dir '+dir,t=>{
    const {batch,layout,nyc}=fixture(t,id,'Q',dir)
    const {clock,clockReverse}=nyc.decks[0].panels
    const faces=mounted(batch,/-clock(-reverse)?-led$/)
    const front=faces.filter(f=>f.name===clock+'-led')
    const back=faces.filter(f=>f.name===clockReverse+'-led')
    assert.ok(layout.wells.length>0)
    assert.equal(front.length,layout.wells.length)
    assert.equal(back.length,layout.wells.length)
    for(const a of front){
      const b=back.find(b=>a.at.distanceTo(b.at)<.22)
      assert.ok(b)
      close(a.n.dot(b.n),-1)
      close(a.at.clone().sub(b.at).dot(a.n),.206)
      close(a.size.x,1.517)
      close(a.size.y,.379)
    }
  })
}
