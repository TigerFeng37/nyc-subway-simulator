import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster} from 'three'
import {stackedTrack,alternateLevel} from '../src/nyc-stacks.ts'
import {stationLevels} from '../src/scene/atlas-levels.ts'
import {local} from '../src/scene/hub-plan.ts'
import {stationing} from '../src/scene/union-fillers.ts'
import {doorCentres,getTrainSpec} from '../src/train/fleet.ts'
import {fixture,close} from './atlas-station.mjs'

function clear(data,p,q){
  const {batch,steps,f}=data
  const a=batch.coord(p.d,p.x,f+p.height+1.613)
  const b=batch.coord(q.d,q.x,f+q.height+1.613)
  const span=b.sub(a)
  const length=span.length()
  const cast=new Raycaster(a,span.normalize(),0,length)
  const hit=cast.intersectObjects([batch.group,steps.group])[0]
  assert.ok(!hit,'walk hits '+hit?.object.material.name+' at d='+(p.d-data.stop.d).toFixed(2)+
    ' x='+p.x.toFixed(2)+' y='+p.height.toFixed(2))
}

function climb(data,stair){
  const {nyc}=data
  const dir=stair.ascent*(stair.opening==='down'?-1:1)
  const x=(stair.l+stair.r)/2
  const foot=dir>0?stair.a:stair.z
  const start=foot-.616*dir
  const length=stair.z-stair.a+1.232
  const count=21
  let p={d:start,x,height:0}
  for(let i=0;i<count;i++){
    const delta=length*dir/count
    const q=nyc.walk(p.d,p.x,delta,0,p.height)
    close(q.d,p.d+delta,'blocked at '+i+' on '+(foot-data.stop.d))
    clear(data,p,q)
    p=q
  }
  close(p.height,stair.rise*(stair.opening==='down'?-1:1))
  const back=nyc.walk(p.d,p.x,start-p.d,0,p.height)
  close(back.height,0,'return trip')
  close(back.d,start)
  const mid=nyc.walk(start,x,length*dir*.5,0)
  close(mid.height,p.height*.5,'middle landing')
  const edge=nyc.walk(mid.d,x,0,3.1,mid.height)
  assert.ok(edge.x<stair.r-.3,'clipped the side rail')
  return p
}

function trackApproach({batch,steps,stop,course}){
  const alternate=alternateLevel(course,stop)
  // Do not shoot a long chord across the change of grade just beyond
  // the station end. The last cable bracket sits 4.315 m over the rail.
  const points=[-120,-112,-104,-99,-stop.half,-42,0,42,stop.half,99,104,112,120]
  for(const [group,st,height] of [[batch.group,stop,0],[steps.group,alternate.platform,alternate.track.y]]){
    assert.equal(st.nyc.decks.rails.length,['F12','232','L20'].includes(st.nyc.id)?1:2)
    const half=stop.edge>1.5?1.482:1.318
    for(const rail of st.nyc.decks.rails)for(const x of [-half,0,half]){
      for(let i=1;i<points.length;i++){
        const p=stop.d+points[i-1],q=stop.d+points[i]
        const origin=batch.coord(p,rail+x,4.299+height)
        const to=batch.coord(q,rail+x,4.299+height).sub(origin)
        const ray=new Raycaster(origin,to.clone().normalize(),0,to.length())
        const hit=ray.intersectObject(group)[0]
        assert.ok(!hit,'rail obstruction at '+rail+' '+x+' '+p+' '+height+': '+hit?.object.material.name+' '+hit?.distance)
      }
    }
  }
}

for(const [id,routes,count] of [['B08',['M','Q'],3],['D14',['D','E'],3],['F12',['E','F'],2]]){
  test(id+' linked levels, headroom, directional boarding and return',t=>{
    for(const route of routes)for(const dir of [1,-1]){
      const data=fixture(t,id,route,dir)
      const {course,nyc,stop,steps}=data
      const track=stackedTrack(course,stop)
      close(track.y,-dir*5.7)
      close(track.d,stop.d)
      const projected=alternateLevel(course,stop).platform.nyc.decks
      const deck=projected.decks[0]
      assert.equal(deck.direction,-dir)
      assert.ok(steps.group.children.some(m=>m.material.name==='chrome'))
      if(dir===1&&route===routes[0])trackApproach(data)
      if(id==='F12'){
        const upper=dir===1?data.batch.group:steps.group
        const boxes=upper.children.filter(q=>q.material.name.startsWith('atlas-fifth-lightbox-'))
        assert.equal(boxes.reduce((n,obj)=>n+obj.count,0),71)
      }
      const stairs=nyc.openings.filter(q=>q.rise===5.7)
      assert.equal(stairs.length,count)
      for(const stair of stairs){
        const p=climb(data,stair)
        const x=track.x+(deck.right<track.x?-1:1)*(stop.edge+.78)
        const edge=nyc.walk(p.d,p.x,0,x-p.x,p.height)
        close(edge.x,x,'route to the alternate platform edge')
        const choice=nyc.choice(edge.d,edge.x,edge.height)
        assert.ok(choice?.trains.some(t=>t.route===route&&t.dir===-dir),route+' '+dir+' '+JSON.stringify(choice))
        assert.equal(nyc.choice(edge.d,edge.x,edge.height*.5),undefined)
      }
    }
  })
  test(id+' mezzanine routes and both directions of the long escalators',t=>{
    for(const dir of [1,-1]){
      const data=fixture(t,id,routes[0],dir)
      const {batch,nyc}=data
      const plan=stationLevels(batch)
      const paths=plan.flights.filter(q=>Math.abs(q.to-q.from-5.7)>.001)
      assert.equal(paths.length,id==='B08'?13:5)
      for(const q of paths){
        const {o,from,to,foot}=q
        const x=(o.r+o.l)/2
        const run=o.z-o.a
        const start=foot-q.dir*.551
        const steps=31
        const delta=q.dir*(run+1.102)/steps
        let p={d:start,x,height:from}
        for(let n=0;n<steps;n++){
          const old=p
          p=nyc.walk(p.d,p.x,delta,0,p.height)
          close(p.d,old.d+delta,'blocked at '+n+' of '+(foot-data.stop.d)+' toward '+q.dir+' x '+x)
          clear(data,old,p)
        }
        close(p.height,to)
        if(o.motor){
          const d=(o.a+o.z)*.5,h=(from+to)*.5
          const carried=nyc.walk(d,x,0,0,h,.5)
          close(carried.d-d,.43*.5*o.motor*o.ascent)
          assert.equal(Math.sign(carried.height-h),o.motor)
        }
        const back=nyc.walk(p.d,p.x,start-p.d,0,p.height)
        close(back.d,start,'return to platform')
        close(back.height,from)
      }
    }
  })
}

for(const [id,route,count] of [
  ['A18','C',1],['A19','B',2],['A20','C',3],['A21','B',2],['A22','C',2],
  ['248','3',2],['249','3',2],['L20','L',2]
]){
  test(id+' side stairs reach the opposite boarding lane without a line change',t=>{
    for(const dir of [1,-1]){
      const data=fixture(t,id,route,dir)
      const {nyc,course,stop}=data
      const {track,platform}=alternateLevel(course,stop)
      const target=platform.nyc.decks.decks[0]
      close(track.x,0)
      close(track.y,dir*(id.startsWith('A')?5.7:-5.7))
      const stairs=nyc.openings.filter(o=>o.rise===5.7)
      assert.equal(stairs.length,count)
      for(const o of stairs){
        const p=climb(data,o)
        const x=target.inward*(stop.edge+1.486)
        const edge=nyc.walk(p.d,p.x,0,x-p.x,p.height)
        close(edge.x,x,'route out of the stair enclosure')
        const choice=nyc.choice(edge.d,edge.x,edge.height)
        assert.ok(choice?.trains.some(q=>q.route===route&&q.dir===-dir),JSON.stringify(choice))
        clear(data,p,edge)
      }
      if(dir===1)trackApproach(data)
    }
  })
}

test('four steps down to fare control on the upper platforms at 96 and 72 Streets',t=>{
  for(const id of ['A19','A22']){
    const data=fixture(t,id,'C',-1)
    const {nyc,batch}=data
    const [r]=stationLevels(batch).floors.find(q=>q.height===0).ramps
    const d=(r.a+r.z)/2
    const p=nyc.walk(d,r.r+.247,0,r.l-r.r,0)
    close(p.height,-.649)
    const top=nyc.walk(d,p.x,0,r.r-r.l,p.height)
    close(top.height,0)
    close(top.x,r.r+.247)
  }
})

for(const [id,route,links,stairs] of [['621','6',5,3],['250','3',2,3],['232','2',2,2]]){
  test(id+' all stair and escalator landings on both floors are connected',t=>{
    for(const dir of [1,-1]){
      const data=fixture(t,id,route,dir)
      const {nyc,course,stop,batch}=data
      const {track,platform}=alternateLevel(course,stop)
      const deck=platform.nyc.decks.decks[0]
      const main=nyc.openings.filter(q=>q.rise===Math.abs(track.y))
      assert.equal(main.length,links)
      for(const stair of main){
        const p=climb(data,stair)
        const x=track.x+(deck.left<track.x?-1:1)*(stop.edge+1.361)
        const edge=nyc.walk(p.d,p.x,0,x-p.x,p.height)
        close(edge.x,x,'connection to the other floor at '+(p.d-stop.d))
        const choice=nyc.choice(edge.d,edge.x,edge.height)
        assert.ok(choice?.trains.some(q=>q.route===route&&q.dir===-dir),JSON.stringify(choice))
        clear(data,p,edge)
      }
      const hall=stationLevels(batch).flights.filter(q=>Math.abs(q.to-q.from-Math.abs(track.y))>.01)
      assert.equal(hall.length,stairs)
      for(const q of hall){
        const {o,from,to,foot}=q
        const x=(o.r+o.l)/2
        const run=o.z-o.a
        const start=foot-q.dir*.511
        const delta=q.dir*(run+1.022)/23
        let p={d:start,x,height:from}
        for(let i=0;i<23;i++){
          const old=p
          p=nyc.walk(p.d,p.x,delta,0,p.height)
          close(p.d,old.d+delta,'walk to gate at '+(foot-stop.d))
          clear(data,old,p)
        }
        close(p.height,to)
        const back=nyc.walk(p.d,p.x,start-p.d,0,p.height)
        close(back.d,start)
        close(back.height,from)
      }
      if(dir===1)trackApproach(data)
    }
  })
}

test('Borough Hall western escalator and eastern stair connect to different physical passages',t=>{
  for(const dir of [1,-1]){
    const data=fixture(t,'232','2',dir)
    const {stop,batch,nyc}=data,plan=stationLevels(batch)
    const north=-dir
    const passage=plan.flights.find(q=>(q.foot-stop.d)*north< -60)
    const motor=plan.flights.find(q=>q.o.motor===1)
    const across=(p,target)=>{
      const q=nyc.walk(p.d,p.x,0,target-p.x,p.height)
      close(q.x,target,'walk through passage')
      clear(data,p,q)
      return q
    }
    const along=(p,offset)=>{
      const d=stop.d+north*offset
      const q=nyc.walk(p.d,p.x,d-p.d,0,p.height)
      close(q.d,d,'walk to landing')
      clear(data,p,q)
      return q
    }
    const head=q=>({d:q.foot+q.dir*(q.o.z-q.o.a+.673),x:(q.o.l+q.o.r)/2,height:q.to})
    const rear=-north*(stop.edge+4.12)
    const point=across(along(head(passage),-77.29),rear-north*12.88)
    assert.equal(nyc.transfer(point.d,point.x,point.height),'to-423')
    assert.equal(nyc.transfer(point.d,point.x,passage.from),undefined)
    const gate=along(across(head(motor),rear-north*3.94),74.03)
    assert.equal(nyc.transfer(gate.d,gate.x,gate.height),'to-R28')
    assert.equal(nyc.transfer(gate.d,gate.x,passage.to),undefined)
  }
})

test('Fulton Street J/Z has no interlevel stair and only the IND is reached from both sides',t=>{
  for(const dir of [-1,1]){
    const {course,stop,batch,nyc,keys}=fixture(t,'M22','J',dir)
    assert.equal(alternateLevel(course,stop),undefined)
    assert.equal(stationLevels(batch),undefined)
    assert.equal([...keys].some(k=>k.includes('EL719')),dir>0)
    assert.ok(![...keys].some(k=>k.includes('EL722')))
    // Both Nassau platforms leave through a level opening. The first
    // vertical change is inside the connecting hall, clear of the track.
    const {axis}=nyc.times.state.main
    const deck=nyc.decks[0],wall=deck.inward>0?deck.right:deck.left
    assert.equal(nyc.openings.length,0)
    const served=[]
    for(const v of [0,2.82]){
      const {d}=local(axis,{u:dir>0?4.82:-8.348,v,h:axis.h})
      const x=wall+1.177*deck.inward
      const to=nyc.transfer(d,x,0)
      assert.ok(to)
      const p=nyc.walk(d,x,0,-2.106*deck.inward)
      close(p.height,0)
      close(p.x,x-2.106*deck.inward)
      assert.equal(nyc.transfer(p.d,p.x,p.height),'to-M22')
      const back=nyc.walk(p.d,p.x,0,2.106*deck.inward)
      close(back.x,x)
      assert.equal(nyc.transfer(back.d,back.x,back.height),to)
      served.push(to)
    }
    assert.deepEqual(served.sort(),[dir>0?'to-229':'to-418','to-A38'])
  }
})

test('fixed barriers leave both directional platform edges clear of the actual doors',t=>{
  for(const [id,route] of [['L20','L'],['621','6'],['M22','J']])for(const dir of [1,-1]){
    const {batch,course,f,nyc,plan}=fixture(t,id,route,dir)
    const trains=id==='621'?['Y','N','Mb'].map(code=>({...getTrainSpec(code),count:10})):[course.line.train]
    const deck=nyc.decks[0]
    for(const s of deck.island?[-1,1]:[deck.inward]){
      const edge=s===1?deck.left:deck.right
      const rail=plan.rails.find(x=>Math.abs(x+s*plan.site.edge-edge)<.005)
      const at=stationing(course,deck.d,rail)
      const row=nyc.blocks.filter(q=>Math.abs((q.l+q.r)/2-edge-.709*s)<.005)
      assert.ok(row.length>=25,id+' '+dir+' barrier row '+row.length)
      for(const train of trains)for(let i=0;i<train.count;i++){
        const mid=train.length*((train.count-1)*.5-i)
        for(const door of doorCentres(train,i,s,dir)){
          const u=mid-door,d=at(u)
          const a=at(u-train.doorWidth/2-.391),z=at(u+train.doorWidth/2+.391)
          assert.ok(!row.some(q=>q.a<z&&q.z>a),id+' fence near door')
          const p=batch.coord(d,edge+.012*s,f+.926)
          const v=batch.coord(d,edge+.842*s,f+.926)
          const ray=new Raycaster(p,v.sub(p).normalize(),0,.821)
          const hit=ray.intersectObject(batch.group)[0]
          assert.ok(!hit,id+' doorway obstruction '+hit?.object.material.name+' at '+(d-deck.d))
        }
      }
    }
  }
})
