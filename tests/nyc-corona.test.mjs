import test from 'node:test'
import assert from 'node:assert/strict'
import {Vector3,Raycaster} from 'three'
import {crossLevel} from './cross-level.mjs'
import {close} from './atlas-station.mjs'
import {ride,liftMouth} from './paid-lift.mjs'
import {local,position} from '../src/scene/hub-plan.ts'
import {hubLifts,liftPanel} from '../src/scene/hub-lift.ts'
import {sites,cross,walk,hall,rail,lobby,stairs,stairAt,platformX,ascent} from '../src/scene/corona-plan.ts'
import {portals} from '../src/scene/corona-street.ts'
import {platformDepartures} from '../src/nyc-platform-choice.ts'
import {passengerDoors} from '../src/scene/commuter-platform.ts'

const B=(d,x=-lobby)=>position(walk,d,x)
const H=(d,x)=>position(hall,d,x)
const P=(d,x)=>position(rail,d,x)

function rideStreet(data,lift,from,to){
  const {state,at,nyc,main,batch,steps}=data
  const {axis,depth,rise,intermediate,labels}=lift.spec
  const heights=[0,intermediate[0].height,rise]
  const mouth=i=>position(axis,i?depth+1.321:-1.321,0,heights[i])
  let p=at(mouth(from))
  function walkBy(s=0){
    const here=local(axis,position(main,p.d,p.x,p.height))
    const q=at(position(axis,here.d+s,0,here.height))
    p=nyc.walk(p.d,p.x,q.d-p.d,q.x-p.x,p.height,.084)
  }
  function wait(stage){
    for(let i=0;i<400&&lift.stage!==stage;i++)walkBy()
    assert.equal(lift.stage,stage)
    close(p.height,lift.floor)
  }
  function door(i){
    if(!process.env.ATLAS_RAYS)return
    const eye=point=>{
      const q=at(point)
      const {x,y,z}=nyc.times.point(q.d,q.x,q.height+1.651)
      return new Vector3(x,y,z)
    }
    const a=eye(mouth(i)),z=eye(position(axis,depth/2,0,heights[i]))
    const ray=new Raycaster(a,z.clone().sub(a).normalize(),0,a.distanceTo(z))
    steps.group.updateMatrixWorld(true);batch.group.updateMatrixWorld(true)
    const hit=ray.intersectObjects([steps.group,batch.group])[0]
    assert.ok(!hit,'EL425 door '+i+' blocked by '+hit?.object.material.name)
  }
  wait('boarding');door(from)
  for(let i=0;i<23;i++)walkBy(from?-.106:.106)
  assert.equal(liftPanel(state)?.floor,labels[from])
  assert.ok(lift.select(to))
  wait('travelling')
  wait('leaving');door(to)
  for(let i=0;i<22;i++)walkBy(to?.106:-.106)
  const target=at(mouth(to))
  p=nyc.walk(p.d,p.x,target.d-p.d,target.x-p.x,p.height,.28)
  close(p.d,target.d);close(p.x,target.x);close(p.height,target.height)
  return mouth(to)
}

for(const site of Object.values(sites))for(const route of ['707','711'].includes(site.id)?['7','7X']:['7'])for(const dir of [1,-1]){
  const {id}=site
  test(site.title+' '+route+' '+dir+' • station house, entrances and boarding',t=>{
    const data=crossLevel(t,id,route,dir)
    const {state,course,stop,both,allFlights,ray,at}=data
    assert.equal(state.main.ctx.length,2)
    assert.equal(passengerDoors(course,stop).length,33)
    assert.equal(allFlights(),2*stairs(site).length+site.stairs.length)
    const counts={}
    for(const g of [data.batch.group,data.steps.group])g.traverse(o=>{
      if(o.isInstancedMesh)counts[o.material.name]=(counts[o.material.name]??0)+o.count
    })
    assert.equal(counts['willets-omny'],{705:7,706:10,707:9,708:9,709:10,711:5}[id])
    assert.equal(counts['verdi-vendor'],id==='705'||id==='706'||id==='711'?2:3)
    if(id==='705'||id==='709')for(let j=0;j<6;j++)
      assert.equal(counts[(id==='705'?'corona-metal-':'jackson-glass-')+j],1)
    for(const {deck} of state.main.ctx){
      for(const [k,x] of [[1,deck.left+.711],[-1,deck.right-.711]]){
        const service=platformDepartures(course,stop,deck,x)?.trains
        const direction=deck.slot===0?1:-1,inside=direction===dir*k
        const train=id==='707'?inside?'7X':'7':inside?'7':undefined
        assert.deepEqual(service?.map(v=>[v.route,v.dir]),id==='711'&&inside?
          [['7',direction],['7X',direction]]:train?[[train,direction]]:undefined)
      }
    }
    const left=platformX(id,0),right=platformX(id,1)
    for(const k of [-1,1])for(const x of id==='707'?[2.392,5.631]:[id==='705'?8.052:6.126])
      both('full length aisle '+k*x,[P(-84,k*x),P(84,k*x)])
    if(ray){
      const track=id==='707'?8.028:id==='705'?5.79:3.86
      const centers=id==='705'?[-track,-1.93,1.93,track]:[-track,0,track]
      for(const x of centers){
        const p=d=>at(position(rail,d,x,-1.097-1.673))
        ray(p(site.mid-12),p(site.mid+12),'station house below rail top')
      }
    }
    for(const k of stairs(site)){
      if(id==='708'&&k>0)continue
      const d=stairAt(site,k)+k*(ascent(hall.h)/2+.73),m=site.mid+k*8.117
      both('paid crossunder '+k,[P(d,left),H(m,left),H(m,right),P(d,right)])
    }
    for(const [i,{across,turn,landing,foot,side,x}] of portals(site).entries()){
      const [east,south]=site.stairs[i],mid=site.mid
      const publicX=south*(site.outer-1.238)
      const k=id==='707'?-1:east
      const step=stairAt(site,k)+k*(ascent(hall.h)/2+.73)
      const v=mid+k*8.117,wait=mid+(id==='707'?1.935:k*2.978)
      const lane=id==='707'?south*3.481:id==='708'&&k>0?south*5.142:
        id==='705'&&k>0?south*1.626:id==='711'&&k<0?south*.542:south*1.084
      const p=south>0?right:left
      const first=position(across?cross:hall,foot+side*1.27,x,site.street-hall.h)
      const top=turn?[H(landing,x),H(landing,publicX)]:[across?H(-x,publicX):H(mid+east*9.131,x)]
      both('street to platform '+i,[first,...top,H(wait,publicX),H(wait,lane),H(v,lane),H(v,p),P(step,p)])
    }
    if(id==='706'){
      const [west,east]=portals(site).filter(q=>q.south>0)
      const street=(d,x)=>position(rail,d,x,site.street)
      const a=west.foot-2.076,z=east.foot+2.076
      both('through the plaza',[street(a,west.x),street(a,18.021),street(z,18.021),street(z,east.x)])
    }
    if(id!=='707')return
    const lifts=hubLifts(state)
    assert.deepEqual(lifts.map(l=>l.spec.code).sort(),['EL425','EL426','EL427'])
    const bank={state,data,transfer:()=>undefined}
    const [street,north,south]=['EL425','EL426','EL427'].map(id=>lifts.find(l=>l.spec.code===id))
    const entry=rideStreet(data,street,0,2)
    both('overpass gate',[entry,B(left),B(right),liftMouth(south,true)])
    both('north landing',[B(left),liftMouth(north,true)])
    for(const lift of [north,south]){
      ride(bank,lift,true,true)
      ride(bank,lift,false,true)
    }
    const middle=rideStreet(data,street,2,1)
    both('mezzanine',[middle,position(cross,-8,-lobby)])
    rideStreet(data,street,1,0)
  })
}
