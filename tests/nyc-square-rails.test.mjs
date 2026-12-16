import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {stationPoints} from '../src/nyc-station-points.ts'
import {sidings} from '../src/nyc-sidings.ts'
import {chain,trunk} from '../src/nyc-trackwork.ts'
import {oppositeOffset,trackOffsets} from '../src/union.ts'

const close=(a,z)=>assert.ok(Math.abs(a-z)<.004,a+' expected '+z)
const at=(c,b,index)=>(d,x,h)=>b.coord(d,trackOffsets(c,d)[index]+x,h)
const between=(c,b,i,j)=>(d,x,h)=>{
  const row=trackOffsets(c,d)
  return b.coord(d,(row[i]+row[j])/2+x,h)
}

for(const dir of [1,-1]){
  test('IRT Union Square has an empty western berth and a live eastern siding '+dir,t=>{
    const kit=mockKit(t)
    for(const route of ['6','4','5','6X']){
      const c=course(route,dir),west=dir>0?0:3,east=3-west
      const p=stationPoints(c).find(q=>q.id==='635')
      const s=sidings(c).find(q=>q.from==='635')
      const u=(p.a+p.z)/2
      close(trunk(c,u),1993.565)
      assert.equal(p.pair,0)
      assert.equal(p.single,undefined)
      assert.equal(s.east,east)
      assert.deepEqual(s.leads.map(l=>l.road),[east,east-dir,east-dir,east])
      close(trunk(c,(s.leads[1].a+s.leads[1].z)/2),2533.73)
      for(let v=1950;v<2676;v+=.5){
        const d=chain(c,v),row=trackOffsets(c,d)
        assert.equal(row.length,4)
        close(row[route[0]==='6'?0:1],0)
        close(row[route[0]==='6'?3:2],oppositeOffset(c,d))
        close(Math.abs(row[1]-row[2]),3.86)
      }
      if(route==='5'||route==='6X')continue
      inspect(c,kit,u,(rail,b)=>{
        rail(at(c,b,p.i),'N406 road 1')
        rail(at(c,b,p.j),'N406 road 2')
        rail(between(c,b,p.i,p.j),'133/135 diamond',false)
      })
      const old=chain(c,2041.727)
      inspect(c,kit,old,(rail,b)=>{
        rail(at(c,b,west),'downtown local')
        rail(at(c,b,west+dir),'downtown express')
        const mid=between(c,b,west,west+dir)
        const metal=b.group.children.filter(m=>m.material.name==='chrome')
        for(const k of [-1,1]){
          const p=mid(old,k*(c.line.train.gauge+.068)/2,.251)
          assert.equal(new Raycaster(p,new Vector3(0,-1,0),0,.323).intersectObjects(metal).length,0)
        }
      })
      inspect(c,kit,(s.start+s.finish)/2,(rail,b)=>{
        rail(at(c,b,east),'uptown local')
        rail(at(c,b,east-dir),'uptown express')
        rail(between(c,b,east,east-dir),'S406 layup')
      })
    }
  })
  test('Q123 and Q125 between Union Square and Third Avenue '+dir,t=>{
    const kit=mockKit(t),c=course('L',dir)
    const p=stationPoints(c).find(q=>q.id==='L05')
    assert.equal(p.single,undefined)
    const d=(p.a+p.z)/2
    close(trunk(c,d)-584,325.26)
    inspect(c,kit,d,(rail,b)=>{
      rail(at(c,b,0),'Canarsie road 1')
      rail(at(c,b,1),'Canarsie road 2')
      rail(between(c,b,0,1),'Q123/125 crossing',false)
    })
  })
}
