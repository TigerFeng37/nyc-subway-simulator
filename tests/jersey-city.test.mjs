import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Mesh,Raycaster,Triangle,Vector3} from 'three'
import {course} from './nyc-render-helpers.mjs'
import {pointAt} from '../src/lines.ts'
import {Envelope} from '../src/scene/nyc-envelope.ts'
import {jerseyCity} from '../src/scene/jersey-city.ts'

function shore(t){
  const out=new Envelope(true)
  jerseyCity(out)
  const mesh=new Mesh(out.geometry())
  t.after(()=>{mesh.geometry.dispose();mesh.material.dispose()})
  return mesh
}
function near(value,expected,epsilon=.1){
  assert.ok(Math.abs(expected-value)<epsilon,`Expected ${value} near ${expected}`)
}
function roof(mesh,x,z){
  const ray=new Raycaster(new Vector3(x,400,z),new Vector3(0,-1,0))
  return ray.intersectObject(mesh,false)[0]?.point.y
}

test('Jersey City landmarks follow the westward bearings and sightlines from Smith–9 Sts',t=>{
  const c=course('F',1),station=c.scenery.find(s=>s.nyc?.id==='F22')
  const origin=pointAt(c.line.path,station.d),mesh=shore(t)
  const landmarks=[
    // X, Z, bearing, distance in metres, top of roof in NAVD88 metres
    [-5968,317,320.02,8505,257.2], // Journal Squared
    [-3697,2447,323.94,5427,243.7], // 30 Hudson
    [-3781,2192,324.77,5683,274], // 99 Hudson, below the mechanical cap
    [-3777,1627,327.84,6151,220.3], // Sable
    [-3386,458,335.67,6998,138.5], // Ellipse
  ]
  const peaks=[]
  for(const [x,z,azimuth,range,height] of landmarks){
    const dx=x-origin.x,dz=z-origin.y
    near((Math.atan2(dx,-dz)*180/Math.PI+360)%360,azimuth,.03)
    near(Math.hypot(dx,dz),range,1)
    const top=roof(mesh,x,z)
    near(top,height)
    peaks.push(Math.atan2(top-c.frame(station.d).y-2.8,range))
  }
  assert.ok(peaks[2]>peaks[1]&&peaks[1]>peaks[3]&&peaks[3]>peaks[0])
  near(roof(mesh,-3774,2187),277.8) // 99 Hudson mechanical cap
  near(roof(mesh,-3810,2192),32) // west podium
  near(roof(mesh,-3697,2462),241.1) // Goldman Sachs main crown
  near(roof(mesh,-3666,2447),159) // lower projecting wall
  near(roof(mesh,-3970,1820),2) // shoreline
  assert.equal(roof(mesh,-3280,1900),undefined) // open Hudson River
})

test('one indexed mesh retains the setbacks, curved plans and outward-facing roof surfaces',t=>{
  const g=shore(t).geometry,{position,normal}=g.attributes
  assert.ok(g.index.count/3<2600)
  assert.equal(g.groups.length,0)
  for(const attribute of Object.values(g.attributes)){
    assert.equal(attribute.count,position.count)
    assert.ok(attribute.array.every(Number.isFinite))
  }
  const tri=new Triangle(),expected=new Vector3(),face=new Vector3()
  for(let i=0;i<g.index.count;i+=3){
    const a=g.index.getX(i),b=g.index.getX(i+1),c=g.index.getX(i+2)
    tri.a.fromBufferAttribute(position,a)
    tri.b.fromBufferAttribute(position,b)
    tri.c.fromBufferAttribute(position,c)
    expected.fromBufferAttribute(normal,a)
    assert.ok(tri.getArea()>.001)
    assert.ok(tri.getNormal(face).dot(expected)>.99)
  }
})
