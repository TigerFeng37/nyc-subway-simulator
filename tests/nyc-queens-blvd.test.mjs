import test from 'node:test'
import assert from 'node:assert/strict'
import {smoothstep,mix} from '../src/lines.ts'
import {Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {oppositeOffset,section,trackOffsets} from '../src/union.ts'
import {boulevard,boulevardMark} from '../src/nyc-queens-blvd.ts'
import {crossovers,pointProgress} from '../src/nyc-crossovers.ts'
import {stationPoints} from '../src/nyc-station-points.ts'
import {yardRamp,yardGrade,lowerPair,yardDepth,jamaicaCuts} from '../src/nyc-jamaica-yard.ts'
import {trackSection} from '../src/scene/way.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'

function close(x,y,error=.00001){assert.ok(Math.abs(x-y)<error,x+' != '+y)}
const through=['E','F','FX'],all=[...through,'M','R']

test('two express islands at Continental and Union Turnpike and a local pair at 75 Av',()=>{
  for(const route of all)for(const dir of [1,-1]){
    const c=course(route,dir),q=boulevard(c)
    for(const [id,s,width] of [['G08',0,9.7],['F07',714,4.07],['F06',1402,9.25]]){
      if(q.local&&id!=='G08')continue
      const d=boulevardMark(q,s),st=c.nearestScenery(d)
      assert.equal(st.nyc.id,id)
      close(st.d,d)
      const {rails,decks}=section(st)
      assert.equal(rails.length,4)
      assert.equal(decks.length,2)
      close(rails[0]-rails[1],width)
      close(rails[1]-rails[2],4.07)
      close(rails[2]-rails[3],width)
      for(const p of decks)assert.equal(p.island,id!=='F07')
      for(const delta of [-st.half,0,st.half]){
        trackOffsets(c,d+delta).forEach((x,i)=>close(x,rails[i]))
        close(oppositeOffset(c,d+delta),section(st).other)
      }
    }
    const points=stationPoints(c).filter(p=>p.id==='G08')
    const south=points.filter(p=>p.end<0)
    assert.equal(south.length,1)
    assert.equal(south[0].pair,0)
    if(q.local){
      assert.ok(terminalPlan(c).ends.find(s=>s.id==='G08').crossings.length===0)
      assert.equal(c.stations.filter(s=>s.nyc.id==='F07').length,0)
    }
    const changing=crossovers(c).filter(p=>p.before.nyc.id==='G08'||p.after.nyc.id==='G08')
    assert.equal(changing.length,Number(q.hillside))
    const legs=points.filter(p=>p.near===543.55).map(p=>[p.i,p.j])
    for(const p of changing){
      close(Math.abs((p.a+p.z)/2-q.d),560.225)
      close(p.z-p.a,33.35)
      legs.push([p.first,p.last],[p.returnIn,p.returnOut])
      // Check the actual train and both sets of stock rails in the world.
      // An unmodified GTFS tangent leaves the two stock roads bending
      // with the F, instead of the train changing onto the next road.
      const f=c.frame(p.a-4)
      const lateral=(d,x)=>{const a=c.place(d,x);return (a.z-f.z)*f.dx-(a.x-f.x)*f.dz}
      for(let d=p.a;d<p.z;d+=.41){
        const rails=trackOffsets(c,d)
        const u=pointProgress(p,d)
        close(lateral(d,0),(p.first-p.last)*4.07*u,.23)
        close(oppositeOffset(c,d),rails[0]+rails[3])
        for(let i=0;i<4;i++)close(lateral(d,rails[i]),(p.first-i)*4.07,.28)
      }
    }
    assert.deepEqual(legs.map(r=>r.join('')).sort(),['01','10','23','32'])
  }
})

test('all four yard branches leave the common plane before passing beneath the main line',()=>{
  for(const line of through)for(const dir of [1,-1]){
    const c=course(line,dir),q=boulevard(c),cuts=[]
    jamaicaCuts(c,0,c.length,cuts)
    for(const [v,k] of [[215.36,1],[q.union+429.7,-1]]){
      const at=s=>boulevardMark(q,v+k*s)
      for(const u of [0,8,190])assert.ok(cuts.some(d=>Math.abs(at(u)-d)<1e-5))
      let h=0
      for(let u=-44;u<190;u+=.25){
        const d=at(u),p=yardRamp(c,d),y=yardGrade(p,d)
        if(u<8)close(y,0)
        assert.ok(y<=h&&h-y<.0093)
        h=y
        assert.equal(trackOffsets(c,d).length,4)
      }
      close(h,-5.86,.0001)
      assert.equal(yardRamp(c,at(190.01)),undefined)
    }
    const x=lowerPair(q,714)
    close(x.x,0);close(x.half,1.5*4.07)
    // The approaches diverge on opposite sides of the overpass.
    assert.ok(lowerPair(q,q.union-52).x< -22)
    assert.ok(lowerPair(q,q.union+65).x< -31)
  }
})

test('rail meshes reach both ramps and the four lower roads from either cab',t=>{
  const kit=mockKit(t)
  for(const [route,dir] of [['F',-1],['E',1],['R',-1],['M',1]]){
    const c=course(route,dir),q=boulevard(c)
    const samples=[186,227,284,358,397,420]
    if(!q.local)samples.push(472,532,566,714,938,1050,1192,1581,1663,1765,1854)
    for(const s of samples){
      const d=boulevardMark(q,s),b=trackSection(c,kit,d-4,d+4)
      try{
        b.group.updateMatrixWorld(true)
        const meshes=b.group.children.filter(m=>!m.material.transparent)
        const tops=meshes.filter(m=>m.material.name==='chrome')
        const mark=route+' '+dir+' north '+s
        const contact=(x,h=0)=>{
          for(const k of [-1,1]){
            const p=b.coord(d,x+k*(c.line.train.gauge+.068)/2,h+.24)
            const ray=new Raycaster(p,new Vector3(0,-1,0),0,.31)
            assert.ok(ray.intersectObjects(tops).length,mark+' missing rail '+x+' '+h+' '+k)
          }
        }
        const row=trackOffsets(c,d),center=(row[1]+row[2])/2
        for(const x of row)contact(x)
        const ramp=yardRamp(c,d)
        if(ramp){
          const h=yardGrade(ramp,d)
          if(ramp.a<d&&d<ramp.z){
            const w=pointProgress(ramp,d),u=dir*ramp.direction<0?w:1-w
            row.forEach((x,i)=>contact(x+(row[i^1]-x)*u/2))
          }else for(const i of [0,2]){
            const t=(s-ramp.to)*ramp.direction
            const half=ramp.direction>0?6.105:6.385
            contact(mix((row[i]+row[i+1])/2,center+(i===0?half:-half),smoothstep(164,190,t)),h)
          }
        }else{
          const pair=lowerPair(q,s)
          for(const k of [-1,1]){
            contact(center-dir*pair.x+k*pair.half,-yardDepth)
            if(s>493&&s<985)contact(center+k*2.035,-yardDepth)
          }
        }
        for(let i=0;i<4;i++)for(const side of [-1,1]){
          const at=u=>b.coord(u,trackOffsets(c,u)[i]+side*1.44,2.78)
          const from=at(d-3.6),delta=at(d+3.6).sub(from)
          const hit=new Raycaster(from,delta.clone().normalize(),0,delta.length()).intersectObjects(meshes)[0]
          assert.ok(!hit,mark+' lane '+i+' blocked by '+hit?.object.material.name)
        }
      }finally{b.dispose()}
    }
  }
})
