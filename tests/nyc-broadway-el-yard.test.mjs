import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {stationPoints} from '../src/nyc-station-points.ts'
import {inwoodForks,northYards,westLinks,yardOffset} from '../src/nyc-inwood-yard.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {trackSection} from '../src/scene/way.ts'
import {coord} from '../src/scene/geometry.ts'
import {yardSpurFrame} from '../src/scene/broadway-el-spur.ts'
import {yardGrid,yardRoute} from '../src/scene/broadway-el-yard-road.ts'
import {flyover} from '../src/scene/broadway-el-yard-207.ts'

const ray=(from,to)=>new Raycaster(from,to.clone().sub(from).normalize(),0,from.distanceTo(to))
const east=new Set(['101','103','107','108'])
function check(c,kit,d,xs,axis){
  const b=trackSection(c,kit,d-2.55,d+2.55)
  try{
    b.group.updateMatrixWorld(true)
    const meshes=b.group.children.filter(m=>!m.material.transparent),surfaces=meshes.filter(isRailSurface)
    const label='1 '+c.dir+' at '+d
    const contact=(p,x)=>{
      for(const k of [-1,1]){
        const center=coord(p,x+.7515*k,0)
        const q=ray(center.clone().add(new Vector3(0,.23,0)),center.clone().add(new Vector3(0,-.07,0)))
        assert.ok(q.intersectObjects(surfaces).length,label+' missing rail '+x+' '+k)
      }
    }
    for(const x of [...trackOffsets(c,d),...xs])contact(c.frame(d),x)
    if(axis)contact(axis,0)
    for(const k of [-1,1])for(const own of [true,false]){
      const q=u=>b.coord(u,(own?0:oppositeOffset(c,u))+k*1.319,2.451)
      const hit=ray(q(d-2.43),q(d+2.43)).intersectObjects(meshes)[0]
      assert.ok(!hit,label+' blocked by '+hit?.object.material.name)
    }
  }finally{b.dispose()}
}
for(const k of [1,-1]){
  test('Broadway center road and nine single crossovers '+k,t=>{
    const c=course('1',k),kit=mockKit(t)
    const pts=stationPoints(c).filter(p=>east.has(p.id))
    assert.equal(pts.length,9)
    for(const q of pts){
      const d=.5*(q.a+q.z),row=trackOffsets(c,d)
      assert.equal(row.length,3)
      assert.ok(q.single)
      assert.equal(oppositeOffset(c,d),row[2])
      check(c,kit,d,[(row[q.i]+row[q.j])/2])
    }
    const forks=inwoodForks(c)
    assert.equal(forks.length,4)
    for(const q of forks){
      const d=.5*(q.a+q.z),row=trackOffsets(c,d)
      assert.equal(row.length,2)
      const x=row[q.local],m=(row[0]+row[1])/2
      check(c,kit,d,[(m+x)/2])
      assert.equal(trackOffsets(c,q.join+Math.sign(q.join-q.root)*.024).length,3)
    }
  })
  test('207 and 240 Street yard leads attach to the outside roads '+k,t=>{
    const c=course('1',k),kit=mockKit(t),sites=northYards(c)
    assert.equal(sites.length,2)
    for(const p of sites){
      const t=v=>p.mark-k*v,west=p.id==='101'
      if(west)for(const [lo,hi] of westLinks){
        const d=t((lo+hi)/2)
        const shift=pointProgress({a:Math.min(t(lo),t(hi)),z:Math.max(t(lo),t(hi))},d)
        assert.ok(Math.abs(shift-.5)<1e-7)
        check(c,kit,d,[-3.86+k*7.92,-3.86+k*5.89])
      }
      for(const [road,v] of west?[['B',-400],['B',-326],['A',-325],['A',-307]]:[['C',124],['C',115]]){
        check(c,kit,t(v),[],yardSpurFrame(c,p,road,t(v)))
      }
      const yard=yardGrid({course:c},p)
      for(const road of west?['A','B']:['C']){
        const v=west?-303.8:108.2,x=yardOffset(road,v)
        const f=yardSpurFrame(c,p,road,t(v))
        assert.ok(coord(f,0,0).distanceTo(coord(yard.grid(v,x),0,0))<1e-5)
      }
      if(!west){
        const q=yardRoute(yard,flyover(),'C')
        for(let s=0;s<q.length;s+=.5)assert.ok(Math.abs(q.frame(s).pitch)<.053)
        assert.ok(q.length>295)
      }
    }
  })
}

test('both approaches stream the 240 St deck and all three Inwood blocks',t=>{
  const kit=mockKit(t)
  for(const k of [1,-1]){
    const c=course('1',k)
    for(const p of northYards(c)){
      const west=p.id==='101'
      for(const n of west?[-247]:[108.2,331,507]){
        const d=p.mark-k*n,b=trackSection(c,kit,d-3.01,d+3.01)
        try{
          const {grid}=yardGrid(b,p)
          b.group.updateMatrixWorld(true)
          const hit=(x,v,y)=>ray(coord(grid(v,x),0,y+.34),coord(grid(v,x),0,y-.122))
            .intersectObjects(b.group.children).map(o=>o.object.material.name)
          if(west){
            for(const v of [-147.5,-151,-165.6,-187.4,-198.7])
              assert.ok(hit(-159+.625,v+.7515,0).includes('rail-oxide'))
            assert.ok(hit(-168.4,-250,-5.631).includes('base'))
          }else if(n===108.2){
            const road=yardRoute(yardGrid(b,p),flyover(),'C')
            for(let m=5;m<road.length-3;m+=15.63)for(const side of [-1,1]){
              const f=road.frame(m),q=ray(coord(f,side*.7515,.102),coord(f,side*.7515,-.118))
              assert.ok(q.intersectObjects(b.group.children).some(h=>h.object.material.name==='rail-oxide'))
            }
          }else{
            for(const x of [218.7,230.832,299.58])
              assert.ok(hit(x-1.74+.7515,n,-5.327).includes('rail-oxide'))
          }
        }finally{b.dispose()}
      }
    }
  }
})
