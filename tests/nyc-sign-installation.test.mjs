import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Matrix4,MeshStandardMaterial,Raycaster,Vector3} from 'three'
import {fixture as installed} from './atlas-station.mjs'
import {Course} from '../src/course.ts'
import {section,unionJourney,unionTracks} from '../src/union.ts'
import {Batch,fitPanel} from '../src/scene/geometry.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {across,along,placeSigns} from '../src/scene/nyc-sign-placement.ts'
import {unionSigns} from '../src/scene/union-signs.ts'

const foot=.3048,inch=.0254,bay=15*foot
const close=(x,y,tolerance=.005)=>assert.ok(Math.abs(x-y)<tolerance,x+' vs '+y)
function fixture(t,route,id,dir=1){
  const ctx=new Proxy({},{get:(_,k)=>k==='measureText'?s=>({width:s.length*18}):()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class{}
  const kit=new Surfaces()
  kit.set('column',new MeshStandardMaterial())
  const {line}=unionJourney(route,dir,true,true)
  const c=new Course(line,dir,unionTracks(line)),b=new Batch(c,kit)
  const st=c.stations.find(q=>q.nyc.id===id)
  const {decks,site:{floor}}=section(st),q=decks[0]
  const uptown=q.direction?q.direction===-1:q.opposite!==st.nyc.uptown
  const panels=unionSigns(b,id,uptown,undefined,st.nyc.level,q.boards,q.platform,q.firstRight)
  const deck={...q,uptown,panels,a:q.d-st.half,z:q.d+st.half}
  t.after(()=>{b.dispose();kit.dispose();delete globalThis.document;delete globalThis.Path2D})
  function sample(key){
    const result=[]
    for(const mesh of b.group.children){
      if(!mesh.isInstancedMesh||mesh.material.name!==key)continue
      for(let i=0;i<mesh.count;i++){
        const m=new Matrix4()
        mesh.getMatrixAt(i,m)
        const pt=new Vector3().setFromMatrixPosition(m)
        const normal=new Vector3(0,0,1).transformDirection(m)
        const size=new Vector3().setFromMatrixScale(m)
        let d=q.d
        for(let i=0;i<6;i++){
          const p=b.frame(d)
          d+=(pt.x-p.x)*p.dx+(pt.z-p.z)*p.dz
        }
        const p=b.frame(d)
        result.push({mesh,pt,m,size,normal,d,x:(pt.z-p.z)*p.dx-(pt.x-p.x)*p.dz,
          bottom:pt.y-p.y-floor-size.y/2,side:normal.z*p.dx-normal.x*p.dz})
      }
    }
    return result
  }
  return {b,st,deck,panels,floor,roof:floor+3.61,sample}
}

test('enamel pans and short and long hanger sets share a tangent on the Lexington curve',t=>{
  const {b,deck,panels,floor,roof,sample}=fixture(t,'6','635')
  const {d,left}=deck
  const at={d,x:left+.4,width:12*foot,height:13.625*inch,floor,roof}
  along(b,at,panels.local,1,true)
  across(b,{...at,x:left+3.1,width:7*foot},panels.exit,panels.exit)
  b.finish()
  b.group.updateMatrixWorld(true)
  const tubes=sample('column')
  assert.equal(tubes.length,5)
  for(const tube of tubes){
    close(tube.size.x,inch)
    close(tube.size.z,inch)
    close(tube.pt.y+tube.size.y/2,b.frame(d).y+roof)
  }
  const p=b.frame(d)
  const centers=tubes.filter(t=>t.x<left+1).map(({pt})=>(pt.x-p.x)*p.dx+(pt.z-p.z)*p.dz)
  assert.equal(centers.length,3)
  for(const [i,u] of centers.entries())close(u,(i-1)*5*foot)
  // The hanging faces use the artwork laid out for each actual opening.
  for(const [key,width] of [[panels.local,at.width],[panels.exit,7*foot]]){
    const faces=sample(fitPanel(b,key,width,at.height))
    assert.equal(faces.length,2)
    close(faces[0].normal.dot(faces[1].normal),-1)
    for(const {mesh,m,normal} of faces)for(const x of [-.46,0,.46]){
      const point=new Vector3(x,0,0).applyMatrix4(m).addScaledVector(normal,.15)
      const ray=new Raycaster(point,normal.clone().negate(),0,.17)
      assert.equal(ray.intersectObjects(b.group.children)[0].object,mesh)
    }
  }
})

test('track information follows the stair landing and direct fare entrance, facing the waiting area',t=>{
  const {b,st,deck,panels,floor,roof,sample}=fixture(t,'R','R19')
  const {d,left,right,inward}=deck
  const gate={a:d+23,z:d+35,x:inward>0?right:left,s:-inward,street:'23 St & Broadway'}
  const stair={a:d-53,z:d-38,l:left+.85,r:right-.85,opening:'down',ascent:1}
  placeSigns(b,st,deck,[stair],floor,roof,[gate])
  b.finish()
  const service=sample(panels.local)
  for(const at of [stair.z+bay/2,(gate.a+gate.z)/2])assert.ok(service.some(q=>Math.abs(q.d-at)<bay/2+.01))
  for(const q of service){
    close(q.side,inward)
    close(q.bottom,7.5*foot)
    close(q.size.y,13.625*inch)
    close(q.size.x,10*foot)
  }
  assert.equal(sample('nyc-zebra').length,1)
  close(sample('nyc-zebra')[0].side,-inward)
  assert.equal(sample('union-R19-suspended-name').length,0)
  const warnings=sample('nyc-no-entry')
  assert.equal(warnings.length,2)
  for(const q of warnings){close(q.size.x,15*inch);close(q.size.y,17.625*inch)}
})

test('island names are double-sided, staggered and clear of installed windbreaks',t=>{
  const {b,st,deck,panels,floor,roof,sample}=fixture(t,'L','L03')
  const {d,left,right}=deck
  const center=(left+right)/2,at=d+4.5*bay
  const screen={a:at-1.43,z:at+1.43,l:center-.1,r:center+.1}
  placeSigns(b,st,deck,[],floor,roof,[],[screen])
  b.finish()
  const signs=sample('union-L03-suspended-name')
  const service=[...sample(panels.local),...sample(panels.express)]
  assert.ok(service.length>=4&&signs.length>=10)
  const names=signs.filter(s=>s.side>0).sort((a,b)=>a.d-b.d)
  assert.equal(names.length*2,signs.length)
  assert.ok(names.some((s,i)=>i>0&&Math.abs(s.d-names[i-1].d-4*bay)<.01))
  for(const q of names){
    close(q.bottom,7*foot)
    close(q.size.x,8*foot)
    close(q.size.y,13.625*inch)
    assert.ok(signs.some(s=>s.side<0&&Math.abs(s.d-q.d)<.01))
    assert.ok(Math.abs(q.d-at)>q.size.x/2+1.43)
    assert.ok(service.every(s=>Math.abs(s.d-q.d)>(q.size.x+s.size.x)/2))
  }
})


function locations(batch,stop,pattern){
  const m=new Matrix4(),result=[]
  for(const mesh of batch.group.children){
    if(!mesh.isInstancedMesh||!pattern.test(mesh.material.name))continue
    for(let i=0;i<mesh.count;i++){
      mesh.getMatrixAt(i,m)
      const pt=new Vector3().setFromMatrixPosition(m)
      let d=stop.d
      for(let j=0;j<7;j++){
        const f=batch.frame(d)
        d+=(pt.x-f.x)*f.dx+(pt.z-f.z)*f.dz
      }
      result.push({d,width:new Vector3().setFromMatrixScale(m).x,key:mesh.material.name})
    }
  }
  return result
}

test('the Stillwell roof supports leave both station names and service information visible',t=>{
  for(const dir of [-1,1]){
    const {batch,stop,nyc}=installed(t,'D43','D',dir)
    const posts=nyc.blocks.filter(q=>Math.abs(q.z-q.a-.396)<.003&&Math.abs(q.r-q.l-.364)<.003)
    const boards=locations(batch,stop,/^union-D43-.*(?:local|express|suspended-name)$/)
    assert.ok(posts.length>10)
    assert.ok(boards.some(q=>q.key.endsWith('suspended-name')))
    for(const letter of ['D','F','N','Q'])assert.ok(boards.some(q=>q.key.includes('shared-'+letter)))
    for(const {d,width,key} of boards){
      assert.ok(posts.every(q=>d<q.a-width/2||d>q.z+width/2),key+' behind a roof support at '+(d-stop.d))
    }
  }
})

test('the Queensboro elevator plates and boarding markers stay clear of the edge legends',t=>{
  for(const dir of [-1,1]){
    const {batch,stop}=installed(t,'718','7',dir)
    const service=locations(batch,stop,/^union-718-.*-(local|express)$/)
    const directions=locations(batch,stop,/^outdoor-qbp-(lift|boarding-.*)$/)
    assert.ok(directions.length>=4&&service.length>=4)
    for(const q of directions)assert.ok(service.every(s=>Math.abs(s.d-q.d)>s.width/2))
  }
})

test('Lexington warnings hang between the posts on both moving edges',t=>{
  const {batch,stop,nyc}=installed(t,'635','6',1)
  const warnings=locations(batch,stop,/^nyc-moving-platform$/)
  const deck=nyc.decks.find(q=>!q.uptown)
  assert.ok(warnings.length>=2)
  for(const {d} of warnings){
    const index=(d-deck.d)/bay
    close(Math.abs(index-Math.round(index)),.5)
    assert.equal(warnings.filter(m=>Math.abs(m.d-d)<.01).length,2)
  }
})

test('service board ends remain visible past stair posts and elevator jambs on narrow islands',t=>{
  for(const [route,id,dir] of [['7','701',1],['B','D24',-1],['J','J27',1],['J','M11',1]]){
    const {batch}=installed(t,id,route,dir)
    const objects=batch.group.children.filter(m=>m.isInstancedMesh)
    const obstructions=objects.filter(m=>['column','steel'].includes(m.material.name))
    const service=new RegExp('^union-'+id+'-.*-(local|express)(-fit-[0-9]+)?$')
    const boards=objects.filter(m=>service.test(m.material.name))
    assert.ok(boards.length,id)
    const mat=new Matrix4()
    for(const board of boards)for(let i=0;i<board.count;i++){
      board.getMatrixAt(i,mat)
      const outward=new Vector3(0,0,1).transformDirection(mat)
      const eye=new Vector3().setFromMatrixPosition(mat).addScaledVector(outward,2.05)
      eye.y-=.785
      for(const x of [-.42,0,.42]){
        const line=new Vector3(x,0,0).applyMatrix4(mat).sub(eye)
        const ray=new Raycaster(eye,line.clone().normalize(),0,line.length()-.005)
        const hit=ray.intersectObjects(obstructions,false)[0]
        assert.ok(!hit,id+' board behind '+hit?.object.material.name+' at '+x)
      }
    }
  }
})
