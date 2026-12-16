import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3} from 'three'
import {crossing,point} from './paid-crossing.mjs'
import {inspectCrossing} from './paid-walk.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {local,position} from '../src/scene/hub-plan.ts'
import {close} from './atlas-station.mjs'

for(const [id,route,dir] of [['A41','A',1],['A41','C',-1],['A41','F',1],['A41','F',-1],
  ['R29','R',1],['R29','R',-1]]){
  test('Jay St–MetroTech paid walk from '+route+' '+dir,t=>{
    const visit=crossing(t,id,route,dir)
    const {data,services,transfer}=visit
    const {state,path,ends,check}=inspectCrossing(data)
    const jay=state.lines.get('A41'),r=state.lines.get('R29')
    assert.equal(services.get('A41'),'AA2CF')
    assert.equal(services.get('R29'),'R')
    assert.ok(r.axis.h<jay.axis.h)
    assert.equal(jay.ctx.length,2)
    assert.equal(r.ctx.length,1)
    // The F is on the outside of each IND island. The R beneath
    // Willoughby Street runs west to Manhattan on its north track.
    for(const line of [jay,r])for(const {deck} of line.ctx){
      for(const x of [deck.left+.787,deck.right-.787]){
        const p=position(line.axis,deck.d,x)
        const {trains}=platformDepartures(line.batch.course,line.st,deck,x)
        const routes=trains.map(q=>q.route).sort()
        if(line===jay){
          assert.deepEqual(routes,Math.abs(p.u)>6?['F','FX']:['A','A2','C'])
          assert.ok(trains.every(q=>q.dir===(p.u>0?-1:1)))
        }else{
          assert.deepEqual(routes,['R'])
          assert.equal(trains[0].dir,p.v>line.axis.v?-1:1)
        }
      }
    }
    const [down,up]=[-1,1].map(s=>r.flights.find(q=>q.o.motor===s))
    close(down.to-down.from,(25*12+10+7/16)*.0254,'ES356')
    close(up.to-up.from,(24*12+4+7/16)*.0254,'ES357')
    assert.equal(check(),44)
    visit.tracks()
    for(const key of ['original-1','original--1','willoughby','relief','animals','via-platform'])
      assert.ok(data.batch.kit.has('jay-'+key),key)
    // Measure the lower edge along all folds in the tiled gallery.
    let arc=0
    data.steps.group.traverse(o=>{
      if(o.material?.name!=='jay-wildlife')return
      const pos=o.geometry.attributes.position
      const vertex=i=>new Vector3().fromBufferAttribute(pos,i)
      for(let i=2;i<pos.count;i+=2)arc+=vertex(i).distanceTo(vertex(i-2))
    })
    assert.ok(Math.abs(arc-103*.3048)<.015,'curved mosaic '+arc)
    for(const {o,from,to} of [up,down]){
      const p=position(r.axis,(o.a+o.z)/2,(o.l+o.r)/2,(from+to)/2)
      const q=local(state.main.axis,p)
      const belt=data.nyc.walk(q.d,q.x,0,0,q.height,.4)
      close(Math.hypot(belt.d-q.d,belt.x-q.x),.43*.4,'escalator movement')
      assert.equal(Math.sign(belt.height-q.height),o.motor)
    }

    const [foot,landing]=ends(r,r.flights.find(q=>q.link&&q.o.rise&&!q.o.motor))
    const [turn,head]=ends(r,r.flights.find(q=>q.axis&&!q.o.ramp))
    const [east,west]=r.flights.filter(q=>q.axis&&q.o.ramp&&!q.divided).map(q=>ends(r,q))
    const [bottom,arrival]=ends(r,up),[alight,board]=ends(r,down)
    const stairs=[foot,landing,{...landing,v:turn.v},turn,head,{...head,v:west[0].v},...west]
    const back=points=>path(points.toReversed(),'return to R')
    const motors=[bottom,arrival,{...arrival,v:east[0].v},...east,
      point(40,-27.46,head.h),point(head.u,-27.46,head.h),{...head,v:west[0].v},...west]
    path(motors,'ES357 around EL709')
    path([...west.toReversed(),{...board,v:west[0].v},board,alight],'ES356 to R platform')

    const elevators=hubLifts(state)
    assert.deepEqual(elevators.map(l=>l.spec.code).sort(),['EL707','EL708','EL709'])
    for(const lift of elevators)for(const descend of [false,true])ride(visit,lift,descend,true)
    const from=liftMouth(elevators.find(l=>l.spec.code==='EL709'),true)
    for(const {deck} of jay.ctx){
      const flights=jay.flights.filter(q=>q.ctx.deck===deck&&!q.lift)
      assert.equal(flights.length,6)
      const pairs=flights.map(q=>ends(jay,q))
      for(const [,lip] of pairs){
        if(lip.v>0)assert.equal(transfer(lip),undefined,'Myrtle is an isolated crossover')
      }
      const [station,top]=pairs.find(([,lip])=>lip.v< -30&&lip.v> -36)
      const elbow={...top,v:west[1].v}
      const walk=[...stairs,elbow,top,station]
      path(walk,'R to '+(deck.uptown?'Manhattan':'Brooklyn')+' IND')
      back(walk)
      const lift=elevators.find(l=>l.spec.code===(deck.uptown?'EL707':'EL708'))
      const accessible=[from,{...west[0],v:from.v},...west,elbow,liftMouth(lift,true)]
      path(accessible,'EL709 to '+lift.spec.code)
      back(accessible)
    }

    // The original narrow upper passage has its own pair of controls.
    // Route to the raised Lawrence bank along one side of all four cuts.
    const [start,end]=ends(r,r.flights.find(q=>q.divided))
    const eastHall=[point(187,-28.19,start.h),{...start,v:-28.19},start,end]
    path(eastHall,'Bridge to Lawrence')
    back(eastHall)
    const blocked=(a,z)=>{
      const axis=state.main.axis,p=local(axis,a),q=local(axis,z)
      const out=data.nyc.walk(p.d,p.x,q.d-p.d,q.x-p.x,p.height)
      const hit=position(axis,out.d,out.x,out.height)
      assert.ok(Math.hypot(hit.u-z.u,hit.v-z.v)>.5,'closed partition at '+JSON.stringify(z))
    }
    const h=west[1].h
    blocked(point(0,48,h),point(0,44,h))
    blocked(point(4,-63,h),point(6.1,-63,h))
    blocked(point(7.5,-75,h),point(12,-75,h))
    path([point(4.116,-84,h),point(4.116,-51,h)],'mosaic gallery')
  })
}
