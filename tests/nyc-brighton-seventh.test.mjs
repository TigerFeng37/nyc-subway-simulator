import test from 'node:test'
import assert from 'node:assert/strict'
import {Raycaster,Vector3} from 'three'
import {timetable} from '../src/nyc-passing.ts'
import {coord} from '../src/scene/geometry.ts'
import {irtX,irtY} from '../src/scene/brighton-seventh-irt.ts'
import {position} from '../src/scene/hub-plan.ts'
import {lookouts} from '../src/scene/nyc-lookouts.ts'
import {trackSection} from '../src/scene/way.ts'
import {trackOffsets} from '../src/union.ts'
import {floor as rail,hall,street,west,east,turn,curb,stairs,gap,flight,
  open,shut} from '../src/scene/brighton-seventh-plan.ts'
import {course as journey,mockKit} from './nyc-render-helpers.mjs'
import {close} from './atlas-station.mjs'
import {crossLevel} from './cross-level.mjs'
import {floor} from './brighton-rays.mjs'

for(const route of ['B','Q'])for(const dir of [-1,1]){
  test('7 Avenue '+route+dir+' – both street grids, active crossover and barred stairs',t=>{
    const {both,allFlights,at,ray,main,nyc,course,stop,visit,state,steps}=crossLevel(t,'D25',route,dir)
    assert.equal(allFlights(),6)
    const upper=(d,x)=>floor(d,x,hall.h)
    const middle=upper(open,0)
    const paths=[]
    for(const k of [-1,1]){
      const x=stairs(k)
      const path=[floor(open-(gap+flight+1.918),x),upper(open,x),middle]
      both('paid stair '+k,[path[0],path[1],floor(open+gap+flight+1.415,x)])
      paths.push(path)
      for(const s of [-1,1]){
        const p=at(floor(shut+s*(gap+flight+1.553),x))
        const q=nyc.walk(p.d,p.x,-main.c*s*3.779,0,0)
        assert.ok(Math.abs(p.d-q.d)<1.66,'Sterling Place grille must stop the walker')
        close(q.height,0,'no flight on closed stairs')
      }
    }
    both('change direction',[...paths[0],...paths[1].toReversed().slice(1)])
    const gate=upper(36.841,0)
    both('Flatbush Av',[middle,gate,upper(36.841,west.x),floor(west.head+1.927,west.x,street.h)])
    both('Park Place',[gate,upper(36.841,8.256),position(turn,east.foot-4,0),position(curb,1.793,0)])
    const views=lookouts(course,stop)
    assert.equal(views.length,6)
    for(const v of views){
      const d=stop.d+v.offset
      for(const k of [-1,1]){
        const next=nyc.walk(d,v.x,k*.173,0,v.height)
        close(next.d,d+k*.173,v.name+' surface')
        close(next.height,v.height,v.name+' floor')
        ray?.({d,x:v.x,height:v.height},next,v.name)
      }
    }
    assert.equal(views.at(-1).height,0)
    const local=steps.group.children.filter(g=>g.name.includes('Eastern Parkway local'))
    assert.equal(local.length,3)
    visit(floor(87.418,6.481))
    const update=t=>nyc.times.update(90+t)
    const shown=g=>g.visible&&g.children.some(m=>m.visible)
    update(0)
    assert.ok(shown(local[0]))
    const start=local[0].position.clone()
    const front=84.73
    const point=d=>coord(state.frame(rail,d),irtX(d),irtY(d))
    assert.ok(start.distanceTo(point(front))<.024,'on E4 at the north end')
    update(.51)
    const moving=local[0].position.clone()
    assert.ok(moving.distanceTo(point(front+.51*14.23))<.024,'moves north and downhill')
    assert.ok(moving.y<start.y)
    update(.51)
    assert.ok(local[0].position.equals(moving),'pauses with the world')
    update(19)
    assert.equal(local.filter(shown).length,0,'tail clears the side bore')
    update(timetable['3'].headway)
    assert.ok(shown(local[0])&&start.equals(local[0].position),'next Eastern Parkway local')
    visit(middle)
    assert.equal(local.filter(shown).length,0,'hide from the BMT fare hall')

    for(const h of [1.546,3.816])for(const i of [0,1])for(const k of [-1,1]){
      let last
      for(let v=-127;v<=127;v+=2){
        const d=main.d+main.c*v,x=trackOffsets(course,d)
        assert.equal(x.length,2,'separate Brighton roads')
        const p=course.place(d,x[i]+k*1.519,h)
        const q=new Vector3(p.x,p.y,p.z)
        if(last)ray?.(last,q,'passing track '+i+' '+v)
        last=q
      }
    }
  })
}

// Through the Atlantic splay to the two center mouths at Prospect Park.
// The Franklin tracks beyond the platforms belong to separate bores.
test('B and Q keep their own two roads under Flatbush Avenue',t=>{
  const kit=mockKit(t)
  for(const route of ['B','Q'])for(const dir of [-1,1]){
    const c=journey(route,dir),at=id=>c.scenery.find(s=>s.nyc?.id===id).d
    const d=at('D25'),a=at('D24'),z=at('D26')
    const probes=[103,165,279,341].map(s=>a+dir*s)
    for(const s of [641,491,231,119,-119,-297,-671,-1171])probes.push(d-dir*s)
    for(const s of [413,211,143,127,112,106,101,92,72])probes.push(z-dir*s)
    for(const u of probes){
      const label=route+dir+' at '+Math.round((d-u)*dir)
      const rails=trackOffsets(c,u)
      assert.equal(rails.length,Math.abs(z-u)<103.7?4:2,label)
      const section=trackSection(c,kit,u-1.937,u+1.937)
      try{
        section.group.updateMatrixWorld(true)
        const solids=section.group.children.filter(o=>!o.material.transparent)
        const chrome=solids.filter(o=>o.material.name==='chrome')
        for(const side of [-1,1]){
          const top=section.coord(u,side*(c.line.train.gauge+.068)/2,.31)
          const head=new Raycaster(top,new Vector3(0,-1,0),0,.334).intersectObjects(chrome)[0]
          close(head?.distance,.31,label+' railhead')
          for(const h of [.862,2.08,3.754]){
            const start=section.coord(u-1.726,side*1.504,h)
            const vec=section.coord(u+1.726,side*1.504,h).sub(start)
            const ray=new Raycaster(start,vec.clone().normalize(),0,vec.length())
            const hit=ray.intersectObjects(solids)[0]
            assert.ok(!hit,label+' at '+h+' hit '+hit?.object.material.name)
          }
        }
      }finally{section.dispose()}
    }
  }
})
