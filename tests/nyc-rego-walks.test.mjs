import test from 'node:test'
import assert from 'node:assert/strict'
import {position,local} from '../src/scene/hub-plan.ts'
import {curvedAvenue} from '../src/scene/hub-curve.ts'
import {branches} from '../src/scene/rego-entrances.ts'
import {stairRun} from '../src/scene/atlas-stack-stairs.ts'
import {regoRise as rise,regoStreet as street,regoHeads,regoHalf} from '../src/nyc-rego-site.ts'
import {intervals} from '../src/scene/nyc-barriers.ts'
import {passengerDoors} from '../src/scene/commuter-platform.ts'
import {crossing} from './paid-crossing.mjs'

const counts={G09:[6,4],G10:[5,6],G11:[4,4],G12:[4,5],G13:[7,5]}
for(const dir of [1,-1])for(const [id,[stairs,heads]] of Object.entries(counts)){
  const route=dir>0?'R':'M'
  test(id+' '+route+' '+dir+' has both platforms, sidewalk stairs and a usable crossover',t=>{
    const {state:{main},flights,tracks,path,data}=crossing(t,id,route,dir)
    assert.equal(main.ctx.length,2)
    assert.equal(main.flights.filter(q=>q.to===street).length,heads)
    assert.deepEqual(flights(),{[id]:stairs*2+heads})
    tracks()
    for(const mark of ['tablet','caption'])assert.ok(data.keys.has('queens-'+id+'-'+mark))
    const doors=passengerDoors(data.course,main.st)
    let checked=0
    const frame=curvedAvenue(main,rise),p=(d,x,h=rise)=>position(frame,d,x,h-rise)
    // Continue from each public passage into the foot of the stair.
    // The two Woodhaven traffic islands share a north–south corridor.
    const at=(v,u)=>({u,v,h:rise})
    for(const [i,s] of regoHeads[id].entries()){
      const start=branches[id][i],k=Math.sign(s.x),v=s.d-s.k*(stairRun(street-rise)+2.18)
      const target=at(v,s.x)
      const approach=id==='G11'&&(i===1||i===3)
        ?[p(-28.762,10.62),at(-28.762,22.633),at(start,22.633)]
        :[p(start,k*(regoHalf-2.631))]
      if(start)path('passage '+i,[...approach,at(v,s.x-k*2.417),target],true)
      else path('street landing '+i,[at(v-s.k*1.091,s.x),target],true)
    }
    const bank=(d,x)=>path('bank '+d+' '+x,[p(d-1.567,x),p(d+1.567,x)],true)
    const lane=n=>1.231+.3915*n
    if(id==='G09'){bank(-65.203,lane(4));bank(65.745,lane(0))}
    if(id==='G11'){bank(-18.946,lane(7));bank(78.133,lane(3))}
    if(id==='G10')bank(-12.591,lane(3))
    if(id==='G12')bank(85.62,lane(0))
    for(const k of [-1,1]){
      if(id==='G10'){
        bank(-81.16,k*(regoHalf+4.14)/2+lane(0))
        bank(12.068,k*(regoHalf+4.235)/2+lane(k<0?3:0))
        bank(66.303,k*(regoHalf+4.235)/2+lane(0))
      }
      if(id==='G12'||id==='G13'){
        const east=id==='G12',wire=east?4.258:4.079
        const d=(east?35.049:0)-lane(east&&k>0?3:5)
        path('cross entry '+d,[p(d,wire*k-1.274),p(d,wire*k+1.274)],true)
        const x=k*(regoHalf+wire)/2
        if(east)bank(10.308,x+lane(2))
        else {bank(-68.045,x+lane(0));bank(66.281,x+lane(0))}
      }
    }
    for(const ctx of main.ctx){
      const {deck}=ctx
      assert.ok(!deck.island)
      const edge=deck.inward>0?deck.left:deck.right
      if(id==='G09'||id==='G11'){
        const bars=intervals(ctx)
        assert.ok(bars.length>=30)
        for(const door of doors)if(Math.abs(door.edge-edge)<.01){
          const half=data.course.line.train.doorWidth/2+.4
          assert.ok(bars.every(({a,z})=>door.d+half<a||door.d-half>z),'barrier at door '+door.d)
          checked++
        }
      }
      const x=(edge-main.axis.x+deck.inward*1.52)*ctx.north
      // Walk around the projecting wide flight at 63 Drive between
      // adjacent columns. The usable lane here is beside the nosing.
      const y=x-.493*deck.inward*ctx.north
      const bypass=id==='G10'?[p(-31.225,x,0),p(-30.712,y,0),p(-21.266,y,0),p(-20.755,x,0)]:[]
      path('local aisle',[p(-85.44,x,0),...bypass,p(85.44,x,0)],true)
    }
    if(id==='G09'||id==='G11')assert.equal(checked,data.course.line.train.count*4)
    const v={G09:1.28,G10:-18.85,G11:9.11,G12:80.47,G13:-82.501}[id]
    path('free crossover',[p(v,-8.12),p(v,8.12)],true)
    if(!['G09','G11'].includes(id))for(const s of [-1,1]){
      const d=id==='G13'?-28.911:23.33
      const at=local(main.axis,p(d,2.552*s))
      const q=data.nyc.walk(at.d,at.x,0,s*main.ctx[0].north*5,at.height)
      assert.ok(Math.abs(local(frame,position(main.axis,q.d,q.x,q.height)).x)<4.3)
    }
  })
}
