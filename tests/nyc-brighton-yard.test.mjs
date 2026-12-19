import test from 'node:test'
import {entries,curb,level,brightonEntries,brightonLevel,brightonDrop,es346,beltRun} from '../src/scene/outdoor-ocean-walk.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {fixture,close} from './atlas-station.mjs'
import {headroom} from './hub-rays.mjs'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {beachCuts,beachPowerGap,brightonLayups,brightonScissors} from '../src/nyc-brighton-yard.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {galleryCirculation} from '../src/scene/union-gallery-layout.ts'

const sum=(batch,regex)=>batch.group.children.reduce((n,q)=>n+(regex.test(q.material.name)?q.count:0),0)
const center=q=>(q.l+q.r)/2

// Each flight must accept a real walk in both directions, not just a
// position placed on the landing. Trace the route at eye height too.
function paidWalk(data,flights,drop){
  const {nyc,batch,f}=data,ray=headroom(data)
  const eye=p=>batch.coord(p.d,p.x,f+p.height+1.673)
  const gallery=galleryCirculation(batch)
  const mid=(data.plan.left+data.plan.right)/2
  const crossings=gallery.rooms.filter(room=>room.l<mid-6.1&&room.r>mid+6.1&&
    flights.some(q=>q.a>=room.a&&q.z<=room.z))
  assert.equal(crossings.length,2,'separate paid zones under the tracks')
  assert.ok(crossings[0].a>crossings[1].z||crossings[1].a>crossings[0].z)
  close(gallery.rise,-drop)
  for(const q of flights){
    assert.ok(gallery.flights.has(q))
    const s=-q.ascent,foot=s>0?q.a:q.z,head=s>0?q.z:q.a
    const start=foot-s*.718,end=head+s*1.604
    const x=center(q),other=flights.find(v=>v!==q&&Math.abs(v.a-q.a)<.01)
    assert.ok(other)
    let p={d:start,x,height:0}
    function walk(d,x,h){
      const n=Math.max(1,Math.ceil(Math.hypot(d-p.d,x-p.x)/.235)),du=(d-p.d)/n,dx=(x-p.x)/n
      for(let i=0;i<n;i++){
        const r=nyc.walk(p.d,p.x,du,dx,p.height)
        close(r.d,p.d+du,'longitudinal step on '+q.a)
        close(r.x,p.x+dx,'lateral step on '+q.a)
        ray?.(eye(p),eye(r),'crossing '+q.a)
        p=r
      }
      close(p.height,h,'landing on '+q.a)
    }
    walk(end,x,-drop)
    walk(end,center(other),-drop)
    walk(start,center(other),0)
    const mid=nyc.walk(start,x,(head+foot)/2-start,0,0)
    close(mid.height,-drop/2)
    const guard=nyc.walk(mid.d,x,0,3,mid.height)
    assert.ok(guard.x<=q.r-.302,'walked through stair wall')
  }
}

function between(data,route){
  const {course:c,stop,batch}=data,k=c.dir
  const at=u=>stop.d+k*u
  const splits=[]
  beachCuts(c,at(k>0?-320:521),at(k>0?521:-320),splits)
  const hasJoint=u=>assert.ok(splits.some(d=>Math.abs(at(u)-d)<.001),'cut at '+u)
  const index=i=>k>0?i:3-i
  for(const [a,z,i,j] of brightonScissors){
    hasJoint(-a+1.03);hasJoint(-z-1.03)
    for(const r of [i,j])assert.equal(beachPowerGap(c,at(-(a+z)/2),index(r)),true)
  }
  if(route==='B'){
    const terminal=terminalPlan(c).ends.find(q=>q.id==='D40')
    assert.equal(terminal.crossings.length,1)
    const {a,z}=terminal.crossings[0]
    close(Math.min(Math.abs(a-stop.d),Math.abs(z-stop.d)),174.59)
    close(Math.max(Math.abs(a-stop.d),Math.abs(z-stop.d)),219.57)
  }
  const skin=batch.group.children.filter(m=>m.material.name==='rail-oxide'&&!m.isInstancedMesh)
  assert.ok(skin.length)
  for(const [i,[l,e,merge,end]] of brightonLayups.entries()){
    for(const [point,r] of [[l,i?3:0],[e,i?2:1]]){
      hasJoint(point-1.03);hasJoint(point+21.73)
      assert.equal(beachPowerGap(c,at(point+6),index(r)),true)
      assert.equal(beachPowerGap(c,at(point-3),index(r)),false)
    }
    // The non-revenue pair is built in the station batch. It may never
    // replace one of the rails returned to trains by the route geometry.
    const down=new Vector3(0,-1,0),radius=(c.line.train.gauge+.068)/2
    for(const u of [merge+.98,242.584,311.908,388.757,476.319,...(route==='Q'?[end-2.674,end+1.17]:[])]){
      const d=at(u),row=trackOffsets(c,d),road=(row[index(i*2)]+row[index(i*2+1)])/2
      assert.equal(row.length,4)
      assert.ok(row.every(x=>Math.abs(x-road)>4.16))
      close(oppositeOffset(c,d),row[route==='B'?2:3])
      for(const s of [-1,1]){
        const p=batch.coord(d,road+s*radius,.205)
        const hit=new Raycaster(p,down,0,.242).intersectObjects(skin)
        assert.equal(hit.length>0,u<end,'layup '+i+' at '+u)
      }
    }
  }
  // Both sides of the D40/D41 scenery boundary must agree to sub-mm.
  if(route==='Q'){
    const ocean=c.stations.find(s=>s.nyc.id==='D41')
    const d=c.sceneryBoundary(...[stop,ocean].sort((a,b)=>a.d-b.d))
    const before=trackOffsets(c,d,stop,d-.01*k),after=trackOffsets(c,d,ocean,d+.01*k)
    assert.deepEqual(before,after)
    for(const [d,s] of [[at(stop.half),stop],[ocean.d-k*ocean.half,ocean]])
      trackOffsets(c,d,s,d-.01).forEach((x,i)=>close(x,trackOffsets(c,d,s,d+.01)[i]))
  }
}

for(const dir of [1,-1]){
  for(const route of ['B','Q'])test('Brighton Beach '+route+' '+dir+' – both waiting rooms and six-track approach',t=>{
    const data=fixture(t,'D40',route,dir)
    const {batch,nyc,keys}=data
    assert.equal(nyc.openings.length,6)
    assert.equal(sum(batch,/^outdoor-door-Brighton Beach-BQ/),7)
    assert.ok(keys.has('outdoor-brighton-serif')&&keys.has('union-ES346-tread'))
    const foils=batch.group.children.filter(m=>m.material.name==='outdoor-brighton-foil')
    const faces=4*2*29+4*2*15
    assert.equal(foils.reduce((n,m)=>n+m.geometry.attributes.position.count/faces,0),13)
    assert.equal(sum(batch,/^coney-stabled$/),12)
    paidWalk(data,nyc.openings,brightonDrop)
    between(data,route)
  })
  test('Ocean Parkway Q '+dir+' – independent east and west houses, street hoods and vaulted bridge',t=>{
    const data=fixture(t,'D41','Q',dir)
    const {batch,nyc,keys,stop,plan}=data
    assert.equal(nyc.openings.length,4)
    assert.ok(keys.has('outdoor-ocean-ceramic')&&keys.has('outdoor-ocean-stripes'))
    assert.equal(sum(batch,/^outdoor-door-Ocean Parkway-Q/),6)
    assert.equal(sum(batch,/^outdoor-concourse-agent/),2)
    const fields=batch.group.children.filter(m=>m.material.name.startsWith('outdoor-ocean-reliefs-'))
    assert.equal(fields.reduce((n,m)=>n+m.geometry.attributes.position.count/(7*2),0),128)
    paidWalk(data,nyc.openings,4.851)
    // Park lanes pass under all three arches and stay clear of the
    // outer abutments. The middle pair runs under the plant room.
    const ray=headroom(data)
    if(!ray)return
    const mid=(plan.left+plan.right)/2
    for(const u of [-27,-3,22])for(const offset of [-2.4,2.4]){
      const d=stop.d-dir*(u+offset)
      ray(batch.coord(d,mid-13.4,-5.276),batch.coord(d,mid+13.4,-5.276),'road clearance '+u)
    }
    for(const x of plan.rails.slice(1,3))for(const side of [-1,1]){
      const car=u=>batch.coord(stop.d+dir*u,x+side*1.55,3.962)
      ray(car(38),car(60),'substation envelope')
    }
  })
}

function streetWalker(data){
  const {batch,nyc,f,course:{dir},stop,plan}=data
  const mid=(plan.left+plan.right)/2,at=u=>stop.d-dir*u,x=v=>mid-dir*v
  const eye=p=>batch.coord(p.d,p.x,p.height+f+1.673),ray=headroom(data)
  function follow(p,u,v,z){
    const d=at(u),target=x(v)
    const n=Math.max(1,Math.ceil(Math.hypot(p.d-d,p.x-target)/.233))
    const du=(d-p.d)/n,dv=(target-p.x)/n
    for(let i=0;i<n;i++){
      const r=nyc.walk(p.d,p.x,du,dv,p.height)
      const pos=' toward '+u+','+v+' from '+(stop.d-p.d)*dir+','+(mid-p.x)*dir+','+p.height
      close(r.d,p.d+du,'street blocked'+pos)
      close(r.x,p.x+dv,'side blocked'+pos)
      ray?.(eye(p),eye(r),'street walk'+pos)
      p=r
    }
    close(p.height,z)
    return p
  }
  return follow
}

for(const dir of [1,-1])test('Ocean Parkway public stairs, control lanes and lookouts '+dir,t=>{
  const data=fixture(t,'D41','Q',dir),{plan,stop,course,nyc,f}=data
  const [arch,porch,deck]=lookouts(course,stop)
  const h=-4.851,pavement=level-f,mid=(plan.left+plan.right)/2
  const at=u=>stop.d-dir*u,x=v=>mid-dir*v
  const follow=streetWalker(data)
  for(const {s,u,lo,hi} of entries)for(const end of [lo,hi]){
    const v=s*curb,east=u>0,lane=east?-2.947:-2.369
    const inner=east?55.667:-71.187,outer=east?66.181:-81.721
    const door=end+Math.sign(end-u)*.746
    let p={d:at(door),x:x(v),height:pavement}
    const route=[[door,v,pavement],[u,v,h],[u,s*9.018,h],[outer,s*9.018,h],
      [outer,lane,h],[inner,lane,h],[inner,s*6.127,h],[east?41.24:-56.542,s*6.127,0]]
    for(const q of [...route.slice(1),...route.reverse().slice(1)])p=follow(p,...q)
    const gate=nyc.walk(at(outer),x(0),-dir*(inner-outer),0,h)
    assert.ok(Math.abs(gate.d-at(inner))>1,'crossed closed fare barriers')
    const middle=nyc.walk(at(door),x(v),dir*(door-u)/2,0,pavement)
    const side=nyc.walk(middle.d,middle.x,0,dir*4,middle.height)
    assert.ok(Math.abs(side.x-x(v))<.723,'walked out through a baluster')
  }
  for(const q of [arch,porch])close(q.height,pavement)
  const start={d:stop.d+arch.offset,x:arch.x,height:arch.height}
  const north=(stop.d-start.d)*dir
  const corner=follow(start,north,(mid-porch.x)*dir,pavement)
  const entrance=follow(corner,-dir*porch.offset,(mid-porch.x)*dir,pavement)
  const ahead=follow(entrance,-dir*porch.offset,curb,pavement)
  follow(ahead,64.58,curb,h)
  const back=nyc.walk(stop.d+deck.offset,deck.x,.09,0,0)
  close(back.d,stop.d+deck.offset+.09)
})

for(const dir of [1,-1])for(const route of ['Q','B'])test('Brighton Beach '+route+' '+dir+' – street pairs and ES346',t=>{
  const data=fixture(t,'D40',route,dir),{plan,stop,course,batch,nyc,f}=data
  const [portrait,hall,platform]=lookouts(course,stop)
  const h=-brightonDrop,pavement=brightonLevel-f,mid=(plan.left+plan.right)/2
  close(h-pavement,14*.3048,'ES346 MTA rise')
  const at=u=>stop.d-dir*u,x=v=>mid-dir*v
  const follow=streetWalker(data),ray=headroom(data)
  const eye=p=>batch.coord(p.d,p.x,p.height+f+1.673)
  for(const {u,v,lo,hi} of brightonEntries)for(const end of lo===hi||u===hi?[lo]:[lo,hi]){
    const east=u>0,k=Math.sign(v),outer=east?89.421:-56.423
    let p={d:at(end+.719*Math.sign(end-u)),x:x(v),height:pavement}
    const path=[[end+.719*Math.sign(end-u),v,pavement],[u,v,h],[u,k*9.734,h],[outer,k*9.734,h],[outer,-3.414,h],
      ...east?[[81.197,-3.414,h],[81.197,0,h],[75.325,0,h],[75.325,k*6.127,h],[86.984,k*6.127,0]]:
        [[-50.353,-3.414,h],[-50.353,k*6.127,h],[-38.944,k*6.127,0]]]
    for(const q of [...path.slice(1),...path.reverse().slice(1)])p=follow(p,...q)
  }
  close(hall.height,h);close(platform.height,0);close(portrait.height,pavement)
  for(const q of [portrait,hall,platform])for(const delta of [-.09,.09]){
    const d=stop.d+q.offset
    const step=nyc.walk(d,q.x,delta,0,q.height)
    close(step.d,d+delta)
    close(step.height,q.height)
  }
  const start={d:stop.d+portrait.offset,x:portrait.x,height:portrait.height}
  const head=es346.foot-beltRun(f)
  let p=follow(start,es346.foot-.371,es346.v,pavement)
  const reverse=nyc.walk(p.d,p.x,-dir*.32,0,p.height)
  close(reverse.d,p.d,'backward entry on moving belt')
  const side=nyc.walk(p.d,p.x,0,.88,p.height)
  assert.ok(Math.abs(side.x-p.x)<.366)
  // No directional input. Test the physical tread speed until the
  // rider steps off the upper comb, then continue through fare control.
  for(let i=0;i<148&&dir*(stop.d-p.d)>head;i++){
    const r=nyc.walk(p.d,p.x,0,0,p.height,.275)
    close(r.d-p.d,.43*.275*dir,'motor motion '+i)
    ray?.(eye(p),eye(r),'escalator '+i)
    p=r
  }
  close(p.height,h,'escalator did not reach gallery')
  const toStreet=nyc.walk(p.d,p.x,-dir*5,0,p.height)
  assert.ok(dir*(stop.d-toStreet.d)<=head+.003,'accessed escalator from above')
  p=follow(p,89.321,es346.v,h)
  p=follow(p,89.321,-3.414,h)
  follow(p,81.197,-3.414,h)
})
