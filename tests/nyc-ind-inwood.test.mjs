import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Raycaster} from 'three'
import {headroom} from './hub-rays.mjs'
import {crossing,pair} from './paid-crossing.mjs'
import {liftMouth,ride} from './paid-lift.mjs'
import {position,local,roomFrame} from '../src/scene/hub-plan.ts'
import {hubLifts} from '../src/scene/hub-lift.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {district} from '../src/nyc-mixed-stations.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {junctionPlan} from '../src/nyc-junctions.ts'
import {indInwood,yardGrade} from '../src/nyc-ind-inwood.ts'
import {yardBore} from '../src/scene/ind-inwood-track.ts'
import {coord} from '../src/scene/geometry.ts'
import {trackSection} from '../src/scene/way.ts'
import {mockKit,course,isRailSurface} from './nyc-render-helpers.mjs'

function grid(id){
  const {u,v,h,angle}=district(id).tracks[id]
  return roomFrame(u,v,h,angle)
}

for(const dir of [1,-1])for(const route of ['A','A2']){
  test('Inwood terminal stair and elevator routes '+route+' '+dir,t=>{
    const f=crossing(t,'A02',route,dir),{state,services,path,flights}=f,{main}=state
    const c=main.batch.course,ax=grid('A02'),mezz={...ax,h:6.691},m=(d,x)=>position(mezz,d,x)
    const ray=headroom(f.data)
    const end=terminalPlan(c).ends.find(q=>q.id==='A02')
    assert.equal(end.buffers.length,2)
    assert.equal(services.get('A02'),'AA2')
    for(const [i,x] of main.ctx[0].plan.rails.entries()){
      // The stop beams and tiled end wall occupy the pocket after the berth.
      const limit=(main.st.d-end.edge)*dir
      assert.ok((main.st.d-end.buffers[i].d)*dir>limit+4.9)
      if(ray)for(const w of [-1.482,0,1.482]){
        let p
        for(let d=-120;d<=limit+5;d+=5){
          const q=c.place(main.st.d-dir*Math.min(d,limit),x+w,4.299)
          const v=new Vector3(q.x,q.y,q.z)
          if(p)ray(p,v,'207 St roof '+[i,d,w])
          p=v
        }
      }
    }
    assert.equal(flights().A02,9)
    const lifts=hubLifts(state)
    assert.deepEqual(lifts.map(l=>l.spec.code).sort(),['EL148','EL149'])
    const ride149=lifts.find(l=>l.spec.code==='EL149'),ride148=lifts.find(l=>l.spec.code==='EL148')
    const high=ride(f,ride149,false,true),gate=[m(-94,2.406),m(-105.532,2.406)]
    path('207 St accessible fare control',[high,...gate,m(-105.532,-17.39),liftMouth(ride148)],true)
    ride(f,ride148,false,true)
    const [south,,,north,...street]=main.flights.filter(f=>!f.lift)
    for(const [i,q] of street.entries()){
      const [low,top]=pair(main,q),mouth=local(mezz,low)
      if(i<3){
        const lead=i===1?[m(-105.532,15.22)]:[m(-105.532,mouth.x)]
        path('207 St sidewalk '+i,[...pair(main,south),m(-67.37,2.406),...gate,...lead,low,top],true)
      }else{
        const turn=i===3?[-10.684,41.49]:[18.62,57.93]
        path('Isham St sidewalk '+i,[...pair(main,north),m(53.871,0),m(53.871,turn[0]),m(turn[1],turn[0]),low,top],true)
      }
    }
  })
  test('Dyckman St crossunder and one-way street gates '+route+' '+dir,t=>{
    const f=crossing(t,'A03',route,dir),{state,path,flights,services,tracks}=f,{main}=state,ax=grid('A03')
    const p=(d,x)=>position(ax,d,x)
    assert.equal(services.get('A03'),'AA2')
    tracks()
    assert.equal(flights().A03,9)
    const [west,east]=[-1,1].map(k=>main.flights.find(q=>!q.axis&&q.ctx.deck.uptown===(k>0)))
    const walk=[...pair(main,west),...pair(main,east).toReversed()]
    path('under all four tracks',walk,true)
    const heads=main.flights.filter(q=>q.axis)
    for(const [i,q] of heads.entries()){
      const [low,top]=pair(main,q),mouth=local(ax,low)
      if(i<3){
        const x=i===1?-32.436:-21.78
        path('Thayer St and building stairs '+i,[p(50.067,-9.74),p(50.067,x),p(mouth.d,x),low,top],true)
      }else{
        const d=59.106+(i-4.5)*1.894
        path('one way '+i,[p(d,9.74),p(d,21.941),p(mouth.d,21.941),low,top])
        const q=local(main.axis,p(d,12.948))
        let from=q
        for(let j=0;j<16;j++)from=f.data.nyc.walk(from.d,from.x,0,.079*dir,from.height)
        assert.ok(local(ax,position(main.axis,from.d,from.x,from.height)).x>12.908)
      }
    }
  })
  test('Inwood flyunder and Dyckman switches '+route+' '+dir,t=>{
    const kit=mockKit(t),c=course(route,dir),q=indInwood(c),at=u=>q.mark+dir*u
    assert.equal(junctionPlan(c).arms.filter(a=>/A02|A03/.test(a.key)).length,0)
    const points=stationPoints(c).filter(p=>p.id==='A03')
    assert.equal(points.length,5)
    const diamond=terminalPlan(c).ends.find(q=>q.id==='A02').crossings[0]
    assert.ok(Math.abs(diamond.z-diamond.a-80.28)<.01)
    for(let u=0;u<q.limit;u++){
      const roads=trackOffsets(c,at(u))
      assert.equal(roads.length,u>=196&&u<q.south+31.12?4:2)
      assert.equal(roads.at(-1),oppositeOffset(c,at(u)))
      assert.ok(Math.abs(yardGrade(u+1)-yardGrade(u))<.048)
    }
    for(const u of [130,193,201,223,263,302,343,q.south+48,...points.map(p=>((p.a+p.z)/2-q.mark)*dir)]){
      const d=at(u),b=trackSection(c,kit,d-3.95,d+3.95)
      try{
        b.group.updateMatrixWorld(true)
        const surfaces=b.group.children.filter(isRailSurface)
        const hit=(f,x)=>{
          for(const k of [-1,1]){
            const r=new Raycaster(coord(f,x+k*.7515,.163),new Vector3(0,-1,0),0,.211)
            assert.ok(r.intersectObjects(surfaces).length,u+' rail at '+x+' '+k)
          }
        }
        const frame=c.frame(d),row=trackOffsets(c,d)
        hit(frame,0);hit(frame,row.at(-1))
        if(u<355)for(const v of [-1.93,1.93])hit(yardBore(b,q,d),v)
        for(const p of points)if(Math.abs((p.a+p.z)*.5-d)<.01)hit(frame,(row[p.i]+row[p.j])/2)
      }finally{b.dispose()}
    }
  })
}
