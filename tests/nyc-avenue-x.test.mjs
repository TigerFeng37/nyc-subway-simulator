import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {oppositeOffset,trackOffsets} from '../src/union.ts'
import {junctionPlan,branchOffset} from '../src/nyc-junctions.ts'
import {coneyAnchor,coneySite} from '../src/nyc-coney.ts'
import {centerEnd,centerToe,leadHeel,leadX,westLead,westRunning} from '../src/nyc-avenue-x.ts'
import {avenueXYard,culverClearance} from '../src/scene/avenue-x-leads.ts'
import {yardAlignments} from '../src/scene/outdoor-coney-data.ts'
import {trackSection} from '../src/scene/way.ts'

const near=(a,b,t=.001)=>assert.ok(Math.abs(a-b)<t,a+' ≠ '+b)
for(const service of ['F','FX'])for(const dir of [1,-1]){
  test(service+' '+dir+' Avenue X center merge, both yard leads and clear passenger roads',t=>{
    const c=course(service,dir),kit=mockKit(t)
    const st=c.scenery.find(s=>s.nyc.id==='F38')
    const d=s=>st.d+dir*s,origin=coneyAnchor(c,coneySite(c))
    const arms=junctionPlan(c).arms.filter(p=>p.key==='F38/F39')
    assert.equal(arms.length,1)
    const [arm]=arms
    near(arm.cut,d(centerEnd));near(arm.run,centerEnd-centerToe)
    assert.equal(arm.target,dir>0?0:2)
    const roads=trackOffsets(c,d(centerToe))
    near(branchOffset(arm,arm.cut,roads),westRunning(dir))
    near(branchOffset(arm,d(centerToe),roads),-3.86)
    for(let s=94;s<=574;s+=.333){
      const u=d(s),r=trackOffsets(c,u)
      assert.equal(r.length,s<centerEnd?3:2)
      near(r[0],0);near(r.at(-1),-7.72);near(oppositeOffset(c,u),-7.72)
    }
    const lines=avenueXYard(c)
    const clear=culverClearance(c)
    assert.equal(lines.size,2)
    for(const [id,toe] of [[57992480,westLead],[103242823,centerEnd]]){
      const line=lines.get(id),other=[...lines.values()].find(x=>x!==line)
      const stock=c.place(d(leadHeel),leadX(dir,leadHeel,toe),0)
      const start=line.point(0),foot=yardAlignments.find(x=>x.id===id).line.point(0)
      near(start.x+origin.x,stock.x);near(start.z+origin.z,stock.z);near(start.y,stock.y)
      near(line.point(line.length).distanceTo(foot),0)
      for(let u=0;u<line.length;u+=1.2){
        const p=line.frame(u)
        assert.ok(p.pitch<=.00001&&p.pitch>-.045)
        assert.ok(other.distance(p.x,p.z)>3.86)
        assert.equal(clear(p.x+origin.x,p.z+origin.z,5,7,1.1),false)
      }
    }
    for(let s=-110;s<1310;s+=9.5){
      const rail=d(s)
      for(const x of [0,oppositeOffset(c,rail)]){
        const p=c.place(rail,x,0)
        assert.equal(clear(p.x,p.z,1.8,2.1,.41),false)
      }
    }
    // Rebuild two short chunks. Probe the web on both outer rails,
    // the moving middle road and the diverging pair at the same cut.
    for(const s of [139.51,168.41]){
      const center=d(s),r=trackOffsets(c,center)
      const exits=[0,-7.72,leadX(dir,s,westLead),s<centerEnd?
        branchOffset(arm,center,r):leadX(dir,s,centerEnd)]
      const b=trackSection(c,kit,center-4.5,center+4.5)
      try{
        b.group.updateMatrixWorld(true)
        const heads=b.group.children.filter(q=>q.material.name==='chrome')
        const bodies=b.group.children.filter(q=>!q.material.transparent)
        for(const x of exits)for(const k of [-1,1]){
          const u=b.coord(center,x+k*.7515,.362)
          const ray=new Raycaster(u,new Vector3(0,-1,0),0,.44)
          assert.ok(ray.intersectObjects(heads).length,s+' missing head '+x)
        }
        for(const x of [0,-7.72])for(const k of [-1,1]){
          const p=b.coord(center-4,x+k*1.488,2.41)
          const axis=b.coord(center+4,x+k*1.488,2.41).sub(p)
          const ray=new Raycaster(p,axis.clone().normalize(),0,axis.length())
          const hit=ray.intersectObjects(bodies)[0]
          assert.ok(!hit,s+' blocked by '+hit?.object.material.name)
        }
      }finally{b.dispose()}
    }
  })
}
test('the Culver ramp leaves Brighton, Sea Beach and West End on the original district',()=>{
  for(const route of ['D','N','Q'])for(const dir of [-1,1]){
    const c=course(route,dir)
    assert.equal(avenueXYard(c),undefined)
    assert.equal(culverClearance(c),undefined)
  }
})
