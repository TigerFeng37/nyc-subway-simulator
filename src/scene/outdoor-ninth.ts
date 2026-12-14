// The lift roadway crosses the canal on a different bearing from the
// railroad. Its axis and width come from NYC roadbed polygon intersections.
import type {BayContext} from './nyc-bay.ts'
import {axis,member,type Axis} from './outdoor-frame.ts'
import {center,directions} from './outdoor-members.ts'

const masonry=0xb1a382,coat=0x537477,paint=0x898877,asphalt=0x5b5c56
const crown=.69,half=16.913

function tower({b,box,at}:Axis,d:number,k:number,ground:number){
  const h=ground+crown,top=-6.217
  for(const side of directions){
    const x=side*6.223
    box('cement',d,x,center(top,ground-8),2.494,top-ground+8,3.209,masonry)
    for(let j=0;j<5;j++)
      box('paint',d,x+side*1.261,h+2.332+j*2.72,.049,2.384,.448,0x486675)
    for(const y of [top-.066,top-3.451]){
      box('column',d,x,y,2.979,.478,4.185,coat)
      box('cement',d,x,y+.262,3.145,.14,4.348,0xafa48c)
    }
    for(const t of [-.68,-.43,0,.43,.68])
      b.rod('steel',at(d-k*1.749,x+t,h),at(d-k*1.749,x+t,top-1),.059,0x343e42)
    box('column',d,x,h+.965,2.686,.261,3.341,coat)
  }
  box('cement',d,0,-7.636,14.82,2.827,3.219,masonry)
  box('column',d,0,-9.312,14.982,.352,3.732,coat)
  box('column',d,0,-6.014,15.573,.416,4.116,coat)
}

function roadway(line:Axis,start:number,end:number,h:number,t:number){
  const {at,b}=line
  const span=end-start
  const lay=(x:number,w:number,y:number,depth:number,c:number,key='paint',u=0,v=span)=>{
    member(b,key,at(start+u,x,h+y+(t-h)*u/span),at(start+v,x,t+y+(t-h)*v/span),w,depth,c)
  }
  lay(0,15.21,-.492,.984,asphalt,'base')
  for(const k of directions){
    lay(k*.112,.132,.013,.021,0xf4bf37)
    lay(k*4.02,.114,.014,.023,0xf4f3e0)
    lay(k*6.516,2.137,.067,.163,paint,'cement')
    lay(k*5.423,.152,.096,.104,0xb3ada2,'cement')
    for(let i=.24;i<span;i+=6.096){
      lay(k*6.544,2.039,.157,.017,0x817868,'paint',i,i+.037)
    }
    if(span<20)continue
    for(let d=1.829;d<span-2.7;d+=9.144)
      lay(k*2.991,.083,.012,.021,0xe9e5c8,'paint',d,d+2.617)
  }
}

function streetFixture({b,at,box}:Axis,d:number,x:number,h:number,k:number){
  b.rod('steel',at(d,x,h),at(d,x,h+6.808),.091,0x8b8c85)
  b.rod('steel',at(d,x,h),at(d,x,h+.936),.149,coat)
  b.rod('steel',at(d,x,h+6.037),at(d,x-k*1.253,h+6.837),.054,0xbaafa3)
  b.rod('steel',at(d,x,h+6.69),at(d,x-k*1.885,h+6.936),.071,0x92948f)
  box('steel',d,x-k*1.986,h+6.892,.771,.145,.314,0xa4a69f)
  box('strip',d,x-k*1.986,h+6.808,.633,.032,.249,0xf9f3db)
}

export function ninthStreet(ctx:BayContext,ground:number){
  const {b,deck,plan,north}=ctx
  const x=center(plan.left,plan.right)
  const track=axis(b,b.coord(deck.d,x,0),b.coord(deck.d+north*42,x,0))
  const road=(u:number)=>track.at(u,-25.65+u*.19,0)
  const line=axis(b,road(70.81),road(185))
  const {box}=line
  const start=-61.91,end=line.run
  const h=ground+crown
  roadway(line,start,-half,ground+.061,h)
  roadway(line,-half,half,h,h)
  roadway(line,half,half+27,h,ground+.061)
  roadway(line,half+27,end,ground+.061,ground+.061)
  for(const k of directions){
    tower(line,k*half,k,ground)
    for(const y of [.39,.87,1.344])box('column',0,k*7.36,h+y,.094,.083,half*2,coat)
    for(let j=-12;j<=12;j++)box('column',j*1.32,k*7.36,h+.774,.087,1.249,.092,coat)
    for(let i=0;i<21;i++)box('steel',k*i*.797,0,h-.759,15.667,.311,.217,coat)
    const d=k*23.688
    for(const x of [-4.869,4.869]){
      box('column',d,x,h+.719,.352,1.471,.283,coat)
      box('paint',d,x,h+.812,.369,.468,.328,0xebbd3f)
      box('steel',d,x,h+1.244,.16,.27,.167,0x525a5b)
    }
    for(let j=0;j<4;j++){
      const u=49+j*17.926+(k===1?5:0)
      streetFixture(line,u,k*5.865,ground+.127,k)
    }
    streetFixture(line,-36,k*5.927,h-.213,k)
  }
  const m=8.632,v=20.976
  box('cement',v,m,ground+2.111,3.918,4.58,4.032,masonry)
  box('paint',v,m,ground+3.214,4.021,1.472,4.14,0x374448)
  for(let j=0;j<8;j++)box('column',v,m,ground+4.461+j*.163,5.16-j*.589,.229,5.16-j*.589,coat)
  // Set the pedestrian crossing back from the Smith Street intersection.
  for(let j=-6;j<=6;j++)
    box('paint',end-4.589,j*.817,ground+.079,.394,.023,3.22,0xe5e3db)
}
