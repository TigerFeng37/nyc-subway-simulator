import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {trackSection} from '../src/scene/way.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {trackOffsets} from '../src/union.ts'
import {position} from '../src/scene/hub-plan.ts'
import {huntersTrack,huntersMezz,avenue49,barrier,stairX,sidewalk,streetRun,streetSteps,fareLine} from '../src/scene/hunters-plan.ts'
import {huntersMouth,huntersBridge} from '../src/nyc-hunters-point.ts'
import {elevatedTrack} from '../src/scene/nyc-open.ts'
import {pitch} from '../src/scene/steinway-stiles.ts'
import {close} from './atlas-station.mjs'
import {crossLevel} from './cross-level.mjs'

const point=axis=>(d,x)=>position(axis,d,x)
const T=point(huntersTrack),M=point(huntersMezz),R=point(avenue49),G=point(barrier),S=point(sidewalk)
for(const route of ['7','7X'])for(const dir of [-1,1]){
  test('Hunters Point '+route+'/'+dir+' • crossover and skew bridge entrances',t=>{
    const scene=crossLevel(t,'720',route,dir)
    const {course:c,keys,stop,allFlights,both,state}=scene
    const d=u=>stop.d-dir*u
    const point=stationPoints(c).filter(p=>p.id==='720')
    assert.equal(point.length,1)
    const [pair]=point
    close(dir>0?pair.z:pair.a,d(109.24))
    close(dir>0?pair.a:pair.z,d(144.955))
    assert.equal(c.tunnel(d(huntersMouth-2)),true)
    assert.equal(c.tunnel(d(huntersMouth+2)),false)
    assert.equal(elevatedTrack(c,d(huntersBridge-1)),false)
    assert.equal(elevatedTrack(c,d(huntersBridge+1)),true)
    if(process.env.ATLAS_RAYS){
      const frame=trackSection(c,scene.batch.kit,Math.min(d(88),d(440)),Math.max(d(88),d(440)))
      try{
        frame.group.updateMatrixWorld(true)
        const chrome=frame.group.children.filter(m=>m.material.name==='chrome')
        for(const u of [110.6,116.57,127.91,135.21,142.88]){
          const at=d(u),r=trackOffsets(c,at),p=pointProgress(pair,at)
          const centers=[...r,r[0]+p*(r[1]-r[0]),r[1]+p*(r[0]-r[1])]
          for(const x of centers)for(const k of [-1,1]){
            const ray=new Raycaster(frame.coord(at,x+k*(c.line.train.gauge+.068)/2,.314),
              new Vector3(0,-1,0),0,.356)
            assert.ok(ray.intersectObjects(chrome)[0],'rail at '+u+' / '+x)
          }
        }
      }finally{frame.dispose()}
    }
    assert.equal(state.main.flights.length,7)
    for(let u=89;u<=442;u+=1.913)assert.equal(trackOffsets(c,d(u)).length,2)
    for(const name of ['tablet','crown','hp','stop','cornice'])
      assert.ok(keys.has('bmt-hunters-'+name),name)
    assert.equal(allFlights(),7)
    assert.equal(state.daylight(T(83,-3.9)).sky,1)
    both('platform crossover',[T(24.637,-stairX),M(34.637,-stairX),M(38.441,-stairX),
      M(38.441,stairX),M(34.637,stairX),T(24.637,stairX)])
    for(const s of [-1,1]){
      both('edge aisle',[T(-86.238,s*3.923),T(86.714,s*3.923)])
      both('eastern flight',[T(52.811,s*stairX),M(42.046,s*stairX),M(38.632,s*stairX),M(38.632,0)])
    }
    for(let i=-4.5;i<5;i++){
      const x=1.473+i*pitch
      both('OMNY lane '+i,[G(fareLine+1.357,x),G(fareLine-1.378,x)])
    }
    both('paid aisle',[M(38.441,0),M(49.467,0),G(8.116,1.473-pitch*3.5),G(2.349,1.473-pitch*3.5)])
    both('street passage',[R(-34.106,2.443),R(12.392,2.443)])
    for(const {center,k,x,title} of streetSteps){
      const foot=center-k*(streetRun/2+.721),head=center+k*(streetRun/2+.734)
      both(title,[R(foot,2.467),R(foot,x),S(head,x),S(head,2.173)])
    }
    both('49 Avenue sidewalk',[S(-43.613,2.164),S(13.317,2.164)])
  })
}
