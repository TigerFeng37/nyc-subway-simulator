import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {rogersSite,roadX,roadY,routeX,routeY,upperPoints,lowerPoints,nostrandFork,nostrandShift,presidentX,presidentY} from '../src/nyc-rogers.ts'
import {section,oppositeOffset,trackOffsets} from '../src/union.ts'
import {counterPlace,counterVisible} from '../src/nyc-counter.ts'
import {junctionAt} from '../src/nyc-junctions.ts'
import {railElevation} from '../src/nyc-trackwork.ts'
import {trackSection} from '../src/scene/way.ts'

const close=(x,y,label,limit=.003)=>assert.ok(Math.abs(x-y)<limit,label+' got '+x+' expected '+y)
const routes=['2','3','4','5']
test('Rogers Junction has a flyunder, a separate crossover on each floor and two local branches',()=>{
  for(const route of routes)for(const k of [1,-1]){
    const c=course(route,k),q=rogersSite(c),d=s=>q.d+k*s
    const first=c.nearestScenery(q.d),next=c.nearestScenery(d(q.z))
    const name=route+' '+k
    assert.equal(first.nyc.id,'239')
    assert.equal(next.nyc.id,route==='2'||route==='5'?'241':'248')
    assert.equal(q.express,route==='4'||route==='5')
    assert.equal(q.switching,route==='5')
    const p=section(first),z=section(next)
    for(const [s,layout] of [[q.a+.0001,p],[q.z-.0001,z]]){
      const x=trackOffsets(c,d(s))
      assert.equal(x.length,layout.rails.length)
      x.forEach((v,i)=>close(v,layout.rails[i],name+' join '+s+' '+i))
    }
    for(const [s,i,j] of [[125,1,2],[364,1,2],[415,1,2],[471,1,2]]){
      assert.ok(roadX(q,s,i)>roadX(q,s,j))
      if(s<210)assert.ok(roadX(q,s,3)>roadX(q,s,4))
      else assert.ok(roadX(q,s,3)<roadX(q,s,4))
    }
    const swap=233
    close(roadX(q,swap,3),roadX(q,swap,4),name+' vertical exchange')
    close(roadY(q,swap,4)-roadY(q,swap,3),5.7,name+' overpass')
    for(const upper of [true,false]){
      const points=upper?upperPoints:lowerPoints
      const local=upper?1:4,express=upper?2:3
      for(const s of [points.a,points.z,nostrandFork]){
        const road=q.express&&(!q.switching||s===points.a)?express:local
        close(routeX(q,s,upper),roadX(q,s,road),name+' running road '+road)
        close(routeY(q,s,upper),roadY(q,s,road),name+' level '+road)
      }
    }
    let previous
    for(let s=q.a+.03;s<q.z;s+=.73){
      const u=d(s),frame=c.frame(u),label=name+' at '+s
      close(frame.y,routeY(q,s,k>0),label,.008)
      assert.ok(Math.abs(c.grade(u))<.05,label)
      assert.ok(counterVisible(c,u),label)
      const x=oppositeOffset(c,u),back=counterPlace(c,u)
      close(x,routeX(q,s,false)-routeX(q,s,true),label)
      close(back.y,routeY(q,s,k<0),label,.008)
      close((back.z-frame.z)*frame.dx-(back.x-frame.x)*frame.dz,x,label)
      if(previous!==undefined)assert.ok(Math.abs(x-previous)<.13,label)
      previous=x
      assert.equal(junctionAt(c,u).length,0,label)
      for(const [i,l] of trackOffsets(c,u).entries()){
        if(Math.abs(l)<.0001)close(railElevation(c,u,i),0,label)
        // At the stack the same lateral coordinate belongs to two floors.
        if((s<210||q.nostrand&&s>604)&&Math.abs(l-x)<.0001)
          close(frame.y+railElevation(c,u,i),back.y,label,.008)
      }
    }
  }
})

test('both wheels have a steel surface through the switches and no sleeper, roof or post enters a running path',t=>{
  const kit=mockKit(t),down=new Vector3(0,-1,0)
  for(const route of routes)for(const k of [1,-1]){
    const c=course(route,k),q=rogersSite(c)
    for(const u of [97,185,224,233,246,278,357,382,398,403,419,429,438,445,454,469,485,492,499,506,513,517,538,552,
      ...(q.nostrand?[613,655,716,741]:[570])]){
      const d=q.d+k*u
      const b=trackSection(c,kit,d-1.7,d+1.7)
      try{
        b.group.updateMatrixWorld(true)
        const meshes=b.group.children.filter(m=>!m.material.transparent)
        const steel=meshes.filter(m=>m.material.name==='chrome')
        const probe=(name,X,Y)=>{
          const at=(v,side,h)=>{
            const s=(v-q.d)*k
            return b.coord(v,(X(s)-routeX(q,s,k>0))*k+side,Y(s)-routeY(q,s,k>0)+h)
          }
          for(const side of [-1,1]){
            const label=route+' '+k+' s='+u+' '+name+' side '+side
            const wheel=at(d,side*(c.line.train.gauge+.068)/2,.326)
            const rail=new Raycaster(wheel,down,0,.363).intersectObjects(steel)[0]
            assert.ok(rail,label+' missing contact')
            close(rail.distance,.326,label,.02)
            for(const height of [.4,2.42,3.64]){
              const origin=at(d-1.56,side*1.327,height),step=at(d+1.56,side*1.327,height).sub(origin)
              const hit=new Raycaster(origin,step.clone().normalize(),0,step.length()).intersectObjects(meshes)[0]
              assert.ok(!hit,label+' blocked at '+height+' by '+hit?.object.material.name)
            }
          }
        }
        for(const top of [true,false])probe(top?'east':'west',s=>routeX(q,s,top),s=>routeY(q,s,top))
        if(u<=538)for(const i of [1,2,3,4])
          probe('E'+i,s=>roadX(q,s,i)-(q.nostrand?nostrandShift(s):0),s=>roadY(q,s,i))
        if(u>nostrandFork&&u<=538)for(const top of [true,false])
          probe(top?'D2':'D3',s=>presidentX(q,s,top)+(q.nostrand?0:nostrandShift(s)),s=>presidentY(q,s,top))
      }finally{b.dispose()}
    }
  }
})
