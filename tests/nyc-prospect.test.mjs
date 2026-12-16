import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Vector3} from 'three'
import {districtClear,districtOrigins} from '../src/nyc-mixed-stations.ts'
import {avenue,local,position} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {hallFlow,pose} from '../src/scene/hub-pedestrians.ts'
import {close} from './atlas-station.mjs'
import {crossLevel} from './cross-level.mjs'

const grid=avenue(0)
const P=(d,x,h=0)=>position(grid,d,x,h)
const empire=4.752,lincoln=213.4375*.0254

function clearance({state,course,ray},bound){
  if(!ray)return
  const {ctx,st}=state.main
  for(const rail of ctx[0].plan.rails)for(const x of [-1.482,0,1.482]){
    let previous
    for(let d=-bound;d<=bound;d+=3){
      const p=course.place(st.d+d,rail+x,4.299),v=new Vector3(p.x,p.y,p.z)
      if(previous)ray(previous,v,st.nyc.id+' roof of train '+[rail,x,d])
      previous=v
    }
  }
}

function materials({batch,steps},names){
  const present=new Set()
  for(const group of [batch.group,steps.group])group.traverse(o=>present.add(o.material?.name))
  for(const name of names)assert.ok(present.has(name),name)
}

function ride({state,at,nyc},e){
  const {axis:a,rise,code}=e.spec
  let p=at(position(a,-1.41,0))
  const call=d=>{
    const dest=at(position(a,d,0))
    const dt=dest.d-p.d,dx=dest.x-p.x,dist=Math.max(1,Math.hypot(dt,dx)/.071)
    p=nyc.times.walk(p.d,p.x,p.height,dt/dist,dx/dist,.05)
    const q=local(a,position(state.main.axis,p.d,p.x,p.height))
    return Math.abs(q.d-d)<.001
  }
  const approach=d=>{
    for(let i=0;i<140;i++)if(call(d))return
    assert.fail(code+' blocked at '+d)
  }
  for(const h of [rise,0]){
    approach(1.13)
    for(let j=0;j<240&&e.stage!=='leaving';j++)call(1.13)
    assert.equal(e.stage,'leaving',code)
    close(e.floor,h,code+' arrival')
    close(p.height,h,code+' cabin')
    approach(-1.48)
    close(p.height,h,code+' landing')
  }
}

for(const route of ['Q','B','SF'])for(const dir of [-1,1]){
  test('Prospect Park via '+route+' direction '+dir,t=>{
    const data=crossLevel(t,'D26',route,dir)
    const {state,at,both,allFlights,nyc,batch}=data
    const {ctx,axis}=state.main
    const rails=ctx[0].plan.rails.map(x=>position(axis,axis.d,x).u).sort((a,b)=>a-b)
    for(const [j,x] of [-12.399,-1.745,2.115,12.399].entries())close(rails[j],x,'track '+j)
    assert.equal(ctx.length,2)
    const choice=x=>{
      const p=at(P(0,x))
      return nyc.choice(p.d,p.x,p.height)?.trains.map(v=>[v.route,v.dir]).sort()
    }
    assert.equal(choice(-9.68),undefined,'west storage track')
    for(const k of [-1,1]){
      const trains=['B','Q'].filter(r=>r!==route||dir!==-k)
      assert.deepEqual(choice(k*4.42),trains.map(r=>[r,-k]))
    }
    if(route!=='SF')assert.deepEqual(choice(9.68),[['SF',-1]])
    assert.equal(allFlights(),7)
    const elevators=hubLifts(state)
    assert.deepEqual(elevators.map(e=>e.spec.code).sort(),['EL382','EL383'])
    for(const e of elevators){
      const {axis:a,rise}=e.spec,k=Math.sign(a.u),x=a.u-k*2.993
      close(rise,lincoln)
      ride(data,e)
      both('Lincoln Road lift bridge',[
        P(a.v-1.48,a.u,rise),P(-75.721,a.u,rise),P(-75.721,x,rise),
        P(-94.9,x,rise),P(-94.9,.196,rise),P(-102.712,.196,rise),
        P(-102.712,.926,rise),P(-109.33,.926,rise)
      ])
    }
    for(const k of [1,-1]){
      const x=k>0?7.257:-7.072,u=x-k*1.126
      both('Flatbush Avenue via S2',[
        P(10,x),P(27,x,empire),P(27,.412,empire),P(46.312,.412,empire),
        P(46.312,0,empire),P(61.557,0,empire+1.864)
      ])
      both('inner Brighton stair',[P(48,u),P(27,u,empire),P(27,0,empire)])
      for(const t of [-1,1]){
        both('south double stair',[P(-73,x+t*.49),P(-94,x+t*.49,lincoln),P(-94,0,lincoln),P(-98,0,lincoln)])
      }
    }
    for(const [x,lim] of [[4.396,89],[-4.031,89],[10.126,23],[-10.126,23]])
      both('trackside '+x,[P(-90,x),P(lim,x)])
    const flow=hallFlow({batch,st:state.main.st})
    assert.equal(flow.lanes.filter(l=>l.axis.h===lincoln).length,2)
    assert.equal(flow.lanes.filter(l=>l.axis.h===empire).length,2)
    materials(data,['prospect-pressed-clay','prospect-iron','lincoln-house','flatbush-house','prospect-malbone','atlas-booth-R196'])
    clearance(data,114)
  })
}

for(const dir of [-1,1]){
  test('Park Place west platform to both street grades direction '+dir,t=>{
    const data=crossLevel(t,'S03','SF',dir)
    const {state,course,allFlights,both,batch}=data
    const {ctx,st,axis}=state.main
    assert.deepEqual(ctx[0].plan.rails,[0])
    assert.ok(position(axis,axis.d,ctx[0].deck.left).u<0&&position(axis,axis.d,ctx[0].deck.right).u<0)
    const survey=districtOrigins(course).filter(q=>q.site.site==='141')
    assert.equal(survey.length,1)
    const {site}=survey[0],track=site.tracks.S03
    for(const [d,x] of [[-14.96,-15.6],[-30.04,-17.74],[3,-23.22],[37,-11.12]]){
      const u=Math.sin(track.angle)*d+Math.cos(track.angle)*x
      const v=Math.cos(track.angle)*d-Math.sin(track.angle)*x
      assert.ok(districtClear(survey,site.x+u,site.z-v))
    }
    assert.equal(allFlights(),9)
    assert.equal(state.main.flights.filter(q=>q.o.ramp).length,7)
    assert.equal(hubLifts(state).length,0)
    both('platform',[P(-29,-2.471),P(25,-2.471)])
    const upper=[
      P(-14.96,-3.61),P(-14.96,-11.42),P(-12.45,-11.42),P(-12.45,-16.79),
      P(-8.82,-16.79),P(-8.82,-11.12),P(-1.72,-11.12)
    ]
    const street=[P(4.71,-11.12,-2.026),P(4.71,-11.658,-2.026),P(49,-11.658,-4.834)]
    both('Prospect Place shortcut',[...upper,...street])
    both('Prospect Place step-free',[...upper,P(-1.72,-23.22,-.83),P(4.71,-23.22,-1.196),...street])
    for(const k of [-1,1]){
      const x=-17.74+k*.49
      both('Park Place stair',[P(-14.96,-3.61),P(-14.96,x),P(-34,x,-4.834)])
    }
    const flow=hallFlow({batch,st})
    assert.equal(flow.lanes.length,4)
    const ramp=flow.lanes.filter(l=>l.grade)
    assert.equal(ramp.length,2)
    for(const lane of ramp){
      const floor=flow.frame(lane.axis,lane.a).y
      for(const i of [1,2,3]){
        const d=5.716+(47.57-5.716)*i/4
        const point=pose(flow,lane,{...lane.people[0],start:d-lane.a},0)
        close(point.y,floor-2.026-i*.702+.004,'passenger on ramp landing')
      }
    }
    materials(data,['prospect-trains-both-ways','prospect-truss-stripe','park-place-reader','atlas-booth-R411'])
    clearance(data,60)
  })
}
