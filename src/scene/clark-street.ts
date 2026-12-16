// The two stairways from the island lead to a single lift bank. All
// three cars open on the same side in the hotel arcade and down here.
import {type Crossing} from './paid-station.ts'
import {HALF,type Batch} from './geometry.ts'
import {deepAccess} from './atlas-deep.ts'
import {deepPlan,heights,axes} from './atlas-deep-layout.ts'
import {liftPlate} from './atlas-deep-lobby.ts'
import {avenue,roomFrame,street,type Layout,type Line} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {type BayContext} from './nyc-bay.ts'
import {ceramic} from './irt-surfaces.ts'
import {helpPoint} from './nyc-furniture.ts'
import {gateArrow,towardTransfer} from './union-signs.ts'
import {arcade} from './clark-arcade.ts'
import {cars,face,pitch,landing,span} from './clark-lifts.ts'

const lower=heights['231'],rise=70*.3048
const axis=avenue(lower),upper=avenue(lower+rise)
const tube=street(lower)

function access(ctx:BayContext,line:Line){
  deepAccess(ctx)
  const {b,north}=ctx
  const {x,at}=axes(ctx)
  const q=deepPlan(b)!
  // Reuse the platform gallery's actual landing, including its offsets
  // and intermediate step. The hub walker can then continue into a car.
  for(const o of q.flights)line.flights.push({ctx,o,from:0,to:lower})
  for(const [code,d] of cars){
    b.face(liftPlate(b,'231',code),at(d),x+north*(face-.123),q.h+2.236,.379,.116,-north*HALF)
  }
}

function bank(state:Layout,b:Batch){
  for(const [n,v] of cars){
    const code='EL'+n
    const axis=roomFrame(face,v,lower,HALF)
    installLift(state,b,{axis,code,rise,width:2.934,depth:3.039,door:1.786,startUp:n===312})
    run(state,b,axis,()=>{
      // The two adjacent cars share a shaft. Their landing doors and
      // sills belong to the turnstile and passage walls respectively.
      const y=rise+3.012
      if(n===310||n===311)b.box('cement',1.617,-pitch/2,y/2,.111,y,3.352,0x494339)
      if(n!==311)b.box('cement',1.617,pitch/2,y/2,.111,y,3.352,0x494339)
      b.box('cement',3.234,0,y/2,pitch,y,.167,0x494339)
      b.box('cement',1.617,0,y,pitch,.154,3.345,0x494339)
      b.box('cement',1.617,0,-.511,pitch,.148,3.345,0x494339)
      b.box('cement',-.073,0,rise/2+1.204,pitch,rise-2.326,.129,0x51493d)
    })
  }
}

function passage(state:Layout,b:Batch){
  const {main}=state
  const q=deepPlan(main.batch)!
  for(const landing of q.landings){
    state.rooms.push({...landing,axis:{...main.axis,h:lower},a:landing.a-.216,z:landing.z+.216,
      l:landing.l-.216,r:landing.r+.216})
  }
  for(const item of q.posts)state.blocks.push({...item,axis:{...main.axis,h:lower}})
  state.blocks.push(box(axis,-span,span,face+.018,face+.32))
  run(state,b,axis,()=>{
    const edge=18.26
    b.sweep(ceramic(b,'granite'),-span,span,[[edge,0.006],[face,.006]],0x514f4f,1.2192)
    landing(state,b,axis,false)
    for(let i=0;i<47;i++){
      const u=edge+.065+i*.129
      b.box('column',0,u,2.502,.116,.074,2*span,0xbfbbaa)
    }
    for(const v of [-4.441,-1.489,1.408,4.512])for(const u of [19.711,22.961]){
      b.pole('rubber',v,u,2.402,.21,.124,0x252528)
      b.pole('lamp',v,u,2.336,.179,.024,0xf9faf9)
    }
    helpPoint(b,-2.627,face-.194,0,1)
    state.blocks.push(box(axis,-2.747,-2.507,face-.437,face))
  })
  run(state,b,tube,()=>{
    for(const s of [-1,1]){
      const x=s*1.531
      b.sweep('column',1.964,18.26,[[x-.122,2.473],[x-.122,2.331],[x+.122,2.331],[x+.122,2.473]],0x494744)
      for(let i=0;i<9;i++){
        const d=2.868+i*1.81
        b.box('column',d-.902,x,2.327,.237,.079,.084,0x3d3b39)
        for(const k of [-1,1])b.box('lamp',d,x+k*.051,2.301,.073,.043,1.71,0xfff8eb)
      }
    }
    b.pipe('paint',1.815,18.196,-1.277,2.403,.079,0x813329)
    const duct=Array.from({length:13},(_,i):[number,number]=>{
      const x=(i-6)*.172
      return [x,2.359+.177*x*x]
    })
    b.sweep('steel',1.849,18.247,duct,0xa8a49b)
    for(let i=0;i<9;i++){
      const d=2.718+i*1.822
      b.sweep('steel',d-.026,d+.026,duct.map(([x,y])=>[x,y-.012]),0x655c50)
      if(i%3===1)b.box('column',d+.755,0,2.338,.288,.03,.643,0x9b998c)
      b.box('column',d,0,2.399,3.647,.112,.069,0xab9d85)
      b.box('column',d,-1.277,2.392,.204,.142,.06,0x7d4b3b)
    }
    const sign=gateArrow(b,'Clark Street & Henry Street',0,false,'',['St George Hotel'])
    const back=towardTransfer(b,'Trains','23')
    for(const d of [2.56,16.494]){
      b.box('rubber',d,0,2.243,.018+2.331,.372,.069,0x171718)
      b.face(sign,d-.038,0,2.243,2.331,.357,0)
      b.face(back,d+.038,0,2.243,2.331,.357,Math.PI)
      for(const s of [-1,1])b.box('column',d,s*.874,2.484,.023,.158,.025,0x332d2b)
    }
  })
  return [{axis:tube,a:2.476,z:17.621,lanes:[-.633,.633],spacing:6.225}]
}

function hotel(state:Layout,b:Batch){
  run(state,b,upper,()=>{
    landing(state,b,upper,true)
    arcade(state,b,upper)
  })
}

export const clarkStreet:Crossing={
  tracks:{'231':{service:'2',grid:avenue(0)}},
  access,
  parts:[
    {name:'Clark Street elevators',make:bank},
    {name:'Clark Street lower mezzanine',make:passage,show:p=>p.h<lower+4.6},
    {name:'St George Hotel arcade',make:hotel,show:p=>p.h>upper.h-4.6}
  ],
  exposed:(_,p)=>p.h<lower+4.6
}
