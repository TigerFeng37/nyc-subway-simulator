import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import {Raycaster,Vector3} from 'three'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'

const loader=new GLTFLoader()
const path=process.env.TRAIN_MODELS||'public/models/trains'

async function loadScene(series,variant){
  const b=readFileSync(resolve(path,series+'-'+variant+'.glb'))
  const {scene}=await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')
  return scene
}

// Connected components of a triangle mesh. Repeat on the coloured faces
// alone to find each individual bucket inside the same continuous shell.
function components(faces){
  const parent=new Map(),sets=new Map()
  function root(i){
    while(parent.has(i))i=parent.get(i)
    return i
  }
  for(const [a,b,c] of faces){
    const r=root(a)
    for(const i of [root(b),root(c)])if(i!==r)parent.set(i,r)
  }
  for(const face of faces){
    const r=root(face[0])
    if(!sets.has(r))sets.set(r,[])
    sets.get(r).push(face)
  }
  return [...sets.values()]
}

function seatBanks(scene){
  const {floor,width,length,variant}=scene.userData
  const gel=scene.getObjectByName('body').children.find(o=>o.material.name==='gel')
  const {index,attributes:{position:p,color:c}}=gel.geometry
  const start=-length/2+(variant==='cab'?1.4:0)
  // Weld across the glTF splits at colour changes and hard edges. Use
  // exact coordinates so even a small gap between inserts fails the test.
  const vertices=new Map(),points=[]
  for(let i=0;i<p.count;i++){
    const x=p.getX(i),y=p.getY(i)-floor,z=p.getZ(i)
    if(y<.33||y>.87||Math.abs(x)>width/2-.09||z<start)continue
    const key=[x,y,z].join('|')
    if(!vertices.has(key))vertices.set(key,{x,y,z})
    points[i]=vertices.get(key)
  }
  const faces=[]
  const warm=i=>c.getX(i)>.17&&c.getX(i)>2.5*c.getZ(i)
  for(let i=0;i<index.count;i+=3){
    const ids=[index.getX(i),index.getX(i+1),index.getX(i+2)]
    if(ids.every(i=>points[i]))faces.push([...ids.map(i=>points[i]),ids.every(warm)])
  }
  return components(faces).filter(bank=>bank.some(f=>f[3]))
}

const vertices=faces=>[...new Set(faces.flatMap(([a,b,c])=>[a,b,c]))]
const min=(ps,axis)=>Math.min(...ps.map(p=>p[axis]))
const max=(ps,axis)=>Math.max(...ps.map(p=>p[axis]))
const span=(ps,axis)=>max(ps,axis)-min(ps,axis)
const extreme=(ps,distance)=>{
  const limit=Math.max(...ps.map(distance))
  return ps.filter(p=>distance(p)>limit-.00001)
}

function checkBank(bank){
  const edges=new Map()
  for(const [a,b,c] of bank)for(const [u,v] of [[a,b],[b,c],[c,a]]){
    if(!edges.has(u))edges.set(u,new Set())
    assert.ok(!edges.get(u).has(v),'no overlapping faces')
    edges.get(u).add(v)
  }
  for(const [u,next] of edges)for(const v of next){
    assert.ok(edges.get(v)?.has(u),'closed fiberglass shell')
  }

  const buckets=components(bank.filter(f=>f[3]))
  const frame=vertices(bank.filter(f=>!f[3]))
  const [across,depth]=span(frame,'x')>span(frame,'z')?['x','z']:['z','x']
  const top=extreme(frame,p=>p.y)
  const distance=p=>Math.abs(p[depth]-top[0][depth])
  for(const edge of [top,extreme(frame,distance)]){
    assert.ok(span(edge,across)>=span(frame,across)-.00001,'square corners across the full bank')
  }
  for(const bucket of buckets){
    const ps=vertices(bucket)
    assert.ok(span(ps,'y')>.38&&span(ps,depth)>.40,'one continuous inset from lip to shoulder')
    for(const measure of [p=>p.y,distance]){
      const edge=extreme(ps,measure)
      const limit=measure(edge[0])
      for(const side of [min,max]){
        const end=side(ps,across)
        const radius=Math.abs(end-side(edge,across))
        assert.ok(radius>.010,'inset at the corner')
        // A point on a quarter circle sits closer to the original square
        // corner than a straight chamfer does, measured along both axes.
        assert.ok(ps.some(p=>{
          const x=Math.abs(p[across]-end),y=limit-measure(p)
          return x>.001&&y>.001&&x+y<.8*radius
        }),'rounded colour boundary')
      }
    }
  }
  return buckets.length
}

function checkArmrests(scene){
  const {floor,width,doors}=scene.userData,inner=width/2-.10
  scene.updateMatrixWorld(true)
  for(let i=1;i<doors.length;i++)for(const side of [-1,1])for(const facing of [-1,1]){
    const z=(doors[i-1]+doors[i])/2
    function sample(u,h,d=.061,down=false){
      const origin=new Vector3(side*(inner-d),floor+h,z+facing*u)
      const axis=down?new Vector3(0,-1,0):new Vector3(side,0,0)
      const hits=new Raycaster(origin,axis,.001,.120).intersectObject(scene)
      assert.equal(hits.length,1,'one continuous surface at '+origin.toArray())
      assert.equal(hits[0].object.material.name,'gel')
      return down?hits[0].point.y-floor:Math.abs(hits[0].point.x)-inner
    }
    // The pocket cuts through the lining. Its sloping far edge widens
    // toward the window and leaves a solid triangular cheek below.
    assert.ok(sample(.361,.697)>.010,'recess behind the wall plane')
    assert.ok(sample(.653,.665)<-.040&&sample(.653,.766)>-.010,'tapered sides')
    // Touch the ledge on both sides of the original wall plane.
    const lip=sample(.361,.695,.035,true),back=sample(.361,.695,-.006,true)
    assert.ok(lip>.61&&lip<.68&&Math.abs(lip-back)<.001,'level elbow rest')
  }
}

for(const series of ['R46','R62','R62A','R68','R68A'])for(const variant of ['cab','coach']){
  test(series+' '+variant+' rounded inserts share a continuous square carrier',async()=>{
    const scene=await loadScene(series,variant)
    const counts={}
    for(const n of seatBanks(scene).map(checkBank))counts[n]=(counts[n]||0)+1
    const cab=variant==='cab'
    if(series.startsWith('R62'))assert.deepEqual(counts,{3:cab?2:4,8:4})
    else if(series==='R46')assert.deepEqual(counts,cab?{2:14,3:14}:{2:12,3:14,5:2})
    else assert.deepEqual(counts,cab?{2:17,3:12}:{2:15,3:14})
  })
  if(!series.startsWith('R62'))test(series+' '+variant+' recessed armrests at all twelve window seats',async()=>{
    checkArmrests(await loadScene(series,variant))
  })
  if(series.startsWith('R68'))test(series+' '+variant+' stainless panels above the end seats',async()=>{
    const scene=await loadScene(series,variant)
    scene.updateMatrixWorld(true)
    const {length,floor}=scene.userData
    // The side rake fades out at the end wall. A twisted pocket face
    // exposes the cream lining between the steel ribs above the pair.
    for(const side of variant==='cab'?[1]:[-1,1]){
      for(const h of [1.10,1.33,1.53,1.77])for(const d of [.13,.22,.38,.53]){
        const eye=new Vector3(side*1.14,floor+h,side*(length/2-.220-d))
        const ray=new Raycaster(eye,new Vector3(side,0,0),.01,.33)
        assert.equal(ray.intersectObject(scene)[0]?.object.material.name,'steel',
          'panel at end '+side+', '+h+' m above floor, '+d+' m from wall')
      }
    }
  })
}
