import assert from 'node:assert/strict'
import test from 'node:test'
import {Raycaster} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {coord} from '../src/scene/geometry.ts'
import {citySpans} from '../src/nyc-land.ts'
import {suspension} from '../src/scene/nyc-bridge-suspension.ts'
import {approachFrame} from '../src/scene/nyc-bridge-approach.ts'
import {proportions} from '../src/scene/tunnels.ts'
import {counterPlace} from '../src/nyc-counter.ts'
import {montague,splitLevel} from '../src/nyc-dekalb.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {oppositeOffset,trackOffsets} from '../src/union.ts'

const trips=[]
for(const r of 'BDNQR')for(const k of [1,-1]){
  const c=course(r,k),st=c.scenery.find(q=>q.nyc.id==='R30')
  trips.push({r,k,c,at:s=>st.d-k*s})
}
const close=(x,y,label)=>assert.ok(Math.abs(x-y)<.00001,label+' '+x+' vs '+y)

test('DeKalb has one six-track throat, then one physical layout per bridge deck',()=>{
  for(let s=0;s<=768;s++){
    const groups=new Map()
    for(const {r,k,c,at} of trips){
      if(r==='R'&&s>=montague)continue
      const d=at(s),name=r+' '+k+' at '+s,f=c.frame(d)
      const group=s<splitLevel?'shared':'BD'.includes(r)?'Sixth Av':'Broadway'
      const tracks=trackOffsets(c,d)
      const row=tracks.map((x,i)=>[k*x,f.y+railElevation(c,d,i)])
      if(k<0)row.reverse()
      const first=groups.get(group)??row
      groups.set(group,first)
      assert.equal(row.length,first.length,name)
      for(const [i,[x,y]] of row.entries()){
        close(row[0][0]-x,first[0][0]-first[i][0],name)
        close(y,first[i][1],name)
      }
      const reverse=trips.find(q=>q.r===r&&q.k===-k)
      close(counterPlace(c,d).y,reverse.c.frame(reverse.at(s)).y,name)
      close(oppositeOffset(c,d),oppositeOffset(reverse.c,reverse.at(s)),name)
      if(s<93)close(Math.atan2(k*f.dz,k*f.dx),68.81*Math.PI/180,name)
      if(s>752)close(oppositeOffset(c,d),-3.86,name)
    }
  }
})

test('Brighton, Fourth Avenue and Montague use their own roads through the flyovers',()=>{
  for(const {r,k,c,at} of trips){
    const index=s=>{
      const axes=trackOffsets(c,at(s))
      if(k<0)axes.reverse()
      return axes.indexOf(0)
    }
    const expected=k>0?{B:0,Q:0,R:1,D:2,N:2}:{B:5,Q:5,R:4,D:3,N:3}
    assert.equal(index(113),expected[r])
    if(r==='R'){
      assert.equal(trackOffsets(c,at(145)).length,2)
      continue
    }
    assert.equal(index(328),k>0?{B:0,Q:0,N:1,D:2}[r]:{B:4,Q:4,N:3,D:3}[r])
    assert.equal(index(537),k>0?{Q:0,N:1,B:2,D:2}[r]:{D:3,N:4,Q:4,B:5}[r])
  }
  const height=(r,k,s)=>{
    const q=trips.find(t=>t.r===r&&t.k===k)
    return q.c.frame(q.at(s)).y
  }
  assert.ok(height('B',1,446)-height('N',1,446)>5.5)
  assert.ok(height('D',1,626)-height('Q',-1,626)>5.5)
})

test('both trains have rail contact and body clearance through the DeKalb approaches',t=>{
  const kit=mockKit(t)
  for(const {r,c,at} of trips){
    const probes=r==='R'?[135.4,164.7,222.3]:[136.1,218.3,238.6,367.3,446.3,479.3,544.7,620.9,672.3,725.8]
    for(const s of probes)inspect(c,kit,at(s),(check,b)=>{
      check((d,x,h)=>b.coord(d,x,h),'player')
      check((d,x,h)=>coord(counterPlace(c,d),x,h),'counter')
    })
  }
})

test('the Myrtle Avenue room stays outside the descending N bore',t=>{
  const kit=mockKit(t)
  for(const {r,k,c,at} of trips){
    if(r!=='N')continue
    for(const s of [282,301,319,337,355])inspect(c,kit,at(s),(_,b)=>{
      const shapes=b.group.children.filter(o=>!o.material.transparent)
      const axis=k>0?c.frame(at(s)):counterPlace(c,at(s))
      // At these marks the floor of the room on F3 is partway up
      // the side of the car on H3. Check the full height of that wall.
      for(const h of [.55,1.3,2.3,3.2,3.86]){
        const origin=coord(axis,0,h),step=coord(axis,-k,h).sub(origin)
        const hit=new Raycaster(origin,step.normalize(),0,1.62).intersectObjects(shapes)[0]
        assert.ok(!hit,k+' at '+s+' / '+h+' obstructed by '+hit?.object.material.name)
      }
    })
  }
})

test('Flatbush Avenue edge girders clear the higher tunnel even from a lower track',()=>{
  for(const {r,k,c} of trips){
    if(r==='R')continue
    const [p]=citySpans(c),q=suspension(c,p),end=k>0?p.to:p.from
    const {roof,side}=proportions(c)
    for(const sign of [-1,1])for(let u=0;u<330;u+=3){
      const x=q.x+sign*(10.92+8.472/2-.32)
      const f=approachFrame(c,p,end+k*u,x,5.931)
      assert.ok(Math.abs(Math.tan(f.pitch))<.05)
      let d=end+k*u
      for(let i=0;i<3;i++){
        const t=c.frame(d)
        d+=(f.x-t.x)*t.dx+(f.z-t.z)*t.dz
      }
      const t=c.frame(d),across=(f.z-t.z)*t.dx-(f.x-t.x)*t.dz
      for(const [i,v] of trackOffsets(c,d).entries()){
        if(Math.abs(v-across)>side+.17)continue
        assert.ok(f.y-.91>t.y+railElevation(c,d,i)+roof,[r,k,u,sign,i].join(' '))
      }
    }
  }
})
