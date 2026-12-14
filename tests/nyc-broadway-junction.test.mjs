import assert from 'node:assert/strict'
import {test} from 'node:test'
import {crossLevel} from './cross-level.mjs'
import {close} from './atlas-station.mjs'
import {local,position} from '../src/scene/hub-plan.ts'
import {bridge,bridgeCenter,canarsie,escalators,fulton,jamaica} from '../src/scene/broadway-junction-plan.ts'
import {canarsieLevel,fultonLevel,junctionClear,junctionOrigin,surveyBase} from '../src/nyc-broadway-junction.ts'
import {yardProfile} from '../src/scene/broadway-junction-yard.ts'
import {forkRail} from '../src/nyc-canarsie-fork.ts'
import {trackOffsets} from '../src/union.ts'
import {truckChord} from '../src/course.ts'
import {Vector3} from 'three'

const J=(d,x)=>position(jamaica(),d,x),L=(d,x)=>position(canarsie(),d,x)
const T=(d,x)=>position(canarsie(bridge),d,x),A=(d,x)=>position(fulton(),d,x)
const E=(d,x)=>position(escalators(canarsieLevel),d,x),G=(d,x)=>position(escalators(),d,x)

const routes={J27:['J','Z'],L22:['L'],A51:['A','C','A2']}
// A chord through both bogies catches the end throw of a car entering
// either arm. Probe the shell itself, including the flying yard turnout.
function carriage(ray,line){
  const c=line.batch.course,{width,height,truckSpacing,length}=c.line.train
  const canarsie=line.id==='L22',sign=c.dir*(canarsie?1:-1)
  for(const n of canarsie?[0,1]:[0,1,2]){
    const tr=u=>{
      const d=line.st.d+sign*u
      if(canarsie&&u>0)return forkRail(c,d,(n===1)===(c.dir>0))
      return c.place(d,trackOffsets(c,d,line.st)[n])
    }
    for(let u=-183;u<230;u+=3.113){
      const p=truckChord(tr(u-truckSpacing/2),tr(u+truckSpacing/2))
      for(const t of [-length/2+.45,0,length/2-.45]){
        const at=(x,h)=>new Vector3(p.x+p.dx*t-p.dz*x,p.y+Math.tan(p.pitch)*t+h,p.z+p.dz*t+p.dx*x)
        const name=line.id+' road '+n+' at '+u.toFixed(3)
        for(const h of [1.099,1.567,2.961])ray(at(-width*.5,h),at(width*.5,h),name)
        for(const x of [-.82,0,.82])ray(at(x,1.165),at(x,height+.068),name)
      }
    }
  }
}
for(const [id,list] of Object.entries(routes))for(const dir of [-1,1]){
  const services=process.env.ATLAS_ALL?list:[list[dir===1?0:list.length-1]]
  for(const r of services)test('Broadway Junction walk from '+id+' '+r+' direction '+dir,t=>{
    const {nyc,course,state,at,both,allFlights,ray}=crossLevel(t,id,r,dir)
    assert.equal(state.lines.size,3)
    assert.equal(allFlights(),15)
    assert.equal(state.daylight(position(fulton(fultonLevel),0,0)).sky,0)
    assert.equal(state.daylight(L(0,0)).outside,1)
    assert.equal(junctionOrigin(course).id,id)
    const q=state.lines.get('J27')
    for(const deck of q.ctx)assert.equal(q.flights.filter(f=>f.ctx===deck).length,3)
    const units=state.lines.get('A51').flights.map(f=>f.o.motor).filter(Boolean)
    assert.deepEqual(units,[1,1,-1])
    both('Jamaica hall to Canarsie side',[J(40,0),J(77,0),J(86,0),L(-18.4,20.25),L(-15,20.25),L(-14,12.8),L(-14,9.22)])
    for(const k of [-1,1]){
      both('upper overpass '+k,[T(bridgeCenter,10.88),T(bridgeCenter,.03),T(bridgeCenter+k*2.89,.03)])
      both('Van Sinderen '+k,[A(51.42,6.91*k),A(51.91,0),A(61.45,0),G(1.942,.898)])
    }
    for(const x of [-2.556,-.755,.898,2.551])
      both('escalator landing '+x,[E(33.65,x),E(65.25,x),E(66.53,0),J(77.49,6.43),J(82.34,6.41),J(82.34,0)])
    both('overpass to hall',[L(-17,20.32),L(-15,22.23),L(-8.45,22.23),L(-8.45,21.28)])
    const l=state.lines.get('L22'),c=l.batch.course,d=l.st.d
    if(ray&&id!=='A51'&&r!=='Z')carriage(ray,state.main)
    if(ray&&id==='L22'&&dir>0)carriage(ray,q)
    const ref=c.frame(d)
    for(const [east,side] of [[true,1],[false,-1],[false,1]]){
      const points=[]
      for(let u=14;u<=80;u+=2){
        const p=forkRail(c,d+u*c.dir,east)
        const lateral=side*c.dir*(u<19?3.396:3.065)
        const x=p.x-ref.x-p.dz*lateral,z=p.z-ref.z+p.dx*lateral
        points.push(position(l.axis,d+ref.dx*x+ref.dz*z,ref.dx*z-ref.dz*x))
      }
      const tag='L arm '+east+' / '+side
      const end=both(tag,points)
      assert.equal(nyc.transfer(end.d,end.x,end.height),undefined)
      const point=at(points.at(-1))
      close(point.height,end.height,tag)
      const option=nyc.choice(end.d,end.x,end.height)
      if(side<0)assert.equal(option,undefined,tag+' no boarding on the stub')
      else if(id!=='L22')assert.ok(option?.trains.some(s=>s.route==='L'&&s.dir===(east?-1:1)),tag+' alternate platform')
    }
    const mid=local(state.main.axis,L(41,0))
    const stop=nyc.walk(mid.d,mid.x,.4,.4,mid.height)
    close(stop.d,mid.d,'gap between island arms')
    close(stop.x,mid.x,'gap between island arms')
    assert.ok(-trackOffsets(c,d+c.dir*138)[1]>34)
    assert.ok(-trackOffsets(c,d+c.dir*82)[1]>25)
    assert.equal(yardProfile(state).length,72)
    assert.ok(junctionClear(surveyBase.x+114,surveyBase.z-25))
    assert.ok(junctionClear(surveyBase.x+250,surveyBase.z-58))
  })
}
