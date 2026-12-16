import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {trackOffsets} from '../src/union.ts'
import {counterPlace} from '../src/nyc-counter.ts'
import {wallExtension} from '../src/nyc-dimensions.ts'
import {passengerDoors} from '../src/scene/commuter-platform.ts'
import {intervals} from '../src/scene/nyc-barriers.ts'
import {limits} from '../src/scene/wall-street-end.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {crossing,pair,point} from './paid-crossing.mjs'
import {headroom} from './hub-rays.mjs'
import {close} from './atlas-station.mjs'

// An axle can clear the platform even though the car end does not. Test
// the two rigid edges determined by the axle centres, crossing the curve
// on either track, through the full range of possible car positions.
function clearance(scene){
  const {data:{course:c,stop:st},state:{main}}=scene
  const ray=headroom(scene.data)
  const ctx=main.ctx[0],at=v=>st.d+ctx.north*v
  const f=c.line.train,span=f.truckSpacing/2
  for(const i of [0,1]){
    if(ray)for(const [w,y] of [[-1.318,4.299],[0,4.299],[1.318,4.299],[-1.27,2.31],[1.27,2.31]]){
      let prev
      for(let v=-88;v<=115;v+=1.1){
        const d=at(v),x=trackOffsets(c,d,st)[i]
        const q=c.place(d,x+w,y)
        const a=new Vector3(q.x,q.y,q.z)
        if(prev)ray(prev,a,'William St train '+[i,w,y,v])
        prev=a
      }
    }
    const rail=d=>i?counterPlace(c,d):c.place(d,0)
    for(let v=69;v<111;v+=.35){
      const m=at(v),p=rail(m-span),q=rail(m+span)
      const dx=q.x-p.x,dz=q.z-p.z,len=Math.hypot(dx,dz)
      const a=c.frame(m)
      for(let j=-18;j<=18;j++){
        const h=j*f.length/36,half=(i?1:-1)*f.thresholdWidth/2
        const x=(p.x+q.x)/2+(dx*h-dz*half)/len,z=(p.z+q.z)/2+(dz*h+dx*half)/len
        const d=m+(x-a.x)*a.dx+(z-a.z)*a.dz,r=c.frame(d)
        const sill=(z-r.z)*r.dx-(x-r.x)*r.dz
        const edge=limits(ctx,d)
        if(edge.u>wallExtension)continue
        const gap=i?edge.l-sill:sill-edge.r
        assert.ok(gap>.01,'car over platform by '+(-gap)+' m at '+[i,v,j])
      }
    }
  }
}

for(const dir of [-1,1])for(const route of ['2','3'])test('Wall St from '+route+' '+dir,t=>{
  const scene=crossing(t,'230',route,dir)
  const {data:{keys,steps,nyc,course,stop},state:{main},services,path}=scene
  const [ctx]=main.ctx
  assert.equal(services.get('230'),'23')
  assert.equal(main.ctx.length,1)
  assert.ok(ctx.deck.island)
  assert.deepEqual(scene.flights(),{'230':9})
  const signs=new Set()
  const count=key=>{
    let total=0
    for(const group of [steps.group,scene.data.batch.group])group.traverse(o=>{
      if(o.material?.name===key)total+=o.count??1
    })
    return total
  }
  steps.group.traverse(o=>signs.add(o.material?.name))
  assert.equal(count('verdi-tap'),22)
  assert.equal(count('nyc-help-controls'),8)
  assert.equal(count(ctx.deck.panels.clock)+count(ctx.deck.panels.clockReverse),10)
  assert.ok([...keys].some(k=>k.startsWith('nyc-choose-230-')))
  for(const key of ['irt-william-border','irt-william-W','atlas-230-block-WALL ST-1','atlas-roosevelt-mesh'])assert.ok(keys.has(key),key)
  assert.ok(!keys.has('bumps'),'painted rather than tactile edge')
  for(const key of ['irt-william-arrow-Pine St-true','irt-william-arrow-Wall St-false','william-memorial',
    'atlas-booth-R111','atlas-booth-R112A','william-gates-Cedar St & William St','william-gates-Pine St, William St & Pearl St',
    'william-gates-Wall St & William St','william-machine-room','william-down','william-pine-relief'])assert.ok(signs.has(key),key)
  for(const x of [-1.565,1.565])path('south stair side aisle',[point(x,-73.54),point(x,-63.333),point(0,-63.333)],true)
  path('island aisle',[point(.971,-61),point(.971,76)],true)
  const upper=(v,u=.927)=>point(u,v,3.973)
  const [south,...gallery]=main.flights,cedar=gallery.pop()
  path('R110',[...pair(main,south),upper(-76.24,0)],true)
  for(const q of gallery){
    const [start,top]=pair(main,q)
    path('stair to passage',[point(.971,start.v),start,top,upper(top.v)],true)
  }
  const entrance=pair(main,cedar)
  path('R111 to R112A',[upper(-55.298),upper(56.734),...entrance],true)
  path('R112',[upper(-1.21),upper(-1.21,1.654)],true)
  for(const [pt,du,dv] of [[upper(-76.24),0,-3],[upper(-55.298),0,-3],[entrance[1],-3,0],[upper(-1.21,1.654),3,0]]){
    const p=local(main.axis,pt)
    const end=nyc.walk(p.d,p.x,ctx.north*dv,ctx.north*du,p.height)
    assert.ok(Math.hypot(end.x-p.x,end.d-p.d)<.36,'passed fare line')
  }
  const doors=passengerDoors(course,stop)
  assert.equal(doors.length,30)
  for(const side of [1,-1]){
    const fencing=intervals(ctx,side)
    assert.ok(fencing.length>=28)
    for(const door of doors){
      const d=side<0?door.d:stop.d*2-door.d
      const w=course.line.train.doorWidth/2
      for(const end of [d-w,d+w])close(limits(ctx,end).width,5.11,'no taper by platform door')
      assert.ok(fencing.every(({a,z})=>d+w+.38<a||d-w-.38>z),'fence in platform door')
    }
  }
  const at=v=>stop.d+ctx.north*v
  const nose=limits(ctx,at(stop.half+wallExtension))
  close(nose.right-nose.left,5.12)
  close(nose.width,1.692)
  const taper=Array.from({length:52},(_,j)=>{
    const d=at(75+.5*j)
    return position(main.axis,d,limits(ctx,d).x)
  })
  const end=path('through the taper',taper)
  path('return through the taper',taper.toReversed())
  assert.equal(nyc.choice(end.d,end.x,0),undefined,'no train doors at the taper')
  const gate=nyc.walk(end.d,end.x,ctx.north*3,0,0)
  assert.ok((gate.d-stop.d)*ctx.north<stop.half+wallExtension-.4)
  for(const s of [-1,1]){
    const rail=nyc.walk(end.d,end.x,0,s*3,0)
    const q=limits(ctx,rail.d)
    assert.ok(rail.x>q.l+.4&&rail.x<q.r-.4,'crossed narrow platform edge')
  }
  clearance(scene)
})
