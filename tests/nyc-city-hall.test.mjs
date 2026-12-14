import {test} from 'node:test'
import {readFileSync} from 'node:fs'
import {GLTFLoader} from '../scripts/train/headless-load.mjs'
import {RollingStock} from '../src/train/stock.ts'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {Simulation} from '../src/simulation.ts'
import {hall} from '../src/nyc-city-hall.ts'
import {acousticFrame} from '../src/audio.ts'
import {canBoard,changeLine,cityHallSearch,cityHallTrip,departure,initialTrip,nycNetwork} from '../src/trip-planner.ts'
import {oppositeOffset,unionTracks} from '../src/union.ts'
import {cityVisibleFrom} from '../src/scene/hub-light.ts'
import {clear} from '../src/scene/city-hall-ceiling.ts'
import {glazingBars,halfLength} from '../src/scene/city-hall-ceiling-glass.ts'
import {oculusBars} from '../src/scene/city-hall-oculus-design.ts'
import {hallSun,sideWindows} from '../src/scene/city-hall-daylight.ts'
import {SolarClock} from '../src/scene/solar.ts'
import {CityHallVisibility} from '../src/scene/city-hall-visibility.ts'
import {stairHall,vaultAxis} from '../src/scene/city-hall-shapes.ts'
import {cityHallFixture,cityHallView,cityHallViewNames} from '../src/scene/city-hall-views.ts'
import {Station} from '../src/scene/station.ts'
import {mockKit} from './nyc-render-helpers.mjs'

function trip(route='6',stock='R62A'){
  const plan=initialTrip(nycNetwork(),'?line='+route+'&stock='+stock+'&station=640&loop=1')
  const c=new Course(plan.line,plan.dir,unionTracks(plan.line))
  return {c,plan,l:c.cityHall}
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
const xyz=p=>new T.Vector3(p.x,p.y,p.z)

test('Old City Hall is an explicit extra ride, never a scheduled stop or a 4/5 detour',()=>{
  const net=nycNetwork()
  for(const key of ['6','6X']){
    const line=net['NYC'+key],last=line.stops.length-1
    assert.equal(line.stops[last].code,'640')
    assert.equal(canBoard(line,last,1),false)
    assert.equal(departure(line,last,1).dir,-1)
    assert.equal(initialTrip(net,'?line='+key+'&station=640').dir,-1)
    assert.deepEqual(cityHallTrip(line),{line,dir:1,start:last,cityHall:true})
    assert.equal(initialTrip(net,'?line='+key+'&station=639&loop=1').cityHall,undefined)
    const c=new Course(line,-1,unionTracks(line))
    const up=new Simulation(c,departure(line,last,-1),'ride')
    assert.equal(up.rideCityHall(),false)
    assert.equal(up.target.stop.code,'639')
  }
  for(const service of ['4','5','R']){
    const plan=initialTrip(net,'?line='+service+'&station=640&loop=1')
    assert.equal(plan.cityHall,undefined)
    assert.throws(()=>cityHallTrip(plan.line),RangeError)
    assert.equal(new Course(plan.line,1,unionTracks(plan.line)).cityHall,undefined)
  }
})

test('the closed station can be found without displacing the regular City Hall search',()=>{
  const net=nycNetwork(),plan=cityHallTrip(net.NYC6)
  for(const q of ['Old City Hall','OLD CITY HALL STATION','City Hall loop','6 loop','Loop'])
    assert.equal(cityHallSearch(q),'first')
  assert.equal(cityHallSearch('City Hall'),'also')
  assert.equal(cityHallSearch('Brooklyn Bridge'),false)
  assert.deepEqual(changeLine(plan,net.NYC6X),cityHallTrip(net.NYC6X))
  assert.equal(changeLine(plan,net.NYC4).cityHall,undefined)
})

test('the 240 ft measurement is along the outer edge, with clearances for both ten-car trains',()=>{
  for(const stock of ['R62A','R142']){
    const {c,l}=trip('6',stock)
    const edge=d=>c.place(d,hall.edge,1.097)
    let previous=edge(l.start),length=0
    for(let j=1;j<=600;j++){
      const d=l.start+(l.finish-l.start)*j/600,p=edge(d)
      length+=dist(p,previous)
      previous=p
      assert.ok(Math.abs(c.grade(d))<1e-7)
      assert.ok(c.curvature(d)>0)
    }
    assert.ok(Math.abs(length/.3048-240)<.001)
    assert.ok(l.finish-l.start<length)
    const half=c.lengthOfCar/2
    const centre=c.carCentres((l.start+l.finish)/2)
    assert.ok(centre[0]-half>l.finish&&centre.at(-1)+half<l.start)
    for(let d=l.start-half;d<=l.finish+half;d+=.37){
      const body=c.coach(d)
      for(let j=-12;j<=12;j++){
        const z=j*half/12
        if(d-z<l.start||d-z>l.finish)continue
        assert.ok(c.bodyEdge(d,z,1,body)<hall.edge-.08,stock+' hits coping')
        assert.ok(c.bodyEdge(d,z,-1,body)<2.17,stock+' hits conduit')
      }
    }
  }
})

test('one continuous descending loop returns under the express tracks to the actual uptown rail',()=>{
  const {c,l}=trip()
  assert.equal(cityVisibleFrom(c,l.station.d),false)
  assert.ok(dist(c.frame(l.edge),l.frame(l.edge))<.001)
  const far=c.place(l.station.d,oppositeOffset(c,l.station.d)),end=c.frame(l.arrival)
  assert.ok(dist(end,far)<1e-4)
  assert.ok(end.dx*far.dx+end.dz*far.dz<-.99999)
  assert.ok(c.frame(l.edge+300).y<c.frame(l.edge).y-5.3)
  let previous=c.frame(l.edge)
  for(let d=l.edge+.25;d<l.arrival+c.halfTrain+30;d+=.25){
    const p=c.frame(d)
    assert.ok(Math.abs(dist(p,previous)-.25)<.003,'chainage discontinuity at '+d)
    assert.ok(previous.dx*p.dx+previous.dz*p.dz>.99997)
    assert.ok(Math.abs(c.grade(d))<.05&&c.tunnel(d))
    previous=p
  }
  const line=l.mapPath(),start=line[0],finish=line.at(-1)
  assert.equal(start[2],l.station.d)
  assert.equal(finish[2],l.arrival)
  assert.ok(Math.hypot(finish[0]-start[0],finish[1]-start[1])<.02)
  assert.ok(line.every(([x,y,d],i)=>Number.isFinite(x+y+d)&&(!i||line[i-1][2]<d)))
})

for(const [route,stock] of [['6','R62A'],['6X','R142']]){
  test(route+' retains its downtown consist and runs through the chamber with doors locked',()=>{
    const {c,plan,l}=trip(route,stock)
    const s=new Simulation(c,departure(plan.line,plan.start-1,1),'ride')
    assert.equal(s.rideCityHall(),false)
    s.step(150)
    assert.equal(s.phase,'end')
    assert.equal(s.current,l.station)
    const time=s.elapsed,calls=c.stations.length
    assert.ok(s.canRideCityHall&&s.rideCityHall())
    assert.equal(s.elapsed,time)
    assert.equal(s.position,l.station.d)
    assert.equal(s.rideCityHall(),false)
    assert.equal(s.course.line.train.series,stock)
    assert.equal(s.followEnabled,false)
    assert.equal(s.calls.length,3)
    assert.equal(c.stations.length,calls)
    assert.deepEqual(s.calls.map(st=>st.stop.code),['639','640','640'])
    const events=[]
    s.events=e=>events.push([e,s.position])
    let seconds=0
    for(let i=0;i<1750&&s.phase!=='end';i++){
      s.step(.1)
      assert.equal(s.sceneryPosition,l.station.d)
      if(s.position+c.halfTrain<l.start||s.position-c.halfTrain>l.finish)continue
      seconds+=.1
      assert.equal(s.phase,'driving')
      assert.ok(s.speed>3&&s.velocity<=16)
      assert.equal(s.doors,0)
      assert.equal(s.approaching,false)
    }
    assert.ok(seconds>50&&seconds<60)
    assert.deepEqual(events.map(([e])=>e),['close','lock','depart','approach','arrival','unlock','opened'])
    assert.ok(events.slice(3).every(([,d])=>d>l.finish+c.halfTrain))
    assert.equal(s.phase,'end')
    assert.equal(s.position,l.arrival)
    assert.equal(s.current.nyc.uptown,true)
    assert.equal(s.canRideCityHall,false)
    assert.equal(s.results.length,2)
    assert.equal(s.left,1)
    assert.equal(s.right,0)
  })
}

test('a driver cannot open the doors or recover to a stop at the disused platform',()=>{
  const {c,plan,l}=trip()
  const s=new Simulation(c,plan,'drive')
  s.useDoor();s.step(4);s.setNotch(1)
  assert.equal(s.phase,'driving')
  s.position=l.bay(hall.stairs)
  s.speed=0
  s.useDoor();s.recover()
  assert.equal(s.phase,'driving')
  assert.equal(s.doors,0)
  const audio=acousticFrame(s,'window',false,1,1,4,Infinity,{ear:s.position})
  assert.equal(audio.station,1)
  assert.equal(audio.tunnel,1)
  assert.equal(audio.side,1)
  assert.equal(audio.approaching,false)
  s.switchMode();s.step(120)
  assert.equal(s.phase,'end')
  assert.equal(s.current.d,l.arrival)
})

test('daylight through the glass follows the solar clock and leaves only diffuse light at night',()=>{
  for(const season of ['2026-06-21','2026-12-21']){
    const now=Date.parse(season+'T17:00:00Z')
    const sample=mode=>hallSun(new SolarClock().sample(mode,0,now))
    const day=sample('day'),night=sample('night'),gold=sample('golden')
    assert.ok(day.shaft>.6&&gold.shaft<day.shaft*.2&&night.shaft===0)
    assert.ok(day.wash===1&&night.wash>0&&night.wash<.2)
    assert.ok(Math.abs(day.x)<.01&&day.z>0&&Number.isFinite(gold.x+gold.z))
  }
})

test('the daylight openings follow the side and door glass of each cab and trailer',async()=>{
  const loader=new GLTFLoader()
  for(const series of ['R62A','R142']){
    const {c}=trip('6',series)
    const load=async role=>{
      const b=readFileSync(new URL('../public/models/trains/'+series+'-'+role+'.glb',import.meta.url))
      return (await loader.parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.length),'')).scene
    }
    const stock=new RollingStock(c.line.train,await load('cab'),await load('coach'),new T.Texture(),new T.Texture())
    try{
      for(const car of [stock.cab,stock.coach]){
        const windows=sideWindows(car)
        for(const side of [-1,1]){
          const row=windows.filter(q=>q.x*side>0)
          const main=row.filter(q=>q.w>.6)
          assert.equal(row.length,series==='R62A'?10:9)
          assert.equal(row.filter(q=>q.w<.21).length,6)
          assert.ok(row.every(q=>Math.abs(q.y-2.48)<.05))
          // Only the coach of the R142 has offset rows on opposite sides.
          const centre=series==='R62A'?.0127:car===stock.cab?.43:side*.43
          assert.equal(main.length,2)
          assert.ok(Math.abs((main[0].z+main[1].z)/2-centre)<.001)
        }
      }
    }finally{stock.dispose()}
  }
})

test('the raised leadwork on the dome and the curved lights has no floating ends',()=>{
  for(const [bars,scale] of [[oculusBars,1],[glazingBars(),clear/halfLength]]){
    const point=([x,y])=>new T.Vector3(scale*x,scale*y,0)
    const lines=bars.flatMap(b=>b.points.slice(1).map((p,i)=>({
      bar:b,line:new T.Line3(point(b.points[i]),point(p))
    })))
    const closest=new T.Vector3()
    for(const bar of bars){
      assert.ok(bar.points.length>1&&bar.width>0)
      const endpoints=[point(bar.points[0]),point(bar.points.at(-1))]
      if(bar.closed){
        assert.ok(endpoints[0].distanceTo(endpoints[1])<1e-6)
      }else for(const p of endpoints){
        assert.ok(lines.some(({bar:other,line})=>other!==bar&&
          line.closestPointToPoint(p,true,closest).distanceTo(p)<=other.width/2),
          'unsupported lead at '+p.toArray())
      }
    }
  }
})

test('observer presets keep the glass, ceiling and plaques accessible throughout the ride',()=>{
  const {l}=trip(),n=cityHallViewNames.length
  assert.equal(new Set(cityHallViewNames).size,n)
  for(const key of ['Glass dome','Platform skylights','Leaded glass detail','Skylight shadows','Bronze tablets']){
    const i=cityHallViewNames.indexOf(key)
    assert.ok(i>=0)
    for(const j of [i,i+n,i-n])assert.equal(cityHallView(l,j).name,key)
  }
  const dome=cityHallView(l,cityHallViewNames.indexOf('Glass dome'))
  assert.equal(dome.tilt,Math.PI/2)
  assert.equal(dome.x,stairHall.centre)
  assert.equal(dome.d,l.bay(hall.stairs))
})

test('the physical platform is 240 ft long, and the observer cameras see the tablets, dome and sealed glass',t=>{
  const {c,l}=trip(),kit=mockKit(t)
  const scene=new T.Scene()
  const station=new Station(c,kit,l.station,nycNetwork(),scene,{initTexture(){}})
  station.prepare(true)
  const parts=station.cityHall
  assert.ok(parts.approach.group.children.length&&parts.returning.group.children.length)
  assert.ok(!kit.has('loop-640-oculus')&&!kit.has('loop-640-glass'))
  assert.equal(parts.chamber.group.parent,null)
  station.openCityHall()
  station.openCityHall()
  scene.updateMatrixWorld(true)
  const meshes=[...parts.chamber.group.children,...parts.stair.group.children]
  const named=name=>meshes.filter(q=>q.material.name==='loop-640-'+name)
  const strip=named('edge')[0].geometry.getAttribute('position')
  const v=i=>new T.Vector3().fromBufferAttribute(strip,i)
  let length=0
  for(let i=2;i<strip.count/2;i+=2)length+=v(i).distanceTo(v(i-2))
  assert.ok(Math.abs(length/.3048-240)<.01)
  for(const [key,n] of [['vault',12],['glass',3],['name',3],['oculus',1]])
    assert.equal(named(key).reduce((sum,o)=>sum+o.count,0),n)
  const stair=l.bay(hall.stairs)
  const crown=named('oculus')[0].geometry
  crown.computeBoundingBox()
  assert.ok(crown.boundingBox.max.y-crown.boundingBox.min.y>.04)
  const domeLight=cityHallFixture(l,stair,0,true)
  assert.equal(domeLight.x,stairHall.centre)
  assert.ok(domeLight.y>stairHall.sill+stairHall.dome&&domeLight.power>0)
  assert.ok(parts.stair.group.children.some(q=>q.material.name==='lamp'&&q.count===8))
  assert.equal(meshes.filter(q=>q.name==='Old City Hall • raised lettering').length,3)
  // Inspect the physical stems, including their actual world transforms.
  // The warm lights must travel between those same mounts, skipping glass.
  const pendants=named('brass').find(m=>m.count===12)
  assert.ok(pendants)
  const mounts=[]
  const matrix=new T.Matrix4()
  for(let i=0;i<pendants.count;i++){
    pendants.getMatrixAt(i,matrix)
    mounts.push(new T.Vector3().setFromMatrixPosition(matrix))
  }
  assert.deepEqual(hall.glass,[3,7,11])
  for(let i=0;i<hall.bays;i++){
    const pos=l.bay(i),glazed=hall.glass.includes(i)
    const mount=c.place(pos,vaultAxis,4.52)
    assert.equal(mounts.some(p=>dist(p,mount)<.003),!glazed)
    const emitters=[0,1].map(slot=>cityHallFixture(l,pos,slot)).filter(q=>q.power>0)
    const expected=glazed?[l.bay(i-1),l.bay(i+1)]:[pos]
    assert.deepEqual(emitters.map(e=>e.d),expected)
    for(const light of emitters)
      assert.ok(mounts.some(p=>dist(p,c.place(light.d,light.x,4.52))<.003))
  }
  const look=(i,target)=>{
    const shot=cityHallView(l,i)
    const origin=xyz(c.place(shot.d,shot.x,shot.y))
    const dir=xyz(target).sub(origin).normalize()
    const hits=new T.Raycaster(origin,dir,0,24).intersectObjects(meshes)
    return hits.find(({object})=>!object.material.transparent)?.object.material.name
  }
  assert.equal(look(2,c.place(stair,5.89,4.1)),'loop-640-name')
  assert.equal(look(4,c.place(stair,12.805,7.1)),'loop-640-oculus')
  assert.equal(look(6,c.place(stair,-2.47,3.06)),'loop-640-bronze-1')
  assert.equal(look(7,c.place(l.bay(hall.glass[2]),6.14,3.37)),'loop-640-name')
  for(const i of hall.glass){
    const pos=l.bay(i)
    const light=cityHallFixture(l,pos,2)
    assert.ok(light.d===pos&&light.power>0&&light.y>6.37)
    const ray=new T.Raycaster(xyz(c.place(pos,light.x,2.5)),new T.Vector3(0,1,0))
    const glass=ray.intersectObjects(named('glass'))[0]
    assert.ok(glass&&glass.distance<light.y-2.5)
  }
  // A dome-only draw drops the chamber. Even if a render is aborted,
  // the uncut geometry must be available for photos and reflections.
  const visibility=new CityHallVisibility(l,parts)
  const camera=new T.PerspectiveCamera(71,1,.03,200)
  camera.position.copy(xyz(c.place(stair,stairHall.centre,4.24)))
  camera.rotation.x=Math.PI/2
  assert.throws(()=>visibility.render(camera,stair,true,()=>{
    assert.ok(parts.stair.group.visible)
    assert.ok(!parts.chamber.group.visible&&!parts.approach.group.visible&&!parts.returning.group.visible)
    throw Error('interrupted draw')
  }),/interrupted draw/)
  for(const part of Object.values(parts))assert.ok(part.group.visible)
  const vault=named('vault')[0]
  const before=vault.instanceMatrix.array.slice()
  camera.position.copy(xyz(c.place(stair,0,2.5)))
  camera.lookAt(xyz(c.place(l.bay(8),4,6)))
  visibility.render(camera,stair,false,()=>assert.ok(vault.count>0&&vault.count<12))
  assert.equal(vault.count,12)
  assert.deepEqual(vault.instanceMatrix.array,before)
  station.dispose()
  for(const key of ['glass','vault','glow','oculus','bronze-1','name','edge'])
    assert.equal(kit.has('loop-640-'+key),false)
})
