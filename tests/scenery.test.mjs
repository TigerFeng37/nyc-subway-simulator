import assert from 'node:assert/strict'
import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {networkFrom,mix,smoothstep} from '../src/lines.ts'
import {Course,HAND} from '../src/course.ts'
import {Simulation} from '../src/simulation.ts'
import {exterior} from '../src/scene/exterior.ts'
import {Clearance} from '../src/scene/clearance.ts'
import {spans} from '../src/scene/bridges.ts'
import {gapAt} from '../src/scene/way.ts'
import {Batch,coord} from '../src/scene/geometry.ts'
const data=n=>readFileSync(new URL('../public/data/'+n,import.meta.url))
const net=networkFrom(JSON.parse(data('rail.json')))
const paths=JSON.parse(data('courses.json'))

test('right-hand running: the opposite track is on the left of travel',()=>{
  assert.equal(HAND,-1)
  for(const dir of [1,-1]){
    const c=new Course(net.L,dir,paths)
    for(const d of [300,c.length/2,c.length-300]){
      const p=c.frame(d),other=c.place(d,gapAt(c,d))
      // Left of travel is (dz,-dx) in x east, z south.
      const lateral=(other.x-p.x)*p.dz-(other.z-p.z)*p.dx
      assert.ok(lateral>3.5,dir+' at '+d+': '+lateral)
    }
    const st=c.stations[1]
    assert.equal(st.side,st.door*HAND)
    // The opposing course runs on the track the scene draws at +gap.
    const back=new Course(net.L,-dir,paths),q=c.frame(c.length/2)
    const nearest=[...Array(200)].map((_,i)=>back.frame(i*back.length/200)).sort((a,b)=>Math.hypot(a.x-q.x,a.z-q.z)-Math.hypot(b.x-q.x,b.z-q.z))[0]
    const lateral=(nearest.x-q.x)*q.dz-(nearest.z-q.z)*q.dx
    assert.ok(Math.abs(lateral-3.86)<1.5,'opposing track '+lateral)
  }
})

test('mirrored sweeps keep outward normals and coordinates match Course.place',()=>{
  const c=new Course(net.L,1,paths)
  const p=c.frame(500),a=coord(p,2,1),b=c.place(500,2,1)
  assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<1e-9)
  const kit={material:()=>({}),has:()=>true,ownSign(){},dropSign(){}}
  const batch=new Batch(c,kit)
  // A floor strip from scene-left to scene-right faces up after the mirror.
  batch.sweep('bed',480,520,[[-1,0],[1,0]],0xffffff,1,10)
  const mesh=batch.finish().group.children[0]
  const normals=mesh.geometry.getAttribute('normal')
  for(let i=0;i<normals.count;i++)assert.ok(normals.getY(i)>.99)
})

test('exterior lens clearance changes continuously through stations',t=>{
  for(const dir of [1,-1]){
    const line=net.G,c=new Course(line,dir,paths)
    const sim=new Simulation(c,{line,start:dir===1?3:line.stops.length-4,dir},'ride')
    const poses=[[0,0],[-.85,-.92],[1.1,-.97]]
    const last=poses.map(()=>null)
    let worst=0,heightStep=0
    while(!sim.results.length&&sim.elapsed<240){
      sim.step(1/60)
      const face=sim.stopped?sim.current.side:mix(sim.current.side,sim.target.side,smoothstep(.24,.76,sim.progress))
      poses.forEach(([pan,tilt],i)=>{
        const p=exterior(c,sim.position+c.halfTrain,face,pan,tilt,0)
        if(last[i]){
          worst=Math.max(worst,Math.abs(p.x-last[i].x))
          heightStep=Math.max(heightStep,Math.abs(p.height-last[i].height))
        }
        last[i]=p
      })
    }
    assert.ok(sim.results.length)
    t.diagnostic('dir '+dir+', maximum per frame in metres '+JSON.stringify({lateral:worst,height:heightStep}))
    assert.ok(worst<.1&&heightStep<.1)
  }
})

test('a building over a station stops above both train clearances',()=>{
  for(const dir of [-1,1]){
    const course=new Course(net['1'],dir,paths),mask=new Clearance(course)
    const st=course.stations[5],track=course.frame(st.d)
    const base=mask.floor(track.x,track.z,30,30,0)
    assert.ok(base>track.y+5.5)
    assert.equal(mask.floor(track.x+70000,track.z,30,30,0),-Infinity)
  }
})

test('no Tokyo truss bridges on New York lines',()=>{
  for(const code of ['A','7','SI'])for(const dir of [1,-1]){
    assert.equal(spans(new Course(net[code],dir,paths)).filter(s=>s.truss).length,0)
  }
})
