import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {Course} from '../src/course.ts'
import {platformStart,unionJourney,unionTracks} from '../src/union.ts'
import {Station} from '../src/scene/station.ts'
import {Surfaces} from '../src/scene/materials.ts'
import {lorimerEntries} from '../src/scene/canarsie-layout.ts'

function build(t,id,dir){
  const ctx=new Proxy({},{get:()=>()=>ctx})
  globalThis.document={createElement:()=>({getContext:()=>ctx})}
  globalThis.Path2D=class {}
  const kit=new Surfaces()
  for(const name of ['ad0','ad1','ad2','ad3','tile','grime','column','sleeper','bed','cement','liner','porcelain','granite','stone'])
    kit.set(name,new T.MeshStandardMaterial())
  const {line}=unionJourney('L',dir,false,true)
  const c=new Course(line,dir,unionTracks(line))
  const st=c.stations.find(s=>s.nyc.id===id)
  const scene=new T.Scene(),station=new Station(c,kit,st,{[line.code]:line},scene)
  scene.updateMatrixWorld(true)
  const {nyc,batch}=station,{decks,f}=nyc
  const names=new Set(batch.group.children.map(q=>q.material.name))
  const walk=(p,forward,across=0)=>nyc.walk(p.d,p.x,forward,across,p.height)
  const ray=(offset,x,y,across,length,meshes=batch.group.children)=>{
    const d=st.d-dir*offset
    const start=batch.coord(d,x,f+y)
    const toward=batch.coord(d,x+across,f+y).sub(start).normalize()
    return new T.Raycaster(start,toward,0,length).intersectObjects(meshes)[0]
  }
  t.after(()=>{
    station.dispose()
    assert.equal(kit.has('bmt-'+id+'-quilt-icon'),false)
    kit.dispose();delete globalThis.document;delete globalThis.Path2D
  })
  return {station,st,nyc,batch,decks,f,names,walk,ray}
}
const close=(a,b,msg)=>assert.ok(Math.abs(a-b)<.033,msg+' expected '+b+', found '+a)

for(const dir of [1,-1])for(const id of ['L01','L06','L08','L10'])
test(id+' wall fields, circulation and fixtures, L direction '+dir,t=>{
  const {nyc,batch,st,decks,names,walk,ray}=build(t,id,dir)
  const island=id==='L01'||id==='L08'
  assert.equal(decks.length,island?1:2)
  assert.ok(names.has('bmt-'+id+'-quilt-icon'))
  assert.equal(names.has('bmt-'+id+'-tablet'),!island)
  const lifts={L01:['EL224'],L06:['EL292','EL293'],L08:['EL358'],L10:['EL777','EL778']}[id]
  for(const lift of lifts)assert.ok([...names].some(n=>n.includes(lift)),lift)
  const spawn=platformStart(st)
  close(walk(spawn,.14).d,spawn.d+.14,'clear spawn')
  if(id==='L01'){
    const x=nyc.plan.left
    // Stand in the trackway looking at the terminal's tile. The center
    // recess is behind the red-and-white sill, its neighbor has no recess.
    const panels=batch.group.children.filter(o=>o.material.name==='bmt-square-tile')
    const recessed=ray(0,x+1,.67,-1,2,panels)
    const solid=ray(2.286,x+1,.67,-1,2,panels)
    close(recessed.distance,1.325,'staff recess')
    close(solid.distance,1,'flush neighboring bay')
    assert.equal(nyc.openings.length,3)
  }
  if(id==='L06'){
    assert.ok(nyc.plan.site.noPosts)
    assert.equal(nyc.halls.length,2)
    assert.equal(nyc.openings.length,2)
    for(const deck of decks){
      const side=deck.inward,x=side>0?deck.right:deck.left
      const hall=nyc.halls.find(h=>h.x===x)
      assert.equal(hall.lift,deck.uptown?'EL292':'EL293')
      const d=(hall.a+hall.z)/2
      assert.ok((d-deck.d)*dir>47)
      const entrance=walk({d,x:x-side*1.3,height:0},0,side*4)
      assert.ok((entrance.x-x)*side>.25&&(entrance.x-x)*side<.94,'paid part of the hall')
    }
  }
  if(id==='L08'){
    const west=nyc.openings.filter(q=>((q.a+q.z)/2-st.d)*dir<0)
    assert.equal(west.length,3,'two Bedford flights and elevator')
    assert.equal(nyc.openings.length-west.length,1,'Driggs flight')
    assert.ok(names.has('canarsie-bedford-footmark'))
    assert.ok(!names.has('bmt-L08-tablet'))
  }
  if(id!=='L10')return
  const branch=nyc.openings.filter(q=>q.opening==='down')
  assert.equal(branch.length,1)
  const porcelain=batch.group.children.filter(o=>o.material.name==='bmt-square-tile')
  for(const deck of decks){
    const s=deck.inward,x=s>0?deck.right:deck.left
    for(const offset of [lorimerEntries.east,lorimerEntries.west]){
      const d=deck.d-offset*dir
      const lobby=walk({d,x:x-1.2*s,height:0},0,2.94*s)
      close(lobby.x,x+1.74*s,'inside vestibule')
      const stop=walk(lobby,0,8*s)
      assert.ok((stop.x-x)*s>3&&(stop.x-x)*s<3.31,'rear wall collision')
      const back=ray(offset,x-s,1.29,s,5,porcelain)
      close(back.distance,4.49,'unobstructed opening to tiled back')
      if(offset<0)continue
      const start=deck.uptown?walk(lobby,0,-s*.52):lobby
      const low=walk(start,-dir*30)
      close(low.height,deck.uptown?-3.37:-1.414,'Metropolitan Av landing')
      assert.equal(nyc.transfer(low.d,low.x,low.height),'to-G29')
      assert.equal(nyc.transfer(low.d,low.x,0),undefined,'only in the lower passage')
      const high=walk(low,d-low.d)
      close(high.height,0,'return to Lorimer')
      close(walk(high,0,lobby.x-high.x-s*2.94).x,x-1.2*s,'return to platform')
    }
  }
})
