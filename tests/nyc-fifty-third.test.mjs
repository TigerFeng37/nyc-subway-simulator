import test from 'node:test'
import assert from 'node:assert/strict'
import {crossing,pair,point as p} from './paid-crossing.mjs'

for(const [id,route] of [['630','6'],['F11','E']])for(const dir of [1,-1]){
  test('Lexington Av 51–53 Street transfer from '+route+' dir '+dir,t=>{
    const {state,services,tracks,path,transfer,flights}=crossing(t,id,route,dir)
    assert.deepEqual(Object.fromEntries(services),{'630':'6',F11:'EF'})
    tracks()
    assert.deepEqual(flights(),{'630':4,F11:8})
    const irt=state.lines.get('630'),ind=state.lines.get('F11')
    const under=irt.flights.filter(q=>q.o.rise&&!q.o.motor)
    const down=under.filter(q=>!q.ctx.deck.uptown)
    const [east,lower]=pair(irt,under.find(q=>q.ctx.deck.uptown))
    const [esFoot,esHead]=pair(irt,irt.flights.find(q=>q.o.motor===1))
    const transferTo=(point)=>[point,p(point.u,82.615),p(21.103,82.615),p(21.103,155.209)]
    const start=transferTo(east)
    const [a,b]=pair(ind,ind.flights[0])
    const bend=[p(b.u,155.209),b,a]
    for(const q of down){
      const [access,foot]=pair(irt,q)
      const cross=[access,foot,p(7.82,foot.v,foot.h)]
      path('downtown 6 to Queens Blvd via stairs',[...cross,p(7.82,lower.v,lower.h),lower,...start,...bend],true)
      path('ES253X from the underpass',[...cross,p(7.82,esFoot.v,esFoot.h),esFoot,...transferTo(esHead)])
    }
    const entry=p(8.61,67.936)
    path('uptown 6 paid through opening',[p(7.18,entry.v),...transferTo(entry),...bend],true)
    assert.equal(transfer(entry),'to-F11')
    assert.equal(transfer({...entry,h:.25}),undefined)
    const [foot,head]=pair(ind,ind.flights[3])
    const [foot2,head2]=pair(ind,ind.flights[5])
    path('ES269 to E/F',[...start,p(head.u,155.209),head,foot])
    path('ES254X from E/F',[foot2,head2,p(head2.u,155.209),...start.toReversed()])
    const [e,f]=pair(ind,ind.flights[6])
    path('Third Avenue exit',[e,f,p(179.611,f.v)],true)
  })
}
