import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Simulation} from '../src/simulation.ts'
import {mix,smoothstep} from '../src/lines.ts'
import {exterior} from '../src/scene/exterior.ts'
import {Clearance} from '../src/scene/clearance.ts'
import {course} from './nyc-render-helpers.mjs'

// 137 St–City College is underground and 125 St is on the Manhattan Valley
// viaduct, so the run between them crosses the 1 train's portal.
test('exterior lens clearance changes continuously across the Broadway–7 Av portal and both stations',t=>{
  for(const dir of [1,-1]){
    const c=course('1',dir)
    const sim=new Simulation(c,{line:c.line,start:dir===1?12:13,dir},'ride')
    assert.deepEqual([c.stations[c.travelIndex(12)].nyc.id,c.stations[c.travelIndex(13)].nyc.id],['115','116'])
    const poses=[[0,0],[-.85,-.92],[1.1,-.97]]
    const last=poses.map(()=>null)
    const covered=new Set()
    let worst=0,heightStep=0
    while(!sim.results.length&&sim.elapsed<210){
      sim.step(1/60)
      covered.add(c.tunnel(sim.position))
      const face=sim.stopped?sim.current.side:mix(sim.current.side,sim.target.side,smoothstep(.24,.76,sim.progress))
      poses.forEach(([pan,tilt],i)=>{
        const p=exterior(c,sim.position+c.halfTrain,face,pan,tilt,0)
        if(last[i]){
          worst=Math.max(worst,Math.abs(p.x-last[i].x))
          heightStep=Math.max(heightStep,Math.abs(p.height-last[i].height))
        }
        last[i]=p
      })
    }
    assert.ok(sim.results.length)
    assert.deepEqual(covered,new Set([true,false]))
    t.diagnostic('dir '+dir+', maximum per frame in metres '+JSON.stringify({lateral:worst,height:heightStep}))
    assert.ok(worst<.1&&heightStep<.1)
  }
})

test('a surface building above Grand Central–42 St stops above both train clearances',()=>{
  for(const dir of [-1,1]){
    const c=course('6',dir),mask=new Clearance(c)
    const st=c.stations.find(s=>s.nyc.id==='631')
    assert.ok(st&&c.tunnel(st.d))
    const track=c.frame(st.d)
    const base=mask.floor(track.x,track.z,30,40,.3)
    assert.ok(base>track.y+5.5&&base<track.y+6&&base<0,dir+' '+base)
    assert.equal(mask.floor(track.x+70000,track.z,30,40,.3),-Infinity)
  }
})
