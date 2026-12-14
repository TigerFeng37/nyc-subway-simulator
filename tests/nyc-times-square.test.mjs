import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture,close} from './atlas-station.mjs'
import {headroom} from './hub-rays.mjs'
import {broadway,local,position,upper,lower,passageHeight,services,threshold} from '../src/scene/times-plan.ts'

const point=(u,v,h=upper)=>({u,v,h})
const low=(u,v)=>point(u,v,lower)
const bmt=(d,x)=>position(broadway(upper),d,x)
const flights={'127':12,'725':10,'902':0,R16:9,A27:18}
const options={'127':['1','2','3'],'725':['7','7X'],'902':['S'],R16:['N','Q','R','W'],A27:['A','A2','C','E']}

function enter(data){
  const {nyc,steps}=data
  const {state,view,reset}=nyc.times
  const {main}=state
  assert.equal(state.lines.size,5)
  const passage=steps.group.children.find(g=>g.name.includes('41 Street passage'))
  assert.ok(passage)
  assert.equal(passage.visible,false)
  const at=local(main.axis,point(-176,0,passageHeight(-176)))
  view(at.d,at.x,at.height)
  assert.equal(main.batch.group.visible,false)
  assert.equal(passage.visible,true)
  for(const line of state.lines.values()){
    assert.equal(line.flights.filter(q=>q.o.rise).length,flights[line.id],line.id)
    const p=local(main.axis,position(line.axis,line.st.d,line.axis.x))
    view(p.d,p.x,p.height)
    assert.ok(line.drawn&&line.batch.group.visible,line.id+' failed to load on arrival')
    if(line===main)continue
    const available=new Set()
    for(const {deck} of line.ctx)for(const x of [deck.left+.874,deck.right-.874]){
      const q=local(main.axis,position(line.axis,deck.d+7,x))
      const choice=nyc.choice(q.d,q.x,q.height)
      assert.equal(choice?.where,'track',line.id)
      assert.equal(choice.returnTo,services[main.id])
      assert.equal(nyc.choice(q.d,q.x,q.height+.42),undefined)
      for(const train of choice.trains){
        assert.equal(train.link,'to-'+line.id)
        if(line.ctx.length>1)assert.equal(train.dir,deck.uptown?-1:1)
        available.add(train.route)
      }
    }
    assert.deepEqual(available,new Set(options[line.id]))
  }
  reset()
  assert.ok(main.batch.group.visible&&!passage.visible)
  assert.equal([...state.lines.values()].filter(q=>q.batch.group.visible).length,1)
}

// Convert every step back to the player's own route. Keep the yaw,
// grade and nominal deck centre of that service throughout the trip.
function walking(data){
  const {nyc}=data,{state}=nyc.times
  const {axis}=state.main
  const ray=headroom(data)
  function trace(label,moves,spacing=1.42){
    let p=local(axis,moves[0])
    for(const target of moves.slice(1)){
      const goal=local(axis,target)
      const n=Math.ceil(Math.hypot(goal.d-p.d,goal.x-p.x)/spacing)
      const fd=(goal.d-p.d)/n,rt=(goal.x-p.x)/n
      for(let j=0;j<n;j++){
        const q=nyc.walk(p.d,p.x,fd,rt,p.height)
        close(q.d,p.d+fd,label+' along')
        close(q.x,p.x+rt,label+' across')
        ray?.(p,q,label)
        p=q
      }
      close(p.height,goal.height,label+' level')
    }
    return p
  }
  function pair(line,{o,from,to,axis=line.axis}){
    const k=o.ascent*Math.sign(to-from),x=(o.l+o.r)*.5
    return [position(axis,(k>0?o.a:o.z)-.813*k,x,from-axis.h),
      position(axis,(k>0?o.z:o.a)+.813*k,x,to-axis.h)]
  }
  function flight(id,offset){
    const line=state.lines.get(id)
    const q=line.flights.find(({o,ctx,axis})=>!axis&&(id==='725'||!ctx.deck.uptown)&&
      Math.abs(ctx.north*((o.a+o.z)/2-ctx.deck.d)-offset)<.81)
    assert.ok(q,'missing stair '+id+' '+offset)
    return pair(line,q)
  }
  for(const line of state.lines.values()){
    for(const q of line.flights){
      if(!q.o.rise)continue
      const route=pair(line,q)
      if(q.o.motor===-1)route.reverse()
      const label=line.id+' '+Math.round(q.o.a)
      trace(label,route,.883)
      if(!q.o.motor)trace(label+' return',route.reverse(),1.424)
      else{
        const {o,from,to}=q,d=(o.a+o.z)/2
        const loc=local(axis,position(line.axis,d,(o.l+o.r)/2,(to-from)/2))
        const m=nyc.walk(loc.d,loc.x,0,0,loc.height,.4)
        const moved=local(line.axis,position(axis,m.d,m.x,m.height))
        close(moved.d,d+.43*.4*o.ascent*o.motor,label+' motor')
      }
    }
  }
  // Head from Broadway to Seventh around the oval, under the IRT to
  // the 7, and west over both slopes of the 41 Street passage to 8 Av.
  const irt=flight('127',49),eighth=flight('A27',-12),north=flight('127',75)
  const broad=flight('R16',86),stairs=flight('725',-43),es=flight('725',60)
  const arc=[...irt,low(0,irt[1].v),low(0,2.975),low(-76.408,2.975),low(-76.408,.713),
    low(-82.64,.713),point(-247,.713),point(-271.51,.713),point(-271.51,2.08),
    point(eighth[1].u,2.08),...eighth.reverse()]
  const bway=[...north,point(0,north[1].v),point(0,50.803),point(11.17,50.803),point(11.17,58.03),
    point(42.47,58.03),bmt(98.11,-9.211),bmt(93.542,-9.211),bmt(93.542,-6.915),...broad.reverse()]
  const seven=[...irt,low(0,irt[1].v),low(0,2.976),low(stairs[1].u,2.976),...stairs.toReversed()]
  const flushing=state.lines.get('725')
  const west=pair(flushing,flushing.flights.find(q=>q.axis&&q.o.a<0))
  const direct=[...stairs,low(stairs[1].u,-2.972),low(-49.73,-2.972),low(-49.73,west[0].v),...west]
  for(const [name,route] of Object.entries({arc,bway,seven,direct})){
    trace(name,route)
    trace(name+' return',route.reverse())
  }
  const irtSouth=flight('127',31)
  trace('ES218',[...es,point(es[1].u,-3.125),point(-2.037,-3.125),point(-2.037,irtSouth[1].v),...irtSouth.reverse()])
  const shuttle=local(axis,point(threshold-.926,78.07))
  assert.equal(nyc.transfer(shuttle.d,shuttle.x,shuttle.height),'to-902')
  // The inner rail around the opening prevents walking into the BMT void.
  const ledge=local(axis,bmt(74.51,8.34)),middle=local(axis,bmt(74.51,0))
  const blocked=nyc.walk(ledge.d,ledge.x,middle.d-ledge.d,middle.x-ledge.x,ledge.height)
  assert.ok(Math.hypot(blocked.d-middle.d,blocked.x-middle.x)>7.57)
}

for(const [id,route] of Object.entries(services))for(const dir of [-1,1]){
  test('Times Square physical connections and service choices from '+id+' dir '+dir,t=>{
    const data=fixture(t,id,route,dir)
    enter(data)
    walking(data)
  })
}
