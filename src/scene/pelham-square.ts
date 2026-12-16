// Hunts Point has two quite different pavilions. The brick station
// house and colonnade face the EL195 landing. The open steel canopy
// around the two exit rotors can only be reached from the northbound
// island, by climbing a second flight behind a turn in the stairwell.
import {type Layout,avenue,roomFrame} from './hub-plan.ts'
import {room,side,box,run,balustrade,strip} from './hub-room.ts'
import {cuts} from './paid-wells.ts'
import {type Batch,HALF} from './geometry.ts'
import {streetCar} from './pelham-car.ts'
import {rotors,pickets} from './verdi-gates.ts'
import {plate,label,gateArrow} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {entryBoard} from './outdoor-vestibule.ts'

export const mezz=4.311
const climb=4.104,top=mezz+climb
const dark=0x253433,frame=0x44554e,metal=0xaca99f,cream=0xd7c8b3
const shade=0xa1a299

function colonnade(b:Batch){
  const brick=exteriorSkin(b,'brick')
  for(const d of [-3.343,3.086,9.511]){
    const x=5.452
    b.pole(brick,d,x,1.824,.264,3.648,0xac6652)
    for(const y of [.157,.361,3.265,3.529])b.pole('cement',d,x,y,.309,.156,cream)
    b.pole('steel',d,x,3.391,.315,.123,dark)
    b.pole('lamp',d,x,3.709,.221,.197,0xfeebd3)
  }
  for(const x of [5.362,5.629])b.box('column',3.078,x,3.925,.176,.266,18.897,frame)
  for(let i=-10;i<=10;i++)b.box('column',3.062+i*.794,5.512,4.107,4.894,.212,.13,frame)
}

function building(b:Batch){
  const brick=exteriorSkin(b,'brick')
  b.box(brick,2.846,13.913,2.157,15.62,4.317,11.146,0xb4634d)
  b.box('cement',2.846,13.913,.327,15.678,.654,11.321,cream)
  b.box('cement',2.846,13.913,4.384,16.166,.572,11.411,cream)
  for(const s of [-1,1]){
    for(let j=0;j<3;j++){
      const d=2.846+s*(2.054+j*1.131)
      b.box('column',d,6.043,3.245,.117,.811,.834,dark)
      for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++)
        b.box('glass',d+j*.235,5.961,3.245+i*.235,.068,.212,.212,0x859595)
    }
    b.box('cement',2.846+s*1.553,5.96,1.809,.361,3.618,.277,cream)
    b.rod('cement',b.coord(2.846+s*1.941,5.881,3.487),b.coord(2.846,5.881,4.182),.141,cream)
    b.box('column',2.846+s*.664,5.977,1.573,.127,3.145,1.294,dark)
    b.box('glass',2.846+s*.664,5.908,1.721,.067,2.377,1.146,0x586665)
  }
  b.box('cement',2.846,5.894,3.489,.358,.157,3.754,cream)
  b.box('rubber',2.846,5.899,3.136,.215,.536,2.744,dark)
  b.face(entryBoard(b,'Hunts Point Av','6',true),2.846,5.778,3.136,2.726,.503,-HALF)
}

function block(b:Batch,d:number){
  const brick=exteriorSkin(b,'brick')
  for(let j=0;j<4;j++){
    const x=(j-1.5)*12.211
    b.box(brick,d,x,8.069,12.281,16.138,9.687,j%2?0x995c44:0xb99678)
    for(let i=-2;i<=2;i++)for(let row=0;row<4;row++)
      b.box('glass',d-4.924,x+i*2.229,4.697+row*3.085,1.071,1.544,.146,0x798483)
  }
}

export function square(state:Layout,b:Batch){
  const shaft=roomFrame(13.764,-42.24,mezz,HALF)
  streetCar(state,b,shaft,climb,'EL195','Monsignor Del Valle Sq','6')
  const curb={...shaft,h:top}
  const deck=box(curb,2.434,6.383,-3.413,1.655)
  state.rooms.push(deck)
  run(state,b,curb,()=>{
    // The paving spans the lobby roof. Cut all its layers around
    // the through car and keep the dog-leg exit to the south clear.
    const slab=(key:string,a:number,z:number,l:number,r:number,y:number,h:number,color:number)=>{
      const part=(d:number,end:number,x:number,to:number)=>{
        if(end>d&&to>x)b.box(key,(d+end)/2,(x+to)/2,y,to-x,h,end-d,color)
      }
      part(a,-.091,l,r)
      part(2.505,z,l,r)
      part(-.091,2.505,l,-1.24)
      part(-.091,2.505,1.24,r)
    }
    slab('cement',-6.337,17.806,-14.114,13.62,-.131,.25,0xbcb7a9)
    const brick=exteriorSkin(b,'brick')
    slab(brick,.547,10.361,-5.47,4.248,-.047,.094,0xa66752)
    b.box('cement',4.476,-.923,-.024,5.198,.048,3.938,0xc6c4b8)
    for(const x of [deck.l,deck.r])balustrade(b,2.449,6.292,x,0)
    for(const s of [-1,1])balustrade(b,1.006,2.472,1.353*s,0)
    b.box('steel',2.488,-2.357,.541,2.062,1.079,.071,metal)
    slab('cement',-36.597,41.318,-28.26,25.116,-.288,.273,0x999693)
    block(b,33.441)
    colonnade(b)
    building(b)
    // Masonry returns to the stair from the lobby. The glazed vents
    // separate the bright upper landing from the street.
    for(const d of [3.918,12.464]){
      b.box(brick,d,-5.947,1.51,3.532,3.133,.279,0xac634e)
      for(let j=-1;j<=1;j++)b.box('glass',d-.165,-5.947+j*.947,2.229,.663,.638,.065,0x8c9a9c)
    }
    for(const s of [-1,1])b.box(brick,8.201,-5.947+1.732*s,1.463,.153,3.211,8.588,0xa95c48)
    b.box('cement',8.201,-5.947,3.148,3.981,.302,8.966,cream)
    // Steel and concrete bents of the Bruckner Expressway beyond
    // Del Valle Square. Keep the trellis visible under the viaduct.
    for(const d of [-12.641,3.398,19.437,35.476]){
      for(const x of [-16.436,-6.783])b.box('cement',d,x,3.221,1.371,6.442,1.541,0x858677)
      b.box('steel',d,-12.551,7.091,16.853,1.311,1.732,frame)
    }
    for(let j=-4;j<=4;j++)b.box('steel',11.411,-12.551+j*1.657,8.019,.229,.669,61.413,frame)
    b.box('cement',11.411,-12.551,8.562,17.193,.476,61.427,0x89897f)
  })
  run(state,b,roomFrame(13.764+6.301,-42.24,top,0),()=>balustrade(b,-1.655,3.413,0,0))
}

const landing=roomFrame(7.002,-74.165,mezz,Math.PI)
const width=2.064,count=24,runLength=.274*count

function upperFlight(state:Layout,b:Batch){
  const axis=landing,w=width/2
  const ctx=state.main.ctx.find(c=>c.deck.uptown)!
  state.rooms.push(box(axis,-.618,.277,-w,w))
  state.main.flights.push({ctx,axis,from:mezz,to:top,profile:t=>t,
    o:{a:0,z:runLength,l:-w,r:w,opening:'up',ascent:1,rise:climb}})
  run(state,b,axis,()=>{
    const step=climb/count
    for(let i=0;i<count;i++){
      const y=(i+1)*step,d=(i+.5)*.274
      b.box('cement',d,0,y-step/2,width,step,.284,0x91897e)
      b.box('rubber',d-.079,0,y+.003,width,.005,.061,0x403d37)
      b.box('steel',d-.137,0,y-.011,width,.032,.047,
        i===0||i===count-1?0xf7bd23:metal)
    }
    for(const k of [-1,1]){
      const x=w*k
      b.sweep('liner',0,runLength,[[x,-.11],[x,climb+1.131]],0xcdc5b1,1.711)
      b.rod('chrome',b.coord(0,x-k*.093,.953),b.coord(runLength,x-k*.093,climb+.953),.036,metal)
      for(let j=0;j<=4;j++){
        const d=runLength*j/4,y=.935+j*climb/4
        b.rod('steel',b.coord(d,x,y-.048),b.coord(d,x-k*.093,y),.033,metal)
      }
    }
    b.box('rubber',-.075,0,2.53,width,.336,.107,dark)
    b.face(gateArrow(b,'Southern Blvd',0,false),-.141,0,2.53,width-.042,.292,0)
  })
}

function pavilion(state:Layout,b:Batch){
  const axis={...landing,h:top}
  const h=3.581,deck=box(axis,runLength,13.502,-3.874,3.874)
  state.rooms.push(box(axis,runLength-.205,runLength+.612,-1.032,1.032),deck)
  state.blocks.push(box(axis,11.273,13.502,-3.874,3.874))
  run(state,b,axis,()=>{
    b.box('cement',10.039,0,-.138,7.837,.276,6.925,0x9d9b89)
    const red=plate(b,'pelham-exit-only',1068,154,(p,w,h)=>{
      p.fillStyle='#bf2126';p.fillRect(0,0,w,h)
      label(p,'Exit only',w*.5,h*.5,124,w-97,'white','center')
    })
    for(const k of [-1,1]){
      const left=k>0?1.026:-3.874,right=k>0?3.874:-1.026
      b.box('glass',runLength,(left+right)*.5,1.58,right-left,3.16,.086,0x799294)
      b.box('lamp',runLength-.308,(left+right)*.5,1.66,right-left,3.413,.096,0xe4edf0)
      b.box('cement',10.064,k*3.894,.287,.211,.574,7.041,0xb2a995)
      b.box('glass',10.064,k*3.891,1.782,.093,2.538,7.032,0x819697)
      for(let i=0;i<5;i++){
        const u=runLength+1.716*i
        b.box('column',u,k*3.798,1.665,.167,3.33,.174,dark)
        b.box('column',u,0,h+.089,9.127,.152,.126,dark)
        b.rod('column',b.coord(u,4.517*k,h),b.coord(u,0,h+1.078),.08,dark)
        b.rod('column',b.coord(u,3.838*k,h-.065),b.coord(u,1.794*k,h+.648),.062,dark)
      }
      for(const y of [1.155,2.366,3.417])b.box('column',10.064,k*3.821,y,.134,.12,7.086,dark)
      b.sweep('steel',runLength-.818,14.37,[[0,h+1.126],[4.646*k,h+.083]],shade,2.144)
      strip(b,runLength,13.5,k*2.233,h-.042,true)
    }
    rotors(b,11.919,[-.6165,.6165])
    for(const k of [-1,1])pickets(b,11.919,k<0?-3.872:1.262,k<0?-1.262:3.872)
    b.box('column',11.902,0,2.619,3.076,.451,.186,dark)
    b.face(red,11.793,0,2.619,2.826,.397,0)
    b.box('cement',20.21,0,-.17,38.219,.294,13.371,0x9d998d)
    block(b,39.819)
    b.box('column',runLength,0,2.896,2.368,.384,.191,dark)
    b.face(gateArrow(b,'Pelham Bay Park',0,false),runLength+.119,0,2.896,2.213,.331,Math.PI)
  })
}

export function huntsExit(state:Layout,b:Batch){
  const low=avenue(mezz),q=box(low,-74.165,-59.41,2.619,8.497)
  const holes=cuts(state,mezz,(_,f)=>f.ctx.deck.uptown&&
    ((f.o.a+f.o.z)/2-state.main.axis.d)*f.ctx.north< -52).holes
  room(state,b,q,3.008,holes)
  for(const k of [-1,1,2,-2])side(state,b,q,k,3.008,k===-2?[[7.002-width/2,7.002+width/2]]:[],frame)
  run(state,b,low,()=>{
    for(const x of [4.014,7.002])strip(b,q.a,q.z,x,2.881)
  })
  upperFlight(state,b)
  pavilion(state,b)
}
