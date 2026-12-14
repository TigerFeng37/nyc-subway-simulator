// The 2022 MTA control-area plan. There is one shared fare hall, with
// separate turnstile runs beside each bridge mouth and the agent booth.
import type {BayContext} from './nyc-bay.ts'
import {axis,type Axis} from './outdoor-frame.ts'
import {plazaLayout} from './outdoor-plaza-access.ts'
import {center} from './outdoor-members.ts'
import {gateLine} from './outdoor-vestibule.ts'
import {controlEntry,gateArrow,crewDoor} from './union-signs.ts'
import {HALF} from './geometry.ts'

const paint=0x395b56,base=0x474c49,steel=0x9f9e96,sill=0x85827b,cream=0xd8d4c7
function control(a:Axis,w:number,n:number,south:boolean){
  const name=south?'Queens Plaza South':'Queens Plaza North'
  const guide=south?'27 St':'Crescent St'
  gateLine(a,0,0,w,n,controlEntry(a.b,'NW7'),gateArrow(a.b,name,0,true,'',[guide,undefined]))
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

export function plazaGates(ctx:BayContext){
  const {b}=ctx,{h,point}=plazaLayout(ctx)
  const along=(u:number,v:number,k=1)=>axis(b,point(u,v,h),point(u+k,v,h))
  const out=(u:number,v:number,k=1)=>axis(b,point(u,v,h),point(u,v+k,h))
  // The paid aisle along the north side of the booth stays clear between
  // both sets of PL flights. The bridge doors remain beyond the gates.
  control(along(22.775,-4.186),3.543,3,true)
  control(along(31.467,4.136,-1),3.649,3,true)
  control(along(34.196,-3.643,-1),2.457,2,false)
  control(out(43.995,-3.35,-1),2.571,2,false)
  grate(along(9.884,1.268),0,12.83)
  grate(along(22.716,1.268),0,4.144)
  grate(along(30.013,1.268),0,1.462)
  grate(out(31.437,1.236),0,1.126)
  grate(along(22.767,-2.431),0,11.445)
  grate(out(34.197,-4.831,-1),0,1.167)
  grate(along(34.166,-3.374),0,8.598)
  grate(along(45.223,-3.374),0,1.226)
  grate(out(46.392,-3.371,-1),0,2.567)
  office(ctx,-3.72,4.202,-5.89,-1.372,1)
  office(ctx,-3.72,9.89,1.272,5.89,-1)
  office(ctx,38.082,50.859,2.192,5.89,-1)
  office(ctx,46.412,66.108,-5.89,-2.584,1)
  office(ctx,50.865,66.108,1.516,5.89,-1)
  // Stripe, recessed counter and display apertures of the steel ticket
  // machines beside the south route, outside the paid passage.
  const south=along(14.607,5.567),{box}=south
  for(let j=0;j<3;j++){
    const u=3.179+1.136*j
    box('steel',u,0,1.051,1.008,2.112,1.064,steel)
    box('paint',u,.517,1.105,.059,1.521,.913,0x214881)
    box('paint',u,.546,1.731,.047,.182,.885,0xf4b623)
    box('paint',u-.119,.578,1.338,.052,.482,.537,base)
    box('strip',u-.119,.606,1.362,.028,.356,.417,0x7eaece)
    box('steel',u,.652,.717,.263,.113,.674,sill)
    box('paint',u+.247,.599,1.187,.107,.137,.19,0x252527)
  }
}
