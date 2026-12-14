import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster} from 'three'
import {fixture,close} from './atlas-station.mjs'
import {stationLevels} from '../src/scene/atlas-levels.ts'
import {serviceLevel} from '../src/nyc-stacks.ts'
import {coneyRail,coneySite,partner} from '../src/nyc-coney.ts'

function through(ctx,s){
  const {nyc,batch,steps,f}=ctx,{o,dir,foot,from,to}=s
  const run=o.z-o.a,x=(o.l+o.r)/2,start=foot-dir*.55
  const end=foot+dir*(run+.55),span=end-start
  const walk=(p,d)=>nyc.walk(p.d,x,d-p.d,0,p.height)
  const initial={d:start,x,height:from}
  const middle=walk(initial,start+span/2)
  close(middle.height,(from+to)/2)
  const blocked=nyc.walk(middle.d,x,0,2.5,middle.height)
  assert.ok(blocked.x<o.r-.306)
  if(o.motor){
    const next=nyc.walk(middle.d,x,0,0,middle.height,.4)
    close(next.d-middle.d,dir*.43*.4)
    assert.ok(next.height>middle.height)
  }
  const landing=walk(middle,end)
  close(landing.d,end,'blocked at head of flight')
  close(landing.height,to)
  if(!o.motor){
    const back=walk(landing,start)
    close(back.d,start,'blocked return')
    close(back.height,from)
  }
  // Follow the two sloping runs and the flat landing, testing both
  // batches at eye height, including flights built on the other level.
  const k=o.motor?1.05:(run-1.16)*.5
  const pt=u=>batch.coord(foot+dir*u,x,f+s.heightAt(foot+dir*u)+1.678)
  let a=pt(-.49)
  for(const u of [0,k,run-k,run,run+.49]){
    const z=pt(u),v=z.clone().sub(a),length=v.length()
    const ray=new Raycaster(a,v.normalize(),.001,length)
    const hits=ray.intersectObjects([batch.group,steps.group])
    const hit=hits.find(q=>!['reflection'].includes(q.object.material.name))
    assert.equal(hit,undefined,'eye path through '+hit?.object.material.name+
      ' at '+(foot-ctx.stop.d).toFixed(2)+' + '+(u-length+Number(hit?.distance)).toFixed(2))
    a=z
  }
  return landing
}

for(const route of ['F','Q','FX'])for(const dir of [1,-1]){
  test('West 8 Street full-height Brighton and Culver connections '+route+' '+dir,t=>{
    const ctx=fixture(t,'D42',route,dir)
    const {batch,course:c,stop,nyc}=ctx
    const p=coneySite(c),other=serviceLevel(c,stop),base=route==='Q'?-5.5:0
    assert.ok(other)
    const {flights,floors}=stationLevels(batch)
    assert.equal(flights.length,10)
    assert.equal(floors.length,4)
    const stairs=flights.filter(q=>q.from===base&&q.to===base+5.5)
    assert.equal(stairs.length,6)
    for(const u of [-47.5,8,53.2]){
      assert.equal(stairs.filter(({o})=>Math.abs(stop.d-dir*u-(o.a+o.z)/2)<.001).length,2)
    }
    const west=[]
    let east,top
    for(const flight of flights){
      const a=through(ctx,flight)
      if(a.height===base-4.626)west.push(a)
      if(a.height<base-5) east=a
      if(flight.o.motor)top=a
    }
    assert.equal(west.length,2)
    // Cross under both tracks and reach the other platform without
    // leaving the paid side. This path may not pass through the booth.
    const [from,to]=west
    const across=nyc.walk(from.d,from.x,0,to.x-from.x,from.height)
    close(across.x,to.x)
    close(across.height,to.height)
    const motor=flights.find(q=>q.o.motor)
    close(motor.to-motor.from,37*.3048)
    const low=nyc.walk(east.d,east.x,motor.foot-motor.dir*.68-east.d,0,east.height)
    const bottom=nyc.walk(low.d,low.x,0,top.x-low.x,low.height)
    close(bottom.x,top.x,'east transfer')
    const exit=nyc.walk(top.d,top.x,0,east.x-top.x,top.height)
    close(exit.x,east.x,'escalator exit')
    // Rendered train positions match the upper/lower running rails
    // across both platform ends and through the east fork.
    for(const side of [false,true]){
      let previous
      for(let u=-310;u<=310;u++){
        const d=stop.d-dir*u,q=coneyRail(c,p,d,partner(p.line),side)
        if(previous){
          const step=Math.hypot(q.x-previous.x,q.y-previous.y,q.z-previous.z)
          assert.ok(step>.91&&step<1.11,'smooth companion curve at '+u)
        }
        if(Math.abs(u)<stop.half){
          const a=c.place(d,side===p.east?0:-3.86)
          close(q.x,a.x)
          close(q.z,a.z)
          close(q.y-a.y,other.track.y)
        }
        previous=q
      }
    }
  })
}
