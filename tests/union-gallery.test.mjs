import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {unionJourney,unionTracks} from '../src/union.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {Station} from '../src/scene/station.ts'
import {galleryTransfer,galleryWalk} from '../src/scene/union-gallery.ts'

// Build the same curved solids used in the renderer. Only Canvas2D is stubbed.
function prepare(t,route,dir){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class {}
  const kit=new Surfaces()
  for(const name of ['ad0','ad1','ad2','ad3','tile','grime','column','sleeper','bed','cement','liner','porcelain','granite','stone'])
    kit.set(name,new T.MeshStandardMaterial())
  const {line}=unionJourney(route,dir,false)
  const c=new Course(line,dir,unionTracks(line))
  const st=c.stations.find(st=>['635','L03','R20'].includes(st.nyc.id))
  const scene=new T.Scene(),station=new Station(c,kit,st,{[line.code]:line},scene)
  scene.updateMatrixWorld(true)
  const {nyc,batch}=station
  const {decks,openings,f}=nyc
  const dt=decks.find(q=>!q.uptown),ut=decks.find(q=>q.uptown)
  const at=s=>dt.d+s*dir
  const walk=(p,forward=0,across=0)=>nyc.walk(p.d,p.x,forward,across,p.height)
  t.after(()=>{station.dispose();kit.dispose();delete globalThis.document;delete globalThis.Path2D})
  return {nyc,batch,dt,ut,at,f,openings,walk}
}
const center=q=>(q.left+q.right)/2
const close=(a,b,what)=>assert.ok(Math.abs(a-b)<.008,what+' '+a+' vs '+b)
const rise=3.98

for(const [route,dir] of [['6',1],['4',-1],['4',1],['6',-1]])
test('635 gallery openings, headroom and both islands, '+route+' travel '+dir,t=>{
  const {batch,dt,ut,at,f,openings,walk,nyc}=prepare(t,route,dir)
  const x=center(dt),u=center(ut),track=x-dir*5.57
  const concrete=batch.group.children.filter(o=>o.isMesh&&!o.isInstancedMesh&&
    ['granite','cement','bed'].includes(o.material.name))
  const roof=(s,w)=>{
    const p=batch.coord(at(s),w,f+.1)
    const hit=new T.Raycaster(p,new T.Vector3(0,1,0),0,7).intersectObjects(concrete)[0]
    return hit?.distance+.1
  }
  // A ray crosses a low approach, open roof, north crossing, open void,
  // southern hall and another low approach along the express track.
  for(const [s,h] of [[-45,3.61],[-11,6.89],[15,3.61],[24,6.89],[61,3.61],[128,3.61]])
    close(roof(s,track),h,'express roof at '+s)
  close(roof(23,x),6.89,'open downtown bay')
  close(roof(32,u),3.61,'uptown walkway')
  assert.equal(openings.length,10)
  for(const o of openings){
    const {a,z,l,r,ascent}=o
    const name='stair '+Math.round(dir*((a+z)/2-dt.d))
    const foot=ascent>0?a:z,head=ascent>0?z:a
    const middle=(l+r)/2,x=middle+(r-l>2.85?.58:0)
    const start={d:foot-.7*ascent,x,height:0}
    const landing=walk(start,(.7+(z-a)/2)*ascent)
    close(landing.height,rise/2,name+' half landing')
    close(walk(landing,.3).height,rise/2,name+' level landing')
    const upstairs=walk(landing,((z-a)/2+.7)*ascent)
    close(upstairs.height,rise,name+' top')
    close(upstairs.d,head+.7*ascent,name+' exit')
    const returned=walk(upstairs,-(z-a+1.4)*ascent)
    close(returned.height,0,name+' bottom')
    close(returned.d,start.d,name+' return')
    assert.ok(walk(landing,0,3).x<r-.3,name+' handrail')
    if(r-l>2.85)assert.ok(walk(landing,0,-3).x>middle,name+' divider')
    assert.equal(walk({d:(a+z)/2,x:r+.7,height:0},0,-1.4).height,0,name+' side')
  }
  // Walk up from the 6, pass over both express tracks, go down to the
  // opposite island and try walking through the platform edge.
  const top=walk({d:at(-2),x:x+.59,height:0},dir*17)
  close(top.height,rise,'north hall')
  const other=walk(top,0,u-top.x)
  close(other.x,u,'cross-platform passage')
  const arrived=walk(other,dir*14)
  close(arrived.height,0,'uptown arrival')
  const limit=walk(arrived,0,dir*40)
  assert.ok(limit.x>ut.left+.39&&limit.x<ut.right-.39,'platform edge')
  const guard=walk({d:at(9),x,height:rise},0,12)
  assert.ok(guard.x<x+2.4&&guard.x>x+2.1,'upper grille')
  const west=dir>0?nyc.plan.right:nyc.plan.left,east=dir>0?nyc.plan.left:nyc.plan.right
  const north=walk(top,0,dir*22)
  const transfer=p=>galleryTransfer(batch,p.d,p.x,p.height)
  assert.equal(transfer(top),undefined)
  assert.equal(transfer(north),'R20')
  assert.equal(transfer({...north,height:0}),undefined)
  assert.ok((north.x-west)*dir>6.2&&(north.x-west)*dir<6.45,'Broadway threshold')
  const junction=walk(north,0,west-dir*2-north.x)
  const link=walk(junction,50.6*dir)
  close(link.d,at(65.6),'west link')
  const south=walk(link,0,dir*12)
  assert.equal(transfer(south),'L03')
  assert.ok((south.x-west)*dir>6.2&&(south.x-west)*dir<6.45,'Canarsie threshold')
  const fare=walk(other,0,-dir*24)
  assert.equal(transfer(fare),undefined)
  assert.ok((fare.x-east)*dir<0&&(fare.x-east)*dir>-.96,'fare control')
})

for(const route of ['R','N','L'])for(const dir of [1,-1])
test('Union Sq reciprocal landings, '+route+' travel '+dir,t=>{
  const {nyc,batch,openings,walk}=prepare(t,route,dir)
  const transfer=p=>galleryTransfer(batch,p.d,p.x,p.height)
  const station=nyc.decks[0].d,canarsie=route==='L'
  const visited=[]
  for(const q of openings){
    const {a,z,l,r,ascent}=q,length=z-a
    const down=q.opening==='down'
    const offset=dir*((a+z)/2-station)
    const esc=r-l<1.8
    const x=(l+r)/2+(r-l>2.85?.59:0)
    const step=down?-ascent:ascent
    const start={d:(step>0?a:z)-.49*step,x,height:0}
    const label=route+' offset '+offset+' x '+x
    const middle=walk(start,(.49+length*.5)*step)
    const expected=canarsie?offset>25?'635':'R20':down?'L03':'635'
    if(length<4||offset<(canarsie?-16:0)){
      assert.equal(middle.height,0,label+' street exit / lift')
      assert.equal(transfer(middle),undefined)
      continue
    }
    const height=down?-4.48:canarsie?4.48:3.98
    close(middle.height,height/2,label+' half-way')
    assert.equal(transfer(middle),undefined)
    const landing=walk(middle,step*12)
    close(landing.height,height,label+' landing')
    assert.equal(transfer(landing),expected,label)
    assert.equal(transfer({...landing,height:0}),undefined)
    const u=step*(landing.d-start.d)-length-.49
    assert.ok(u>2.17&&u<2.29,label+' stops before the wall')
    const back=walk(landing,-step*(length+u+.5))
    close(back.height,0,label+' return')
    close(back.d,start.d-.01*step,label+' approach')
    visited.push(expected)
    if(esc){
      const ride=(p,dt)=>galleryWalk(batch,p.d,p.x,p.height,0,0,openings,nyc.blocks,nyc.decks,dt)
      const moved=ride(middle,1)
      close(moved.d-middle.d,step*.43,'ES219 speed')
      assert.ok(moved.height>middle.height)
      let passenger=walk(start,.85*step)
      for(let i=0;i<360;i++)passenger=ride(passenger,.1)
      close(passenger.height,height,'ES219 carries a stationary rider onto the landing')
      assert.equal(transfer(passenger),'635')
      assert.deepEqual(ride(passenger,1),passenger,'stops moving at the comb plate')
    }
  }
  assert.equal(visited.length,canarsie?5:8)
})
