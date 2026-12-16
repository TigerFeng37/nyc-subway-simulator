// East 180 Street exit below the south end of the old viaduct. Exposed
// riveted arch bents pass from grade to the shallow transfer hall above.
import {SphereGeometry} from 'three'
import {type Batch,HALF} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,run,strip} from './hub-room.ts'
import {across} from './nyc-sign-placement.ts'
import {entranceFace,exitSign,gateArrow,plate,towardTransfer} from './union-signs.ts'
import {ceramic} from './irt-surfaces.ts'
import {inlay} from './bronx-180-mosaic.ts'
import {climb,estate,hall,iron,rear} from './bronx-180-plan.ts'
import {branch,half,mouth} from './bronx-180-hall.ts'

const green=0x93a95f,edge=0x758d52,bottom=-29.364,head=-25.256
const end=-half-2.22,rise=hall-rear.h,roof=5.334
const globe=new SphereGeometry(.5,14,8)

function bent(b:Batch,d:number,outer=false){
  const h=2.821,w=mouth-.31,rad=1.094
  for(const k of [-1,1]){
    const x=branch+k*(mouth-.15)
    b.box('column',d,x,roof/2,.303,roof,.147,green)
    for(const s of [-1,1]){
      b.box('column',d+s*.104,x,roof/2,.354,roof,.066,green)
      for(let j=0;j<23;j++)b.rivet(d+s*.14,x+.079*k,.201+j*.223,edge,s*HALF,.022,.021)
    }
    const cx=branch+k*(w-rad)
    for(const s of [-1,1]){
      b.ribbon('column',green,15,(t,f)=>[
        b.coord(d+s*.074,cx+k*rad*Math.cos(t*HALF),f?h+.229:h-rad+rad*Math.sin(t*HALF)),t,f])
      for(let j=1;j<8;j++){
        const a=HALF*j/8
        b.rivet(d+s*.106,cx+k*(rad+.082)*Math.cos(a),h-rad+(rad+.082)*Math.sin(a),edge,s*HALF)
      }
    }
    b.ribbon('column',edge,16,(t,f)=>[
      b.coord(d+(f-.5)*.324,cx+k*rad*Math.cos(t*HALF),h-rad+rad*Math.sin(t*HALF)),t,f])
    b.box('column',d,x-k*.221,3.216,.451,.461,.235,green)
    b.box('column',d,x-k*.247,4.896,.528,.466,.205,green)
    b.rod('column',b.coord(d,x-k*.124,3.168),b.coord(d,branch,outer?4.899:4.076),.078,green,.144)
    if(!outer)b.rod('column',b.coord(d,x-k*.124,4.911),b.coord(d,branch,4.076),.078,green,.144)
    if(outer){
      b.pole('column',d-.167,x,3.143,.045,.554,edge)
      b.place(globe,'lamp',d-.177,x,3.513,.481,.481,.481,0xfff1d1)
      b.place(globe,'paint',d-.177,x,3.613,.497,.341,.497,0x147740)
      b.pole('steel',d-.177,x,3.549,.253,.031,0xd4d0bc)
      b.pole('paint',d-.177,x,3.793,.058,.086,0x195b32)
    }
  }
  for(const y of [h+.147,roof-.286]){
    b.box('column',d,branch,y,w*2,.321,.164,green)
    for(const k of [-1,1]){
      b.box('column',d,branch,y+.141*k,2*w,.053,.276,edge)
      for(let j=-9;j<=9;j++)b.rivet(d+k*.094,branch+j*.191,y,edge,k*HALF)
    }
  }
  const crest=outer?4.886:4.076
  if(outer)b.box('column',d,branch,4.068,.171,1.863,.174,green)
  b.box('column',d,branch,crest,.713,.508,.204,green)
  for(const k of [-1,1])for(let i=-2;i<=2;i++)for(let j=-1;j<=1;j++)
    b.rivet(d+k*.107,branch+i*.128,crest+j*.157,edge,k*HALF)
}

function grilles(b:Batch,d:number,x:number){
  b.box('rubber',d,x,1.539,.106,3.079,2.798,0x23282a)
  for(let i=0;i<=20;i++)b.box('column',d-1.375+.1375*i,x,1.566,.261,3.137,.027,0x303b35)
  for(const y of [.13,1.401,2.784])b.box('column',d,x,y,.269,.065,2.827,0x353f39)
}

export function south(state:Layout,b:Batch){
  const l=branch-mouth,r=branch+mouth
  state.rooms.push(box(estate,head,end+.443,l,r),box(rear,-55.97,bottom,l,r))
  run(state,b,estate,()=>{
    b.sweep(ceramic(b,'granite'),head,end,[[l,0,.83],[r,0]],0xc7c0ad,1.82)
    b.box('cement',(head+end)/2,branch,-rise/2-.05,2*mouth,rise+.068,end-head,0xa79f8e)
    for(const x of [l,r]){
      b.sweep(ceramic(b,'subway'),head,end,[[x,0,.68],[x,1.8,1.1],[x,roof-rise]],0xe7ebe1,1.221)
      b.box('base',(head+end)/2,x,.08,.095,.167,end-head,0x7c776c)
    }
    for(const k of [-1,1])strip(b,head,end,branch+k*.994,roof-rise-.188)
    across(b,{d:-16.502,x:branch,width:2.839,height:.435,floor:0,roof:roof-rise},
      towardTransfer(b,'All trains','25'),exitSign(b,'E 180 St & Boston Rd'))
    across(b,{d:-24.448,x:branch,width:2.649,height:.361,floor:0,roof:roof-rise},
      towardTransfer(b,'All trains','25'),gateArrow(b,'E 180 St & Bronx Zoo',0,false))
  })
  run(state,b,rear,()=>{
    climb(state,b,rear,bottom,head,branch,4.273,rise,13,true)
    b.sweep('cement',-56.31,bottom,[[l,0,.84],[branch,0,1.067],[r,0,.84]],0xc5baa6,2.149)
    b.box('cement',(-56.31+bottom)/2,branch,-.179,mouth*2,.342,bottom+56.31,0xaba390)
    b.sweep(ceramic(b,'subway'),-50.689,head,[[l,0,.76],[l,2.36,1.08],[l,roof,.8]],0xeeeadd,1.219)
    b.box('base',(-50.689+head)/2,l,.101,.084,.206,head+50.689,0x938e83)
    // Barred side lights, raised to follow the street flight.
    let last=-50.647
    for(const d of [-45.961,-42.571,-39.181,-35.791,-32.401,-29.011,-26.899,head+.38]){
      const h=1.06+rise*Math.max(0,(d-bottom)/(head-bottom))
      b.box('base',(last+d-.38)/2,r,roof/2,.335,roof,d-.38-last,0xe4dcc5)
      if(d>=head)break
      b.box('base',d,r,h/2,.335,h,.76,0xe0d6be)
      b.box('base',d,r,(h+roof+1.742)/2,.335,roof-h-1.742,.76,0xe0d6be)
      b.box('glass',d,r,h+.871,.034,1.747,.76,0xadc2cd)
      for(const j of [-1,0,1])b.box('column',d+.196*j,r-.076,h+.87,.031,1.752,.03,0x242f2b)
      last=d+.38
    }
    for(const x of [l+.082,r-.182])grilles(b,-48.243,x)
    for(let i=0;i<3;i++){
      const d=-44.595+i*4.384
      inlay(b,i+12,d,l+.134,.435,1.27,2.09,1)
      for(const s of [-1,1])b.box('column',d+s*.66,l+.147,1.471,.047,2.157,.04,edge)
    }
    for(let j=0;j<59;j++){
      const d=-50.408+j*.744
      b.box('column',d,branch,roof-.102,4.273,.197,.133,iron)
      if(j%2===1&&d<head)b.box('lamp',d,branch,roof-.217,2.198,.054,.133,0xfff1cb)
      if(j%2===0&&d<head)for(let k=-5;k<=5;k++)b.rivet(d-.081,branch+k*.356,roof-.114,edge,HALF)
    }
    for(const d of [-50.514,-40.518,-32.626])bent(b,d,d< -50)
    across(b,{d:-50.796,x:branch,width:2.613,height:.463,floor:0,roof:2.846,clearance:2.293},
      plate(b,'east-180-south',1344,218,entranceFace('E 180 St Station|at Morris Park Av','25')),exitSign(b,'E 180 St'))
    across(b,{d:-32.387,x:branch,width:2.265,height:.386,floor:0,roof:2.821,clearance:2.313},
      towardTransfer(b,'All trains','25'),gateArrow(b,'E 180 St & Bronx Zoo',0,false))
  })
  return [{axis:rear,a:-49.98,z:-30.106,lanes:[branch-.747,branch+.747],spacing:24}]
}
