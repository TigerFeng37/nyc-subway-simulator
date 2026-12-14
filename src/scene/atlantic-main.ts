// The mezzanines are discontinuous on the B/Q. From Pacific Street a
// passenger can walk to the IRT local directly over the short ramp, or
// descend the broad stair for the express trains and the LIRR corridor.
import {HALF,type Batch} from './geometry.ts'
import {avenue,roomFrame,street} from './hub-plan.ts'
import {at,blade,box,line,run,strip,type XY} from './hub-room.ts'
import {wayfinding} from './union-stairs.ts'
import {gateArrow} from './union-signs.ts'
import {controlStair,brightonAxis,fourthAxis,lower,overhead,pacific,westOpening,westWall,type Plan} from './atlantic-plan.ts'
import {connector,fare,hall,ladder,pier,ramp,wave} from './atlantic-halls.ts'
import {cityStudy} from './atlantic-inlays.ts'
import {crewDoor} from './union-signs.ts'

const west=-39.731,east=-23.718
export const linkV:[number,number]=[-6.63,3.826],linkD:[number,number]=[12.32,22.776]
export const underEnd=22.917
const beam=0x474744,lintel=0x93887b
const diagonal=(angle:number)=>roomFrame(-122.81,-34.33,pacific,angle)
const transverse=diagonal((54.74+90)*Math.PI/180)

export function fourthHall(state:Plan,b:Batch){
  const axis=fourthAxis(pacific),y=overhead(pacific)
  const a=18.125,z=88,x=12.102,w=6.401
  hall(state,b,{...box(axis,a,z,-x,x),id:'R31',doors:[[-2,-w,w],[2,-w,w]]},[-10.176,-3.062,3.062,10.176])
  fare(state,b,'R31',transverse,0,-a,-1,w*2,'Pacific St & 4 Av',8,'EL301')
  run(state,b,axis,()=>{
    for(let d=21.328;d<z;d+=4.572){
      for(const u of [-3.992,3.992])pier(state,b,axis,d,u,.443)
      b.box('column',d,0,y-.079,2*x,.148,.093,0x71746d)
      b.box('steel',d,0,y-.153,2*x,.032,.211,0x82817b)
    }
    for(const d of [24.641,40.472,59.871,82.341]){
      const north=wayfinding(b,'Atlantic Av • LIRR','2345BQ')
      const south=d<41?gateArrow(b,'Pacific St & 4 Av',0,true):wayfinding(b,'4 Avenue Local & Express','DNR')
      blade(b,d,0,y,3.616,north,south)
    }
  })
  const points:[XY,XY,XY,XY]=[at(axis,z,-w),at(axis,z,w),[west,4.821],[west,17.623]]
  connector(state,b,points,pacific,['Atlantic Av • LIRR','2345BQ'],['4 Avenue','DNR'])
}

function lantern(state:Plan,b:Batch){
  // The Flemish Renaissance control house no longer accepts entries.
  // Its high clearstory brings daylight into the transfer stairwell.
  const axis=avenue(pacific),h=overhead(pacific),crown=9.414
  const a=6.777,z=14.319,l=-35.517,r=-24.739
  const boxTop=box(axis,a,z,l,r)
  run(state,b,axis,()=>{
    for(const k of [-1,1]){
      const x=k<0?l:r,d=k<0?a:z
      b.box('cement',(z+a)/2,x,(crown+h)/2,.157,crown-h,z-a,0xd9bf9b)
      b.box('cement',d,(l+r)/2,(crown+h)/2,r-l,crown-h,.157,0xd6bb99)
      for(const height of [h+.139,h+.533,crown-.339,crown-.126]){
        b.box('column',(z+a)/2,x,height,.227,.139,z-a,lintel)
        b.box('column',d,(l+r)/2,height,r-l,.139,.227,lintel)
      }
      for(let i=0;i<4;i++){
        const along=l+(i+.5)*(r-l)/4
        b.box('column',d-k*.114,along,crown-1.447,1.419,1.592,.084,beam)
        b.box('lamp',d-k*.175,along,crown-1.447,1.242,1.394,.041,0xd5ebff)
        b.box('column',d-k*.227,along,crown-1.456,.072,1.48,.044,beam)
      }
    }
    b.box('lamp',(a+z)/2,(l+r)/2,crown,r-l,.104,z-a,0xd9f2ff)
    for(let d=a;d<z;d+=.718)b.box('column',d,(l+r)/2,crown-.105,r-l,.174,.116,beam)
    for(let x=l;x<r;x+=1.189)b.box('column',(a+z)/2,x,crown-.085,.106,.151,z-a,beam)
    // Original suspended keel and open rib study beneath the glass.
    // The curved frame casts narrow silhouettes against the lightwell.
    const keel=(i:number,k:number,top=1)=>{
      const t=i/16,w=Math.sin(Math.PI*t)
      return b.coord((a+z)/2+k*top*1.356*w,l+1.137+(r-l-2.274)*t,6.368+.483*top*w+.841*(1-w))
    }
    for(let i=0;i<=16;i++){
      for(const k of [-1,1]){
        if(i)b.rod('column',keel(i-1,k),keel(i,k),.065,0x28373b)
        if(i&&i<16)b.rod('steel',keel(i,k),keel(i,k,0),.036,0x526266)
        if(i===3||i===13){
          const p=keel(i,k)
          b.rod('steel',p,p.clone().setY(state.frame(axis,0).y+crown-.145),.021,0x6e746e)
        }
      }
      if(i)b.rod('column',keel(i-1,0,0),keel(i,0,0),.082,0x414545)
    }
    b.face('reflection',(a+z)/2,-36.307,.032,3.714,z-a,0,0xb0daff,-HALF)
  })
  return boxTop
}

export function mainHall(state:Plan,b:Batch){
  const low=avenue(lower),x=street(lower),high=avenue(pacific)
  const turn=ladder(state,b,'235',x,controlStair,-10.23,-1,5.366,pacific)
  const upperWindow=lantern(state,b)
  hall(state,b,{id:'235',...box(high,.316,21.376,west,east),
    doors:[[-1,4.821,17.623],[1,...westOpening]]},[-37.716,-23.994],[turn.high],[upperWindow])
  const lo=westOpening[0],hi=westOpening[1]
  ramp(state,b,street(pacific),east,westWall,-(lo+hi)/2,hi-lo,0,3.61,true)
  run(state,b,street(pacific),()=>{
    const y=overhead(pacific)
    for(const v of [2.38,18.899])strip(b,west+.135,east-.146,-v,y-.187)
    blade(b,-35.969,-10.23,y,3.819,wayfinding(b,'Manhattan & Brighton Line','2345BQ','',true),
      wayfinding(b,'4 Avenue','DNR'))
  })
  run(state,b,street(0),()=>{
    blade(b,westWall+.307,-10.165,3.61,3.019,
      wayfinding(b,'Brooklyn','23'),wayfinding(b,'Pacific St & 4 Av','DNR'))
  })
  hall(state,b,{id:'235',...box(low,-26.079,40.031,-34.93,underEnd),
    doors:[[1,...linkV],[1,15.16,26.718]]},[-33.527,-20.636,-8.671,3.117,9.59,18.284],[],[turn.low])
  fare(state,b,'235',low,20.939,underEnd,-1,11.558,'Atlantic Terminal • LIRR',6,undefined,true)
  const h=overhead(lower)
  // The plan sections are stair pockets branching off a central passage,
  // with the business and equipment rooms occupying the space between.
  for(const [l,r,a,z] of [[-34.897,-19.416,-26.026,1.169],[-34.897,-19.416,19.383,39.988],
    [-18.97,-2.965,-26.026,-15.307],[3.488,18.809,28.124,39.988]]){
    state.blocks.push(box(low,a,z,l,r))
    const points:XY[]=[[l,a],[l,z],[r,z],[r,a]]
    for(let i=0;i<4;i++)wave(state,b,points[i],points[(i+1)%4],lower,h)
    run(state,b,low,()=>{
      const u=(l+r)*.5,d=a<0?z:a,k=a<0?1:-1
      b.box('steel',d,u,1.116,1.479,2.232,.132,0x404541)
      b.box('paint',d+k*.077,u,1.068,1.296,2.136,.073,0x929993)
      b.face(crewDoor(b),d+k*.118,u,1.544,.305,.108,k<0?0:Math.PI)
      b.box('chrome',d+k*.126,u+.488,.92,.163,.056,.038,0x989e98)
    })
  }
  run(state,b,low,()=>{
    for(const u of [-18.164,-6.605,6.617,19.996]){
      for(let d=-23.42;d<38;d+=6.096){
        if(d> -6.5&&d<17.5)continue
        pier(state,b,low,d,u,.482)
      }
    }
    for(const u of [-16.356,4.816,18.877]){
      blade(b,6.703,u,h,2.716,wayfinding(b,'Exit Hanson Pl & Flatbush Av'),
        wayfinding(b,'Barclays Center','BQ'))
    }
  })
  run(state,b,x,()=>{
    const eastward=wayfinding(b,'Brighton Line • LIRR','BQ')
    const westward=wayfinding(b,'4 Avenue','DNR')
    for(const u of [-21.56,-8.23,8.073])blade(b,u,-15.814,h,3.518,eastward,westward)
    blade(b,18.662,1.794,h,3.264,eastward,wayfinding(b,'4 Avenue & IRT','2345DNR'))
  })
  // The opening where the LIRR concourse meets the Manhattan-bound
  // IRT platform is at platform height, independent of this lower bank.
  state.rooms.push(box(avenue(0),39.749,53.091,14.27,15.796))
}

export function railroad(state:Plan,b:Batch){
  const q=brightonAxis(lower)
  const points:[XY,XY,XY,XY]=[[underEnd,linkV[1]],[underEnd,linkV[0]],at(q,linkD[0],-6.55),at(q,linkD[1],-6.55)]
  const bridge=connector(state,b,points,lower,['Brighton Line','BQ'],['4 Avenue & IRT','2345DNR'])
  line(state,b,points[0],points[3],lower,len=>{
    for(let i=0;i<4;i++){
      const d=len*(i+1)/5
      b.box('steel',d,.071,1.594,.116,1.397,2.207,0x414441)
      b.box('lamp',d,.147,1.594,.061,1.31,2.124,0xfffce4)
      b.face(cityStudy(b,i),d,.183,1.596,2.071,1.267,HALF)
    }
  })
  return bridge
}
