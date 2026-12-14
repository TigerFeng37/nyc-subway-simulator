import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Matrix4,Raycaster,Vector3} from 'three'
import {section} from '../src/union.ts'
import {callsByStation} from '../src/nyc-selection.ts'
import {serviceLevel,serviceRails,stackedTrack} from '../src/nyc-stacks.ts'
import {Batch} from '../src/scene/geometry.ts'
import {tunnel} from '../src/scene/tunnels.ts'
import {southLength} from '../src/scene/atlas-west-roof.ts'
import {stationLevels} from '../src/scene/atlas-levels.ts'
import {fixture,close} from './atlas-station.mjs'
import {local,position} from '../src/scene/hub-plan.ts'

function segment({batch,steps,stop,approach},a,z){
  const to=z.sub(a),length=to.length()
  const objects=[batch.group,steps.group]
  if(approach)objects.push(approach.group)
  const hit=new Raycaster(a,to.normalize(),0,length).intersectObjects(objects)[0]
  assert.ok(!hit,stop.nyc.id+' at '+hit?.distance.toFixed(3)+'m hit '+hit?.object.material.name)
}

function clear(data,p,q){
  if(!data.rays)return
  const eye=v=>data.batch.coord(v.d,v.x,data.f+v.height+1.614)
  try{segment(data,eye(p),eye(q))}catch(e){
    e.message+=' from '+(p.d-data.stop.d).toFixed(3)+' x='+p.x.toFixed(3)+' y='+p.height.toFixed(3)
    throw e
  }
}

function traverse(data,q){
  const {nyc,stop}=data
  const {dir,from,to,foot,o}=q
  const x=(o.l+o.r)*.5
  const start=foot-.672*dir
  const span=o.z-o.a+1.344
  const n=Math.ceil(span/(q.o.ramp?3.046:1.329))
  const delta=dir*span/n
  let p={d:start,x,height:from}
  for(let i=0;i<n;i++){
    const next=nyc.walk(p.d,p.x,delta,0,p.height)
    close(next.d,p.d+delta,'blocked at '+i+' of '+(foot-stop.d)+' x='+x+' level '+from+' → '+to)
    clear(data,p,next)
    p=next
  }
  close(p.height,to,'arrival')
  const back=nyc.walk(p.d,p.x,start-p.d,0,p.height)
  close(back.d,start,'return landing')
  close(back.height,from,'return floor')
  if(o.motor){
    const d=(o.a+o.z)/2
    const carried=nyc.walk(d,x,0,0,q.heightAt(d),.4)
    close(carried.d,d+.43*.4*o.ascent*o.motor,'moving tread')
  }
}

function rails(data){
  const {batch,stop,course}=data
  const {platform,track:{y}}=serviceLevel(course,stop)
  const points=[-120,-109,-100,-stop.half,-65,-12,18,72,stop.half,100,111,120]
  // In the three-level Lexington complex the secondary trains run on
  // their own alignment instead of following the main tunnel's grades.
  const remote=stop.nyc.id==='629'?[...data.nyc.times.state.lines.values()].find(
    q=>q.st.nyc.id==='629'&&q.st.nyc.level===platform.nyc.level):undefined
  for(const [st,h] of [[stop,0],[remote?.st??platform,y]]){
    const half=st.edge>1.5?1.482:1.318
    for(const rail of section(st).rails)for(const x of [-half,0,half]){
      const at=p=>remote&&st===remote.st?remote.batch.coord(st.d+p,rail+x,4.299):batch.coord(st.d+p,rail+x,4.299+h)
      for(let i=1;i<points.length;i++){
        try{segment(data,at(points[i-1]),at(points[i]))}catch(e){
          e.message+=' at '+[rail,x,h,points[i-1]]
          throw e
        }
      }
    }
  }
}

function board(data){
  const {course,stop,nyc}=data
  const {platform,track:{y}}=serviceLevel(course,stop)
  assert.ok(!stackedTrack(course,stop),'split by service, not direction')
  const edges=serviceRails(course,stop)
  const plan=section(platform)
  assert.equal(edges.length,plan.rails.length)
  for(const edge of edges){
    assert.equal(edge.d,stop.d)
    close(edge.y,y)
    assert.equal(edge.id,platform.nyc.id)
    const s=edge.side*(course.dir===edge.dir?1:-1)
    const x=edge.x+s*(stop.edge+.784)
    assert.ok(plan.decks.some(d=>d.left<x&&d.right>x),'rail without adjacent platform')
    const selection=nyc.choice(stop.d+36,x,y)
    assert.equal(selection?.where,'track')
    for(const route of edge.routes){
      assert.ok(callsByStation[edge.id].includes(route),edge.id+' '+route)
      assert.ok(selection.trains.some(q=>q.route===route&&q.dir===edge.dir),JSON.stringify([edge,selection]))
    }
    assert.equal(nyc.choice(stop.d+36,x,y*.5),undefined)
  }
}

function connection(data){
  const {plan,stop,course:{dir},nyc}=data
  const {track:{y}}=serviceLevel(data.course,stop)
  const north=-dir
  const x=plan.decks.map(q=>(q.left+q.right)/2)
  const d=m=>stop.d+m*north
  const lower=Math.min(y,0),upper=Math.max(y,0)
  function walk(a,b){
    const next=nyc.walk(a.d,a.x,b.d-a.d,b.x-a.x,a.height)
    close(next.d,b.d,'landing blocked at '+(a.d-stop.d))
    close(next.x,b.x,'crossover blocked at '+(a.d-stop.d))
    close(next.height,b.height,'wrong landing')
    clear(data,a,b)
    return next
  }
  if(stop.nyc.id==='626'){
    // No connection across Lexington Avenue on either floor.
    for(const h of [lower,upper]){
      const p=nyc.walk(d(4),x[0],0,x[1]-x[0],h)
      assert.ok(p.x>plan.decks[0].left&&p.x<plan.decks[0].right)
    }
  }else{
    // Both Eighth Avenue islands have separate north controls. At W 3 St
    // the two ramps meet in one common paid space above the running tracks.
    for(const u of x){
      const a={d:d(stop.half-1),height:upper,x:u}
      const p=walk(a,{...a,d:d(stop.half+5.452)})
      walk(p,a)
    }
    const entrance={d:d(-stop.half),height:upper,x:x[0]}
    const gate={d:d(-stop.half-southLength),height:upper+4.138,x:x[0]}
    const hall={...gate,d:gate.d-north*3.882}
    walk(entrance,gate)
    walk(gate,hall)
    walk(hall,{...hall,x:x[1]})
    walk({...hall,x:x[1]},{...gate,x:x[1]})
    walk({...gate,x:x[1]},{...entrance,x:x[1]})
    const foyer={d:d(-7.623),height:lower+4.35,x:x[0]}
    walk(foyer,{...foyer,x:x[1]})
  }
}

function addTunnel(data){
  const {stop,course}=data
  const batch=new Batch(course,data.batch.kit)
  for(const [start,end] of [[-151,-stop.half],[stop.half,151]]){
    tunnel(batch,stop.d+start,stop.d+end,false)
  }
  batch.finish()
  batch.group.updateMatrixWorld(true)
  data.approach=batch
}

function inspectFinish({batch,steps,stop}){
  // A concrete return underneath the top deck can conceal an inlay
  // half-way up the stairs. Include the slab on BOTH levels in the probe.
  const root=[batch.group,steps.group]
  const find=pattern=>{
    const faces=[]
    for(const g of root)g.traverse(m=>{if(m.material&&pattern.test(m.material.name))faces.push(m)})
    return faces
  }
  const id=stop.nyc.id
  const panels=id==='626'?find(/^atlas-626-inset-/):id==='629'?find(/^atlas-629-inlay-/):
    find(/^atlas-west4-paint-/)
  const count=panels.reduce((n,m)=>n+m.count,0)
  assert.equal(count,id==='626'?4:id==='629'?18:16)
  for(const m of panels)for(let i=0;i<m.count;i++){
    const world=new Matrix4()
    m.getMatrixAt(i,world)
    const n=new Vector3(0,0,1).transformDirection(world)
    const p=new Vector3().setFromMatrixPosition(world).addScaledVector(n,.193)
    // The transparent contact shadow on the floor is a lighting decal.
    const found=new Raycaster(p,n.negate(),0,.203).intersectObjects(root)
      .find(q=>q.object.material.name!=='shadow')
    assert.ok(found?.object===m,m.material.name+' behind '+found?.object.material.name)
  }
}

for(const [id,routes,floors,count] of [
  ['626',['4','6'],2,8],
  ['A32',['A','C'],4,22],['D20',['D','F'],4,22]
])test(id+' service floors, public landings, train clearances and both directions',t=>{
  for(const route of routes)for(const dir of [1,-1]){
    const data=fixture(t,id,route,dir)
    const levels=stationLevels(data.batch)
    assert.equal(levels?.floors.length,floors)
    assert.equal(levels.flights.length,count)
    board(data)
    // Sweep both carriageways once per physical level pair. Also run
    // movement, return trips and every edge on each route in both directions.
    data.rays=!!process.env.ATLAS_RAYS||dir===1&&route===routes[0]
    if(data.rays){
      inspectFinish(data)
      rails(data)
    }
    if(id==='A32'&&data.rays)addTunnel(data)
    connection(data)
    for(const q of levels.flights)traverse(data,q)
    data.approach?.dispose()
  }
})

// The individual IRT floors at 59 St are now connected to a live R11.
// The full stair sweep and links between all three rail levels are in
// nyc-sixtieth. Retain the same service-level, art and rail checks here.
test('629 local and express platforms match independent service floors',t=>{
  for(const route of ['4','6'])for(const dir of [1,-1]){
    const data=fixture(t,'629',route,dir),{state,view}=data.nyc.times
    for(const line of state.lines.values()){
      const p=local(state.main.axis,position(line.axis,line.st.d,line.axis.x))
      view(p.d,p.x,p.height)
    }
    assert.equal(state.lines.size,3)
    assert.ok([...state.lines.values()].every(line=>line.drawn))
    data.steps.group.updateMatrixWorld(true)
    board(data)
    if(process.env.ATLAS_RAYS||dir===1&&route==='4'){
      inspectFinish(data)
      rails(data)
    }
  }
})
