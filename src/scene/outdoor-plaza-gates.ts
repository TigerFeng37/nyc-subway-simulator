// The 2022 MTA control-area plan. There is one shared fare hall, with
// separate turnstile runs beside each bridge mouth and the agent booth.
import type {BayContext} from './nyc-bay.ts'
import {axis,type Axis} from './outdoor-frame.ts'
import {registerLevel} from './atlas-levels.ts'
import {accessibility} from './nyc-sign-graphics.ts'
import {lowerDrop,plazaLayout} from './outdoor-plaza-access.ts'
import {center} from './outdoor-members.ts'
import {gateLine} from './outdoor-vestibule.ts'
import {controlEntry,gateArrow,crewDoor,plate,label} from './union-signs.ts'
import {HALF} from './geometry.ts'

const paint=0x395b56,base=0x474c49,steel=0x9f9e96,sill=0x85827b,cream=0xd8d4c7
function control(a:Axis,w:number,n:number,south:boolean){
  const name=south?'Queens Plaza South':'Queens Plaza North'
  const guide=south?'27 St':'Crescent St'
  gateLine(a,0,0,w,n,controlEntry(a.b,'NW7'),gateArrow(a.b,name,0,true,'',[guide,undefined]),2.237)
}

function grate(a:Axis,u:number,z:number){
  const {box}=a,m=center(u,z),run=z-u
  for(const t of [.146,1.149,2.219])box('paint',m,0,t,.074,.068,run,paint)
  const n=Math.ceil(run/.126)
  for(let j=0;j<=n;j++){
    const r=j%12&&j!==n?.034:.078
    box('paint',u+j*run/n,0,1.152,r,2.287,r,paint)
  }
}

// Closed office bays flank the western PL8 landing and the new machine
// room east of the PL1/2 stair. Their long faces line the public passage.
function office(ctx:BayContext,u:number,v:number,l:number,r:number,s:number){
  const {b,north}=ctx,{at,x,h}=plazaLayout(ctx)
  const d=at(center(u,v)),j=x(center(l,r)),length=v-u,w=r-l
  b.box('paint',d,j,h+1.328,w,2.691,length,cream)
  const a=x(s>0?r:l),k=s*north
  b.box('base',d,a,h+.12,.097,.229,length,base)
  b.box('steel',d,a,h+2.36,.085,.082,length,steel)
  const n=Math.max(1,Math.round(length/8))
  for(let i=0;i<n;i++){
    const d=at(u+(i+.5)*length/n)
    b.box('paint',d,a+k*.042,h+1.06,.144,2.143,1.067,base)
    b.box('paint',d,a+k*.126,h+1.013,.096,2.063,.954,paint)
    b.box('steel',d,a+k*.193,h+.111,.061,.217,.927,steel)
    b.box('steel',d+.348,a+k*.219,h+1.011,.131,.057,.129,sill)
    b.face(crewDoor(b),d,a+k*.184,h+1.657,.306,.108,k*HALF)
    b.box('paint',d-.841,a+k*.076,h+1.22,.176,.243,.195,base)
    b.box('strip',d-.841,a+k*.165,h+1.259,.031,.039,.089,0x8dbc92)
  }
}

// The two wide paths are directly beside the tripods. Leave both
// leaves parked against the flanking rails for a continuous walk.
function passage(a:Axis,south:boolean){
  const {box,b,sign}=a
  const icon=plate(b,'outdoor-qbp-accessible',178,178,p=>accessibility(p,89,89,86))
  const screen=plate(b,'outdoor-qbp-reader',203,274,(p,w,h)=>{
    p.fillStyle='#0c1721';p.fillRect(0,0,w,h)
    label(p,'OMNY',102,48,45,185,'white','center')
    for(let i=0;i<4;i++){
      p.strokeStyle='#7ad6fa';p.lineWidth=5
      p.beginPath();p.arc(69,141,26+i*15,-.8,.8);p.stroke()
    }
    label(p,'Tap here',102,231,39,181,'white','center')
  })
  for(const k of [-1,1]){
    box('steel',0,k*.739,.572,.237,1.113,1.045,steel)
    box('base',0,k*.739,.117,.269,.235,1.086,base)
    box('paint',0,k*.739,1.144,.253,.107,1.077,base)
    box('paint',0,k*.583,.623,.038,.991,.942,paint)
    box('rubber',.395*k,k*.738,1.237,.193,.283,.15,0x212329)
    box('strip',.459*k,k*.738,1.074,.179,.057,.148,0x52de79)
    sign(screen,.486*k,k*.738,1.248,.163,.221,k)
    for(const dir of [-1,1])sign(icon,dir*.535,k*.739,.754,.196,.196,dir)
    box('paint',0,k*.908,1.201,.061,2.414,.111,paint)
  }
  box('rubber',0,0,2.324,1.862,.392,.091,0x181919)
  sign(gateArrow(b,south?'Queens Plaza South':'Queens Plaza North',0,true),-.056,0,2.324,1.814,.321,-1)
  sign(controlEntry(b,'NW7'),.056,0,2.324,1.814,.321,1)
}
function restrooms(a:Axis){
  const {b,box,sign}=a
  for(const k of [-1,1]){
    const x=k*.855,name=k===1?'Women':'Men'
    const signboard=plate(b,'outdoor-qbp-restroom-'+name,572,189,(p,w,h)=>{
      p.fillStyle='#0e2021';p.fillRect(0,0,w,h)
      label(p,name,w/2,h/2,120,w-34,'white','center')
    })
    box('steel',0,x,1.103,1.184,2.206,.155,steel)
    box('paint',.093,x,1.07,1.088,2.139,.074,paint)
    box('steel',.136,x,.161,1.047,.23,.024,steel)
    box('steel',.161,x+.361,1.063,.175,.051,.078,sill)
    sign(signboard,.147,x,1.656,.591,.196,1)
    box('lamp',.212,x,2.314,.956,.045,.11,0xfff4df)
  }
}

export function plazaGates(ctx:BayContext){
  const {b}=ctx,{h,point,rect}=plazaLayout(ctx)
  const along=(u:number,v:number,k=1)=>axis(b,point(u,v,h),point(u+k,v,h))
  const out=(u:number,v:number,k=1)=>axis(b,point(u,v,h),point(u,v+k,h))
  // The paid aisle along the north side of the booth stays clear between
  // both sets of PL flights. The bridge doors remain beyond the gates.
  control(along(22.775,-4.186),3.543,4,false)
  control(along(31.467,4.136,-1),3.649,4,true)
  control(along(34.196,-3.643,-1),2.457,2,false)
  control(out(43.057,-3.35,-1),2.749,3,false)
  passage(out(45.355,-3.35,-1),false)
  passage(out(24.429,1.268),true)
  grate(along(9.884,1.268),0,13.652)
  grate(along(25.316,1.268),0,1.544)
  grate(along(30.013,1.268),0,1.462)
  grate(out(31.437,1.236),0,1.126)
  grate(along(22.767,-2.431),0,11.445)
  grate(along(34.166,-3.374),0,7.504)
  grate(along(46.217,-3.374),0,.204)
  grate(out(46.392,-3.371,-1),0,2.567)
  office(ctx,-3.72,4.202,-5.89,-1.372,1)
  office(ctx,-3.72,9.89,1.272,5.89,-1)
  office(ctx,38.082,50.859,2.192,5.89,-1)
  office(ctx,46.412,66.108,-5.89,-2.584,1)
  office(ctx,50.865,66.108,1.516,5.89,-1)
  restrooms(along(4.237,-3.674))
  registerLevel(ctx,-lowerDrop,[
    rect(4.827,9.315,-5.541,-1.518),
    rect(23.993,24.864,.811,2.246),rect(10.331,30.419,2.161,5.535),
    rect(44.933,45.767,-4.237,-2.078),rect(35.224,45.944,-5.363,-3.995),
    rect(23.841,35.488,-5.492,-5.298),rect(23.844,33.192,-5.505,-2.915)
  ],[rect(18.485,19.689,4.817,5.958)])
  const {box,sign}=out(19.064,5.549,-1)
  const vendor=plate(b,'outdoor-qbp-OMNY',487,161,(p,w,h)=>{
    p.fillStyle='#091214';p.fillRect(0,0,w,h)
    label(p,'OMNY',w/2,h/2,115,423,'white','center')
  })
  box('steel',0,0,1.086,1.099,2.177,.801,steel)
  box('paint',.408,0,1.26,1.04,1.754,.094,0x242724)
  sign(vendor,.47,0,1.929,.969,.316,1)
  box('strip',.464,-.145,1.316,.432,.659,.048,0x246781)
  box('steel',.516,0,.735,.676,.095,.233,sill)
  box('rubber',.504,.271,1.195,.19,.137,.107,base)
}
