import {test} from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point as p} from './paid-crossing.mjs'
import {local,position} from '../src/scene/hub-plan.ts'

for(const [id,route] of [['125','1'],['A24','C'],['A24','A']])for(const dir of [1,-1]){
  test('Columbus Circle diagonal transfer from '+route+' dir '+dir,t=>{
    const {data,state,services,tracks,path,transfer,flights}=crossing(t,id,route,dir)
    assert.deepEqual(Object.fromEntries(services),{'125':'1',A24:'AA2BCD'})
    tracks()
    assert.deepEqual(flights(),{'125':6,A24:24})
    const ind=state.lines.get('A24'),irt=state.lines.get('125')
    const lifts=ind.flights.filter(q=>q.lift).map(q=>q.lift)
    assert.deepEqual(new Set(lifts),new Set(['EL277','EL278','EL279','EL622']))
    const stairs=ind.flights.filter(q=>q.o.rise&&!q.axis).map(q=>pair(ind,q))
    assert.equal(stairs.length,12)
    const north=stairs.filter(([q])=>q.v>0)
    const south=stairs.filter(([q])=>q.v<0)
    function opening(k){
      const x=k>0?13.169:-11.259,u=k>0?20.05:21.679
      const sign=irt.axis.s<0?1:-1
      const d=(u-irt.axis.c*sign*x)/irt.axis.s+irt.axis.d
      const side=x=>position(irt.axis,d,irt.axis.x+sign*x)
      const a=side(x-k*1.536),b=side(x+k*1.072)
      assert.equal(transfer(b),'to-A24')
      assert.equal(transfer({...b,h:.5}),undefined)
      path('IRT door '+k,[a,b],true)
      return b
    }
    const from=opening(-1),to=opening(1)
    const [[lo,a],[hi,z]]=[south,north].map(row=>row.find(([q])=>Math.abs(q.u-18.28)<.35))
    path('the railed center passage links the two IRT directions',[
      from,p(from.u,a.v),a,lo,hi,z,p(to.u,z.v),to
    ],true)
    const q=local(state.main.axis,p(18.28,-11.739,-5.6))
    assert.equal(data.nyc.choice(q.d,q.x,q.height),undefined)
    const rail=data.nyc.walk(q.d,q.x,18,18,q.height)
    const last=position(state.main.axis,rail.d,rail.x,rail.height)
    assert.ok(Math.abs(last.u-18.28)<2.6)
    for(const k of [-1,1]){
      const island=row=>row.filter(([q])=>k*(q.u-18.28)>4).sort(([a],[b])=>Math.abs(a.v)-Math.abs(b.v))
      const [southFoot,southHead]=island(south)[0]
      const [northFoot,northHead]=island(north)[0]
      const u=southFoot.u-k*1.712
      path('independent island crossing '+k,[southHead,southFoot,
        p(u,southFoot.v,-5.6),p(u,northFoot.v,-5.6),northFoot,northHead],true)
      path('north lobby '+k,[to,p(to.u,northHead.v),northHead],true)
    }
  })
}
