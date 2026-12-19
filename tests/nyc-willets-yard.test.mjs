import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,Vector3,Raycaster} from 'three'
import tracks from '../src/data/nyc-corona.json' with {type:'json'}
import {course,mockKit,isRailSurface} from './nyc-render-helpers.mjs'
import {headroom} from './hub-rays.mjs'
import {close} from './atlas-station.mjs'
import {trackOffsets} from '../src/union.ts'
import {coronaGround,flyover,diverge,layup,overpass,spread,median,yardDrop} from '../src/nyc-corona-yard.ts'
import {trackSection} from '../src/scene/way.ts'
import {surveyOrigin} from '../src/scene/nyc-survey.ts'
import {leadPath,inCoronaThroat} from '../src/scene/willets-point-leads.ts'
import {railTop} from '../src/scene/willets-stock.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {counterPlace} from '../src/nyc-counter.ts'
import {parallelRuns,parallelPosition} from '../src/nyc-passing.ts'
import {streetHeight} from '../src/nyc-land.ts'

const leads=tracks.filter(t=>inCoronaThroat(t)&&t.at(-1)<-19000&&t.at(-1)>-19500)

for(const route of ['7','7X'])for(const dir of [1,-1])
  test(route+' '+dir+' passes the elevated M track, layups and Corona Yard',t=>{
    const c=course(route,dir),kit=mockKit(t),express=route==='7X'
    const st=c.scenery.find(q=>q.nyc.id==='702')
    const at=s=>st.d-dir*s
    const origin=surveyOrigin(c,st.d)
    const upper=s=>express?0:-spread(s)-dir*median(s)
    const center=s=>express?dir*median(s):-spread(s)
    const low=s=>express?-flyover(s):0
    assert.equal(c.stations.some(st=>st.nyc.id==='705'),!express)
    const expressRun=parallelRuns(c).find(q=>q.route==='7X'&&q.start<at(-880)&&q.end>at(-880))
    if(!express)assert.ok(expressRun)
    close(c.frame(at(-880)).y,22.4+(express?overpass:0))
    for(let s=-1450;s<=-101;s++){
      const d=at(s),row=trackOffsets(c,d)
      const yard=s>layup&&s<diverge
      assert.equal(row.length,!express&&yard?4:3)
      assert.ok(row.includes(0))
      assert.ok(Math.abs(c.grade(d))<.05)
      close(railElevation(c,d,row.indexOf(0)),0)
      close(c.frame(d).y+streetHeight(c,d),coronaGround(s))
      if(upper(s)===0)assert.ok(express)
      if(!yard||express)close(row[1],upper(s))
      close(row[0],center(s)+spread(s))
      close(row.at(-1),center(s)-spread(s))
      const returning=counterPlace(c,d),other=c.place(d,row.at(-1),low(s))
      close(returning.x,other.x)
      close(returning.y,other.y)
      close(returning.z,other.z)
      if(!express){
        const passing=parallelPosition(c,expressRun,d),high=c.place(d,upper(s),flyover(s))
        close(passing.x,high.x)
        close(passing.y,high.y)
        close(passing.z,high.z)
      }
    }

    assert.equal(leads.length,2)
    const paths=leads.map(row=>leadPath(c,row,railTop))
    for(let i=0;i<2;i++){
      const {point,side}=paths[i],row=leads[i]
      const source=c.place(at(diverge),center(diverge)-dir*side*1.93,low(diverge)-yardDrop(diverge))
      close(source.x-origin.x,point(0).x)
      close(source.y,point(0).y)
      close(source.z-origin.z,point(0).z)
      close(point(1).x,row.at(-2)*.1)
      close(point(1).z,row.at(-1)*.1)
      close(point(1).y,railTop(point(1).x,point(1).z,0))
    }
    for(let i=0;i<=200;i++){
      const [a,z]=paths.map(q=>q.point(i/200))
      assert.ok(a.distanceTo(z)>3.5&&a.distanceTo(z)<4.7)
    }
    if(!process.env.ATLAS_RAYS)return

    const gauge=(c.line.train.gauge+.068)/2
    // Every through rail at both elevations plus the pair below the
    // flyover. The same grade is used for the rendered head and the car.
    for(const s of [-1290,-1121,-965,-881,-791,-765,-723,-633,-602,-572,-474,-329]){
      const d=at(s),batch=trackSection(c,kit,d-2,d+2)
      try{
        batch.group.updateMatrixWorld(true)
        const surfaces=batch.group.children.filter(isRailSurface)
        const samples=[[upper(s),low(s)+flyover(s)]]
        for(const k of [-1,1]){
          samples.push([center(s)+k*spread(s),low(s)])
          if(s>layup&&s<diverge)samples.push([center(s)+k*1.93,low(s)-yardDrop(s)])
        }
        for(const [x,h] of samples)for(const k of [-1,1]){
          const origin=batch.coord(d,x+k*gauge,h+.297)
          const hit=new Raycaster(origin,new Vector3(0,-1,0),0,.351).intersectObjects(surfaces)[0]
          assert.ok(hit,'rail missing at '+s+' x '+x+' h '+h)
        }
      }finally{batch.dispose()}
    }
    // Sweep the shoulders and the upper corners of the player's car.
    for(let lo=-1447;lo< -311;lo+=128){
      const hi=Math.min(lo+128,-310)
      const batch=trackSection(c,kit,Math.min(at(lo),at(hi)),Math.max(at(lo),at(hi)))
      try{
        const ray=headroom({batch,steps:{group:new Group()}})
        for(let s=lo;s<hi;s+=2)for(const k of [-1,1])for(const h of [1.49,3.477]){
          const point=n=>batch.coord(at(n),k*1.322,h)
          ray(point(s),point(Math.min(s+2,hi)),'through clearance at '+s)
        }
      }finally{batch.dispose()}
    }
  })
