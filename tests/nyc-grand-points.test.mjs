import test from 'node:test'
import assert from 'node:assert/strict'
import {course,mockKit} from './nyc-render-helpers.mjs'
import {inspect} from './nyc-track-rays.mjs'
import {stationPoints} from '../src/nyc-station-points.ts'
import {pointProgress} from '../src/nyc-crossovers.ts'
import {section,trackOffsets,oppositeOffset} from '../src/union.ts'
import {chain,railElevation,lexJoin,lexLevel} from '../src/nyc-trackwork.ts'

for(const dir of [1,-1])test('Grand Central N402 turnouts before the express dive, direction '+dir,t=>{
  const kit=mockKit(t)
  for(const route of ['4','5','6','6X']){
    const c=course(route,dir),st=c.scenery.find(s=>s.nyc.id==='631')
    const {rails,decks}=section(st)
    assert.equal(decks.length,2)
    assert.ok(decks.every(q=>q.island&&Math.abs(q.right-q.left-7.244)<.001))
    const label=route+' '+dir
    const sets=stationPoints(c).filter(p=>p.id==='631')
    assert.deepEqual(sets.map(p=>[p.pair,p.single??'both']),[[2,'west'],[1,'west'],[2,'east'],[0,'both']])
    const x=d=>chain(c,-d)
    const local=route.startsWith('6')
    for(let n=-95;n<665;n+=.5){
      const d=x(n),row=trackOffsets(c,d)
      const two=n> -lexJoin
      assert.equal(row.length,two?2:4)
      const player=two||local?0:1
      assert.equal(row[player],0)
      assert.equal(railElevation(c,d,player),0)
      assert.ok(Math.abs(oppositeOffset(c,d)-row[two?1:3-player])<.00001)
      assert.ok(Math.abs(oppositeOffset(c,d)-oppositeOffset(c,d-dir))<.18,label+' at '+n)
      if(Math.abs(n)<80)for(let i=0;i<4;i++)assert.ok(Math.abs(rails[i]-row[i])<.00001)
      if(n>=80&&!two){
        const gap=railElevation(c,d,0)-railElevation(c,d,1)
        assert.ok(n<= -lexLevel?gap===0:gap>0&&gap<=6.7)
        for(let i=1;i<4;i++)assert.ok(row[i-1]-row[i]>=3.8599)
      }
    }
    // Track 245 connects L4 to L3. From that very joint 257 goes
    // to L2 and the west scissors start immediately thereafter.
    assert.equal(sets[0].far,sets[1].near)
    assert.ok(Math.abs(sets[3].near-sets[1].far)<.1)
    for(const q of sets){
      assert.ok(q.near>154&&q.far<226)
      const d=q.a+.341*(q.z-q.a)
      assert.equal(c.nearestScenery(d),st)
      const index=i=>dir>0?i:3-i
      for(const i of [q.i,q.j])assert.ok(!railElevation(c,d,i))
      if(q.single)assert.equal(index(dir<0?q.j:q.i),q.pair+(q.single==='west'?0:1))
      if(route==='5'||route==='6X')continue
      inspect(c,kit,d,(contact,b)=>{
        const coord=(i,j=i)=>(at,side,h)=>{
          const tracks=trackOffsets(c,at),p=pointProgress(q,at)
          return b.coord(at,tracks[i]+(tracks[j]-tracks[i])*p+side,h)
        }
        for(let i=0;i<4;i++)contact(coord(i),'L'+(index(i)+1))
        contact(coord(q.i,q.j),'diagonal',false)
        if(!q.single)contact(coord(q.j,q.i),'return',false)
      })
    }
  }
})
