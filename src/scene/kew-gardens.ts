// The road crossing above the four tracks divides the station into
// two mezzanines. The east side has both passenger elevators and the
// ramp to Union Turnpike. The west side serves the 78 Avenue buses.
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {HALF,type Batch} from './geometry.ts'
import {avenue,street,roomFrame,position,type Line,type Layout,type Room} from './hub-plan.ts'
import {box,blade,run} from './hub-room.ts'
import {girders,lobby} from './paid-halls.ts'
import {stationLifts,wells,cuts} from './paid-wells.ts'
import {wayfinding} from './union-stairs.ts'
import {label} from './nyc-sign-graphics.ts'
import {mosaic} from './bmt-ceramic.ts'
import {queensBank,queensExit,vending,restroom} from './queens-fares.ts'
import {kewBeam,tower} from './queens-finish.ts'
import {eastFloor as h,eastEnd,outer,turnpikeWalk} from './turnpike-walk.ts'

const roof=3.114,axis=avenue(h),cross=street(h)
const west='78 Av & Queens Blvd',east='80 Rd & Queens Blvd',turn='Union Turnpike'
const road='Queens Blvd & Union Tpke'

function access(ctx:BayContext,line:Line){
  const up=ctx.deck.uptown,title=up?'Jamaica':'Manhattan & Brooklyn'
  const flights=(name:string)=>wells(ctx,line,h,roof,title,'EF',undefined,'Exit '+name)
  const old=flights(west),front=flights(east),current=flights(road)
  old.stairs(-74.496,-1,2.174)
  old.stairs(-53.016,1,2.093)
  old.stairs(-27.894,-1,2.17)
  if(up){
    current.stairs(27.633,1,2.134)
    current.stairs(48.195,-1,2.092)
    current.ride(66.93,-1,'EL435')
    front.stairs(75.019,-1,2.067)
    tower(ctx,86.217,9.776,'Dispatcher')
  }else{
    current.ride(25.81,1,'EL436')
    current.stairs(39.298,-1,2.158)
    front.stairs(59.131,1,2.174)
    front.stairs(78.122,1,2.109)
  }
}

// Red-orange tile wayfinder still above the poster cases in the east
// mezzanine. The point and shaft are pieces of the same ceramic field.
function direction(b:Batch){
  return mosaic(b,'union-north',1230,219,(p,w,h)=>{
    p.fillStyle='#a04322';p.fillRect(0,0,w,h)
    label(p,'UNION TURNPIKE',w/2,48,99,w*.79,'#f5ecdb','center')
    label(p,'N. SIDE QUEENS BLVD.',w/2,138,93,w*.96,'#f5ecdb','center')
    p.fillStyle='#eee8d9';p.beginPath();p.moveTo(129,196);p.lineTo(251,182)
    p.lineTo(251,190);p.lineTo(1109,190);p.lineTo(1109,203);p.lineTo(251,203)
    p.lineTo(251,211);p.closePath();p.fill()
  },13,'queens-')
}

// The two 78 Av stairs are on the same sidewalk. The other stair is
// reached by the much longer passage under the southern roadway.
function westExits(state:Layout,b:Batch){
  const line=state.main,l=-23.331,r=32.246
  const end=-92.109,mid=-87.972
  const q=box(axis,end,-62.063,l,-outer)
  lobby(state,b,line,q,roof,{lights:[l+2.297,l+5.843],band:0,
    open:[{k:1,d:mid,w:8.274},{k:-1,d:-79.811,w:2.604},{k:-1,d:-65.933,w:2.604}]})
  for(const [d,code] of [[-79.811,'S1'],[-65.933,'S2']] as const){
    queensExit(state,b,roomFrame(l,d,h,-HALF),2.604,west,code)
  }
  run(state,b,axis,()=>{
    blade(b,-82.312,l+4.137,2.981,3.613,wayfinding(b,'Exit '+west),wayfinding(b,'Trains','EF'))
    for(const d of [-76.192,-69.442]){
      b.box('base',d,l+.086,1.631,.124,1.28,2.281,0x404145)
      b.face('ad'+(d> -73?2:0),d,l+.159,1.631,2.17,1.18,HALF)
    }
  })
  const south=box(cross,outer,r,-mid-3.013,-mid+3.013)
  lobby(state,b,line,south,roof,{band:0,lights:[-mid-1.617,-mid+1.617],warm:true,
    open:[{k:-2,d:-mid,w:6.026},{k:2,d:-mid,w:2.643}]})
  queensExit(state,b,roomFrame(r,mid,h,HALF),2.643,west,'S3')
  run(state,b,cross,()=>{
    for(let u=outer+1.23;u<r;u+=3.048){
      b.box('base',u,-mid,roof-.107,6.03,.214,.404,0xd0cac0)
    }
    blade(b,outer+2.784,-mid,roof-.166,3.343,wayfinding(b,'Exit '+west),wayfinding(b,'Trains','EF'))
  })
  vending(state,b,axis,-73.486,-outer-1.012,-1,2)
}

function eastExits(state:Layout,b:Batch){
  const line=state.main,mid=94.316,north=-20.832,south=21.208
  for(const k of [-1,1]){
    const start=k<0?north:outer,end=k<0?-outer:south
    lobby(state,b,line,box(cross,start,end,-mid-3.765,-mid+3.765),roof,{band:0,
      lights:[-mid-1.637,-mid+1.637],open:k<0?
        [{k:2,d:-mid,w:7.53},{k:-2,d:-mid,w:2.762}]:
        [{k:-2,d:-mid,w:7.53},{k:-1,d:17.443,w:7.53}]})
  }
  queensExit(state,b,roomFrame(north,mid,h,-HALF),2.762,east,'S4')
  const r=box(axis,mid+3.765,113.449,13.678,south)
  lobby(state,b,line,r,roof,{band:0,lights:[15.737,19.543],
    open:[{k:-2,d:17.443,w:7.53},{k:2,d:17.443,w:2.73}]})
  queensExit(state,b,roomFrame(17.443,113.449,h),2.73,east,'S6')
  run(state,b,axis,()=>{
    blade(b,103.42,17.443,roof-.135,3.106,wayfinding(b,'Exit '+east),wayfinding(b,'Trains','EF'))
    const key=direction(b)
    b.face(key,109.567,13.713,2.363,2.412,.432,HALF)
    b.box('base',109.567,13.735,1.341,.074,1.317,2.328,0x51534d)
    b.face('ad1',109.567,13.779,1.341,2.215,1.211,HALF)
  })
  vending(state,b,axis,26.923,28.649,-1,2)
}

function finish(state:Layout,b:Batch,q:Room,north:boolean){
  const main=state.main,start=north?20.574:-90.026
  girders(state,b,main,q,roof,kewBeam,[-10.033,-2.055,2.055,10.033],start,4.572,0)
  run(state,b,axis,()=>{
    for(let d=start;d<q.z-.2;d+=4.572){
      b.box('base',d,0,roof-.16,outer*2,.269,.308,0xd7d3c4)
      for(const k of [-1,1])b.box('base',d+k*.123,0,roof-.078,outer*2,.153,.087,0xe5e0cd)
    }
    for(const k of [-1,1]){
      for(let j=0;j<3;j++){
        b.pipe('steel',q.a,q.z,k*(outer-.307-j*.119),roof-.24,.049,j===1?0xa59f8a:0x383c3c)
      }
      for(const d of north?[38.142,41.192,44.242,61.002,64.052,67.102,77.774]:
                            [-72.341,-69.291,-66.241,-56.729,-53.679,-37.231,-34.181]){
        const x=k*outer
        b.box('base',d,x-k*.057,1.592,.077,1.145,1.918,0x484841)
        b.face('ad'+(Math.abs(Math.floor(d))%4),d,x-k*.103,1.592,1.829,1.044,-k*HALF)
      }
    }
    if(north){
      b.face(direction(b),33.121,outer-.026,2.308,2.413,.433,-HALF)
      b.box('base',33.121,outer-.052,1.269,.087,1.284,2.418,0x43443e)
      b.face('ad0',33.121,outer-.104,1.269,2.317,1.188,-HALF)
      for(const v of [35.727,63.141,84.145]){
        blade(b,v,0,roof-.195,3.703,wayfinding(b,'Exit '+east),wayfinding(b,'Exit '+turn))
      }
    }else for(const v of [-68.82,-39.072]){
      blade(b,v,0,roof-.195,3.438,wayfinding(b,'Trains','EF'),wayfinding(b,'Exit '+west))
    }
  })
}

function galleries(state:Layout,b:Batch){
  const main=state.main
  const selection=(k:number)=>cuts(state,h,(line,{o})=>k*position(line.axis,(o.a+o.z)/2,(o.l+o.r)/2).v>0)
  const low=box(axis,-92.109,-18.176,-outer,outer),high=box(axis,eastEnd,98.081,-outer,outer)
  const lights=[-11.681,-8.567,-4.134,0,4.134,8.567,11.681]
  lobby(state,b,main,low,roof,{...selection(-1),band:0,lights,
    open:[{k:-1,d:-87.972,w:8.274},{k:1,d:-87.972,w:6.026}]})
  lobby(state,b,main,high,roof,{...selection(1),band:0,lights,
    open:[{k:1,d:(eastEnd+29.592)/2,w:29.592-eastEnd},{k:-1,d:94.316,w:7.53},{k:1,d:94.316,w:7.53}]})
  queensBank(state,b,axis,-83.771,-outer,outer,-1,west,'EF',roof,6,'',2)
  queensBank(state,b,axis,89.417,-outer,outer,1,east,'EF',roof,4,'',2)
  queensBank(state,b,cross,outer,-29.592,-eastEnd,1,turn,'EF',roof,4,'N336')
  stationLifts(state,b)
  restroom(state,b,axis,50.81,-outer,1,'Restroom')
  westExits(state,b)
  eastExits(state,b)
  turnpikeWalk(state,b)
  finish(state,b,low,false)
  finish(state,b,high,true)
  return [
    {axis,a:-81.504,z:-20.418,lanes:[-.858,.858],spacing:11.759},
    {axis,a:20.516,z:87.26,lanes:[-.858,.858],spacing:10.982}
  ]
}

export const kewGardens:Crossing={
  tracks:{F06:{service:'F',grid:avenue(0)}},
  access,parts:[{name:'Union Turnpike underpass and 78 Avenue',make:galleries}]
}
