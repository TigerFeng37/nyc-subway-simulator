import test from 'node:test'
import assert from 'node:assert/strict'
import {stationPoints} from '../src/nyc-station-points.ts'
import {coneyAnchor,coneySite} from '../src/nyc-coney.ts'
import {section,trackOffsets} from '../src/union.ts'
import {bay50 as bay,westHouses} from '../src/nyc-west-end.ts'
import {bay50LeadIDs,bay50Yard} from '../src/scene/west-end-junction.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {localLegs} from '../src/scene/west-end-local.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {stairRun} from '../src/scene/atlas-stack-stairs.ts'
import {close} from './atlas-station.mjs'
import {floor} from './brighton-rays.mjs'
import {liftMouth,ride} from './paid-lift.mjs'
import {crossLevel} from './cross-level.mjs'
import {course as journey} from './nyc-render-helpers.mjs'

for(const dir of [-1,1]){
  test('Bay 50 St yard and Bay Parkway scissors from D '+dir,()=>{
    const c=journey('D',dir),p=coneySite(c)
    const st=c.scenery.find(q=>q.nyc?.id==='B23')
    const {a,z,rails}=section(st),d0=(a+z)/2
    const axis=coneyAnchor(c,p),d=s=>d0-dir*s
    const mid=(rails[0]+rails.at(-1))/2
    close((p.st.d-d0)*dir,bay.mark,'midpoint of staggered pair')
    for(const v of [-400,-281,-165,-127,-107])assert.equal(trackOffsets(c,d(v)).length,2)
    for(const v of [-102,-31,95,213,276])assert.equal(trackOffsets(c,d(v)).length,3)
    for(const [i,lead] of bay50LeadIDs.entries()){
      const q=bay50Yard(c).get(lead)
      const end=q.point(q.length),meet=c.place(d(i?bay.d15:bay.d14),mid-dir*3.86)
      close(end.x+axis.x,meet.x,'lead '+lead+' x')
      close(end.y,meet.y,'lead '+lead+' y')
      close(end.z+axis.z,meet.z,'lead '+lead+' z')
      const v=i?103:-84
      const edge=c.place(d(v),mid-dir*9.62)
      assert.ok(q.distance(edge.x-axis.x,edge.z-axis.z)>1.751,'lead clears walking surface')
    }
    const switches=id=>stationPoints(c).filter(p=>p.id===id)
    assert.deepEqual(switches('B23').map(p=>p.near).sort((a,b)=>a-b),[158.39,212.59])
    assert.deepEqual(switches('B21').map(p=>p.pair).sort(),[0,1])
    assert.ok(switches('B21').every(p=>p.end===-1&&!p.single))
  })
  for(const id of Object.keys(westHouses))test(id+' dir '+dir+' • mezzanine, all corners and platforms',t=>{
    const data=crossLevel(t,id,'D',dir)
    const {state,nyc,course,stop,both,allFlights,at,ray}=data
    const p=westHouses[id],street=p.platform-p.rise
    const counts={B13:10,B14:8,B15:7,B17:10,B18:8,B19:7,B20:8,B21:8,B22:6,B23:6}
    assert.equal(allFlights(),counts[id])
    if(id<'B20')for(const q of localLegs(p)){
      const steps=[q.bottom,q.landing,...q.route]
      if(q.north){
        const top=p.annex.foot-25-stairRun(p.platform)/2-1.21
        steps.push(floor(top,q.s*7.711,p.platform))
      }
      both(q.north?'through end gate':'corner '+q.d,steps)
    }
    const under=floor(p.mid,0)
    const paths=[]
    for(const k of [-1,1]){
      const x=k*p.x
      if(id>='B20')for(const m of [-1,1]){
        const d=p.foot[m>0?1:0]
        both('street '+k+' '+m,[floor(d+m*1.318,x,street),floor(d-m*(stairRun(-street)+.889),x),
          floor(p.mid,x),under])
      }
      const stair=p.paired?.[0]??p.single??(p.interchange?-19.12:id==='B23'?-54.561:19.715)
      const edge=p.interchange?(k>0?4.30:4.28):k>0?id==='B23'?8.166:7.886:7.7
      const v=p.interchange||p.paired?-1:-p.out,u=k*edge
      const upper=floor(stair+v*(stairRun(p.platform)/2+1.42),u,p.platform)
      const lower=floor(stair-v*(stairRun(p.platform)/2+1.141),u)
      const path=[upper,lower,floor(lower.v,0)]
      both('paid '+k,[...path,under])
      paths.push(path)
    }
    both('change platforms',[...paths[0],...paths[1].toReversed()])
    const lifts=hubLifts(state)
    assert.deepEqual(lifts.map(l=>l.spec.code).sort(),p.interchange?['EL376','EL377','EL378']:[])
    for(const car of lifts){
      const entrance=car.spec.code==='EL376',mouth=liftMouth(car,entrance)
      both('fare to '+car.spec.code,entrance?
        [under,floor(p.mid,p.x),floor(mouth.v,p.x),mouth]:[under,floor(mouth.v,0),mouth])
      const far=at(under)
      for(let j=0;j<149;j++)nyc.walk(far.d,far.x,0,0,far.height,.084)
      const rider={state,data,transfer:p=>{
        const q=at(p)
        return nyc.transfer(q.d,q.x,q.height)
      }}
      ride(rider,car,true,true)
      ride(rider,car,false,true)
    }
    const views=lookouts(course,stop)
    for(const v of views){
      const d=stop.d+v.offset
      for(const k of [-1,1]){
        const next=nyc.walk(d,v.x,k*.157,0,v.height)
        close(next.d,d+k*.157,v.name+' surface')
        close(next.height,v.height,v.name+' floor')
        ray?.({d,x:v.x,height:v.height},next,v.name)
      }
    }
    assert.equal(views.at(-1).height,0)
  })
}
