import test from 'node:test'
import assert from 'node:assert/strict'
import {local,position} from '../src/scene/hub-plan.ts'
import {intervals} from '../src/scene/nyc-barriers.ts'
import {passengerDoors} from '../src/scene/commuter-platform.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {liftMouth,ride} from './paid-lift.mjs'
import {crossing,point} from './paid-crossing.mjs'

function visit(t,id,route,dir,n,ids){
  const walk=crossing(t,id,route,dir)
  const {state}=walk,{main}=state
  assert.equal(main.ctx.length,2)
  assert.equal(state.lines.size,1)
  assert.deepEqual(walk.flights(),{[id]:n})
  walk.tracks()
  const lifts=hubLifts(state)
  assert.deepEqual(lifts.map(l=>l.spec.code).sort(),ids)
  for(const l of lifts){
    ride(walk,l,true,true)
    ride(walk,l,false,true)
  }
  return walk
}

for(const dir of [1,-1])for(const route of ['E','F','FX','M','R']){
  test('Forest Hills–71 Av '+route+' '+dir+' opens the same paid crossovers from the local and express',t=>{
    const {state,path,data}=visit(t,'G08',route,dir,14,['EL438','EL439'])
    const entrances=hubLifts(state).map(l=>liftMouth(l,true)).sort((a,b)=>a.u-b.u)
    const [south,north]=entrances
    assert.ok(north.u>6&&south.u< -6)
    const p=(x,y)=>point(x,y,north.h)
    path('east paid crossover',[south,p(south.u,8.26),p(north.u,8.26),north],true)
    path('108 Street crossing',[p(-22,.328),p(21,.328)],true)
    path('west paid crossover',[p(-8,-42.091),p(8,-42.091)],true)
    assert.ok(data.keys.has('queens-divider-G08'))
    assert.ok(data.keys.has('queens-G08-caption'))
    assert.ok(data.keys.has('tower-G08'))
    const signs=new Set()
    data.steps.group.traverse(m=>{if(m.material)signs.add(m.material.name)})
    assert.ok(signs.has('atlas-booth-N333'))
    assert.ok(signs.has('lexington-street-EL437'))
  })
}

for(const dir of [1,-1])for(const route of ['F','FX']){
  test('75 Av '+route+' '+dir+' screens the public passage and keeps all door pairs clear',t=>{
    const {state:{main},data,path}=visit(t,'F07',route,dir,11,[])
    const p=(u,v)=>point(u,v,4.572)
    const {plan,nyc,course}=data
    assert.equal(plan.rails.length,4)
    for(const key of ['queens-F07-tablet','queens-F07-caption','puritan-closed','queens-divider-F07']){
      assert.ok(data.keys.has(key),key)
    }
    const doors=passengerDoors(course,main.st)
    let checked=0
    for(const ctx of main.ctx){
      const {deck}=ctx,k=deck.uptown?1:-1
      assert.ok(!deck.island)
      const edge=deck.inward>0?deck.left:deck.right
      const bars=intervals(ctx)
      assert.ok(bars.length>=30)
      for(const door of doors)if(Math.abs(door.edge-edge)<.01){
        const half=course.line.train.doorWidth/2+.4
        assert.ok(bars.every(({a,z})=>door.d+half<a||door.d-half>z),'barrier at door '+door.d)
        checked++
      }
      const aisle=position(main.axis,deck.d,edge+deck.inward*1.541).u
      path('platform route',[point(aisle,-85.616),point(aisle,85.381)],true)
      const at=local(main.axis,p(k*6.446,-24.354))
      const x=nyc.walk(at.d,at.x,0,-k*ctx.north*4,at.height)
      assert.ok(position(main.axis,x.d,x.x,x.height).u*k>4.36)
      path('public passage',[p(k*1.818,-87.391),p(k*1.818,87.881)],true)
      path('fare line',[p(k*1.818,1.916),p(k*7.229,1.916)],true)
      path('paid passage',[p(k*7.195,-74.27),p(k*7.195,k>0?72.126:58.116)],true)
    }
    assert.equal(checked,40)
    path('75 Av sidewalks',[p(-24,-83.814),p(0,-83.814),p(0,-82.761),p(30,-82.761)],true)
    path('75 Rd sidewalk',[p(0,85.321),p(26.572,85.321)],true)
  })
}

for(const dir of [-1,1])for(const route of ['E','F','FX']){
  test('Kew Gardens '+route+' '+dir+' has separate galleries and the Union Turnpike return ramp',t=>{
    const {state,data,path}=visit(t,'F06',route,dir,13,['EL435','EL436'])
    const {main}=state
    const p=(u,v)=>point(u,v,4.572)
    const curb=(u,v)=>point(u,v,3.967)
    const {nyc,plan}=data
    assert.equal(plan.rails.length,4)
    assert.equal(main.flights.filter(q=>q.o.ramp).length,1)
    assert.equal(main.flights.filter(q=>q.o.rise&&!q.o.ramp).length,12)
    for(const k of [-1,1]){
      const at=local(main.axis,p(0,k*20.618))
      const q=nyc.walk(at.d,at.x,-main.ctx[0].north*k*43,0,at.height)
      const place=position(main.axis,q.d,q.x,q.height)
      assert.ok(place.v*k>17.853,'underpass lane crossed from '+k)
    }
    path('78 Avenue platform connection',[p(-9.327,-40.421),p(9.327,-40.421)],true)
    path('east platform connection',[p(-8.773,53.746),p(8.773,53.746)],true)
    path('78 Avenue sidewalk to sidewalk',[p(-21.861,-65.933),p(-21.861,-87.872),p(31.074,-87.872)],true)
    path('80 Road sidewalk to sidewalk',[p(-19.762,94.316),p(17.443,94.316),p(17.443,112.606)],true)
    path('Union Tpke ramp and entrance',[curb(35.171,20.678),curb(33.671,20.678),curb(33.671,13.096),
      curb(11.835,13.096),curb(11.835,16.952),p(27.674,16.952),p(27.674,21.316),p(-6.66,21.316)],true)
    path('78 Av wide gate',[p(3.581,-87.361),p(3.581,-80.677)],true)
    path('80 Rd wide gate',[p(2.797,87.694),p(2.797,94.316)],true)
    const signs=new Set()
    data.steps.group.traverse(m=>{if(m.material)signs.add(m.material.name)})
    for(const key of ['atlas-booth-N336','lexington-street-EL434','queens-union-north','turnpike-ramp','kew-pressed-glass']){
      assert.ok([...signs].some(name=>name===key||name.startsWith(key+'-fit-')),key)
    }
    for(const key of ['queens-divider-F06','queens-F06-caption','tower-F06'])assert.ok(data.keys.has(key),key)
  })
}

for(const dir of [1,-1])for(const route of ['F','FX']){
  test('Briarwood '+route+' '+dir+' has separate paid walks and a public crossing to Main Street',t=>{
    const {state:{main},data,path}=visit(t,'F05',route,dir,8,[])
    for(const key of ['queens-F05-tablet','queens-F05-caption','briarwood-overplate'])assert.ok(data.keys.has(key),key)
    const signs=new Set()
    data.steps.group.traverse(m=>{if(m.material)signs.add(m.material.name)})
    for(const key of ['lexington-street-EL424','atlas-booth-N337','briarwood-district'])assert.ok(signs.has(key),key)
    const p=(u,v)=>point(u,v,4.572)
    for(const {deck} of main.ctx){
      const side=deck.uptown?1:-1
      const edge=deck.inward>0?deck.left:deck.right
      const u=position(main.axis,deck.d,edge+deck.inward*1.536).u
      path('platform',[point(u,-86.13),point(u,86.13)],true)
      path('lobby',[p(side*1.964,-85.419),p(side*1.964,14.15)],true)
      path('fare control',[p(side*1.964,-40.3285),p(side*7.849,-40.3285)],true)
      path('paid path',[p(side*7.747,-85.419),p(side*7.747,6.518)],true)
      const r=local(main.axis,p(side*6.111,-12.734))
      const x=data.nyc.walk(r.d,r.x,0,-side*main.ctx[0].north*4,r.height)
      assert.ok(position(main.axis,x.d,x.x,x.height).u*side>4.269)
    }
    path('through underpass',[p(0,13.495),p(-25.861,13.495),p(-87.43,-32.892),p(-92.247,-32.892),
      p(-92.247,-40.228),p(-95.113,-40.228)],true)
    path('street stair',[p(-92.247,-32.892),p(-92.247,-25.739),p(-95.113,-25.739)],true)
    path('Van Wyck Boulevard',[p(-19.981,13.495),p(-19.981,24.244)],true)
    path('Maple Grove',[p(0,13.495),p(10.066,13.495),p(10.066,113.66)],true)
  })
}

for(const [id,count,west,east] of [['F04',9,-85.456,61.163],['F03',10,-81.83,33.658],['F02',11,-81.945,38.228]]){
  for(const route of ['F','FX'])for(const dir of [1,-1]){
    test('Hillside Avenue '+id+' '+route+' '+dir+' serves both ends from each platform',t=>{
      const {state:{main},data,path}=visit(t,id,route,dir,count,[])
      const p=(u,v)=>point(u,v,4.572)
      for(const {deck} of main.ctx){
        assert.equal(deck.island,id==='F03')
        const edge=deck.inward>0?deck.left:deck.right
        const u=position(main.axis,deck.d,edge+deck.inward*(deck.island?.587:1.538)).u
        path('boarding lane',[point(u,-86.23),point(u,86.09)],true)
      }
      assert.ok(data.keys.has('queens-'+id+'-caption'))
      if(id!=='F03')assert.ok(data.keys.has('queens-'+id+'-tablet'))
      const v=id==='F02'?16.296:-15.262
      path('cross tracks',[p(-7.483,v),p(7.483,v)],true)
      path('fare hall',[p(1.596,west+3.7),p(1.596,east-3.7)],true)
      const entry=id==='F04'?3.1885:id==='F03'?3.9715:2.797
      const out=id==='F04'?3.736:id==='F03'?3.025:3.58
      path('eastern bank',[p(entry,east-2.76),p(entry,east+2.73)],true)
      path('western bank',[p(out,west-2.76),p(out,west+2.73)],true)
      if(id==='F04'){
        assert.ok(data.keys.has('sutphin-closed'))
        path('exit only',[p(10.283,83.136),p(10.283,89.427)])
        path('Sutphin Blvd',[p(6.141,65.681),p(18.699,65.681)],true)
        path('144 St',[p(-6.11,-104.76),p(-20.411,-104.76)],true)
      }else if(id==='F03'){
        path('Parsons south',[p(3.182,46.056),p(24.921,46.056)],true)
        path('153 St',[p(-4.154,-91.649),p(-15.335,-91.649)],true)
      }else{
        const keys=new Set()
        data.steps.group.traverse(m=>{if(m.material)keys.add(m.material.name)})
        assert.ok(keys.has('169-overhead'))
        assert.ok(keys.has('169-queens'))
        assert.ok(data.keys.has('169-library'))
        path('eastern gate',[p(2.4055,54.918),p(2.4055,74.194)],true)
        for(const side of [-1,1]){
          const d=74.913+side*.598
          path('paired flight '+side,[p(2.4055,d),p(7.141,d),point(10.136,d,3.912),
            point(10.136,74.913+side*11.621)],true)
        }
        path('east crossover',[p(7.139,75.622),p(-7.197,75.622)],true)
        path('Homelawn',[p(-4.114,51.214),p(-14.326,51.214),p(-14.326,95.766),p(-17.821,95.766)],true)
        path('eastern street stair',[p(1.692,52.581),p(14.366,52.581),p(14.366,68.312),p(18.02,68.312)],true)
        path('169 Street',[p(-2.316,51.214),p(-23.314,51.214)],true)
        path('168 Street',[p(3.027,-109.253),p(22.05,-109.253)],true)
      }
    })
  }
}

for(const route of ['F','FX'])for(const dir of [1,-1]){
  test('Jamaica–179 St '+route+' '+dir+' links both islands, fare controls and the street lift',t=>{
    const {state,data,path}=visit(t,'F01',route,dir,8,['EL432','EL433'])
    const {main}=state
    const [south,north]=hubLifts(state).map(l=>liftMouth(l,true)).sort((a,b)=>a.u-b.u)
    const p=(u,v)=>point(u,v,4.572)
    for(const {deck} of main.ctx){
      assert.ok(deck.island)
      const edge=deck.inward>0?deck.left:deck.right
      const u=position(main.axis,deck.d,edge+deck.inward*.587).u
      path('platform',[point(u,-86.214),point(u,86.081)],true)
    }
    assert.ok(south.u< -5&&north.u>5)
    path('paid crossover',[south,p(south.u,44.8),p(north.u,44.8),north],true)
    path('179 Pl street lift',[p(1.543,44.8),p(5.929,44.8),p(5.929,55.16),p(13.01,55.16),
      p(13.01,32.197),p(14.56,32.197)],true)
    path('Midland Parkway',[p(5.929,55.16),p(1.543,55.16),p(1.543,151.858),p(-18.233,151.858)],true)
    path('178 St',[p(1.543,44.8),p(1.543,-35.61),p(4.7545,-35.61),p(4.7545,-42.395),p(1.543,-42.395),
      p(1.543,-109.244),p(-18.215,-109.244)],true)
    const signs=new Set()
    data.steps.group.traverse(m=>{if(m.material)signs.add(m.material.name)})
    assert.ok(signs.has('lexington-street-EL431'))
    assert.ok(signs.has('atlas-booth-N343'))
    assert.ok(signs.has('queens-jamaica-monastery'))
    for(let j=0;j<4;j++)assert.ok(signs.has('jamaica-brace-'+j))
  })
}

