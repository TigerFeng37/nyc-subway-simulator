import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3,Color,Scene,ShaderMaterial,Matrix4} from 'three'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {fixture} from './atlas-station.mjs'
import {closedSections} from '../src/scene/nyc-remnants.ts'
import {section,trackOffsets,oppositeOffset} from '../src/union.ts'
import {junctionPlan,branchLevel} from '../src/nyc-junctions.ts'
import {crossovers} from '../src/nyc-crossovers.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {disused,atSite,alongSite,platformSide,ruinAt,bergenLevel,passingView} from '../src/nyc-disused.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {openingAt,provisions,rampHeight,widening} from '../src/nyc-provisions.ts'
import {proportions,trackSection} from '../src/scene/way.ts'
import {runningLight} from '../src/scene/tunnels.ts'
import {crossoverSpace} from '../src/nyc-unlaid.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {ayAnchor,ayToe,oldSpur,canarsieU} from '../src/nyc-canarsie-yard.ts'
import {ayAlignments,canarsieGrid} from '../src/scene/canarsie-yard.ts'
import {coord} from '../src/scene/geometry.ts'
import {neckBegin,neckEnd,neckProfile} from '../src/nyc-brighton-spur.ts'
import {manor,ozone,abandonedEnds,abandonedRoad} from '../src/nyc-queens-branch.ts'
import {rockaway} from '../src/nyc-rockaway-junction.ts'
import {ozoneFrame} from '../src/scene/ozone-branch.ts'
import {manorFrame} from '../src/scene/brooklyn-manor.ts'
import {streetHeight} from '../src/nyc-land.ts'
import {NYCWaters} from '../src/scene/nyc-bridge-water.ts'
import {lipDistance,platformDepth} from '../src/scene/disused-platforms.ts'
import {routes} from '../src/nyc-services.ts'
import {tubeSections} from '../src/nyc-tubes.ts'
import {initialTrip,nycNetwork} from '../src/trip-planner.ts'
import {readFileSync} from 'node:fs'

const close=(x,y,delta=.002)=>assert.ok(Math.abs(x-y)<delta,x+' vs '+y)
const relic=(c,kind)=>disused(c).sites.find(p=>p.kind===kind)
const overlap=(p,q)=>Math.min(p.z,q.z)-Math.max(p.a,q.a)>.002
const inService={
  '91st':'1 2 3','18th':'4 5 6 6X',worth:'4 5 6 6X',bleecker:'4 5 6 6X',
  bridge:'4 5',bergen:'FX',myrtle:'B D N Q',dekalb:'B D N Q R'
}
test('every ride in the guide opens a served stop in the intended direction',()=>{
  const guide=readFileSync(new URL('../docs/nyc-stations/Disused-Infrastructure.md',import.meta.url),'utf8')
  const net=nycNetwork(),rides=[...guide.matchAll(/http:\/\/127\.0\.0\.1:5287\/(\?[^)]+)/g)]
  assert.ok(rides.length>=8)
  for(const [,query] of rides){
    const p=initialTrip(net,query),params=new URLSearchParams(query)
    assert.equal(p.line.code,'NYC'+params.get('line'),query)
    assert.equal(p.line.stops[p.start].code,params.get('station'),query)
    assert.equal(p.dir,Number(params.get('dir')||1),query)
  }
})

test('the optional window view follows the rider past the last closed edge',()=>{
  for(const [kind,list] of Object.entries(inService))for(const r of list.split(' '))for(const dir of [1,-1]){
    const c=course(r,dir),site=relic(c,kind)
    const side=kind==='bleecker'||kind==='myrtle'?-dir:kind==='dekalb'&&['B','Q'].includes(r)?-1:1
    assert.equal(passingView(c,site.a-88),undefined)
    const tip=kind==='worth'&&dir<0?site.a+67:site.z
    for(const d of [site.a-44,site.a+.03,tip-.01]){
      const view=passingView(c,d)
      assert.equal(view.kind,kind)
      assert.equal(view.side,side)
      assert.ok(view.subject.length>2)
      assert.ok(platformSide(site,side,alongSite(site,Math.max(site.a,d))))
    }
    assert.equal(passingView(c,tip),undefined)
  }
})

test('station views of closed stairs and Myrtle upper stay on the active side of the barriers',t=>{
  for(const [id,lines] of [['M11','JMZ'],['B12','D'],['R24','RW']])for(const r of lines)for(const dir of [1,-1]){
    const {course:c,stop,nyc,batch,f}=fixture(t,id,r,dir)
    const views=lookouts(c,stop),deck=nyc.decks[0]
    assert.equal(views.length,id==='M11'?3:2)
    for(const view of views){
      const {offset,x,bearing,tilt}=view,d=stop.d+offset,label=id+' '+r+' '+dir+' '+view.name
      assert.ok(d>deck.a&&d<deck.z&&x>deck.left+.4&&x<deck.right-.4,label)
      for(const v of [...nyc.blocks,...nyc.openings])
        assert.ok(d<=v.a-.25||d>=v.z+.25||x<=v.l-.25||x>=v.r+.25,label+' in obstacle')
      const p=nyc.walk(d,x,.012,0)
      close(p.d,d+.012)
      close(p.height,0)
      const a=bearing*Math.PI/180,h=tilt*Math.PI/180
      const direction=new Vector3(Math.sin(a)*Math.cos(h),Math.sin(h),-Math.cos(a)*Math.cos(h))
      const hits=new Raycaster(batch.coord(d,x,f+1.612),direction,0,.5).intersectObject(batch.group)
      assert.equal(hits.length,0,label+' '+hits[0]?.object.material.name)
    }
  }
})

test('Montrose has one infilled roof panel on the citybound side, clipped around the stairs',t=>{
  const up=new Vector3(0,1,0)
  for(const dir of [1,-1]){
    const {batch,nyc,stop}=fixture(t,'L13','L',dir)
    const cement=batch.group.children.filter(o=>o.material.name==='cement')
    for(const deck of nyc.decks){
      const x=(deck.left+deck.right)/2,d=stop.d-dir*14.6
      const ray=new Raycaster(batch.coord(d,x,nyc.y-.254),up,0,.27)
      const hit=ray.intersectObjects(cement)
      assert.ok(hit.length)
      if(deck.uptown)close(hit[0].distance,.1095)
      else assert.ok(Math.abs(hit[0].distance-.1095)>.009)
    }
    for(const hole of nyc.openings){
      const d=(hole.a+hole.z)/2,x=(hole.l+hole.r)/2
      const ray=new Raycaster(batch.coord(d,x,nyc.y-.481),up,0,.489)
      assert.equal(ray.intersectObjects(cement).length,0)
    }
  }
})

test('closed stations are visible between active platforms, never calls or crossovers',()=>{
  for(const dir of [1,-1]){
    const seen={}
    for(const r of routes){
      const c=course(r,dir),active=c.scenery.map(section)
      for(const p of disused(c).sites){
        const id=r+' '+p.kind
        ;(seen[p.kind]??=[]).push(r)
        assert.ok(!active.some(q=>overlap(p,q)),id)
        assert.ok(!crossovers(c).some(q=>overlap(p,q)),id)
        assert.ok(!junctionPlan(c).arms.some(q=>overlap(p,q)),id)
        for(const u of [.01,p.length*.5,p.length-.01]){
          const d=atSite(p,u)
          close(alongSite(p,d),u)
          assert.equal(ruinAt(c,d),p,id)
          assert.ok(c.tunnel(d)&&c.stations.every(st=>Math.abs(st.d-d)>=st.half-.001),id)
        }
      }
    }
    for(const [kind,group] of Object.entries(inService)){
      assert.deepEqual(seen[kind]?.sort(),group.split(' '),dir+' '+kind)
    }
  }
})
test('asymmetric works keep their geographical side on the return trip',()=>{
  for(const dir of [1,-1]){
    const c=course('6',dir)
    const p=relic(c,'worth')
    close(p.length,510*.3048)
    const bridge=c.scenery.find(s=>s.nyc.id==='640')
    close(Math.abs(atSite(p,p.length)-bridge.d)-bridge.half,400*.3048)
    assert.equal(platformSide(p,dir,11),true)
    assert.equal(platformSide(p,-dir,11),false)
    assert.equal(platformSide(p,-dir,115),true)
    assert.ok(platformDepth(p,dir,149)>platformDepth(p,dir,101)+2.1)
    for(const old of [relic(c,'bleecker'),relic(course('Q',dir),'myrtle')]){
      assert.equal(platformSide(old,-dir,30),true)
      assert.equal(platformSide(old,dir,30),false)
    }
    for(const r of ['1','2','3']){
      const west=course(r,dir),center=disused(west).crest
      for(const n of [-168,-50,-28,0,28,50,168]){
        const d=center+n,local=railElevation(west,d,0),express=railElevation(west,d,1)
        close(r==='1'?local:express,0)
        if(Math.abs(n)<=28)close(local-express,.686)
        if(Math.abs(n)===168)close(local-express,0)
      }
    }
  }
})
test('Bergen express dive has two continuous running tracks, with locals above',()=>{
  for(const dir of [1,-1]){
    const c=course('FX',dir),p=relic(c,'bergen')
    const {carroll}=disused(c)
    for(const u of [1,51,137,p.length-1]){
      const d=atSite(p,u)
      assert.deepEqual(trackOffsets(c,d),[0,-3.86])
      close(oppositeOffset(c,d),-3.86)
      close(c.track.railLevel(d),-5.4)
    }
    const ramps=junctionPlan(c).arms.filter(a=>a.key==='A41/F21')
    assert.equal(ramps.length,4)
    for(const q of ramps){
      assert.equal(q.kind,'upper')
      for(let d=q.a;d<=q.z;d+=.61){
        close(branchLevel(q,d),-bergenLevel((d-carroll)*dir))
        close(oppositeOffset(c,d),-3.86)
      }
    }
    for(const r of ['F','G']){
      const local=course(r,dir)
      assert.ok(local.stations.some(s=>s.nyc.id==='F20'))
      assert.equal(relic(local,'bergen'),undefined)
    }
  }
})

function geometry(b){
  b.group.updateMatrixWorld(true)
  for(const m of b.group.children){
    for(const attr of [m.instanceMatrix,m.instanceColor,...Object.values(m.geometry.attributes)])
      if(attr)assert.ok(attr.array.every(Number.isFinite),m.material.name)
  }
  return b.group.children.filter(m=>!m.isInstancedMesh&&!m.material.transparent)
}
function across(b,list,d,x,y,s){
  const src=b.coord(d,x,y)
  const axis=b.coord(d,x+s,y).sub(src).normalize()
  return new Raycaster(src,axis,0,15).intersectObjects(list)
}
function railContact(b,list,d,x,y,finish='chrome'){
  for(const k of [-1,1]){
    const start=b.coord(d,x+k*(b.course.line.train.gauge+.068)/2,y+.38)
    const hits=new Raycaster(start,new Vector3(0,-1,0),0,.47).intersectObjects(list)
    assert.ok(hits.some(h=>h.object.material.name===finish),b.course.line.code+' rail at '+d)
  }
}

test('closed platforms cut the running wall, retaining the lip, ceramic bay and track clearances',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1])for(const [route,kind,u] of [
    ['6','18th',24.18],['6','worth',37.35],['5','worth',138.7],['1','91st',47.92],
    ['2','91st',30],['6X','bleecker',19.2],['FX','bergen',119.8],['Q','myrtle',32.27]
  ]){
    const c=course(route,dir),p=relic(c,kind),d=atSite(p,u),b=trackSection(c,kit,d-2.3,d+2.3)
    const list=geometry(b),axes=trackOffsets(c,d)
    const key='disused-'+kind
    for(const s of [-1,1]){
      const x=axes.at(s>0?0:-1),y=railElevation(c,d,0)
      railContact(b,list,d,x,y)
      const hits=across(b,list,d,x,y+2.36,s)
      const lip=across(b,list,d,x,y+.56,s)
      if(platformSide(p,s,u)){
        assert.equal(hits[0].object.material.name,key,kind+' '+s)
        close(hits[0].distance,lipDistance(p)+platformDepth(p,s,u),.029)
        close(lip[0].distance,lipDistance(p)+.09,.016)
      }else{
        assert.equal(hits.some(h=>h.object.material.name===key),false)
        assert.ok(hits[0].distance>2.2&&hits[0].distance<3)
      }
    }
    assert.ok(kit.has(key))
    b.dispose()
    assert.ok(!kit.has(key))
  }
})

test('the 228 apertures and their rear images stream exactly once, including across chunk seams',t=>{
  const kit=mockKit(t)
  const c=course('Q',-1),p=relic(c,'myrtle'),key='myrtle-motion'
  let leaves=0,pictures=0
  const chunks=[]
  for(let a=p.a;a<p.z;a+=37.635){
    const b=trackSection(c,kit,a,Math.min(p.z,a+37.635))
    const film=geometry(b).find(mesh=>mesh.material.name===key)
    if(!film){b.dispose();continue}
    chunks.push(b)
    const uv=film.geometry.attributes.uv
    for(let j=0;j<uv.count;j+=4){
      if(uv.getY(j)>1.5){
        const w=(uv.getX(j)-uv.getX(j+2))*.381
        close(w,(.381-.0127)/2,.00001)
        leaves++
      }else pictures++
    }
  }
  assert.equal(leaves,456)
  assert.equal(pictures,228)
  assert.ok(chunks.length>=3)
  for(const chunk of chunks){
    assert.ok(kit.has(key))
    chunk.dispose()
  }
  assert.ok(!kit.has(key)&&!kit.has('disused-myrtle'))
})

test('blind trackways diverge from the outer wall without entering a station or river tube',()=>{
  const types=new Set()
  for(const r of routes)for(const dir of [1,-1]){
    const c=course(r,dir),{openings,cuts}=provisions(c)
    const active=[...c.scenery.map(section),...disused(c).sites,...tubeSections(c).map(({from:a,to:z})=>({a,z}))]
    for(const p of openings){
      const id=[r,dir,p.work].join(' ')
      types.add(p.work)
      assert.ok(!active.some(q=>overlap(p,q)),id)
      assert.ok(!openings.some(q=>q!==p&&p.side===q.side&&overlap(p,q)),id)
      assert.ok(cuts.includes(p.start)&&cuts.includes(p.end))
      close(widening(p,p.end),p.width)
      if(!['narrows','bay-ridge'].includes(p.work))close(widening(p,p.start),0)
      for(let d=p.a+.01;d<p.z;d+=1.24){
        assert.equal(openingAt(c,d,p.side),p)
        assert.ok(c.tunnel(d),id)
        assert.ok(Math.abs(rampHeight(p,d+1)-rampHeight(p,d))<.06,id)
      }
    }
  }
  for(const name of ['woodhaven','rockaway','winfield','worth-spur','ashland','jamaica',
    'utica','fortieth','whitehall','narrows','loop','atlantic','lafayette','chrystie','nassau',
    'seventh','queens-63','essex','central-park','bay-ridge','second-avenue','crosstown'])assert.ok(types.has(name),name)
})

test('the unbuilt Canal Street line holds the westward tangent while the N and Q turn north',t=>{
  const kit=mockKit(t)
  for(const route of ['N','Q'])for(const dir of [1,-1]){
    const c=course(route,dir),p=provisions(c).openings.find(q=>q.work==='crosstown')
    const wall=proportions(c).side
    const inner=d=>trackOffsets(c,d).at(dir>0?0:-1)+dir*wall
    const b=trackSection(c,kit,p.a-1,p.z+1),mesh=geometry(b)
    const axis=c.frame(p.start),origin=b.coord(p.start,inner(p.start),0)
    assert.equal(p.side,dir)
    assert.ok(p.width>7.5&&p.width<8.4)
    for(let u=1;u<54;u+=1.982){
      const d=p.start-dir*u
      const at=b.coord(d,inner(d)+dir*widening(p,d),0).sub(origin)
      close(at.z*axis.dx-at.x*axis.dz,0,.005)
      railContact(b,mesh,d,0,0)
    }
    const d=p.end+dir*1.61
    const ray=new Raycaster(b.coord(d,inner(d)+dir*3.74,1.43),
      new Vector3(-dir*axis.dx,0,-dir*axis.dz),0,8)
    const ends=ray.intersectObjects(b.group.children.filter(q=>q.material.name==='liner'))
    assert.ok(ends[0]?.distance>2&&ends[0].distance<6)
    b.dispose()
  }
})

test('the open outer bays have a visible rear lining and a graded, unrailed floor',t=>{
  const kit=mockKit(t)
  for(const [route,dir] of [['R',1],['M',-1],['E',-1],['3',1],['Q',-1],['C',1],['D',1]]){
    const c=course(route,dir),{openings}=provisions(c)
    if(['R','M','E'].includes(route)){
      assert.equal(openings.filter(p=>p.work==='woodhaven').length,4)
      for(const p of openings.filter(q=>q.work==='rockaway'||q.work==='winfield'))
        assert.equal(p.rise>0,p.side*dir>0)
    }
    for(const p of openings){
      const d=p.start+.723*(p.end-p.start),s=p.side
      const b=trackSection(c,kit,d-1.725,d+1.725)
      const list=geometry(b),tracks=trackOffsets(c,d)
      const rail=tracks.at(s>0?0:-1),h=rampHeight(p,d)
      const wall=c.line.train.width/2+1.17
      const id=[route,p.work,dir,s].join(' ')
      const line=across(b,list,d,rail,2.35+.5*h,s)
      if(p.work==='bay-ridge')assert.equal(line.length,0,'open truss')
      else assert.ok(line[0].distance>=wall+widening(p,d)-.16,id+' '+line[0].distance)
      const origin=b.coord(d,rail+s*(wall+2.04),h+.64)
      const floor=new Raycaster(origin,new Vector3(0,-1,0),0,1.3).intersectObjects(list)
      assert.equal(floor[0].object.material.name,'bed',id)
      close(floor[0].distance,1.03,.017)
      if(tracks.includes(0))railContact(b,list,d,0,0)
      b.dispose()
    }
  }
})

test('the Manhattan Bridge bank leaves the former Nassau approaches and both current roads clear',t=>{
  const kit=mockKit(t)
  for(const [route,dir] of [['Q',1],['N',-1]]){
    const c=course(route,dir),scene=new Scene(),material=new ShaderMaterial()
    const water=new NYCWaters(c,kit,scene,material)
    const district=scene.children[0]
    const bank=district.children.find(m=>m.isMesh&&!m.name)
    const st=c.scenery.find(s=>s.nyc.id==='Q01')
    scene.updateMatrixWorld(true)
    for(let u=273;u<361;u+=4.77){
      const d=st.d+u*dir,f=c.frame(d)
      water.update(d,44)
      assert.ok(district.visible)
      for(const x of [-14,-3.86,0,10]){
        const ray=new Raycaster(new Vector3(f.x-x*f.dz,6,f.z+x*f.dx),new Vector3(0,-1,0),0,12)
        assert.equal(ray.intersectObject(bank).length,0,route+' '+u+' '+x)
      }
    }
    water.dispose();material.dispose()
  }
})

test('Bowery arches are boarded, Canal has service slots, and only the west island is walkable',t=>{
  for(const id of ['M19','M20'])for(const dir of [1,-1]){
    const {batch,plan,keys,nyc,f}=fixture(t,id,'J',dir)
    const bowery=id==='M19',north=-dir
    assert.ok(keys.has(bowery?'old-nassau-bowery':'old-nassau-canal'))
    assert.equal(nyc.decks.length,1)
    const [q]=closedSections({plan,id,north})
    const x=plan.rails[1]+north*2.567
    const slot=(n,h)=>{
      const d=(north>0?q.z:q.a)-north*(1.09+3.048*(n+.5))
      const src=batch.coord(d,x-north*.534,h)
      const v=batch.coord(d,x+2*north,h).sub(src).normalize()
      return new Raycaster(src,v,0,1.04).intersectObjects(batch.group.children)
    }
    assert.ok(slot(4,f+.51).length>0)
    assert.equal(slot(2,f+.47).length===0,!bowery)
    assert.ok(slot(2,3.78).length>0)
    const mid=(q.a+q.z)/2
    const deck=nyc.decks[0]
    const hit=nyc.walk(mid,(deck.left+deck.right)/2,0,north*24)
    assert.ok(hit.x>=deck.left&&hit.x<=deck.right)
  }
})

test('the lower bridge deck over the Bay Ridge Branch has an open east side and only two running roads',t=>{
  const kit=mockKit(t)
  for(const dir of [-1,1]){
    const c=course('R',dir),p=provisions(c).openings.find(q=>q.work==='bay-ridge')
    const s=-dir,b=trackSection(c,kit,p.a-1,p.z+1)
    const list=geometry(b)
    assert.equal(p.side,s)
    let gap=oppositeOffset(c,p.start-78*dir)
    for(let u=-78;u<=p.width+120;u+=.59){
      const d=p.start+u*dir
      const next=oppositeOffset(c,d)
      assert.ok(Math.abs(next-gap)<.101)
      gap=next
    }
    for(let i=0;i<15;i++){
      const d=p.start+dir*3.048*(i+.5)
      const row=trackOffsets(c,d)
      assert.deepEqual(row,[0,-3.86])
      for(const x of row)railContact(b,list,d,x,0)
      const x=s>0?0:row[1]
      const src=b.coord(d,x,2.44)
      const v=b.coord(d,x+s,2.44).sub(src).normalize()
      const cuts=new Raycaster(src,v,0,35).intersectObjects(b.group.children)
      assert.equal(cuts.at(-1)?.object.material.name,'bay-ridge-cut')
      assert.ok(cuts.at(-1)?.distance>24)
      assert.ok(across(b,list,d,x,.83,s).some(q=>q.distance>9.6))
      for(const offset of [4.5,8.36]){
        const from=b.coord(d,x+s*offset,.64)
        const hits=new Raycaster(from,new Vector3(0,-1,0),0,1.4).intersectObjects(list)
        assert.equal(hits[0]?.object.material.name,'bed')
      }
    }
    const cut=b.group.children.find(m=>m.material.name==='bay-ridge-cut')
    assert.equal(cut.material.color,kit.portalSky)
    kit.fixtures(1,new Color(.555,.755,.965))
    const day=cut.material.color.r
    kit.fixtures(1,new Color(.014,.027,.056))
    assert.ok(cut.material.color.r<day*.01)
    b.dispose()
    for(const k of ['bay-ridge-cut','bay-ridge-spill'])assert.ok(!kit.has(k),k)
  }
})

test('BMT City Hall storage descends from Canal as a pair. Only the west stair breaks through',t=>{
  const kit=mockKit(t)
  for(const [r,dir] of [['R',1],['W',-1],['R',-1],['W',1]]){
    const {course:c,stop,nyc,batch,keys,f,plan}=fixture(t,'R24',r,dir)
    const pair=junctionPlan(c).arms.filter(q=>q.key==='R23/R24')
    assert.deepEqual(pair.map(q=>q.index).sort(),[1,2])
    for(const ramp of pair){
      assert.equal(ramp.kind,'lower')
      close(branchLevel(ramp,ramp.cut),-5.4)
      close(branchLevel(ramp,ramp.cut+ramp.into*ramp.run),0)
    }
    const d=stop.d-dir*307.8
    const row=trackOffsets(c,d)
    const b=trackSection(c,kit,d-4,d+4),list=geometry(b)
    assert.equal(row.length,4)
    for(const [i,x] of row.entries()){
      const lower=i===1||i===2
      railContact(b,list,d,x,lower?branchLevel(pair[0],d):0,lower?'rail-oxide':'chrome')
    }
    close(oppositeOffset(c,d),row[3])
    const lane=across(b,list,d,.08,2.37,-1)
    assert.ok(!lane.length||lane[0].distance>11)
    b.dispose()
    const holes=nyc.openings.filter(p=>p.opening==='down')
    assert.equal(holes.length,1)
    const gate=holes[0],x=(gate.l+gate.r)/2
    assert.ok(keys.has('bmt-city-hall-gate'))
    assert.ok((x-(plan.left+plan.right)/2)*dir>1.65)
    const head=dir>0?gate.z:gate.a
    const wall=nyc.walk(head+dir*1.3,x,-dir*5,0)
    assert.ok((wall.d-head)*dir>=.25)
    for(const v of [1.38,4.57,8.36]){
      const point=batch.coord(head-dir*v,x+.133,f+.1)
      const ray=new Raycaster(point,new Vector3(0,-1,0),0,6)
      const h=ray.intersectObjects(batch.group.children)[0]
      assert.ok(h&&h.distance>v*.47&&h.distance<v*.625+.48,'stair visible')
    }
    const deck=nyc.decks[0]
    for(const aisle of [deck.left+.56,deck.right-.56]){
      const walk=nyc.walk(head+dir*1.3,aisle,-dir*13,0)
      close(walk.d,head-dir*11.7)
    }
  }
})

test('the shuttle pocket at Bowling Green ends at its short island, with no turnout at Wall Street',t=>{
  for(const dir of [1,-1]){
    const {batch,plan,keys,nyc,course:c,f}=fixture(t,'420',dir===1?'4':'5',dir)
    const [q]=closedSections({plan,id:'420',north:-dir})
    close(q.z-q.a,46.28)
    assert.equal(nyc.decks.length,2)
    assert.ok(keys.has('shuttle-square')&&keys.has('shuttle-battery'))
    const end=dir>0?q.a:q.z,axle=dir>0?plan.rails[0]:plan.rails.at(-1)
    assert.ok(disused(c).cuts.some(d=>Math.abs(d-end)<1e-6))
    assert.equal(trackOffsets(c,end-dir*.01).length,2)
    assert.equal(trackOffsets(c,end+dir*.01).length,3)
    assert.ok(!junctionPlan(c).arms.some(q=>q.key==='419/420'))
    assert.ok(junctionPlan(c).arms.some(q=>q.key==='420/423'&&q.kind==='branch'))
    const road=dir>0?0:plan.other,mid=end+dir*12.1
    const list=batch.group.children.filter(m=>!m.material.transparent)
    const panels=across(batch,list,mid,road,f+.8,dir)
    assert.ok(panels.some(h=>h.object.material.name.startsWith('shuttle-')))
    const view=across(batch,list,mid,road,f+2.03,dir)
    assert.ok(view[0].distance>Math.abs(axle-road))
    const rail=trackSection(c,batch.kit,end-4,end+4)
    const steel=geometry(rail)
    for(const p of [end-dir*2,end+dir*2]){
      railContact(rail,steel,p,0,0)
      railContact(rail,steel,p,oppositeOffset(c,p),0)
    }
    railContact(rail,steel,end+dir*2,axle,0,'rail-oxide')
    const from=rail.coord(end-dir*2,axle+.7515,.387)
    assert.ok(!new Raycaster(from,new Vector3(0,-1,0),0,.475).intersectObjects(steel)
      .some(h=>isRailSurface(h.object)))
    rail.dispose()
  }
})

test('both old South Ferry leads diverge east, then remain above the separate 1 train approaches',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const c=course('1',dir)
    const rector=disused(c).rector
    const at=u=>rector+dir*u
    const ferry=c.stations.find(s=>s.nyc.id==='142')
    assert.ok(ferry.ground-ferry.railZ>14)
    close(c.frame(at(154)).y,c.frame(at(232)).y,.01)
    assert.ok(c.frame(at(248)).y-c.frame(at(423)).y>4)
    for(const u of [146,152.4,194,234.696,242,248,304,346,423,449]){
      const d=at(u),b=trackSection(c,kit,d-3,d+3)
      const list=geometry(b),rails=trackOffsets(c,d)
      assert.deepEqual(rails,[0,oppositeOffset(c,d)])
      for(const x of rails){
        railContact(b,list,d,x,0)
        for(const k of [-1,1]){
          const from=b.coord(d-2.81,x+k*1.238,2.11)
          const ray=b.coord(d+2.81,x+k*1.238,2.11).sub(from).normalize()
          const hit=new Raycaster(from,ray,0,5.6).intersectObjects(b.group.children.filter(m=>!m.material.transparent))
          assert.ok(!hit.length,dir+' at '+u+' '+x+' '+hit[0]?.object.material.name)
        }
      }
      if(u===242||u===304){
        const y=u===242?0:c.frame(at(248)).y-c.frame(d).y
        const offset=7.72+(u===242?0:.00122*(u-248)**2)
        for(const x of rails)railContact(b,list,d,x-dir*offset,y,'rail-oxide')
        if(u===304)assert.ok(y>1)
      }
      if(u===194||u===304){
        const view=across(b,list,d,0,1.93,-1)
        assert.ok(u===194?view[0].distance>5.7:view[0].distance<2.2)
      }
      b.dispose()
    }
  }
})

test('the Steinway streetcar arc opens twice on the Queens-bound side with a solid wall between',t=>{
  const kit=mockKit(t)
  for(const route of ['7','7X'])for(const dir of [1,-1]){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='723'),south=-dir
    const plan=disused(c),[west,east]=plan.loop,middle=(west.d+east.d)/2
    close((west.d-east.d)*dir,30.48)
    close((middle-st.d)*dir-st.half,60.96)
    assert.equal(passingView(c,middle-104),undefined)
    for(const eye of [west.d,middle,east.d]){
      const view=passingView(c,eye)
      assert.equal(view?.kind,'steinway')
      assert.equal(view.side,south)
    }
    assert.equal(passingView(c,middle+18),undefined)
    const b=trackSection(c,kit,middle-22,middle+22),mesh=geometry(b)
    for(const d of [west.d,middle,east.d]){
      const rails=trackOffsets(c,d)
      assert.equal(rails.length,2)
      for(const x of rails)railContact(b,mesh,d,x,0)
      for(const s of [-1,1]){
        const x=rails.at(s<0?-1:0)
        const wall=across(b,mesh,d,x,2.14,s)
        const gap=s===south&&d!==middle
        assert.ok(gap?wall.every(h=>h.distance>6):wall[0]?.distance<2.95,route+' / '+dir+' / '+s+' / '+d)
        if(gap){
          assert.equal(plan.cuts.filter(v=>Math.abs(v-d)<2.2).length,2)
          const up=new Raycaster(b.coord(d,x+s*3.43,2.42),new Vector3(0,1,0),0,2)
          close(up.intersectObjects(mesh)[0].distance,1.555,.058)
        }
      }
    }
    b.dispose()
  }
})

test('the lights at the island ends and both Steinway mouths fall on real fittings',t=>{
  const kit=mockKit(t)
  for(const route of ['4','5','B','Q','D','N','R','7'])for(const dir of [1,-1]){
    const c=course(route,dir),layout=disused(c)
    const end=layout.sites.find(p=>p.kind==='bridge'||p.kind==='dekalb')
    const a=end?.a??Math.min(...layout.loop.map(m=>m.d))-8
    const z=end?.z??Math.max(...layout.loop.map(m=>m.d))+8
    const b=trackSection(c,kit,a,z)
    const lenses=b.group.children.filter(m=>m.material.name==='lamp'&&m.isInstancedMesh)
    const matrix=new Matrix4(),color=new Color(),position=new Vector3()
    let lamps=0
    for(let i=Math.ceil((a-1.25)/7.5);i*7.5+1.25<z;i++){
      const d=i*7.5+1.25,light=runningLight(c,d,i)
      if(!light?.intensity)continue
      const beam=b.coord(light.d??d,light.x,light.y)
      const found=lenses.some(m=>{
        for(let j=0;j<m.count;j++){
          m.getMatrixAt(j,matrix);m.getColorAt(j,color)
          if(color.getHex()===light.color&&position.setFromMatrixPosition(matrix).distanceTo(beam)<.2)return true
        }
      })
      assert.ok(found,route+' / '+dir+' / '+d)
      lamps++
    }
    assert.ok(end?lamps>=3:lamps===2,route+' / '+dir+' / '+lamps)
    b.dispose()
  }
})

test('Brooklyn Bridge keeps the old island face clear of both local curves and the express roads',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const c=course('4',dir),p=relic(c,'bridge'),d=atSite(p,15.72)
    const b=trackSection(c,kit,d-2,d+2),mesh=geometry(b)
    const rails=trackOffsets(c,d)
    for(const x of rails)railContact(b,mesh,d,x,0)
    const plate=across(b,mesh,d,dir===1?rails[1]:rails[2],2.6,dir)
    assert.ok(plate.some(h=>h.object.material.name==='disused-bridge'))
    b.dispose()
    assert.ok(!kit.has('disused-bridge'))

    const {batch,course:local,keys,plan}=fixture(t,'640',dir>0?'6':'6X',dir)
    const loop=local.cityHall
    assert.ok(keys.has('disused-bridge'))
    // Test only the station batch here. Permanent rail fittings in
    // the two local tunnels stream separately from the express box.
    const bodies=batch.group.children.filter(m=>!m.material.transparent)
    for(const [mouth,k] of [[loop.edge,1],[loop.exit,-1]])for(let u=1.73;u<66;u+=1.52){
      const frame=loop.frame(mouth+u*k)
      const eye=new Vector3(frame.x,frame.y+1.88,frame.z)
      for(const side of [-1,1]){
        const ray=new Vector3(-frame.dz*side,0,frame.dx*side)
        const hit=new Raycaster(eye,ray,0,1.573).intersectObjects(bodies)
        assert.equal(hit.length,0,dir+' u='+u+' '+hit[0]?.object.material.name)
      }
    }
    const south=dir>0?plan.z:plan.a
    const base=across(batch,bodies,south-dir*4.143,0,.91,1)
    assert.ok(base[0].distance>2.23) // the projecting side platform lip is gone
  }
})

test('wide headers span crossover reservations while support rows continue on adjacent tracks',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1])for(const [r,id,offset,open] of [
    ['E','A30',37,[1,3]],['A','A30',108,[2]],['C','A28',43,[1,3]],
    ['D','A24',-99,[2]],['A','A24',-112,[2]],['F','F15',-49,[1]],
    ['FX','F15',-91,[]],['3','233',-42,[1,3]],['4','233',-33,[1,3]]
  ]){
    const c=course(r,dir),st=c.scenery.find(p=>p.nyc.id===id),box=section(st)
    const target=(offset*dir>0?box.z:box.a)+offset*dir
    const d=Math.round(target/3.048)*3.048
    const b=trackSection(c,kit,d-1.12,d+1.12)
    const list=geometry(b),roads=trackOffsets(c,d)
    const solid=b.group.children.filter(m=>!m.material.transparent)
    for(const x of roads)railContact(b,list,d,x,0)
    for(let j=1;j<roads.length;j++){
      const mid=(roads[j]+roads[j-1])/2
      const name=r+' '+dir+' '+id+' '+j
      assert.equal(crossoverSpace(id,dir,box,d,j),open.includes(j),name)
      const view=across(b,solid,d,mid-1.02,1.807,1)
      assert.equal(view.some(h=>h.distance<2.04),!open.includes(j),name)
      if(open.includes(j)){
        const src=b.coord(d,mid,proportions(c).roof-.687)
        const hit=new Raycaster(src,new Vector3(0,1,0),0,.269).intersectObjects(solid)
        assert.ok(hit.some(h=>h.object.material.name==='steel'),name)
      }
    }
    const points=stationPoints(c).filter(p=>p.a<d&&p.z>d)
    // The middle of the old Columbus Circle opening now carries the
    // A3/A4 diagonal. Penn has two outside singles in the same section.
    const expected=id==='A28'?[[0,'east'],[2,'west']]:id==='A24'?[[1,'west']]:[]
    assert.deepEqual(points.map(p=>[p.pair,p.single]),expected,id)
    b.dispose()
  }
})

test('Brooklyn Manor has room for the old Rockaway Beach line between Jamaica Avenue and the J and Z',t=>{
  const kit=mockKit(t)
  for(const route of ['J','Z'])for(const dir of [1,-1]){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='J14')
    const d=st.d+dir*manor.crossing
    close(c.frame(d).y,25.94)
    close(c.frame(d).y+streetHeight(c,d),13.8)
    assert.equal(passingView(c,d-97.1),undefined)
    assert.equal(passingView(c,d-54).subject,'Brooklyn Manor')
    assert.equal(passingView(c,d).side,1)
    assert.equal(passingView(c,d+11),undefined)
    for(let u=89;u<521;u+=1){
      const at=st.d+dir*u
      assert.ok(Math.abs(c.frame(at+1).y-c.frame(at).y)<.05)
    }
    const b=trackSection(c,kit,d-19,d+19),list=geometry(b),old=manorFrame(c,d)
    const steel=b.group.children.filter(m=>!m.material.transparent)
    for(const u of [-10.6,-1.66,1.27,10.6]){
      for(const x of trackOffsets(c,d+u))railContact(b,list,d+u,x,0)
    }
    const down=new Vector3(0,-1,0)
    for(const u of [-21,-5,3,21]){
      const p=old(u)
      close(p.y,19.39)
      for(const side of [-1,1]){
        const x=side*.7515
        const from=coord(p,x-2.055,.41)
        const ray=new Raycaster(from,down,0,.47)
        const hit=ray.intersectObjects(list)[0]
        assert.equal(hit.object.material.name,'rail-oxide')
        close(hit.distance,.41)
        ray.ray.origin.copy(coord(p,x+2.055,.41))
        assert.equal(ray.intersectObjects(list).length,0)
      }
    }
    // No generic el support in the disused track or the road below.
    for(const x of [-2.055,2.055])for(const h of [-3.08,1.81]){
      const src=coord(old(-7),x,h),end=coord(old(7),x,h)
      const hits=new Raycaster(src,end.sub(src).normalize(),0,14).intersectObjects(steel)
      assert.equal(hits.length,0,hits[0]?.object.material.name)
    }
    assert.ok(kit.has('brooklyn-manor-paint'))
    b.dispose()
    assert.ok(!kit.has('brooklyn-manor-paint'))
  }
})

test('the four old Ozone Park roads clear the el and break off separately alongside the running A',t=>{
  const kit=mockKit(t),down=new Vector3(0,-1,0)
  const oldRails=(list,p,u,i)=>{
    const x=abandonedRoad(u,i)
    for(const s of [-1,1]){
      const origin=coord(p,x+s*.7515,.27)
      const hits=new Raycaster(origin,down,0,.325).intersectObjects(list)
      if(u>abandonedEnds[i])assert.equal(hits.length,0,'surplus rail at '+u)
      else{
        assert.equal(hits[0]?.object.material.name,'rail-oxide','missing rail at '+u)
        close(hits[0].distance,.27,.005)
      }
    }
  }
  for(const route of ['A','A2'])for(const dir of [1,-1]){
    const c=course(route,dir),q=rockaway(c),at=v=>q.base+dir*v
    const old=u=>ozoneFrame(c,q,u),d=at(ozone.crossing)
    const b=trackSection(c,kit,d-25,d+25),list=geometry(b)
    const steel=b.group.children.filter(m=>!m.material.transparent)
    const p=old(0)
    assert.ok(c.frame(d).y+streetHeight(c,d)+5<p.y)
    if(route==='A2')assert.ok(c.frame(d).y>p.y+4.64)
    for(let i=0;i<4;i++){
      oldRails(list,p,0,i)
      const src=coord(old(-12),abandonedRoad(-12,i),1.76)
      const finish=coord(old(12),abandonedRoad(12,i),1.76)
      const hits=new Raycaster(src,finish.sub(src).normalize(),0,24).intersectObjects(steel)
      assert.equal(hits.length,0,'post in disused road '+i+' on '+route+' '+dir)
    }
    b.dispose()
    for(const [i,stop] of abandonedEnds.entries()){
      const d=at(ozone.lead+stop)
      const b=trackSection(c,kit,d-5,d+5),list=geometry(b)
      for(const u of [stop-1.6,stop+1.6]){
        oldRails(list,old(u),u,i)
        if(route==='A'){
          const atU=at(ozone.lead+u)
          assert.equal(trackOffsets(c,atU).length,2)
          for(const x of trackOffsets(c,atU))railContact(b,list,atU,x,0)
          for(const s of [-1,1])assert.ok(across(b,list,atU,1.93*s-1.93,1.93,s)
            .every(h=>h.distance>1.59),'train clearance at '+u)
        }
      }
      b.dispose()
    }
  }
})

test('the unrailed Neck Road approaches lie outside all four Brighton tracks',t=>{
  const kit=mockKit(t)
  for(const route of ['B','Q'])for(const dir of [-1,1]){
    const c=course(route,dir),neck=c.scenery.find(s=>s.nyc.id==='D38')
    const at=u=>neck.d+dir*u
    assert.equal(passingView(c,at(237),true)?.subject,route==='Q'?'Racetrack spur':undefined)
    assert.equal(passingView(c,at(237)),undefined)
    for(const u of [neckBegin,neckEnd])assert.ok(disused(c).cuts.includes(at(u)))
    // The southbound shelf drops first. Opposite it, the wider bank
    // reaches its lowest point just beyond the present end of Avenue X.
    for(const [u,west,east] of [[156.58,.72,1.43],[281.3,3.97,2.14],[327.4,3.43,3.92],[352.9,1.48,2.90]]){
      const d=at(u),b=trackSection(c,kit,d-1.71,d+1.71),mesh=geometry(b)
      const rails=trackOffsets(c,d)
      assert.equal(rails.length,4)
      for(const x of rails)railContact(b,mesh,d,x,0)
      for(const s of [1,-1]){
        const {inner,outer}=neckProfile(u,s>0),x=s*dir>0?rails[0]:rails.at(-1)
        const eye=b.coord(d,x+s*dir*(2.598+(inner+outer)/2),1)
        const hit=new Raycaster(eye,new Vector3(0,-1,0),0,7).intersectObjects(mesh)[0]
        assert.equal(hit.object.material.name,'bed')
        close(hit.distance-1,s>0?west:east,.02)
      }
      b.dispose()
    }
  }
})

test('the third track at East 105 leads to both Canarsie ladders and one surviving diagonal',t=>{
  const kit=mockKit(t)
  for(const dir of [1,-1]){
    const c=course('L',dir),grid=canarsieGrid(c),rows=ayAlignments(c,grid)
    const local=u=>dir>0?c.length+u:-u,d=local(ayAnchor),turn=local(ayToe)
    close(canarsieU(c,d),ayAnchor)
    assert.equal(passingView(c,local(-239)).side,-dir)
    assert.equal(passingView(c,local(-239)).subject,'Canarsie Yard')
    assert.equal(rows.length,21)
    const points=stationPoints(c).filter(p=>p.id==='L28')
    assert.equal(points.length,1)
    assert.equal(points[0].pair,1)
    close((turn-(dir>0?points[0].z:points[0].a))*dir,2.73)
    assert.ok(!junctionPlan(c).arms.some(p=>p.key==='L28/L29'))
    const x=trackOffsets(c,turn)[dir>0?2:0],toe=coord(c.frame(turn),x,0)
    assert.equal(rows.filter(q=>q.line.point(0).distanceTo(toe)<.01).length,2)
    const spur=rows.filter(q=>q.spur)
    assert.deepEqual(spur.map(q=>q.id),[oldSpur])
    const line=spur[0].line
    close(line.point(0).distanceTo(coord(grid(-236.7),-29.7,0)),0)
    close(line.point(line.length).distanceTo(coord(grid(-185.4),-163.6,0)),0)
    const start=line.point(0)
    assert.ok(rows.some(q=>!q.spur&&q.line.distance(start.x,start.z)<.01))
    const b=trackSection(c,kit,Math.min(d,turn)-3,Math.max(d,turn)+3),list=geometry(b)
    for(const u of [ayToe-1.7,-266,-224,ayAnchor]){
      const at=local(u),axes=trackOffsets(c,at)
      for(const x of dir>0?axes.slice(0,2):axes.slice(-2))railContact(b,list,at,x,0)
      if(u<ayToe)railContact(b,list,at,axes[dir>0?2:0],0,'rail-oxide')
    }
    const down=new Vector3(0,-1,0)
    for(const x of [-.7515,.7515,-4,4]){
      const ray=new Raycaster(line.at(82,x,.4),down,0,.67)
      const surface=ray.intersectObjects(list)[0]
      if(Math.abs(x)<1){
        assert.equal(surface.object.material.name,'rail-oxide')
        close(surface.distance,.4)
      }else assert.equal(surface.object.material.name,'bed')
    }
    const stock=b.group.children.filter(m=>m.material.name==='coney-stabled')
    assert.equal(stock.reduce((n,m)=>n+m.count,0),60)
    const origins=[],matrix=new Matrix4()
    for(const m of stock)for(let i=0;i<m.count;i++){
      m.getMatrixAt(i,matrix)
      const p=new Vector3().setFromMatrixPosition(matrix)
      assert.ok(line.distance(p.x,p.z)>4)
      assert.ok(origins.every(q=>p.distanceTo(q)>3.1))
      origins.push(p)
    }
    assert.ok(kit.has('coney-stabled'))
    b.dispose()
    assert.ok(!kit.has('coney-stabled'))
  }
})

test('Chambers keeps two working islands between the east tablets and the walled-up west ledge',t=>{
  for(const dir of [1,-1]){
    const {batch,course:c,keys,plan,nyc,f}=fixture(t,'M21',dir>0?'J':'Z',dir)
    for(const key of ['chambers-west-name','old-chambers-name','old-chambers-bridge'])
      assert.ok(keys.has(key),key)
    const old=closedSections({plan,id:'M21',north:-dir})
    assert.equal(old.length,2)
    assert.equal(nyc.decks.length,2)
    const east=dir>0?plan.rails[3]:plan.rails[0]
    const west=dir>0?plan.rails[0]:plan.rails[3]
    const bodies=batch.group.children.filter(m=>!m.material.transparent)
    const d=(dir>0?plan.a:plan.z)+dir*(.763+17.5*4.572)
    const back=across(batch,bodies,d,east,f+2.47,-dir)
    assert.ok(back.some(h=>h.object.material.name==='old-chambers-bridge'))
    const lip=across(batch,bodies,d,west,.62,dir)
    const wall=across(batch,bodies,d,west,f+1.1,dir)
    assert.ok(lip[0].distance>1.65&&lip[0].distance<1.82)
    assert.ok(wall[0].distance-lip[0].distance>.426)
    for(const deck of nyc.decks)for(const side of [-1,1]){
      const foot=nyc.walk(d,(deck.left+deck.right)/2,0,side*34)
      assert.ok(foot.x>=deck.left&&foot.x<=deck.right,c.line.code)
    }
  }
})
