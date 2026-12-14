import test from 'node:test'
import assert from 'node:assert/strict'
import {Texture,Color} from 'three'
import {SolarClock,solarPosition,startTime} from '../src/scene/solar.ts'
import {Sky} from '../src/scene/sky.ts'

test('New York summer and winter sun angles, including dusk after UTC midnight',()=>{
  for(const [date,angle,daylight] of [['2026-06-21',72.7,15.26],['2026-12-21',25.8,9.4]]){
    const day=Date.parse(date+'T15:00:00Z')
    const at=mode=>solarPosition(startTime(mode,day))
    const morning=at('dawn'),noon=at('day'),gold=at('golden'),evening=at('dusk'),night=at('night')
    assert.ok(Math.abs(gold.elevation-7)<.3&&gold.x<0&&gold.direct>.5)
    assert.ok(startTime('golden',day)<startTime('dusk',day))
    assert.ok(Math.abs(noon.elevation-angle)<.5)
    assert.ok(noon.z>0&&Math.abs(noon.x)<.01)
    assert.ok(morning.x>0&&evening.x<0)
    assert.ok(Math.abs((startTime('dusk',day)-startTime('dawn',day))/3600000-daylight)<.1)
    for(const s of [morning,evening]){
      assert.ok(s.twilight>.65&&s.windows>.45&&s.windows<.85)
      assert.ok(Math.abs(s.elevation+1.6)<.3)
    }
    assert.equal(night.windows,1)
    assert.equal(night.direct,0)
    assert.equal(noon.windows,0)
    assert.ok(noon.direct>.7)
  }
})

test('the solar clock pauses, accelerates and switches presets without jumps on a settings refresh',()=>{
  const clock=new SolarClock(),now=Date.parse('2026-06-21T23:20:00Z')
  const first=clock.sample('real',0,now)
  assert.deepEqual(first,solarPosition(now))
  assert.equal(first,clock.sample('real',0,now+500000))
  const later=clock.sample('real',4000,now+2000)
  assert.deepEqual(later,solarPosition(now+4000000))
  assert.ok(later.windows>first.windows)
  const sunset=clock.sample('dusk',4000,now)
  assert.ok(Math.abs(sunset.elevation+1.6)<.3)
  assert.equal(sunset,clock.sample('dusk',4000,now+1000))
  assert.ok(clock.sample('dusk',4300,now).windows>sunset.windows)
  assert.equal(clock.sample('night',4300,now).skyLight,0)
})

test('sky and lights transition smoothly over a full day and reuse a single material',()=>{
  const sky=new Sky(new Texture(),new Texture()),fog=new Color()
  const uniforms=sky.mesh.material.uniforms
  let previous
  for(let minute=0;minute<=1440;minute++){
    const s=solarPosition(Date.UTC(2026,5,21,0,minute))
    sky.update(s,fog,1,minute*60)
    assert.equal(uniforms,sky.mesh.material.uniforms)
    assert.ok(Math.abs(uniforms.sun.value.length()-1)<1e-8)
    assert.equal(uniforms.daylight.value,s.skyLight)
    if(previous)for(const key of ['windows','skyLight','twilight','direct'])
      assert.ok(Math.abs(s[key]-previous[key])<.045,key+' at '+minute)
    previous=s
  }
  sky.update(previous,fog,0,86400)
  assert.equal(sky.mesh.visible,false)
  sky.dispose()
})
