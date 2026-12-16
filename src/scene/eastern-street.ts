import {HALF,PI,type Batch} from './geometry.ts'
import {roomFrame,type Axis,type Layout} from './hub-plan.ts'
import {block,box,corners,endPad,run,skin,blade} from './hub-room.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {plate,label,accessibility} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {globe} from './broadway-96-entry.ts'
import {installLift} from './hub-lift.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {porcelain} from './bmt-ceramic.ts'
import {hall,pavement,ceiling,steel,liftX,liftFront,liftDepth,liftWidth,
  plazaDoors,museumDoors,type Stair} from './eastern-plan.ts'
import {frontage} from './eastern-landscape.ts'

const railing=0x23463c,ink=0x161a1d,alloy=0xb1b8b4
const rise=pavement.h-hall.h
export const liftHole=()=>box(hall,liftFront-liftDepth,liftFront,liftX-liftWidth/2,liftX+liftWidth/2)

function sign(b:Batch,museum:boolean,lift=false){
  const id=lift?'EL755':museum?'museum':'plaza'
  return plate(b,'eastern-entrance-'+id,864,378,(p,w,h)=>{
    p.fillStyle='#101214';p.fillRect(0,0,w,h)
    p.fillStyle='#fdfffa';p.fillRect(0,24,w,5)
    if(museum){
      label(p,'Eastern Pkwy',21,88,87,w-44)
      label(p,'Brooklyn Museum',21,181,84,w-44)
    }else label(p,'Grand Army Plaza',21,115,94,w-42)
    drawBullet(p,'2',84,294,65)
    drawBullet(p,'3',223,294,65)
    if(lift)accessibility(p,366,294,64)
  })
}

function rail(b:Batch,p:Stair,name:string,twin:boolean){
  const {foot:a,head:z,x,w,k,silver}=p
  const outerFlight=Math.abs(z-a)
  const tone=silver?steel:railing,metal=silver?'steel':'column'
  const d=(a+z)/2,l=Math.min(a,z),r=Math.max(a,z)
  for(const s of [-1,1]){
    const edge=x+s*(w/2+.069)
    b.box('cement',d,edge,.021,.181,.331,outerFlight+.133,0x99978b)
    for(const h of [.216,1.158]){
      if(silver)b.pipe(metal,l,r,edge,h,.045,tone)
      else b.box(metal,d,edge,h,.089,.079,outerFlight,tone)
    }
    if(silver)b.sweep(exteriorSkin(b,'wire'),l,r,[[edge,.226],[edge,1.163]],alloy,1.462)
    const n=silver?5:50
    for(let j=0;j<=n;j++){
      const u=a+(z-a)*j/n,post=silver||j%10===0
      if(silver)b.pole(metal,u,edge,.653,.042,1.094,tone)
      else b.box(metal,u,edge,.665,post?.105:.026,1.095,post?.105:.026,tone)
      if(post){
        b.box(metal,u,edge,.233,.135,.113,.135,tone)
        if(!silver)b.box(metal,u,edge,1.201,.142,.083,.14,tone)
      }
    }
    if(silver||twin||s===k){
      b.pole(metal,z,edge,1.294,.048,2.063,tone)
      if(!silver)b.pole(metal,z,edge,1.401,.067,.06,tone)
      globe(b,z,edge,2.503,.192)
    }
    const u=z-k*1.406
    b.box(metal,u,edge,.705,.104,.855,1.954,tone)
    b.face(name,u,edge+s*.057,.711,1.893,.813,s*HALF)
  }
  b.box(metal,a,x,.679,w+.238,1.019,.097,tone)
  for(const t of [-1,1])flushPanel(b,name,a,x,.69,Math.min(2.034,w-.139),.911,t*.058)
  b.box('paint',z+k*.11,x,.012,w-.143,.013,.133,0xe6b334)
}

// A deep stair uses only the second flight for the visible street cut.
export function streetStair(state:Layout,b:Batch,p:Stair,axis:Axis,pavement:Axis,ceiling:number,
  name:string,routes:string,twin=false){
  const {foot,head,k,x,w,title}=p
  const ctx=state.main.ctx[0],mid=(foot+head)/2,rise=pavement.h-axis.h
  const outerFlight=Math.abs(head-foot),cut=rise>5?mid+k*.58:foot
  const shaft=box(axis,head,foot,x-w/2,x+w/2)
  const hole=box(pavement,head,cut,shaft.l,shaft.r),upper={...endPad(hole,k),axis:pavement}
  state.blocks.push(upper)
  state.rooms.push(box(axis,foot-.576,foot+.576,x-w/2,x+w/2))
  run(state,b,axis,()=>{
    const bank=accessBay(b,0,x,0,ceiling,1,ctx.labels,railing,false,false,true,true)
    bank.stair(mid,k,w,'',rise,0,false,undefined,'openBelow')
    state.main.flights.push({ctx,axis,o:bank.openings[0],from:axis.h,to:pavement.h,divided:w>=2.85})
    for(const s of [-1,1]){
      const edge=x+s*w/2
      b.sweep(porcelain(b),shaft.a,shaft.z,[[edge,0,.53],[edge,1.533,.974],[edge,rise,1.044]],0xfff9f1,1.8288)
      b.box('cement',mid,edge,rise-.083,.097,.166,outerFlight,0x9d9787)
    }
    b.box('cement',head,x,rise/2,w,rise,.047,0x807868)
    b.box('cement',foot,x,(ceiling+rise)/2,w+.108,rise-ceiling,.212,0x8b8a85)
    b.box('strip',foot,x,ceiling-.039,w-.138,.071,.159,0xfff8e6)
    if(cut!==foot){
      // Full headroom above the first run and the half landing, then
      // a deep concrete sill beneath the back rail of the street well.
      const y=rise-.516,u=(cut+foot)/2
      b.box('cement',u,x,y,w,.15,Math.abs(cut-foot),0xb4aca0)
      b.box('cement',cut,x,(y+rise)/2,w,rise-y,.069,0x928d83)
      b.box('column',u,x,y-.132,.354,.128,Math.abs(cut-foot),0x645f5a)
      for(const v of [-.064,.064])b.box('lamp',u,x+v,y-.218,.084,.048,Math.abs(cut-foot)-.233,0xf8f5e6)
    }
    const key=wayfinding(b,'Exit '+title)
    const back=wayfinding(b,'To trains',routes,'',true)
    blade(b,foot-k*.218,x,ceiling,w-.194,k>0?key:back,k>0?back:key)
  })
  run(state,b,pavement,()=>rail(b,{...p,foot:cut},name,twin))
  return hole
}

// EL755 has a limestone base, a stainless entrance portal and a curved,
// projecting glass canopy on five separate cantilevered ribs.
function streetLift(state:Layout,b:Batch){
  const q=liftHole(),d=liftFront,x=liftX,w=liftWidth,z=d-liftDepth,h=4.572
  block(state,q)
  block(state,{...q,axis:pavement})
  installLift(state,b,{axis:roomFrame(x,d,hall.h,PI),code:'EL755',width:w-.242,depth:liftDepth,door:1.299,rise})
  const face=sign(b,true,true)
  for(const upper of [false,true])run(state,b,upper?pavement:hall,()=>{
    const y=upper?h:rise
    for(const k of [-1,1]){
      const edge=x+k*(w/2-.068)
      b.box('steel',d,edge,y/2,.135,y,.151,alloy)
      b.box('steel',z,edge,y/2,.135,y,.151,alloy)
      b.box(upper?'glass':'tile',(z+d)/2,edge,y/2,.087,y,liftDepth-.093,upper?0x70949c:0xdcdad2)
      for(const t of [.404,1.06,2.192,2.984,y-.083])
        b.box('steel',(z+d)/2,edge,t,.148,.083,liftDepth,steel)
      const jamb=x+k*(w/4+.31)
      b.box('steel',d,jamb,1.129,w/2-.62,2.258,.226,alloy)
      b.box('rubber',d+.115,x+k*.658,1.104,.046,2.211,.055,0x404842)
      b.box('column',d+.122,jamb,1.169,.124,.283,.034,ink)
      for(const v of [1.206,1.116])b.box('light',d+.144,jamb,v,.054,.042,.016,0xf7f1e5)
      if(upper){
        b.box('cement',(z+d)/2,edge,.612,.19,1.224,liftDepth+.141,0x969891)
        b.box('steel',(z+d)/2,edge,1.239,.234,.053,liftDepth+.175,steel)
        b.box('rubber',(z+d)/2,edge,2.501,.162,1.053,2.331,ink)
        b.face(face,(z+d)/2,edge+k*.091,2.501,2.241,.982,k*HALF)
      }
    }
    b.box(upper?'glass':'tile',z,x,y/2,w-.113,y,.096,upper?0x799da4:0xe7e7df)
    b.box('steel',d,x,2.614,w-.077,.837,.231,steel)
    if(upper){
      b.box('glass',d,x,3.79,w-.097,1.557,.098,0x78969d)
      b.box('cement',z,x,.612,w,1.224,.171,0x94998f)
      b.box('steel',(d+z)/2,x,h,w+.111,.171,liftDepth+.156,steel)
      b.box('lamp',d+.06,x,2.217,w-.653,.036,.193,0xfff4d3)
      for(let i=0;i<5;i++){
        const a=-1.05+i*.525
        b.rod('steel',b.coord(d,x+a,3.058),b.coord(d+1.668,x+a,3.481),.043,alloy,.112)
        b.rod('steel',b.coord(d+.112,x+a,3.491),b.coord(d+.615,x+a,3.227),.03,alloy)
      }
      for(let i=0;i<14;i++){
        const at=(n:number)=>1.839*n/14
        const curve=(n:number)=>3.145+at(n)*.362-at(n)**2*.089
        const a=at(i),z=at(i+1),lo=curve(i),hi=curve(i+1)
        b.box('glass',d+(a+z)/2,x,(lo+hi)/2,w+.481,.057,Math.hypot(z-a,hi-lo)+.006,0xa9d0ce,0,Math.atan2(hi-lo,z-a))
        for(const k of [-1,1])b.rod('steel',b.coord(d+a,x+k*1.536,lo),b.coord(d+z,x+k*1.536,hi),.026,steel,.074)
      }
      flushPanel(b,face,d,x,2.647,1.765,.736,.123)
    }else{
      b.box('tile',d,x,3.197,w,.412,.156,0xe4e3d8)
      flushPanel(b,wayfinding(b,'Exit Street','','EL755'),d,x,2.562,2.37,.399,.123)
    }
  })
  return q
}

export function sidewalks(state:Layout,b:Batch){
  const museum=state.main.id==='238',doors=museum?museumDoors:plazaDoors
  const cuts=doors.map(p=>streetStair(state,b,p,hall,pavement,ceiling,sign(b,museum),'23'))
  if(museum)cuts.push(streetLift(state,b))
  const r=museum?30.4:28.3
  const q=box(pavement,museum?-68:-84,museum?-14:-22,-r,r)
  skin(state,b,corners(q),pavement.h,cuts,false,1.386)
  for(const k of [-1,1]){
    const curb=museum?(k<0?-5.38:19.43):k*7.526
    state.rooms.push(box(pavement,q.a+2,q.z-2,curb,k*(r-1.965)))
  }
  run(state,b,pavement,()=>frontage(state,b,museum))
}
