import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {stationPoints} from '../src/nyc-station-points.ts'
import {section,trackOffsets} from '../src/union.ts'
import {junctionAt} from '../src/nyc-junctions.ts'
import {trackSection} from '../src/scene/way.ts'

const ends={A41:1,R29:1,F18:-1,A42:-1}
const banks={A41:[2,1,0],R29:[0],F18:[0],A42:[0,4]}
const study={A:['A41','A42'],A2:['A41','A42'],C:['A41','A42'],
  F:['A41','F18'],FX:['A41','F18'],R:['R29'],G:['A42']}
const elevated=['F29','F35','F38']

test('Brooklyn scissors follow the mapped order from each platform in either direction',()=>{
  for(const [service,ids] of Object.entries(study))for(const dir of [-1,1]){
    const c=course(service,dir)
    const north=service==='G'?dir:-dir
    for(const id of ids){
      const stop=c.scenery.find(s=>s.nyc.id===id),plan=section(stop)
      const k=north*ends[id],origin=k===1?plan.z:plan.a
      const banksHere=stationPoints(c).filter(q=>q.id===id)
        .sort((p,q)=>k*(p.a-q.a)||p.pair-q.pair)
      const label=service+' '+dir+' '+id
      assert.deepEqual(banksHere.map(q=>q.pair),banks[id],label)
      for(const {a,z,i,j,pair} of banksHere){
        const w=north>0?plan.rails.length-2-pair:pair
        assert.deepEqual([Math.min(i,j),Math.max(i,j)],[w,w+1],label)
        assert.ok(a<z&&k*(a-origin)>0&&k*(z-origin)>0,label)
        for(const d of [a,(a+z)/2,z]){
          assert.equal(c.nearestScenery(d),stop,label)
          assert.equal(junctionAt(c,d).length,0,label)
          const rails=trackOffsets(c,d)
          assert.ok(Math.abs(rails[i]-rails[j])>=3.859,label)
        }
      }
      if(id==='A41'){
        const [first,second,last]=banksHere
        assert.ok(k>0?first.z<second.a&&second.z<last.a:first.a>second.z&&second.a>last.z,label)
      }
      if(id==='A42'){
        const [south,north]=banksHere
        assert.equal(south.a,north.a,label)
        assert.equal(south.z,north.z,label)
      }
    }
  }
})

test('Fourth Avenue has two local scissors between opposite single express crossovers',()=>{
  for(const service of ['F','FX','G'])for(const dir of [-1,1]){
    const c=course(service,dir),stop=c.scenery.find(s=>s.nyc.id==='F23')
    const points=stationPoints(c).filter(q=>q.id==='F23').sort((p,q)=>p.near-q.near)
    assert.deepEqual(points.map(p=>[p.pair,p.single]),[[1,'east'],[2,undefined],[0,undefined],[1,'west']])
    for(const {a,z,i,j,pair,single,near,far} of points){
      const start=dir>0?z:a,end=dir>0?a:z
      const west=dir>0?pair:2-pair
      assert.ok(Math.abs((stop.d-start)*dir-near)<.001)
      assert.ok(Math.abs((stop.d-end)*dir-far)<.001)
      assert.equal(near<stop.half,single==='east')
      assert.deepEqual([Math.min(i,j),Math.max(i,j)],[west,west+1])
      if(single)assert.equal(dir>0?i:j,single==='east'?(dir>0?2:1):(dir>0?1:2))
      for(const d of [a,(a+z)/2,z]){
        assert.equal(c.nearestScenery(d),stop)
        assert.equal(junctionAt(c,d).length,0)
        assert.equal(c.tunnel(d),false)
      }
    }
  }
})

test('Ditmas, Kings Highway and Avenue X switches follow DOS road order and run on straight spans',()=>{
  const layout={
    F29:[[1,1,'west'],[-1,1,'west'],[-1,0]],
    F35:[[1,1,'east'],[1,0],[-1,0],[-1,1,'west']],
    F38:[[1,1,'west'],[1,0,'east'],[-1,1,'west']]
  }
  for(const service of ['F','FX'])for(const dir of [-1,1]){
    const c=course(service,dir)
    for(const id of elevated){
      const st=c.scenery.find(p=>p.nyc.id===id)
      const banks=stationPoints(c).filter(p=>p.id===id)
      assert.deepEqual(banks.map(p=>[p.end,p.pair,...p.single?[p.single]:[]]),layout[id])
      for(const p of banks){
        const south=-p.end*dir
        const far=south>0?p.j:p.i
        const west=dir>0?p.pair:2-p.pair
        if(p.single)assert.equal(far,p.single==='west'?west:west+dir)
        for(const v of [p.near,(p.near+p.far)/2,p.far]){
          const d=st.d+south*v,r=trackOffsets(c,d)
          assert.ok(d>=p.a-.001&&d<=p.z+.001)
          assert.ok(Math.abs(Math.abs(r[p.i]-r[p.j])-3.86)<.001,id+' '+v)
          assert.equal(c.tunnel(d),false)
        }
      }
    }
  }
})

test('Brooklyn pointwork has railheads at the diamonds and unobstructed through roads',t=>{
  const kit=mockKit(t)
  for(const [service,dir] of [['F',1],['R',-1],['G',1],['A',-1],['FX',-1]]){
    const c=course(service,dir)
    for(const {a,z,i,j,id,pair} of stationPoints(c).filter(q=>study[service].includes(q.id)||q.id==='F23'||elevated.includes(q.id))){
      const center=(a+z)/2,rails=trackOffsets(c,center)
      const b=trackSection(c,kit,center-3.5,center+3.5)
      const label=service+' '+dir+' '+id+' #'+pair
      try{
        b.group.updateMatrixWorld(true)
        const bodies=b.group.children.filter(q=>!q.material.transparent)
        const surfaces=bodies.filter(isRailSurface)
        for(const x of [rails[i],rails[j],(rails[i]+rails[j])/2])for(const s of [-1,1]){
          const p=b.coord(center+.007,x+s*(c.line.train.gauge+.068)/2,.405)
          const ray=new Raycaster(p,new Vector3(0,-1,0),0,.46)
          assert.ok(ray.intersectObjects(surfaces).length,label+' missing rail at '+x)
        }
        for(const road of [i,j])for(const s of [-1,1]){
          const point=d=>b.coord(d,trackOffsets(c,d)[road]+s*1.212,2.42)
          const eye=point(center-2.98),axis=point(center+2.98).sub(eye)
          const ray=new Raycaster(eye,axis.clone().normalize(),0,axis.length())
          const hit=ray.intersectObjects(bodies)[0]
          assert.ok(!hit,label+' blocked by '+hit?.object.material.name)
        }
      }finally{b.dispose()}
    }
  }
})
