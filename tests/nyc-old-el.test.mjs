import assert from 'node:assert/strict'
import test from 'node:test'
import {Matrix4,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {oppositeOffset,section,trackOffsets} from '../src/union.ts'
import {oldEls,myrtleCrossing,oldElClearance} from '../src/nyc-old-el.ts'
import {elGap,vacantCenter} from '../src/nyc-unlaid.ts'
import {junctionPlan} from '../src/nyc-junctions.ts'
import {Batch} from '../src/scene/geometry.ts'
import {oldElevated} from '../src/scene/old-el.ts'
import {fultonEl} from '../src/scene/fulton-el.ts'
import {brightonRamps} from '../src/scene/brighton-ramps.ts'
import {fultonWeb} from '../src/scene/unlaid-elevated.ts'
import {deanSpans,formerFranklin} from '../src/nyc-franklin.ts'
import {disused} from '../src/nyc-disused.ts'
import {franklinTrackbed} from '../src/scene/franklin-trackbed.ts'
import {elevatedTrack} from '../src/scene/nyc-open.ts'
import {coneySite} from '../src/nyc-coney.ts'
import {fultonReach} from '../src/nyc-canarsie-fork.ts'
import {myrtleUpper,myrtleCanopy} from '../src/scene/myrtle-upper.ts'

const close=(x,y,tolerance=.001)=>assert.ok(Math.abs(x-y)<tolerance,x+' expected '+y)
const directions=[1,-1]

test('vacant roadways separate counter traffic without adding a third running rail',()=>{
  for(const r of ['J','Z','3','G','6'])for(const dir of directions){
    const c=course(r,dir)
    let count=0
    for(const st of c.scenery){
      const id=st.nyc.id,plan=section(st)
      if(['254','J13'].includes(id))assert.equal(plan.rails.length,3,id)
      if(id==='638'){
        assert.equal(plan.rails.length,4)
        close(plan.rails[1]-plan.rails[2],7.72)
      }
      if(!vacantCenter(id))continue
      count++
      assert.deepEqual(plan.rails,[0,-7.72])
      for(const d of [plan.a+.01,st.d,plan.z-.01]){
        assert.deepEqual(trackOffsets(c,d),plan.rails,id)
        close(oppositeOffset(c,d),-7.72)
      }
    }
    assert.equal(count,{J:6,Z:6,3:5,G:1,6:0}[r])
  }
})

test('IRT approach widths and opposite rail remain continuous past both former el connections',()=>{
  for(const r of ['2','4','5'])for(const dir of directions){
    const c=course(r,dir),{start,end,mark}=elGap(c)
    const at=u=>mark+dir*u
    const polo=r==='4'
    assert.deepEqual(trackOffsets(c,at(polo?297:434)),polo?[0,-7.72,-15.44]:[0,-11.58])
    let last=oppositeOffset(c,at(start-1))
    for(let u=start;u<end+20;u++){
      const d=at(u),rails=trackOffsets(c,d)
      assert.equal(rails.at(-1),oppositeOffset(c,d))
      assert.ok(Math.abs(rails.at(-1)-last)<.105)
      last=rails.at(-1)
    }
    if(!polo){
      const joins=junctionPlan(c).arms.filter(p=>p.key==='220/221')
      assert.equal(joins.length,1)
      assert.equal(joins[0].kind,'merge')
      close(joins[0].cut,at(start))
    }
  }
})

// Project the actual vertices (including instances) onto the running
// alignment. Comparing bounding boxes alone would reject a plate girder
// under an elevated curve while missing a flange at the point of overlap.
function clearance(b,origin,tag){
  const c=b.course,m=new Matrix4(),v=new Vector3()
  let count=0
  for(const q of b.group.children){
    const pos=q.geometry.attributes.position
    for(let j=0;j<(q.isInstancedMesh?q.count:1);j++){
      if(q.isInstancedMesh)q.getMatrixAt(j,m)
      else m.identity()
      for(let i=0;i<pos.count;i++){
        v.fromBufferAttribute(pos,i).applyMatrix4(m)
        assert.ok(Number.isFinite(v.x+v.y+v.z),tag)
        count++
        let d=origin
        for(let step=0;step<6;step++){
          const p=c.frame(d),along=(v.x-p.x)*p.dx+(v.z-p.z)*p.dz
          if(Math.abs(along)<.01)break
          d+=along
        }
        const p=c.frame(d),height=v.y-p.y
        if(height<-.095||height>4.29)continue
        const x=(v.z-p.z)*p.dx-(v.x-p.x)*p.dz
        for(const rail of trackOffsets(c,d))if(Math.abs(x-rail)<c.line.train.width/2+.14)
          assert.fail(tag+' '+q.material.name+' at '+d+' x '+x+' rail '+rail+' y '+height)
      }
    }
  }
  assert.ok(count>250,tag+' missing geometry')
  b.dispose()
}

test('surviving cut-off spans clear the trains, stream once and reserve their actual footprints',t=>{
  const kit=mockKit(t)
  const cases={A:'liberty',A2:'liberty',F:'culver',FX:'culver','2':'bronx-park','5':'bronx-park',
    J:'ferry lexington',Z:'ferry lexington',M:'ferry'}
  for(const [r,expected] of Object.entries(cases))for(const dir of directions){
    const c=course(r,dir),setback=oldElClearance(c),spans=oldEls(c)
    assert.deepEqual(spans.map(s=>s.kind).sort(),expected.split(' '))
    for(const s of spans){
      const tag=r+' '+dir+' '+s.kind
      const p=s.frame(s.kind==='ferry'?s.z-5:s.a+5)
      close(Math.hypot(p.dx,p.dz),1)
      if(s.kind!=='lexington'){
        assert.ok(setback(p.x,p.z,2,2,p.yaw),tag)
        assert.ok(!setback(p.x+500,p.z,2,2,p.yaw))
      }
      const prev=new Batch(c,kit)
      oldElevated(prev,s.d-4,s.d)
      prev.finish()
      assert.equal(prev.group.children.length,0)
      prev.dispose()
      const b=new Batch(c,kit)
      oldElevated(b,s.d,s.d+4)
      b.finish()
      clearance(b,s.d,tag)
    }
  }
})

test('the unrailed Franklin shoulder stops at all three replacement bridges on either trip',t=>{
  const kit=mockKit(t)
  for(const dir of directions){
    const c=course('SF',dir),d=u=>dir>0?u:c.length-u
    assert.equal(formerFranklin(c,d(210)),undefined)
    assert.equal(formerFranklin(c,d(622)),undefined)
    assert.equal(c.stations.some(st=>st.stop.name.includes('Dean')),false)
    for(const u of deanSpans)assert.ok(disused(c).cuts.includes(d(u)))
    for(const [i,u] of [274,318,369,408,466,508,576].entries()){
      const bridge=i%2===1,b=new Batch(c,kit)
      const begin=d(deanSpans[i]),end=d(deanSpans[i+1])
      assert.equal(elevatedTrack(c,d(u)),bridge)
      assert.deepEqual(trackOffsets(c,d(u)),[0])
      franklinTrackbed(b,Math.min(begin,end),Math.max(begin,end),bridge)
      b.finish()
      clearance(b,d(u),'SF '+dir+' at '+u)
    }
  }
})

test('Fulton Street keeps the gap and short bare cross frames at Chestnut and Van Siclen',t=>{
  const kit=mockKit(t)
  for(const dir of directions)for(const r of ['J','Z']){
    const c=course(r,dir),at=id=>c.scenery.find(q=>q.nyc.id===id).d
    for(let d=at('J20');dir*(at('J24')-d)>0;d+=dir*.8){
      const rails=trackOffsets(c,d)
      assert.equal(rails.length,2)
      assert.ok(rails[1]<-7.71)
      close(oppositeOffset(c,d),rails[1])
    }
    for(const [id,u] of [['J20',165],['J23',-166]]){
      const d=at(id)+dir*u,b=new Batch(c,kit)
      fultonWeb(b,d-30,d+30,at(id),id==='J20',v=>trackOffsets(c,v))
      b.finish()
      clearance(b,d,r+' '+dir+' '+id)
    }
  }
})

test('Brighton lower connections stop short of the Culver pair and stay below the Ocean Pkwy switches',t=>{
  const kit=mockKit(t)
  for(const dir of directions)for(const r of ['Q','F','FX']){
    const c=course(r,dir),p=coneySite(c)
    const station=p.aquarium.d
    for(const u of r==='Q'?[181,289,349,409,489]:[181,289]){
      const d=station-dir*u,b=new Batch(c,kit)
      const old=trackOffsets(c,d)
      brightonRamps(b,p,d-30,d+30)
      b.finish()
      assert.deepEqual(trackOffsets(c,d),old)
      if(u<250||u>468){
        assert.equal(b.group.children.length,0)
        b.dispose()
      }else clearance(b,d,r+' '+dir+' at '+u)
    }
  }
})

test('bare Westchester and Jerome frames leave clearance on each live road',t=>{
  const kit=mockKit(t)
  for(const dir of directions)for(const r of ['2','5','4']){
    const c=course(r,dir),gap=elGap(c)
    for(const u of r==='4'?[273,372,503,609,686]:[434]){
      const d=gap.mark+dir*u,b=new Batch(c,kit)
      oldElevated(b,d-51,d+51)
      b.finish()
      clearance(b,d,r+' '+u+' '+dir)
    }
  }
})

test('Myrtle upper crosses both islands at the canopy break and releases its weathered fascia',t=>{
  const kit=mockKit(t)
  for(const dir of directions)for(const r of ['J','Z','M']){
    const c=course(r,dir),st=c.scenery.find(v=>v.nyc.id==='M11'),plan=section(st)
    const {frame,d}=myrtleCrossing(c,plan),b=new Batch(c,kit)
    const p=frame(0),q=frame(56),setback=oldElClearance(c)
    close(Math.hypot(p.x-q.x,p.z-q.z),56)
    assert.ok(setback(q.x,q.z,2,3,.27))
    const ctx={plan,b,f:plan.site.floor,openings:[],blocks:[]}
    for(const deck of plan.decks){
      const [first,last]=myrtleCanopy({...ctx,deck},plan)
      const v=b.coord((first.z+last.a)/2,(deck.left+deck.right)/2,0)
      close((v.x-p.x)*p.dz-(v.z-p.z)*p.dx,0,.25)
    }
    myrtleUpper(ctx)
    b.finish()
    assert.ok(kit.has('myrtle-plate'))
    assert.equal(ctx.blocks.length,4)
    clearance(b,d,'Myrtle '+r+' '+dir)
    assert.ok(!kit.has('myrtle-plate'))
  }
})

test('Van Sinderen and the truncated Snediker spans stay beside both active L roads',t=>{
  const kit=mockKit(t)
  for(const dir of directions){
    const c=course('L',dir),origin=c.scenery.find(p=>p.nyc.id==='L22').d
    const at=u=>origin+u*dir
    assert.equal(fultonReach(c,at(880),4),0)
    assert.ok(fultonReach(c,at(368),0)>41)
    assert.ok(fultonReach(c,at(385),0)<17)
    let panels=0
    for(let u=132;u<851;u+=60){
      const d=at(u),b=new Batch(c,kit)
      fultonEl(b,d-30,d+30)
      b.finish()
      if(kit.has('snediker-fence'))panels++
      clearance(b,d,'Fulton '+u+' '+dir)
      assert.equal(kit.has('snediker-fence'),false)
    }
    assert.equal(panels,1)
  }
})

test('the Gun Hill express sits between two open girders all the way to the old junction',t=>{
  const kit=mockKit(t)
  for(const dir of directions){
    const c=course('2',dir),origin=c.scenery.find(p=>p.nyc.id==='208').d
    const at=u=>origin-dir*u
    let gap=oppositeOffset(c,at(79))
    for(let u=80;u<=510;u++){
      const d=at(u),row=trackOffsets(c,d)
      assert.equal(row.length,3)
      close(row[1]*2,row[2])
      close(oppositeOffset(c,d),row[2])
      assert.ok(Math.abs(row[2]-gap)<.108)
      gap=row[2]
      if(u>=206&&u<353)close(row[2],-15.44)
      if(u>=462)close(row[2],-7.72)
    }
    for(const u of [84,176,278,352]){
      const b=new Batch(c,kit),d=at(u)
      oldElevated(b,d-35,d+35)
      b.finish()
      clearance(b,d,'Gun Hill '+u+' '+dir)
    }
  }
})
