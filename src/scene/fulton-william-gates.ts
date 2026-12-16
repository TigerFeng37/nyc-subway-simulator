// The two isolated northern stairs lead to a side bank. In the longer
// southern hall, the gated office passages share the eastern aisle.
import {HALF,PI,type Batch} from './geometry.ts'
import {position,roomFrame,type Axis} from './hub-plan.ts'
import {block,box,room,run,side,strip} from './hub-room.ts'
import {turnstiles,ticketMachine,pickets} from './verdi-gates.ts'
import {booth} from './atlas-stack-gates.ts'
import {across} from './nyc-sign-placement.ts'
import {accessBay} from './union-stairs.ts'
import {controlEntry,gateArrow,plate} from './union-signs.ts'
import {exitModule,lines,panel,top} from './nyc-sign-graphics.ts'
import {porcelain} from './bmt-ceramic.ts'
import {hallHeight as roof,william,loft,type Plan} from './fulton-plan.ts'

const w=william(loft)
const steel=0xacada7,black=0x222628
export const wallEast=5.849,gateNorth=29.447,gateEnd=2.244
export const sideAccess=[-42.184,-29.642] as const
export const john=-50.146
export const r114=55.134

function facing(d:number,x:number,s=1){
  const p=position(w,d,x)
  return roomFrame(p.u,p.v,loft,Math.atan2(w.s,w.c)+s*HALF)
}

function gateSign(b:Batch,street:string,width:number,hours='',entry=true){
  const k=plate(b,'william-'+street+hours,1904,218,panel((p,n)=>{
    exitModule(p,0,20)
    const x=hours?51:n
    lines(p,[street],22,x-24,5.81,top+1.553)
    if(hours)lines(p,[hours,'or exit at William St'],x,n-x-1,3.71,top+.589)
  }))
  across(b,{d:-.315,x:0,floor:0,roof,width,height:.301,clearance:2.269},k,
    entry?controlEntry(b,'23','A C J Z 4 5 via platform',10):undefined)
}

// Paired bows in the original iron railings, with two plain kick rails.
function screen(b:Batch,d:number,l:number,r:number,h=roof){
  const n=Math.max(1,Math.ceil((r-l)/.157)),pitch=(r-l)/n
  const rod=(x:number,y:number,u:number,z:number,t=.015)=>
    b.rod('column',b.coord(d,x,y),b.coord(d,u,z),t,black)
  for(let j=0;j<=n;j++){
    const x=l+j*pitch
    rod(x,.056,x,h-.043,j%7===0||j===n?.026:.013)
    if(j%2!==0||j+2>n)continue
    rod(x,.924,x+pitch,.738)
    rod(x+pitch,.738,x+2*pitch,.924)
    rod(x,1.841,x+pitch,2.055)
    rod(x+pitch,2.055,x+2*pitch,1.841)
  }
  for(const y of [.07,1.032,1.813,2.161,h-.049])b.box('column',d,(r+l)/2,y,r-l,.065,.067,black)
}

function glassDoors(b:Batch,d:number,x:number){
  for(const k of [-1,1]){
    const u=x+k*.536
    b.box('glass',d,u,1.123,1.071,2.208,.054,0x9c9e92)
    for(const s of [-1,1]){
      b.box('steel',d,u+s*.497,1.135,.073,2.27,.092,0xb4ab95)
      b.box('steel',d,u,1.134+s*1.083,1.073,.089,.088,0xb4ab95)
    }
    b.box('steel',d-.048,u,1.035,1.077,.092,.124,steel)
  }
  b.box('paint',d,x,2.301,2.183,.107,.137,0xaea898)
}

function flight(b:Batch,d:number,x:number,n:number){
  for(let i=0;i<n;i++){
    const u=d+.293*i,h=.168*(i+1)
    b.box('base',u,x,h/2,1.938,h,.294,0x9b9286)
    b.box('steel',u-.11,x,h,1.943,.019,.066,0x4d5050)
    if(!i)b.box('paint',u-.029,x,h+.004,1.93,.012,.056,0xedb727)
  }
  for(const s of [-1,1]){
    const edge=x+s*1.036
    b.box(porcelain(b),d+n*.146-.133,edge,roof/2,.123,roof,.294*n,0xe7e3d6)
    b.rod('steel',b.coord(d-.167,edge-s*.121,.969),b.coord(d+.275*n,edge-s*.121,.903+.163*n),.031,steel)
  }
}

function unpaid(state:Plan,b:Batch,axis:Axis,a:number,z:number,l:number,r:number,
  cuts:{side:number;door:[number,number]}[]=[]){
  const q=box(axis,a,z,l,r)
  room(state,b,q,roof,[],[],.693)
  block(state,q)
  for(const k of [-1,1,2])side(state,b,q,k,roof,cuts.filter(c=>c.side===k).map(c=>c.door),0)
  run(state,b,axis,()=>{
    for(const s of [-1,1])strip(b,a,z,(l+r)/2+s*(r-l)*.256,roof)
  })
}

function northGates(state:Plan,b:Batch){
  const axis=facing(r114,gateEnd),span=3.835
  unpaid(state,b,axis,0,8.369,-span,span)
  run(state,b,axis,()=>{
    turnstiles(b,.409,1,4)
    gateSign(b,'William Street & Fulton Street',3.539)
    for(const k of [-1,1]){
      screen(b,.411,k>0?1.669:-span,k>0?span:-1.669)
      flight(b,4.547,k*2.631,13)
    }
    glassDoors(b,3.883,-2.629)
    across(b,{d:3.638,x:-2.629,floor:0,roof,width:2.298,height:.288},
      gateArrow(b,'Fulton St',0,false,'',['or exit at William St']),undefined)
    ticketMachine(b,8.052,.774,1)
    b.box('lamp',8.231,2.616,2.784,1.936,.881,.089,0xfff8dd)
  })
}

function eastStreet(state:Plan,b:Batch){
  const [a,z]=sideAccess,edge=2.743,mid=(edge+wallEast)/2
  const aperture=facing((a+z)/2,wallEast)
  unpaid(state,b,aperture,0,6.483,-3.412,3.412)
  run(state,b,aperture,()=>{
    flight(b,2.596,.722,13)
    b.box('lamp',6.406,.742,2.817,1.954,.887,.119,0xfffee2)
    screen(b,.037,-3.403,-1.618)
  })
  const group=box(w,a,z,edge,wallEast)
  block(state,group)
  run(state,b,facing((a+z)/2,edge),()=>screen(b,0,-(z-a)/2,(z-a)/2))
  for(const k of [-1,1]){
    const d=k>0?a:z
    const p=position(w,d,mid)
    const axis=roomFrame(p.u,p.v,loft,Math.atan2(w.s,w.c)+(k>0?0:PI))
    run(state,b,axis,()=>{
      turnstiles(b,.517,1,2)
      screen(b,.524,-1.552,-.884)
      screen(b,.524,.884,1.552)
      gateSign(b,'only • William St',2.649,'',false)
    })
  }
}

function johnStreet(state:Plan,b:Batch){
  const edge=2.392,center=(edge+wallEast)/2
  const p=position(w,john,center)
  const toward=roomFrame(p.u,p.v,loft,Math.atan2(w.s,w.c)+PI)
  block(state,box(w,-74.739,john,edge,wallEast))
  run(state,b,toward,()=>{
    turnstiles(b,.845,1,4)
    gateSign(b,'John St',3.353,'Open Mon–Fri 6am–6pm')
    // The part-time bank is closed in the documented evening view.
    screen(b,-.199,-1.717,1.717,2.244)
    glassDoors(b,19.414,0)
  })
  const long=facing((john-74.739)/2,edge)
  run(state,b,long,()=>screen(b,0,(-74.739-john)/2,(74.739+john)/2))
  const office=facing(-72.513,wallEast)
  unpaid(state,b,office,0,12.907,-1.656,1.656)
  run(state,b,office,()=>{
    flight(b,1.871,0,4)
    b.box('base',7.907,0,.336,3.31,.672,9.991,0x8c897b)
    glassDoors(b,9.665,0)
    b.box('lamp',12.642,0,1.667,1.983,1.835,.085,0xfff9dc)
  })
}

function fultonStreet(state:Plan,b:Batch){
  const ctx=state.lines.get('229')!.ctx[0]
  const end=gateNorth+7.205
  unpaid(state,b,w,gateNorth,end,-6.222,wallEast)
  run(state,b,w,()=>{
    // Flight, booth and street elevator opposite the transfer passage.
    for(const k of [-1,1]){
      turnstiles(b,gateNorth+.526,1,k>0?4:3,k>0?2.838:-1.758)
      flight(b,gateNorth+3.343,k*4.315,13)
      strip(b,gateNorth+.193,end,k*1.772,roof)
    }
    pickets(b,gateNorth+.519,-6.222,-3.042,0,roof)
    pickets(b,gateNorth+.519,4.506,wallEast,0,roof)
    screen(b,gateNorth+.523,-.464,1.126)
    b.box('paint',gateNorth+.453,.333,.999,1.328,.066,.102,0xebc735)
    across(b,{d:gateNorth-.226,x:0,floor:0,roof,width:3.717,height:.398},
      gateArrow(b,'Fulton St & William St',0,true),controlEntry(b,'23AC','',12))
    const bank=accessBay(b,end-1.344,-1.825,0,roof,1,ctx.labels,steel,false,false,false,true)
    bank.elevator(0,1,'EL723',0,2.325,2.449,'William St & Fulton St')
  })
  run(state,b,facing(gateNorth+4.56,1.395),()=>booth({...ctx,b},0,0,1,0,'N098'))
}

export function williamGates(state:Plan,b:Batch){
  northGates(state,b)
  fultonStreet(state,b)
  eastStreet(state,b)
  johnStreet(state,b)
}
