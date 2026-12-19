import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {RailWorld} from '../src/scene/world.ts'
import {aerial} from '../src/scene/aerial.ts'
import {railReach} from '../src/scene/ground-reflection.ts'
import {section} from '../src/union.ts'
import {solarPosition} from '../src/scene/solar.ts'
import {hall} from '../src/nyc-city-hall.ts'
import {hallSun} from '../src/scene/city-hall-daylight.ts'
import {cityHallViewNames} from '../src/scene/city-hall-views.ts'
import {stairHall,vaultAxis} from '../src/scene/city-hall-shapes.ts'
import {saloonLighting,paperLight} from '../src/train/saloon-lighting.ts'
import {decodeIrradiance} from '../src/train/saloon-irradiance.ts'
import profiles from '../src/train/saloon-lighting.json' with {type:'json'}
import {course} from './nyc-render-helpers.mjs'

// Run the scene's light placement without a WebGL renderer or reflection probes.
function lightWorld(c){
  const sun=solarPosition(Date.UTC(2026,5,21,5))
  return Object.assign(Object.create(RailWorld.prototype),{
    course:c,kit:{fixtures(){},has:()=>false},spillBuffer:[],spillTrain(){},resolution:{scale:1},sim:{elapsed:0,stopped:true,current:c.stations[0]},track:new Map(),stations:new Map(),portals:[],
    train:{floor:c.line.train.floor,cars:[new T.Group()],setInteriorCar(){}},car:0,
    camera:new T.PerspectiveCamera(),openRange:23000,scene:new T.Scene(),focus:new T.Vector3(),
    sunClock:{sample:()=>sun},sunDir:new T.Vector3(),horizon:new T.Color(),fog:new T.FogExp2(),
    rivers:{setSky(){}},probe:{reset(){}},carReflection:{},env:{texture:new T.Texture()},film:{colorSpace:'SDR',resetAdaptation(){},beam(){}},
    direct:new T.DirectionalLight(),ambient:new T.HemisphereLight(),dots:Array.from({length:4},()=>new T.PointLight()),
    lamp:new T.SpotLight(),fill:new T.SpotLight(),bounce:new T.PointLight()
  })
}

test('Old City Hall reuses warm lights on the tiled bays and filters neutral light through each opening',()=>{
  const c=course('6',1),loop=c.cityHall,world=lightWorld(c)
  world.sim.cityHall=loop
  world.sim.current=loop.station
  world.carPositions=[loop.station.d+c.halfTrain-c.lengthOfCar/2]
  world.hallLight={update:sun=>hallSun(sun).wash}
  world.switchTo('platform')
  const day=solarPosition(Date.UTC(2026,5,21,17)),night=solarPosition(Date.UTC(2026,5,21,5))
  const place=(view,i,sun)=>{
    world.hallView=cityHallViewNames.indexOf(view)
    world.eyeDistance=world.front=loop.bay(i)
    world.sunClock.sample=()=>sun
    world.lights(false)
    assert.equal(world.dots.length,4)
    assert.equal(world.bounce.intensity,0)
  }
  const at=(slot,i,x,height)=>{
    const light=world.dots[slot],p=c.place(loop.bay(i),x,height)
    assert.ok(light.position.distanceTo(new T.Vector3(p.x,p.y,p.z))<.005)
    return light
  }
  for(const i of hall.glass){
    place('Platform skylights',i,day)
    const skylight=at(2,i,3.45,6.95)
    const strength=skylight.intensity
    assert.ok(strength>0&&skylight.color.r>=skylight.color.b&&skylight.color.b>.8)
    const lamps=[at(0,i-1,vaultAxis,4.4),at(1,i+1,vaultAxis,4.4)]
    assert.ok(lamps.every(q=>q.intensity>0&&q.color.b<.4))
    const warm=lamps.map(q=>q.intensity)
    place('Platform skylights',i,night)
    assert.ok(skylight.intensity<strength*.2)
    assert.deepEqual(lamps.map(q=>q.intensity),warm)
  }
  place('Glass dome',hall.stairs,day)
  const skylight=at(0,hall.stairs,stairHall.centre,7.37)
  assert.ok(skylight.color.r>=skylight.color.b&&skylight.color.b>.8)
  const strength=skylight.intensity
  place('Glass dome',hall.stairs,night)
  assert.ok(skylight.intensity<strength*.2)
})

test('R142A ships separate cab and coach light grids with overhead illumination',()=>{
  const url=new URL('../public/models/trains/lighting/R142A.bin',import.meta.url)
  const {cab,coach}=decodeIrradiance(readFileSync(url))
  assert.notDeepEqual(cab.image.data,coach.image.data)
  for(const texture of [cab,coach]){
    const {width,data}=texture.image
    // The packed faces are -X, +X, -Y, +Y, -Z, +Z with three bytes per sample.
    const stride=width*3/6
    let down=0,up=0
    for(let start=0;start<data.length;start+=width*3){
      for(let i=0;i<stride;i++){
        down+=data[start+stride*2+i]
        up+=data[start+stride*3+i]
      }
    }
    assert.ok(up>down&&down>0)
    texture.dispose()
  }
})

test('returning to the cab turns off the interior fill without dimming the headlights',()=>{
  const c=course('6',1),world=lightWorld(c)
  const underground=c.stations.find(s=>!s.outside)
  for(const d of [c.stations[0].d,underground.d,underground.d+200]){
    world.eyeDistance=d
    world.front=d+1.07
    let head
    for(const mode of ['cab','passenger','window','cab']){
      world.switchTo(mode)
      world.lights(false)
      assert.equal(world.bounce.intensity===0,mode==='cab')
      assert.ok(world.lamp.intensity>0&&world.fill.intensity>0)
      head??=world.lamp.intensity
      assert.equal(world.lamp.intensity,head)
    }
  }
})

test('passenger and window fill stays on the selected car ceiling when looking and walking',()=>{
  const c=course('L',1),world=lightWorld(c)
  const coach=new T.Group()
  world.train.cars.push(coach)
  world.eyeDistance=world.front=c.stations[0].d
  world.switchTo('exterior')
  world.lights(false)
  const exteriorDecay=world.bounce.decay
  for(const mode of ['passenger','window']){
    world.switchTo(mode)
    world.passengerChoice(1,false)
    coach.position.set(38,4,71)
    coach.rotation.set(0,.7,0)
    world.camera.position.copy(coach.position)
    world.lights(false)
    const {bounce}=world,initial=bounce.position.clone(),intensity=bounce.intensity
    const anchor=coach.worldToLocal(initial.clone())
    assert.ok(Math.hypot(anchor.x,anchor.z)<1e-6,mode)
    const height=anchor.y-world.train.floor
    assert.ok(height>2.25&&height<c.line.train.height-world.train.floor,'above the liner and below the roof')
    assert.ok(intensity>0,mode)
    assert.ok(bounce.decay<exteriorDecay,mode)

    world.camera.rotateY(Math.PI/2)
    world.camera.rotateX(.4)
    world.lights(false)
    assert.deepEqual(bounce.position,initial,mode)
    world.camera.position.add(new T.Vector3(.5,0,3))
    world.lights(false)
    assert.deepEqual(bounce.position,initial,mode)
    assert.equal(bounce.intensity,intensity,mode)

    // The same mounting point follows a car moving onto a banked grade.
    coach.position.set(42,5,76)
    coach.rotation.set(.05,1.2,-.03)
    world.lights(false)
    assert.ok(coach.localToWorld(anchor).distanceTo(bounce.position)<1e-6,mode)
  }
  world.switchTo('exterior')
  world.lights(false)
  assert.equal(world.bounce.decay,exteriorDecay)
})

test('walking on a NYC platform does not carry a point light with the camera',()=>{
  const c=course('6',1),world=lightWorld(c)
  const station=c.stations.find(s=>s.nyc&&!s.outside)
  world.sim.current=station
  world.eyeDistance=world.front=station.d
  world.switchTo('platform')
  world.platformEye={index:station.index,d:station.d,x:station.side*(station.edge+1)}
  world.camera.position.set(3,2.8,0)
  world.lights(false)
  const fixtures=()=>world.dots.map(light=>light.position.clone())
  const initial=fixtures()
  assert.ok(world.dots.some(light=>light.intensity>0))
  assert.equal(world.bounce.intensity,0)
  world.platformEye.x+=station.side
  world.camera.position.x+=station.side
  world.lights(false)
  assert.equal(world.bounce.intensity,0)
  assert.deepEqual(fixtures(),initial)
})

test('transfer hall lights stay on the hall grid while the streaming position stays at the station',()=>{
  const c=course('6',1),world=lightWorld(c)
  const station=c.stations.find(s=>s.nyc&&!s.outside)
  world.sim.current=station
  world.eyeDistance=world.front=station.d
  world.switchTo('platform')
  const times={point:(d,x,h)=>({x,y:h,z:d-station.d})}
  world.stations.set(station.index,{nyc:{times}})
  const eye=world.platformEye={index:station.index,d:station.d+160,x:38,height:4}
  world.lights(false)
  const lit=()=>world.dots.filter(light=>light.intensity>0).map(light=>light.position.clone())
  const before=lit()
  assert.ok(before.length>0)
  for(const p of before){
    assert.ok(Math.abs(p.x-eye.x)<=6)
    assert.ok(Math.abs(p.z-160)<15)
  }
  eye.d+=.01
  eye.x+=.01
  world.lights(false)
  assert.deepEqual(lit(),before)
})

test('saloon fill remains warm and subdued on SMEEs and bright white across the NTT fleet',()=>{
  const world=Object.assign(Object.create(RailWorld.prototype),{
    train:{floor:1.1,cars:[new T.Group()]},car:0,mode:'passenger',
    camera:new T.PerspectiveCamera(),focus:new T.Vector3(),bounce:new T.PointLight()
  })
  const levels={warm:[],white:[]}
  const luminance=([r,g,b])=>r*.2126+g*.7152+b*.0722
  for(const series of Object.keys(profiles)){
    const classic=/^R(46|62A?|68A?)$/.test(series)
    world.course={line:{train:{series}}}
    const p=saloonLighting(series)
    for(const mode of ['passenger','window']){
      world.mode=mode
      for(const station of [0,1]){
        world.interiorLight(station)
        assert.deepEqual(world.bounce.color.toArray(),p.tint)
        assert.ok(world.bounce.intensity>0&&world.bounce.intensity<=p.fill,series)
      }
    }
    const [r,g,b]=p.tint
    if(classic)assert.ok(r>g&&g>b&&b<.68,series)
    else assert.ok(b>=g&&g>=r&&b-r<=.09,series)
    const y=luminance(p.tint)
    levels[classic?'warm':'white'].push([p.bounce*y,world.bounce.intensity*y,p.lens*y,luminance(paperLight(series).toArray())])
    world.mode='cab'
    world.interiorLight(1)
    assert.equal(world.bounce.intensity,0)
  }
  assert.equal(levels.warm.length,5)
  assert.equal(levels.white.length,11)
  for(let i=0;i<4;i++){
    const old=Math.max(...levels.warm.map(v=>v[i]))
    const modern=Math.min(...levels.white.map(v=>v[i]))
    assert.ok(modern>=1.5*old,'each illumination channel separates the two fleets')
  }
})

test('a tunnel keeps its viewing distance on the polished rails while the surroundings fade',()=>{
  const c=course('A',1),world=lightWorld(c)
  const mid=c.stations.find(s=>s.nyc.id==='A28')
  const at=(d,yaw=0)=>{
    world.front=world.eyeDistance=d
    world.rot={x:yaw,y:0}
    world.lights(false)
    return world.fog.density
  }
  world.switchTo('front')
  const platform=at(mid.d)
  assert.ok(platform<.014)
  const end=section(mid).z-2,exit=at(end)
  assert.ok(exit>platform)
  assert.equal(at(end,Math.PI/2),platform)
  for(const mode of ['front','cab']){
    world.switchTo(mode)
    const density=at(5960)
    assert.ok(Math.exp(-((80*density)**2))<.03)
    assert.ok(Math.exp(-((10*density)**2))>.92)
    assert.ok(world.camera.far>=railReach&&railReach>200)
  }
  assert.ok(at(35429)<.002)
  assert.equal(world.camera.far,world.openRange)
})

test('distant tunnel surfaces and the background share the same ambient dust',()=>{
  const c=course('A',1),world=lightWorld(c)
  world.switchTo('front')
  world.front=world.eyeDistance=16580
  world.dustFlag='0'
  world.lights(false)
  const dry=world.scene.background.clone()
  world.dustFlag=null
  world.lights(false)
  assert.ok(world.scene.background.equals(world.fog.color))
  assert.ok(world.fog.color.r>dry.r&&world.fog.color.r<aerial.aerialDustColor.value.r)
  assert.equal(world.camera.far,railReach)
})

test('the Queensboro Plaza portal reveals outdoor air before the eye leaves the tunnel in either direction',()=>{
  for(const dir of [1,-1]){
    const c=course('N',dir),world=lightWorld(c)
    world.switchTo('front')
    world.setRange()
    const {at,out}=dir===1?world.portals[0]:world.portals.at(-1)
    const plane=(out>0?aerial.aerialAhead:aerial.aerialBehind).value
    const side=d=>{
      const p=c.frame(at+d*out)
      return plane.x*p.x+plane.y*p.z+plane.z
    }
    let sky
    world.sky={update:(_sun,_horizon,visible)=>{sky=visible}}
    world.sunClock.sample=()=>solarPosition(Date.UTC(2026,5,21,17))
    const look=d=>{
      world.front=world.eyeDistance=at+d*out
      world.lights(false)
    }
    look(-railReach-1)
    assert.equal(sky,0)
    assert.equal(plane.w,0)
    const exposure=world.film.exposure
    look(-180)
    assert.ok(sky>0&&sky<1)
    assert.equal(plane.w,sky)
    assert.equal(world.camera.far,world.openRange)
    look(-70)
    assert.equal(sky,1)
    assert.equal(plane.w,1)
    assert.ok(side(-20)<-19&&Math.abs(side(0))<.001&&side(20)>19)
    assert.ok(aerial.aerialHorizon.value.equals(world.horizon))
    assert.ok(aerial.aerialBore.value.equals(world.fog.color))
    assert.ok(world.horizon.b>world.fog.color.b*10)
    assert.equal(aerial.aerialOutside.value,0)
    assert.equal(world.film.exposure,exposure)
    look(0)
    assert.ok(aerial.aerialOutside.value>0&&aerial.aerialOutside.value<1)
    look(25)
    assert.equal(plane.w,0)
    assert.equal(aerial.aerialOutside.value,1)
    assert.equal(aerial.aerialDust.value,0)
    // Looking into the tunnel from the sunlit cut, only the opening
    // should lead into deep shadow. The axis must face into the bore.
    const {x,y,z}=c.frame(at-10*out),mouth=aerial.aerialMouth.value,inward=aerial.aerialInward.value
    assert.equal(inward.w,1)
    assert.ok((x-mouth.x)*inward.x+(z-mouth.z)*inward.y>9)
    assert.ok(Math.abs((z-mouth.z)*inward.x-(x-mouth.x)*inward.y)<mouth.w)
    assert.ok(Math.abs(y+2-mouth.y)<inward.z)
    look(railReach+1)
    assert.equal(inward.w,0)
  }
})

test('the Franklin Avenue shuttle can see through both ends of a short tunnel',()=>{
  const c=course('SF',1),world=lightWorld(c)
  world.switchTo('front')
  world.setRange()
  const [start,end]=world.portals
  for(const eye of [start.at-5,(start.at+end.at)/2,end.at+5]){
    world.front=world.eyeDistance=eye
    world.lights(false)
    assert.equal(aerial.aerialInward.value.w,0)
    assert.ok(aerial.aerialAhead.value.w>0&&aerial.aerialBehind.value.w>0)
  }
})
