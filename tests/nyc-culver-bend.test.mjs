import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {headroom} from './hub-rays.mjs'
import {trackSection} from '../src/scene/way.ts'
import {oppositeOffset,trackOffsets} from '../src/union.ts'
import {branchLevel,junctionPlan} from '../src/nyc-junctions.ts'
import {parallelRuns} from '../src/nyc-passing.ts'

const at=(c,id)=>c.scenery.find(s=>s.nyc.id===id)?.d
const approx=(a,b,limit=.003)=>assert.ok(Math.abs(a-b)<limit,a+' should be near '+b)

for(const dir of [1,-1]){
  test('Culver local platform curves clear all car ends, direction '+dir,()=>{
    for(const route of ['F','G']){
      const c=course(route,dir),r=c.lengthOfCar/2
      for(const id of ['F25','F26']){
        const st=c.stations.find(s=>s.nyc.id===id)
        const f=c.frame(st.d)
        for(const v of [-90,90]){
          const p=c.frame(st.d-dir*v)
          const shift=dir*(f.dz*(p.x-f.x)-f.dx*(p.z-f.z))
          approx(shift,id==='F25'?4:-4,.04)
        }
        for(let d=-st.half-r;d<=st.half+r;d+=1.5){
          for(const side of [-1,1])for(let j=0;j<=32;j++){
            const x=-r+2*r*j/32
            if(Math.abs(d-x)<=st.half)
              assert.ok(c.bodyEdge(st.d+d,x,side)<st.edge-.09,route+' '+id+' '+d)
          }
        }
      }
    }
  })

  test('Culver express pair dips under Fort Hamilton and matches both splits, direction '+dir,()=>{
    const c=course('FX',dir),f=course('F',dir)
    const a=at(c,'F24'),z=at(c,'F27')
    assert.equal(at(c,'F25'),undefined)
    assert.equal(at(c,'F26'),undefined)
    assert.equal((z-a)*dir,2792)
    for(const route of ['F','G']){
      const beside=parallelRuns(c).filter(p=>p.route===route)
      for(const id of ['F24','F27'])assert.ok(beside.some(p=>p.marks.some(m=>m.id===id)))
      assert.ok(!beside.some(p=>p.start<(a+z)/2&&p.end>(a+z)/2))
    }
    for(let v=-107;v<=107;v+=2){
      const local=f.frame(at(f,'F26')+v),express=c.frame(z-dir*904+v)
      approx(local.y-express.y,5.7)
      approx(local.dx,express.dx,.0003)
      approx(local.dz,express.dz,.0003)
    }
    for(let u=0;u<=2792;u++){
      const d=a+dir*u
      assert.equal(trackOffsets(c,d).length,u>429&&u<2340?2:4)
      approx(oppositeOffset(c,d),-3.86)
      assert.ok(Math.abs(c.grade(d))<.033)
      // The course stores tangents at 2 m intervals.
      assert.ok(Math.abs(c.grade(d+1)-c.grade(d-1))/2<.0005)
    }
    const ramps=c=>junctionPlan(c).arms.filter(p=>['F24/F25','F26/F27','F24/F27'].includes(p.key))
    for(const line of [c,f,course('G',dir)]){
      const arms=ramps(line)
      assert.equal(arms.length,4)
      for(const p of arms){
        assert.equal(p.kind,line===c?'upper':'lower')
        const sign=p.stop.nyc.id==='F24'?dir:-dir
        for(let u=0;u<=p.run;u++){
          const d=p.cut+p.into*u
          const other=line===c?f:c
          const y=other.frame(at(other,p.stop.nyc.id)+d-p.stop.d).y
          approx(line.frame(d).y+branchLevel(p,d),y,line.line.code==='NYCG'?.027:.003)
          assert.ok(Math.abs(line.grade(d)+branchLevel(p,d+1)-branchLevel(p,d))<.034)
          assert.equal(p.into,-sign)
        }
      }
    }
  })

  test('Culver express railheads and cab envelope, direction '+dir,t=>{
    const kit=mockKit(t),c=course('FX',dir)
    const begin=at(c,dir===1?'F24':'F27')
    const down=new Vector3(0,-1,0)
    const run=process.env.ATLAS_RAYS
    const step=run?94:130
    for(let u=0;u<2792;u+=step){
      const a=begin+u,z=begin+Math.min(u+step,2792)
      if(!run&&u>532&&u<2130&&u!==910)continue
      const b=trackSection(c,kit,a,z)
      try{
        b.group.updateMatrixWorld(true)
        // The tunnel lighting halos are transparent billboards.
        const solids=new Group()
        solids.children=b.group.children.filter(q=>!q.material.transparent)
        const check=headroom({batch:{group:solids},steps:{group:new Group()}})
        const steel=b.group.children.filter(q=>q.material.name==='chrome')
        for(const x of [0,-3.86])for(const side of [-1,1]){
          const d=(a+z)/2+.41
          const top=b.coord(d,x+side*(c.line.train.gauge+.068)/2,.38)
          const hit=new Raycaster(top,down,0,.45).intersectObjects(steel)[0]
          assert.ok(hit,dir+' railhead at '+d)
          approx(hit.distance,.38,.026)
          if(check)for(const h of [1.35,2.51,4.094]){
            const point=d=>b.coord(d,x+side*1.487,h)
            for(let d=a;d<z;d+=3.5)check(point(d),point(Math.min(z,d+3.5)),'cab '+d)
          }
        }
      }finally{b.dispose()}
    }
  })
}
