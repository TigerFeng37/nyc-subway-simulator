import { test } from 'node:test'
import assert from 'node:assert/strict'
import { HighAdapt, ResolutionPolicy, useAmbientOcclusion } from '../src/scene/adaptive.ts'
import { defaults } from '../src/preferences.ts'

function clock(){
  const policy=new ResolutionPolicy()
  let time=1
  const changes=[]
  policy.sample(time)
  function render(duration,dt){
    const end=time+duration
    while(time<end){
      const changed=policy.sample(time+=dt)
      if(changed)changes.push(policy.scale)
    }
  }
  return {policy,changes,render}
}
test('one hitch or hidden-tab gap does not lower resolution',()=>{
  const {policy,changes,render}=clock()
  for(let i=0;i<5;i++){
    render(1200,16.67);render(1,148);render(700,8.33);render(1,500)
  }
  assert.equal(policy.scale,1)
  assert.deepEqual(changes,[])
})
test('quality recovers gradually to native after sustained overload',()=>{
  const {policy,changes,render}=clock()
  render(9200,41.66)
  assert.deepEqual(changes,[.88,.76,.64])
  render(9500,25)
  assert.equal(policy.scale,.64)
  render(920,16.67)
  assert.equal(policy.scale,.64)
  render(17000,16.67)
  assert.deepEqual(changes,[.88,.76,.64,.76,.88,1])
  render(2000,40)
  policy.reset()
  assert.equal(policy.scale,1)
})
test('a slow scene interleaved with a short light interval does not oscillate',()=>{
  const {changes,render}=clock()
  for(let i=0;i<4;i++){render(3000,42);render(2100,12)}
  assert.deepEqual(changes,[.88,.76,.64])
})
test('automatic ambient occlusion yields at minimum resolution and respects manual overrides',()=>{
  const {policy,render}=clock()
  const enabled=(quality,ambientOcclusion=defaults.ambientOcclusion)=>
    useAmbientOcclusion({...defaults,quality,ambientOcclusion},policy.scale)
  assert.equal(enabled('high'),true)
  assert.equal(enabled('low'),false)
  assert.equal(enabled('low','on'),true)
  assert.equal(enabled('high','off'),false)
  assert.equal(enabled('auto'),true)
  render(3100,42)
  assert.equal(enabled('auto'),true)
  render(2000,42)
  assert.equal(enabled('auto'),false)
  assert.equal(enabled('auto','on'),true)
  render(6500,16)
  assert.equal(enabled('auto'),true)
  assert.equal(enabled('auto','off'),false)
})

// A frame-time model: dt is a function of the policy's current state, so a degrade only helps if the model says so.
function highClock(base=4.2e6){
  const policy=new HighAdapt()
  policy.configure(base,4)
  let time=1
  const steps=[]
  policy.sample(time)
  function render(duration,model){
    const end=time+duration
    const f=typeof model==='function'?model:()=>model
    while(time<end){
      if(policy.sample(time+=f(policy)))steps.push([policy.msaa,policy.scale])
    }
  }
  return {policy,steps,render}
}
const fill=p=>(5+35*p.scale**2)*(p.msaa?1.25:1)   // 50 ms at full settings, fill-bound
test('High holds full settings on a GPU that keeps 60 fps, through hitches and paused tabs',()=>{
  const {policy,steps,render}=highClock()
  for(let i=0;i<6;i++){render(1200,16.67);render(1,148);render(700,8.33);render(1,500)}
  render(20000,16.67)
  assert.deepEqual(steps,[])
  assert.equal(policy.scale,1)
  assert.equal(policy.msaa,true)
})
test('High drops MSAA first, then render scale toward the floor, and never below it',()=>{
  const {policy,steps,render}=highClock()
  render(40000,fill)
  assert.deepEqual(steps[0],[false,1])
  assert.ok(steps.slice(1).every(([msaa,scale],i)=>!msaa&&scale<steps[i][1]))
  assert.ok(Math.abs(policy.scale-.7)<.01,String(policy.scale))
  const at=steps.length
  render(20000,fill)
  assert.equal(steps.length,at)
})
test('High never goes below Low pixel count: a small canvas keeps scale 1 and only gives up MSAA',()=>{
  const {policy,render}=highClock(.9e6)
  render(30000,fill)
  assert.equal(policy.scale,1)
  assert.equal(policy.msaa,false)
  const mid=highClock(1.2e6)
  mid.render(40000,fill)
  assert.ok(mid.policy.scale>=Math.sqrt(.96/1.2)-.01,String(mid.policy.scale))
})
test('High recovers when load is removed, one rung at a time, and backs off after a failed probe',()=>{
  const {policy,render}=highClock()
  render(30000,fill)
  assert.ok(policy.scale<1)
  render(90000,10)
  assert.equal(policy.scale,1)
  assert.equal(policy.msaa,true)
  // Full settings never fit but a lower rung does: probes must get rarer, not cycle forever.
  const cycle=highClock()
  cycle.render(600000,p=>p.scale>.8||p.msaa?40:12)
  assert.ok(cycle.steps.length<45,String(cycle.steps.length))
})
test('High targets a whole fraction of a fast display refresh, never above 60 fps',()=>{
  const {policy,render}=highClock()
  render(3000,8.33)
  assert.ok(Math.abs(policy.target-16.67)<.2)
  const rate=highClock()
  rate.render(3000,6.94)
  assert.ok(Math.abs(rate.policy.target-13.89)<.2)
})
test('a 30 Hz frame cap leaves High at full settings',()=>{
  const {policy,render}=highClock()
  render(60000,33.33)
  assert.equal(policy.scale,1)
  assert.equal(policy.msaa,true)
  assert.ok(policy.cap>30)
})
test('a CPU-bound scene, where fewer pixels do not help, reverts the step and stops trying',()=>{
  const {policy,steps,render}=highClock()
  render(60000,40)
  assert.equal(policy.scale,1)
  assert.equal(policy.msaa,true)
  const at=steps.length
  render(30000,40)
  assert.equal(steps.length,at)
  // A real fill-bound slowdown after the cap is still answered.
  render(30000,p=>40+fill(p))
  assert.equal(policy.msaa,false)
})
test('a step that helped is kept even when vsync hides the MSAA saving',()=>{
  const {policy,render}=highClock()
  // 25 ms at full settings quantizes to 33.3 until the scale step brings it under 16.7.
  render(60000,p=>{const g=(3+22*p.scale**2*(p.msaa?1.1:1)*(p.scale<.9?.45:1));return g>16.7?33.33:16.67})
  assert.ok(policy.scale<1)
  assert.equal(policy.msaa,false)
})
