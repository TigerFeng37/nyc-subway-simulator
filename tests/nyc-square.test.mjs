import test from 'node:test'
import assert from 'node:assert/strict'
import {fixture,close} from './atlas-station.mjs'
import {headroom} from './hub-rays.mjs'
import {local,position} from '../src/scene/hub-plan.ts'
import {services,landing,lower,high,broadway,lexington} from '../src/scene/square-plan.ts'

const point=(u,v,h=high)=>({u,v,h})
const broad=(d,x,h=high)=>position(broadway(h),d,x)
const irt=(d,x,h=high)=>position(lexington(h),40.3-d,-x)
const groups={'635':'456',R20:'NQRW',L03:'L'}
const counts={'635':13,R20:13,L03:10}
const shafts={'635':[],R20:['EL219','EL220'],L03:['EL218']}

function inspect(data){
  const {nyc}=data
  const {state,view}=nyc.times
  assert.equal(state.lines.size,3)
  const {main}=state
  assert.equal([...state.lines.values()].filter(q=>q.batch.group.visible).length,1)
  for(const line of state.lines.values()){
    const {id,axis}=line
    const loc=local(main.axis,position(axis,line.st.d,axis.x))
    view(loc.d,loc.x,loc.height)
    assert.ok(line.drawn&&line.batch.group.visible,id)
    const routes=new Set()
    for(const {deck} of line.ctx){
      for(const x of [deck.left+.845,deck.right-.845]){
        const at=local(main.axis,position(axis,deck.d+2.12,x))
        const choices=nyc.choice(at.d,at.x,at.height)
        if(!choices)continue
        if(line!==main)assert.equal(choices.where,'track')
        assert.equal(nyc.choice(at.d,at.x,at.height+.23),undefined)
        for(const train of choices.trains){
          if(line!==main)assert.equal(train.link,'to-'+id)
          if(id!=='L03')assert.equal(train.dir,deck.uptown?-1:1)
          routes.add(train.route.replace(/X$/,''))
        }
      }
    }
    if(line===main)routes.add(services[main.id])
    assert.deepEqual(routes,new Set(groups[id]))
    assert.equal(line.flights.filter(q=>q.o.rise).length,counts[id])
    assert.deepEqual(line.flights.flatMap(q=>q.lift?[q.lift]:[]).sort(),shafts[id])
  }
  const lex=state.lines.get('635'),frames=lex.batch.course
  const f=lex.ctx[0].f,fillers=lex.model?.fillers
  for(const {deck} of lex.ctx)for(const d of [deck.d-65,deck.d-27,deck.d+64]){
    const x=deck.left+.864
    const q=local(main.axis,position(lex.axis,d,x))
    const actual=nyc.times.point(q.d,q.x,q.height+1.661),reference=frames.place(d,x,f+1.661)
    close(actual.x,reference.x,'curve x')
    close(actual.z,reference.z,'curve z')
  }
  if(fillers){
    lex.batch.group.visible=true
    for(const [local,express] of [[1,0],[0,1],[0,0]]){
      lex.calls={local,express,near:!!local,far:false,trains:{uptown:[],downtown:[]}}
      nyc.times.update(70)
      close(fillers.local.open,local,'local lip')
      close(fillers.express.open,express,'express lip')
    }
  }
}

function walk(data){
  const {nyc}=data,{state}=nyc.times,{main:{axis}}=state
  const ray=headroom(data)
  function path(label,points,reverse=false){
    let p=local(axis,points[0])
    for(const pt of points.slice(1)){
      const target=local(axis,pt)
      const n=Math.ceil(Math.hypot(p.d-target.d,p.x-target.x)/.46)
      const fd=(target.d-p.d)/n,rt=(target.x-p.x)/n
      for(let j=0;j<n;j++){
        const q=nyc.walk(p.d,p.x,fd,rt,p.height)
        const where=label+' at '+JSON.stringify(position(axis,p.d,p.x,p.height))
        close(q.d,p.d+fd,where+' along')
        close(q.x,p.x+rt,where+' across')
        ray?.(p,q,label)
        p=q
      }
      close(p.height,target.height,label+' level')
    }
    if(reverse)path(label+' return',points.toReversed())
    return p
  }
  function pair(line,{o,axis:q=line.axis,from,to,divided}){
    const k=o.ascent*Math.sign(to-from),x=(o.l+o.r)/2+(divided?.58:0)
    return [position(q,(k>0?o.a:o.z)-.825*k,x,from-q.h),
      position(q,(k>0?o.z:o.a)+.825*k,x,to-q.h)]
  }
  for(const line of state.lines.values()){
    for(const q of line.flights){
      const {o,from,to}=q
      if(!o.rise)continue
      const [a,z]=pair(line,q)
      const label=line.id+' '+JSON.stringify(a)
      const arrival=path(label,o.motor<0?[z,a]:[a,z],!o.motor)
      if(q.link)assert.equal(nyc.transfer(arrival.d,arrival.x,arrival.height),q.link)
      const own=q.axis??line.axis
      const d=(o.a+o.z)/2,x=(o.l+o.r)/2+(q.divided?.531:0)
      const p=local(axis,position(own,d,x,(from+to)/2-own.h))
      const {d:along,x:across}=local(axis,position(own,d,x-3))
      const side=nyc.walk(p.d,p.x,along-p.d,across-p.x,p.height)
      const actual=local(own,position(axis,side.d,side.x,side.height))
      assert.ok(actual.x>=o.l+.319,label+' side')
      if(q.divided)assert.ok(actual.x>=(o.l+o.r)/2+.271,label+' center divider')
      if(o.motor){
        const next=nyc.walk(p.d,p.x,0,0,p.height,.4)
        close(Math.hypot(next.d-p.d,next.x-p.x),.43*.4,'escalator belt')
      }
    }
  }

  const lex=state.lines.get('635'),l=state.lines.get('L03'),r=state.lines.get('R20')
  const dir=lex.batch.course.dir
  const dt=lex.ctx.find(v=>!v.deck.uptown).deck
  const x=dir*((dt.left+dt.right)/2-lex.axis.x)
  // Boardwalks above the curved trains and both former scene boundaries.
  const start=irt(15,13.12)
  path('15 Street',[
    irt(-2,x+.59,0),irt(15,x+.59),start,irt(15,25.432),
    point(-67.463,31.7495),broad(-48,12.982),broad(-48,8.54),
    broad(-37.164,8.54),broad(-37.164,6.39),broad(-27.15,6.39,0)
  ],true)
  for(const [d,link] of [[15,'R20'],[65.6,'L03']]){
    const at=local(axis,irt(d,21.11))
    assert.equal(nyc.transfer(at.d,at.x,at.height),link)
  }
  const last=pair(l,l.flights.at(-1))
  const turn=pair(l,l.flights.at(-2))
  const first=pair(l,l.flights[4])
  path('14 Street',[
    start,irt(65.6,13.12),irt(65.6,25.432),point(-31.223,-6.72),
    point(-32.83,-6.72),point(-32.83,last[1].v),last[1],last[0],
    point(turn[1].u,last[0].v,0),turn[1],turn[0],point(turn[0].u,-.947,landing),
    first[1],first[0]
  ],true)
  for(const [i,uptown,u] of [[2,false,-98.095],[3,true,-74.339]]){
    const tip=r.flights.find(q=>q.to===landing&&q.ctx.deck.uptown===uptown)
    const [a,z]=pair(r,tip),[b,y]=pair(l,l.flights[i])
    path('Broadway direct '+i,[a,z,point(u,2.315,landing),point(u,0,landing),y,b],true)
    close(b.h,lower)
  }
}

for(const [id,route] of Object.entries(services))for(const dir of [1,-1]){
  test('Union Square continuous walks from '+id+' dir '+dir,t=>{
    const data=fixture(t,id,route,dir)
    inspect(data)
    walk(data)
    data.nyc.times.reset()
    assert.ok(data.batch.group.visible)
  })
}
