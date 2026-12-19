import assert from 'node:assert/strict'
import test from 'node:test'
import {Vector3,Raycaster} from 'three'
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {railElevation} from '../src/nyc-trackwork.ts'
import {yard,courseX,p3,pm,paths,pwForks,east,roadY,yardHeight} from '../src/nyc-westchester-yard.ts'
import {streetHeight} from '../src/nyc-land.ts'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {counterPlace} from '../src/nyc-counter.ts'
import {pwElevation} from '../src/nyc-westchester-yard.ts'
import {pelhamLead} from '../src/scene/pelham-yard.ts'
import {storageGrid,storage} from '../src/scene/pelham-storage.ts'
import {trackSection} from '../src/scene/way.ts'
import {close} from './atlas-station.mjs'

for(const route of ['6','6X'])for(const k of [1,-1]){
  test('Westchester Yard · two levels and four leads · '+route+' '+k,()=>{
    const c=course(route,k),q=yard(c)
    const d=u=>q.mark-k*u
    close(c.scenery.find(s=>s.nyc.id==='603').d,d(716))
    const order=k>0?[1,1,-1]:[-1,1,1]
    for(let u=86;u<=595;u+=1){
      const at=d(u),row=trackOffsets(c,at)
      assert.equal(row.length,3)
      assert.equal(row[0],0)
      close(row[1],courseX(k,u,pm(u)))
      close(row[2],oppositeOffset(c,at))
      close(counterPlace(c,at).y,c.frame(at).y+(pwElevation(c,at,2)??0))
      const y=c.frame(at).y
      close(railElevation(c,at,0),0)
      for(const [i,s] of order.entries()){
        const h=railElevation(c,at,i)
        close(h,roadY(u,s)-roadY(u,k))
        assert.ok(h-streetHeight(c,at)>4.31)
        const slope=y+h-c.frame(d(u-1)).y-railElevation(c,d(u-1),i)
        assert.ok(Math.abs(slope)<.048,[i,u,slope])
      }
    }
    for(const [name,u] of [['A1',245.55],['C',433.61]]){
      close(east(name,u),p3(u))
      close(yardHeight(name,u),roadY(u,-1))
    }
    for(const [,u,,v] of pwForks){
      const name=u<290?'A':'B'
      close(east(name,u),v)
      close(yardHeight(name,u),roadY(u,1))
    }
    for(const [name,u] of [['A',292.38],['B',422.15],['C',393.55]]){
      close(east(name,u),0)
      assert.ok(roadY(u,1)-yardHeight(name,u)>6)
    }
  })
}
for(const k of [1,-1]){
  test('Westchester Yard · steel, running surfaces and rolling stock clearances · '+k,t=>{
    const c=course('6',k),q=yard(c),kit=mockKit(t)
    const gauge=(c.line.train.gauge+.068)*.5
    for(const u of [111,145,202,254,268,282,293,315,336,381,394,414,422,444,459,497,546]){
      const d=q.mark-k*u,b=trackSection(c,kit,d-4,d+4)
      try{
        b.group.updateMatrixWorld(true)
        const visible=b.group.children.filter(m=>!m.material.transparent)
        const surfaces=visible.filter(m=>isRailSurface(m)||m.material.name==='steel')
        function railheads(f,name){
          for(const s of [-1,1]){
            const start=new Vector3(f.x-f.dz*s*gauge,f.y+.23,f.z+f.dx*s*gauge)
            const hit=new Raycaster(start,new Vector3(0,-1,0),.19,.27).intersectObjects(surfaces)[0]
            assert.ok(hit,[u,name,s].join(' '))
          }
        }
        function clear(label,at){
          const a=at(d-2.321),z=at(d+2.321).sub(a)
          const hit=new Raycaster(a,z.clone().normalize(),0,z.length()).intersectObjects(visible)[0]
          assert.ok(!hit,[u,label,hit?.object.material.name].join(' '))
        }
        const stock=visible.filter(m=>m.material.name==='pelham-r62a-sheet')
        if(u===336){
          // The large fan belongs to the interval containing the datum.
          // Test both ends of its nearest roads and a point in each loop.
          assert.deepEqual(stock.map(m=>m.count),[70])
          const grid=storageGrid(b,q)
          for(const [x,first,last] of storage){
            for(const w of [first+3,last-3])railheads(grid(w,x),['storage',x,w])
          }
          for(const [w,x] of [[204,272.663],[462,395.94],[453,400.3]])
            railheads(grid(w,x),['loop',x,w])
        }else assert.equal(stock.length,0)
        for(const [name,nodes] of Object.entries(paths)){
          if(u<nodes[0][0]||u>nodes.at(-1)[0])continue
          railheads(pelhamLead(c,q,name,d),name)
          for(const h of [1.4,4.29])clear(name,v=>{
            const f=pelhamLead(c,q,name,v)
            return new Vector3(f.x,f.y+h,f.z)
          })
        }
        for(const [i,x] of trackOffsets(c,d).entries()){
          railheads(c.place(d,x,railElevation(c,d,i)),i)
          for(const s of [-1,1])for(const y of [1.051,4.299])clear([i,s,y],v=>
            b.coord(v,trackOffsets(c,v)[i]+s*1.336,railElevation(c,v,i)+y))
        }
      }finally{b.dispose()}
    }
  })
}
