import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair} from './paid-crossing.mjs'
import {harlemIds,details} from '../src/nyc-ind-harlem.ts'
import {local,position,roomFrame} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'

for(const id of harlemIds)for(const route of details(id).routes)for(const dir of [1,-1]){
  test('Harlem '+id+' every street arm '+route+' '+dir,t=>{
    const {state,tracks,flights,services,path}=crossing(t,id,route,dir),{main}=state
    tracks()
    const {site,heads,routes,controls,edges}=details(id),{u,v,h,angle}=site.tracks[id]
    assert.equal(services.get(id),routes)
    assert.equal(hubLifts(state).length,0)
    const count={A10:9,A11:10,A14:6,A16:4,A17:7}
    assert.equal(flights()[id],count[id])
    const axis=roomFrame(u,v,h,angle),m=(d,x)=>position(axis,d,x,3.912),p=(d,x)=>position(axis,d,x)
    const surface=main.flights.filter(o=>o.axis&&o.to===site.street)
    assert.equal(surface.length,heads.length)
    const curb=heads.map(s=>{
      const stair=surface.find(q=>{
        const top=local(axis,pair(main,q)[1])
        return Math.abs(top.x-s.x)<.001&&Math.abs(top.d-s.d)<.91
      })
      assert.ok(stair)
      return pair(main,stair)
    })
    // Walk each directional exit from the correct platform through its
    // gate to the bottom tread. The checked reverse starts on the curb.
    for(const c of controls){
      const {k,d,reach,rotors,counters}=c
      const x=id==='A14'?14.972:id==='A16'?11.792:11.782
      const offset=rotors?(1-rotors)*.947:-k*(counters*.3915+.105+1.126)
      const a=d+offset,b=(x+(rotors?3.017:4.322))*k
      for(const j of edges[reach].heads){
        const foot=local(axis,curb[j][0])
        const way=[p(a,(x-1.6)*k),p(a,b)]
        if(id==='A16'&&j===0)way.push(p(-65.33,b),p(-65.33,foot.x))
        else if(id==='A14'&&j===2)way.push(p(a,19.556),p(-71.331,19.556),p(-71.331,foot.x))
        else if(id==='A14'&&j===4)way.push(p(-72.111,b),p(-72.111,foot.x))
        else if(id==='A17')way.push(p(a,-29.688),p(foot.d,-29.688))
        else way.push(p(foot.d,b))
        path(id+' curb '+j,[...way,...curb[j]],true)
      }
    }
    if(id==='A14'||id==='A16')return
    // The remaining flights are all in the paid concourse. Check
    // crossovers in both directions and both upper gate lines at 163.
    for(const q of main.flights.filter(o=>!o.axis)){
      const [a,z]=pair(main,q),k=local(axis,z)
      path('mezzanine landing '+k.d,[a,z,m(k.d,0)],true)
    }
    if(id==='A10'){
      const north=[m(-33,2.797),m(-15.601,2.797),m(-15.601,-12.49)]
      const south=[m(-77.236,2.797),m(-94.621,2.797)]
      path('162 easement',[...north,...curb[0]],true)
      path('161 east',[...south,m(-94.621,19.83),...curb[1]],true)
      path('161 west',[...south,m(-94.621,-24.92),...curb[2]],true)
    }
    if(id==='A11'){
      for(const [j,pair] of curb.entries()){
        const foot=local(axis,pair[0]),d=j===3?57.41:j===2?44.13:41.062
        const way=[m(29.123,1.086),m(34.911,1.086),m(34.911,3.1885),m(44.319,3.1885)]
        if(j===3)way.push(m(44.319,18.114),m(d,18.114),m(d,foot.x))
        else way.push(m(d,foot.x))
        path('155 stairs '+j,[...way,...pair],true)
      }
    }
    if(id==='A17'){
      const south=[m(-62.129,2.797),m(-76.446,2.797)]
      path('109 west',[...south,m(-76.446,-15.484),m(-47.664,-15.484),m(-47.664,-21.14),...curb[1]],true)
      path('Central Park',[...south,m(-76.446,14.68),...curb[2]],true)
    }
  })
}
