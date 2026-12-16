// Park Slope. The length of the original mezzanine survives but its
// middle section has been closed since 2018. Cross between the islands
// through either end. Only the 7 Av end has a step-free path.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {avenue,position,street,type Layout,type Line} from './hub-plan.ts'
import {box,run,blade,strip} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {cuts,stationLifts,wells} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {control,level,roof,gate,other,seventh,eighth,ochre,ink} from './slope-control.ts'
import {recess,river} from './slope-mosaic.ts'
import {slopeLift,tileReturn} from './slope-platform.ts'

const axis=avenue(level),span=10.784,port=4.267,turn=96.477
const queens='Manhattan & Queens',brooklyn='Coney Island & Church Av'

function access(ctx:BayContext,line:Line){
  const {b,deck,north,f,y}=ctx
  const text=deck.uptown?queens:brooklyn
  const a=wells(ctx,line,level,roof,text,'FG',undefined,seventh)
  const z=wells(ctx,line,level,roof,text,'FG',undefined,eighth)
  const code=deck.uptown?'EL783':'EL784'
  slopeLift(ctx,a.ride(26.33,1,code,0,2.368,2.714),code)
  a.stairs(47.553,1,1.934)
  tileReturn(ctx,a.stairs(87.419,1,3.692))
  z.stairs(-41.31,-1,1.818)
  tileReturn(ctx,z.stairs(-87.419,-1,3.692))
  // Infills occupy the former centre stair bays. No open skylight,
  // passenger flight or walkable room remains above this patch.
  const x=(deck.left+deck.right)/2,d=deck.d-7.62*north
  b.box('cement',d,x,f+.002,1.856,.005,7.492,0x948e80)
  for(const k of [-1,1]){
    b.box('steel',d,x+k*.926,f+.006,.029,.006,7.495,0x66665e)
    b.box('base',d+k*3.744,x,f+.006,1.824,.006,.046,0x625f58)
  }
  for(let i=0;i<5;i++)b.box('base',d-3.045+i*1.522,x,y-.071,1.867,.145,1.51,0xa99e87)
}

function crossover(state:Layout,b:Batch,k:number){
  const north=k>0,a=north?22.745:other,z=north?turn:-33.469
  const hall=box(axis,a,z,-span,span)
  const cut=cuts(state,level,(line,q)=>position(line.axis,q.o.a,0).v*k>0)
  lobby(state,b,state.main,hall,roof,{...cut,open:[{k:k*2,d:0,w:north?port*2:span*2}],
    lights:[-9.471,-4.359,-.586,4.359,9.471],band:0,tone:.919})
  run(state,b,axis,()=>{
    const lo=Math.ceil(a/4.572),hi=Math.floor(z/4.572)
    for(let i=lo;i<=hi;i++){
      const v=i*4.572
      if(v<27.97&&north)continue
      b.box('base',v,0,roof-.111,2*span,.222,.312,0xe5e2d9)
      for(const s of [-1,1]){
        // At the wide end stairs the return lands beyond the last
        // pillars. Keep the entire cross passage open there.
        if(Math.abs(v)>82)continue
        const u=s*2.791
        b.box('column',v,u,roof/2,.061,roof,.311,ochre)
        b.box('column',v,u,.086,.366,.176,.341,ink)
        for(const n of [-1,1])b.box('column',v+.142*n,u,roof/2,.335,roof,.047,ochre)
        state.blocks.push(box(axis,v-.174,v+.174,u-.169,u+.169))
      }
    }
    for(const s of [-1,1]){
      const x=s*(span-.052)
      for(const v of north?[43.592,70.408]:[-52.568,-76.505]){
        b.box('column',v,x,1.465,.083,1.617,1.107,ink)
        b.face(v<0?'ad3':'ad2',v,x-s*.047,1.465,1.046,1.535,-s*HALF)
      }
      for(const j of [0,1,2])b.pipe('steel',a,z,s*(span-.229-j*.112),roof-.261,.039,0xa49d88)
    }
    // The centre of the pre-2018 hall is behind a continuous partition.
    const rear=north?a:z
    for(const s of [-1,1]){
      const h=2.216,u=3.489*s,d=rear+k*.047
      b.box('column',d,u,h/2,1.237,h,.082,0x383b40)
      b.box('paint',d+k*.052,u,h/2,1.116,h-.093,.053,0x747e80)
      for(let i=0;i<6;i++)b.box('base',d+k*.093,u,.195+i*.057,.828,.034,.035,0x414847)
      b.box('steel',d+k*.113,u+.407,1.071,.126,.185,.038,0xa4a496)
      b.box('rubber',d+k*.142,u,1.653,.365,.121,.019,ink)
    }
    for(const v of north?[36.55,74.955]:[-63.851,-90.253]){
      const way=wayfinding(b,north?seventh:eighth)
      const back=wayfinding(b,'Trains','FG')
      blade(b,v,0,roof-.218,3.12,north?way:back,north?back:way)
    }
  })
  run(state,b,street(level),()=>{
    for(const v of north?[31.452,56.58,93.024]:[-49.066,-93.591]){
      const x=-v
      for(const u of [-4.066,4.066]){
        const left=wayfinding(b,brooklyn,'FG'),right=wayfinding(b,queens,'FG')
        blade(b,u,x,roof-.12,2.975,right,left)
      }
    }
  })
}

function passage(state:Layout,b:Batch){
  const hall=box(axis,turn,gate,-port,port)
  lobby(state,b,state.main,hall,roof,{open:[{k:-2,d:0,w:port*2},{k:2,d:0,w:port*2}],
    lights:[],band:0,tone:.937})
  run(state,b,axis,()=>{
    river(b,turn+4.333,-port)
    for(let i=0;i<12;i++)recess(b,turn+1.64+i*2.893,port,-1,i)
    for(let d=turn+.717;d<gate;d+=2.286){
      b.box('base',d,0,roof-.068,2*port,.136,.274,0xe5e1d5)
      for(const x of [-2.268,1.921])strip(b,d+.276,Math.min(gate,d+2.043),x,roof-.063)
    }
    for(const x of [-3.793,3.791])for(const dx of [0,-.097])
      b.pipe('steel',turn,gate,x+dx,roof-.18,.033,0x827e79)
    for(const d of [turn+1.177,gate-3.587]){
      blade(b,d,0,roof-.165,3.52,wayfinding(b,seventh),wayfinding(b,'Trains','FG'))
    }
  })
}

function stairs(state:Layout,b:Batch){
  crossover(state,b,1)
  crossover(state,b,-1)
  passage(state,b)
  control(state,b,1,port)
  control(state,b,-1,span)
  stationLifts(state,b)
  return [
    {axis,a:27.826,z:gate-2.621,lanes:[-1.269,1.269],spacing:20.171},
    {axis,a:other+2.426,z:-35.471,lanes:[-1.269,1.269],spacing:21.742}
  ]
}

export const parkSeventh:Crossing={
  tracks:{F24:{service:'F',grid:avenue(0)}},
  access,parts:[{name:'7 Av and 8 Av mezzanines',make:stairs}]
}
