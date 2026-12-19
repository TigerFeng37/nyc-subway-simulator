import test from 'node:test'
import assert from 'node:assert/strict'
import {Color,Matrix4,Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {trackOffsets} from '../src/union.ts'
import {tubeSections} from '../src/nyc-tubes.ts'
import {trackSection} from '../src/scene/way.ts'
import {proportions,runningLight} from '../src/scene/tunnels.ts'
import {archDepth,bay,drop,frameStyle,hangerPitch,hangerStart} from '../src/scene/nyc-cut-cover.ts'
import {tunnelFinish} from '../src/scene/nyc-tunnel-finish.ts'
import {portalView} from '../src/scene/nyc-bore.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'

// The six single bores at 13050 m use their own wall and lighting plan.
// Sample the ordinary IND construction after the Sixth Avenue fork.
const samples=[['6',21614],['R',17886],['A',13332],['R',23132],['Q',1298],['L',3115]]
const find=(b,name)=>b.group.children.filter(m=>m.material.name===name)
const ray=(b,from,to,meshes)=>{
  const eye=b.coord(...from),delta=b.coord(...to).sub(eye)
  const length=delta.length()
  return new Raycaster(eye,delta.normalize(),0,length).intersectObjects(meshes)
}

test('a bay has a raised centre, cables dip between hangers and fittings follow the physical division',()=>{
  assert.equal(bay,5*.3048)
  for(const n of [-28,0,99,14510]){
    assert.ok(Math.abs(archDepth(n*bay)-1)<1e-9)
    assert.ok(archDepth((n+.5)*bay)<1e-9)
    assert.ok(Math.abs(drop(n*hangerPitch+hangerStart))<1e-8)
    assert.ok(drop((n+.5)*hangerPitch+hangerStart)<-.4)
  }
  const irt=frameStyle('635'),bmt=frameStyle('R20'),ind=frameStyle('A24')
  assert.ok(irt.rise>bmt.rise&&bmt.rise>ind.rise)
  assert.ok(irt.web<bmt.web&&bmt.web<ind.web)
})

test('ordinary tunnel surfaces join across independently streamed batches',t=>{
  const kit=mockKit(t)
  for(const [id,d] of samples.slice(0,3)){
    const c=course(id,1),roof=proportions(c).roof
    const seam=Math.round(d/bay)*bay+.327
    const a=trackSection(c,kit,seam-5.5,seam),z=trackSection(c,kit,seam,seam+6)
    for(const key of ['liner','nyc-lining-wall','nyc-lining-invert']){
      const boundary=b=>{
        const m=find(b,key).find(o=>!o.isInstancedMesh)
        const {position,uv}=m.geometry.attributes
        const result=[]
        const tile=key==='liner'?2.86:tunnelFinish(kit,key.endsWith('wall')?'wall':'invert').tile
        for(let i=0;i<uv.count;i++)if(Math.abs(uv.getY(i)*tile-seam)<.003)
          result.push([...new Vector3().fromBufferAttribute(position,i).toArray(),uv.getX(i),uv.getY(i)])
        return result
      }
      const first=boundary(a)
      assert.ok(first.length>=2,id+' '+key)
      assert.deepEqual(first,boundary(z))
    }
    z.group.updateMatrixWorld(true)
    const centre=seam-.327+bay/2
    const hit=ray(z,[centre,0,roof-.4],[centre,0,roof+.1],find(z,'liner'))
    assert.ok(hit.length&&hit[0].distance>.37,id+' arch crown')
    a.dispose();z.dispose()
  }
})

test('running lights stay at the modelled lamps and both directions have a clear swept path',t=>{
  const kit=mockKit(t)
  for(const [route,forward] of samples)for(const dir of [1,-1]){
    const c=course(route,dir),d=dir===1?forward:c.length-forward
    const n=Math.round((d-1.25)/7.5),a=n*7.5+1.25
    const b=trackSection(c,kit,a-3,a+11)
    b.group.updateMatrixWorld(true)
    const solids=b.group.children.filter(m=>!m.material.transparent)
    for(const x of [-1.11,0,1.11])for(const y of [.55,2.4,3.47]){
      const contact=ray(b,[a-2.8,x,y],[a+10.8,x,y],solids)
      assert.equal(contact.length,0,route+' '+dir+' '+contact[0]?.object.material.name)
    }
    for(const i of [n,n+1]){
      const at=i*7.5+1.25,lamp=runningLight(c,at,i)
      const p=b.coord(at,lamp.x,lamp.y)
      let found=false
      for(const lenses of find(b,'lamp'))for(let j=0;j<lenses.count;j++){
        const matrix=new Matrix4(),color=new Color()
        lenses.getMatrixAt(j,matrix)
        lenses.getColorAt(j,color)
        if(p.distanceTo(new Vector3().setFromMatrixPosition(matrix))<.24&&color.getHex()===lamp.color)found=true
      }
      assert.ok(found,route+' '+dir+' missing lamp at '+at)
    }
    b.dispose()
  }
})

test('adjacent rails reach the visible portal and are omitted only behind the wall',t=>{
  const kit=mockKit(t)
  for(const route of ['R','6','Q','L'])for(const dir of [1,-1]){
    const c=course(route,dir)
    for(const p of tubeSections(c))for(const sign of [-1,1]){
      const seam=sign>0?p.from+portalView:p.to-portalView
      const b=trackSection(c,kit,seam-3,seam+3)
      b.group.updateMatrixWorld(true)
      const heads=find(b,'chrome')
      for(const step of [-1,1]){
        const d=seam+step*sign*1.3
        for(const x of trackOffsets(c,d)){
          const u=x+.7515
          const hits=ray(b,[d,u,.27],[d,u,-.07],heads)
          assert.equal(!!hits.length,x===0||step<0,p.key+' rail at '+x)
        }
      }
      b.dispose()
    }
  }
})

test('96 St and Hudson Yards keep both switch ends and the diamond clear of the twin bores',t=>{
  const kit=mockKit(t)
  for(const route of ['Q','7','7X'])for(const dir of [1,-1]){
    const c=course(route,dir),id=route==='Q'?'Q05':'726'
    const {st,k,crossings}=terminalPlan(c).ends.find(q=>q.id===id)
    const {a,z,single}=crossings.find(x=>(x.a-st.d)*k<0)
    assert.equal(single,false)
    const tube=tubeSections(c).find(p=>p.key.split('/').includes(id))
    const mouth=k<0?tube.from:tube.to
    const b=trackSection(c,kit,Math.min(a,mouth)-3,Math.max(z,mouth)+3)
    b.group.updateMatrixWorld(true)
    const solids=b.group.children.filter(m=>!m.material.transparent)
    const heads=find(b,'chrome')
    for(const d of [a+.25,(a+z)/2,z-.25]){
      const [x,y]=trackOffsets(c,d)
      if(id==='Q05')assert.equal(x-y,tube.gap,'the Q tracks remain parallel through the scissors')
      for(const h of [.45,2.46,3.47]){
        const hits=ray(b,[d,x,h],[d,y,h],solids)
        assert.equal(hits.length,0,route+' '+dir+' obstruction at '+d+' by '+hits[0]?.object.material.name)
      }
    }
    for(const d of [mouth-.1,mouth+.1]){
      const tracks=trackOffsets(c,d)
      assert.deepEqual(tracks,[0,-tube.gap])
      for(const x of tracks)for(const sign of [-1,1]){
        const u=x+sign*(c.line.train.gauge+.068)/2
        assert.ok(ray(b,[d,u,.45],[d,u,-.07],heads).length,route+' missing rail at '+d+' / '+u)
      }
    }
    b.dispose()
  }
})

test('weathering uses one retained mask per kit and releases it with the scene',t=>{
  const kit=mockKit(t),masks=new Set()
  for(const type of ['wall','iron','concrete','bench']){
    const finish=tunnelFinish(kit,type)
    const mat=kit.material(finish.key,true)
    const shader={vertexShader:'',fragmentShader:'',uniforms:{}}
    mat.onBeforeCompile(shader)
    masks.add(shader.uniforms.waterTraces.value)
    assert.equal(mat,kit.material(tunnelFinish(kit,type).key,true))
  }
  assert.equal(masks.size,1)
  const [mask]=masks
  assert.ok(mask.isDataTexture&&mask.image.data.some(x=>x>128))
  let released=0
  mask.addEventListener('dispose',()=>released++)
  kit.dispose()
  assert.equal(released,1)
})
