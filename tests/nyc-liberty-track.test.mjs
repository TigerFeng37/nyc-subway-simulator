import test from 'node:test'
import assert from 'node:assert/strict'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {stationPoints} from '../src/nyc-station-points.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {trackOffsets,oppositeOffset} from '../src/union.ts'
import {terminalPlan} from '../src/scene/nyc-terminal-plan.ts'
import {inspect} from './nyc-track-rays.mjs'
import {grantToe,grantHeel,endToe,endHeel,endK75} from '../src/nyc-liberty.ts'

const between=(v,a,z)=>pointProgress({a,z},v)
const pos=(c,id)=>c.scenery.find(p=>p.nyc.id===id).d
for(const dir of [1,-1])test('Liberty Avenue yard lead, scissors and three Lefferts switches '+dir,t=>{
  const c=course('A2',dir),kit=mockKit(t)
  const g=pos(c,'A57'),e=pos(c,'A65')
  const yes=stationPoints(c).filter(q=>q.id==='A59'||q.id==='A65')
  assert.deepEqual(yes.map(q=>[q.id,q.pair,q.single??'cross']),[
    ['A59',0,'cross'],['A59',1,'cross'],['A65',1,'east'],['A65',0,'west']
  ])
  assert.equal(terminalPlan(c).ends.find(q=>q.id==='A65').crossings.length,0)
  for(const q of yes){
    const mid=(q.a+q.z)/2
    assert.equal(trackOffsets(c,mid).length,3)
    inspect(c,kit,mid,(rail,b)=>{
      const at=(i,d)=>trackOffsets(c,d,undefined,mid)[i]
      for(const i of [q.i,q.j])rail((d,x,h)=>b.coord(d,at(i,d)+x,h),q.id+' stock '+i)
      for(const [i,j] of q.single?[[q.i,q.j]]:[[q.i,q.j],[q.j,q.i]]){
        rail((d,x,h)=>b.coord(d,at(i,d)+(at(j,d)-at(i,d))*pointProgress(q,d)+x,h),q.id+' crossover '+i,false)
      }
    })
  }
  for(const [base,vs] of [[g,[101,118,139,151,167,178,210,273,353]],[e,[-107,-120,-132,-143,-163,-188]]]){
    for(const v of vs){
      const d=base+v*dir
      inspect(c,kit,d,(rail,b)=>{
        const road=j=>(u,x,h)=>b.coord(u,x+trackOffsets(c,u,undefined,d).at(j),h)
        for(const j of [0,-1])rail(road(j),'running '+j)
        const row=trackOffsets(c,d)
        assert.equal(row.at(-1),oppositeOffset(c,d))
        if(row.length===3)rail(road(1),'center')
        if(base===g&&v<grantToe)rail((u,x,h)=>{
          const offset=dir*3.86*(1-between((u-g)*dir,grantHeel,grantToe))
          return road(dir>0?0:-1)(u,x+offset,h)
        },'K5',v<grantHeel)
        if(base===e&&-v<endHeel)for(const k of [-1,1]){
          const toe=k>0?endK75:endToe
          if(-v<=toe)continue
          rail((u,x,h)=>{
            const gap=oppositeOffset(c,u)/2
            return b.coord(u,x+gap*(1-k*dir*(1-between((e-u)*dir,toe,endHeel))),h)
          },'K3/4 '+k,false)
        }
      })
    }
  }
})

for(const route of ['A','A2'])for(const dir of [1,-1]){
  test('Liberty Junction running rail contacts '+route+' '+dir,t=>{
    const c=course(route,dir),kit=mockKit(t),base=pos(c,'A61'),at=v=>base+v*dir
    const rock=route==='A'
    assert.equal(trackOffsets(c,at(115)).length,3)
    assert.equal(trackOffsets(c,at(176)).length,2)
    assert.equal(trackOffsets(c,at(291)).length,rock?2:3)
    for(let v=101;v<=423;v++){
      const d=at(v)
      assert.ok(Math.abs(c.grade(d))<.05,'grade at '+v)
      assert.ok(Math.abs(c.frame(d).yaw-c.frame(d-1).yaw)<.0141,'turn at '+v)
      assert.ok(Math.abs(oppositeOffset(c,d)-oppositeOffset(c,d-1))<.18,'return at '+v)
    }
    const check=v=>{
      const d=at(v)
      inspect(c,kit,d,(rail,b)=>{
        rail((u,x,h)=>b.coord(u,x,h),'running')
        rail((u,x,h)=>b.coord(u,x+oppositeOffset(c,u),h),'return')
      })
    }
    for(let u=113;u<=349;u+=6)check(u)
    if(rock){
      assert.equal(trackOffsets(c,at(693)).length,2)
      assert.equal(trackOffsets(c,at(850)).length,3)
      assert.equal(trackOffsets(c,at(917)).length,4)
      for(let v=574;v<=916;v+=17)check(v)
    }
  })
}

test('K1 bridges both Rockaway roads on the lower curve',()=>{
  for(const dir of [1,-1]){
    const a=course('A',dir),k=course('A2',dir)
    const level=(c,u)=>c.frame(pos(c,'A61')+dir*u).y
    assert.ok(Math.abs(level(a,155)-level(k,155))<.062)
    for(const u of [239,245,252])assert.ok(level(k,u)-level(a,u)>6.23)
  }
})
