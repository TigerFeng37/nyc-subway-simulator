import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks} from '../src/union.ts'
import {districtClear,districtOrigins} from '../src/nyc-mixed-stations.ts'
import {avenue,position,local} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {hallFlow} from '../src/scene/hub-pedestrians.ts'
import {crossLevel} from './cross-level.mjs'
import {close} from './atlas-station.mjs'

const floor=avenue(0),flatbush=7.105075,president=9.4375,h=23*.3048
const S=(d,x,y=0)=>position(floor,d,x,y)
const U=(d,x)=>S(d,x,h)

function layout(data,route,dir,rails,lane,choice,surfaces){
  const {state,course,stop,at,nyc,batch,steps,ray,both}=data
  const {id,axis,ctx}=state.main
  const centers=ctx[0].plan.rails.map(r=>position(axis,axis.d,r).u).sort((a,b)=>a-b)
  assert.equal(centers.length,rails.length)
  for(const [i,x] of centers.entries())close(x,rails[i],id+' rail '+i)
  assert.equal(hubLifts(state).length,0)
  const survey=districtOrigins(course).filter(q=>q.site.tracks[id])
  assert.equal(survey.length,1)
  const {site}=survey[0],track=site.tracks[id]
  close(track.h,state.frame(floor,0).y)
  for(const f of state.main.flights.filter(f=>f.axis)){
    const {u,v}=position(f.axis,f.o.ascent>0?f.o.z:f.o.a,(f.o.r+f.o.l)/2)
    const c=Math.cos(track.angle),s=Math.sin(track.angle)
    close(f.to+track.h,site.street,id+' street')
    assert.ok(districtClear(survey,site.x+track.u+s*v+c*u,site.z-track.v-c*v+s*u),id+' stair '+[u,v])
  }
  for(const k of [-1,1]){
    const p=at(S(0,k*choice))
    const trains=nyc.choice(p.d,p.x,p.height)?.trains.map(t=>[t.route,t.dir]).sort()
    const expected=['2',id==='236'?'3':'5'].filter(r=>r!==route||id==='236'&&dir!==-k)
    assert.deepEqual(trains,expected.map(r=>[r,-k]))
    both('clear platform lane '+k,[S(-75,k*lane),S(75,k*lane)])
  }
  const flow=hallFlow({batch,st:stop})
  assert.ok(flow.lanes.length>=2,'concourse walkers')
  for(const {a,z,x,axis} of flow.lanes){
    both(id+' concourse lane '+x,[position(axis,a,x),position(axis,z,x)])
  }
  const keys=new Set()
  for(const group of [batch.group,steps.group])group.traverse(o=>keys.add(o.material?.name))
  for(const k of ['atlas-roosevelt-mesh','atlas-eastern-whitewash',...surfaces])assert.ok(keys.has(k),k)
  if(!ray)return
  // The two innermost rails at Bergen carry B Division cars.
  for(const rail of ctx[0].plan.rails){
    const radius=Math.abs(rail-axis.x)<3?1.522:1.292
    for(const x of [-radius,0,radius])for(const y of [2.22,4.055]){
      let previous
      for(let d=-79.5;d<=79.5;d+=3){
        const p=course.place(stop.d+d,rail+x,y),v=new Vector3(p.x,p.y,p.z)
        if(previous)ray(previous,v,id+' train clearance '+[rail,x,d,y])
        previous=v
      }
    }
  }
}

for(const dir of [-1,1]){
  for(const route of ['2','3'])test('IRT Bergen Street '+route+' direction '+dir,t=>{
    const data=crossLevel(t,'236',route,dir)
    const {state,both,allFlights,at,nyc}=data
    layout(data,route,dir,[-10.423,-6.35,-2.075,2.075,6.35,10.423],13.728,13.266,[
      'atlas-nostrand-B-insert','atlas-nostrand-bergen','atlas-nostrand-extension-bergen',
      'atlas-booth-R058','bergen-hxt','bergen-heet','nostrand-stair-bergen-east','nostrand-stair-bergen-west'])
    assert.equal(state.main.ctx.length,2)
    assert.equal(allFlights(),5)
    for(const k of [-1,1]){
      const d=k>0?-19.25:2.625
      const start=[S(d,k*13.748),S(d,k*19.312)]
      both('north entrance '+k,[...start,S(k>0?-3.5:19.324,k*19.312,flatbush)])
      both('south entrance '+k,[...start,S(k>0?-35.05:-14.09,k*19.312,flatbush)])
      if(k<0){
        const axis=state.main.flights.at(-1).axis
        assert.ok(axis.s<-.55&&axis.c>.71)
        both('second southwest entrance',[...start,S(2.224,-21.136),
          position(axis,-.534,0),position(axis,14.723,0,flatbush)])
      }
      const p=at(start[0])
      const other=nyc.walk(p.d,p.x,0,-k*27.5*state.main.axis.c,0)
      assert.ok(local(floor,position(state.main.axis,other.d,other.x)).x*k>11.882,'no crossover')
    }
  })

  for(const route of ['2','5'])test('President St–Medgar Evers College '+route+' direction '+dir,t=>{
    const data=crossLevel(t,'241',route,dir)
    const {state,both,allFlights,trace}=data
    layout(data,route,dir,[-4.5255,4.5255],1.984,1.984,[
      'atlas-nostrand-P-insert','atlas-nostrand-extension-president','nostrand-president','nostrand-college',
      'nostrand-R277','union-ES304-tread','nostrand-stair-president'])
    assert.equal(state.main.ctx.length,1)
    assert.equal(allFlights(),4)
    const [stair,belt]=state.main.flights
    assert.equal(belt.o.motor,1)
    assert.equal(stair.o.ascent,-belt.o.ascent)
    close(belt.to,h)
    for(const k of [-1,1]){
      const x=k<0?-16.09:16.98
      const exit=[U(18.806,0),U(18.806,k*2.064),U(31.336,k*2.064),U(31.336,0),
        U(38.481,0),U(38.481,x),S(29.824,x,president)]
      both('double flight to street '+k,[S(2.021,k*1.984),S(2.021,0),...exit])
      trace('ES304 to street '+k,[S(37.711,k*1.984),S(37.711,0),...exit])
    }
  })

  for(const route of ['4','5'])test(route+' through the six-track Bergen box, direction '+dir,()=>{
    const {line}=unionJourney(route,dir,false,true)
    const c=new Course(line,dir,unionTracks(line))
    const stop=c.scenery.find(s=>s.nyc?.id==='236')
    assert.ok(stop.nyc.passing)
    assert.ok(!c.stations.some(s=>s.nyc?.id==='236'))
    const {rails}=stop.nyc.decks
    assert.equal(rails.length,6)
    close(rails[1],0)
    close(rails[0],4.073)
    close(rails[2],-4.275)
  })
}
