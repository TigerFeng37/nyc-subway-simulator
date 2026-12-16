// West 72 Street crosses between the two medians. Both sidewalks are
// visible through the station doors, with free transfer at street level
// confined to the inside of each fare line.
import {IcosahedronGeometry} from 'three'
import {type Batch,HALF,PI,random,tint} from './geometry.ts'
import type {Layout,Room} from './hub-plan.ts'
import {type XY,run,skin} from './hub-room.ts'
import {tree} from './streetscape.ts'
import {trafficMast} from './street-signals.ts'
import {streetBlade} from './street-signs.ts'
import {fireHydrant,streetLight} from './street-fixtures.ts'
import {plate} from './union-signs.ts'
import {label} from './nyc-sign-graphics.ts'
import {kiosk,north,patina,plaza,rise} from './verdi-plan.ts'

const iron=0x20372e,bronze=0x71695b,coping=0xb1aca0
const crown=new IcosahedronGeometry(.5,1)
const southSide:XY[]=[[-8.71,-27.31],[-9.153,7.422],[8.612,1.573],[9.352,-2.836],
  [9.352,-30.805],[7.818,-32.37],[-7.792,-29.348]]
const northSide:XY[]=[[-10.297,28.62],[-10.297,84.868],[-8.786,86.61],
  [25.288,76.094],[27.279,73.106],[10.907,22.566],[9.624,21.383],[-9.214,27.542]]

function paving(state:Layout,b:Batch,outline:XY[],q:Room){
  skin(state,b,outline,rise-.006,[q],false,1.062)
  for(let i=0;i<outline.length;i++){
    const [x,d]=outline[i],[u,v]=outline[(i+1)%outline.length]
    b.rod('base',b.coord(d,x,-.095),b.coord(v,u,-.095),.092,coping,.156)
  }
}

function fence(b:Batch,start:XY,end:XY){
  const [l,a]=start,[r,z]=end
  const n=Math.ceil(Math.hypot(r-l,z-a)/.174)
  const at=(t:number,h:number)=>b.coord(a+(z-a)*t,l+(r-l)*t,h)
  for(let i=0;i<=n;i++){
    const heavy=i%8===0||i===n
    b.rod('column',at(i/n,.005),at(i/n,heavy?1.19:1.096),heavy?.036:.013,iron,heavy?.071:.024)
    if(heavy)b.pole('column',a+(z-a)*i/n,l+(r-l)*i/n,1.188,.063,.074,bronze)
  }
  for(const h of [.217,.96,1.025])b.rod('column',at(0,h),at(1,h),.024,iron,.047)
}

function bench(b:Batch,d:number,x:number){
  for(let i=0;i<6;i++){
    b.box('base',d,x+i*.087,.495,.078,.051,2.453,0x725641)
    if(i<5)b.box('base',d,x+.516,.577+i*.087,.051,.078,2.453,0x856a49)
  }
  for(const i of [-1,0,1]){
    const u=d+i*.986
    b.box('column',u,x+.252,.282,.387,.484,.083,iron)
    b.box('column',u,x+.524,.625,.079,.793,.076,iron)
    b.box('column',u,x+.244,.684,.534,.061,.06,patina)
    b.box('column',u,x+.029,.571,.048,.176,.053,patina)
  }
}

function canopyTrees(b:Batch){
  const rng=random(72123)
  for(const [d,x,h] of [[31.15,11.234,9.62],[38.818,11.592,12.405],[52.348,12.254,11.068],
    [60.727,16.381,9.432],[69.173,12.633,11.081],[75.432,18.183,10.35],
    [64.87,-7.613,10.33],[75.187,-6.57,9.832],[-24.09,-5.729,12.08]]){
    const p=b.coord(d,x,-.013)
    if(b.kit.has('cityTree'))tree(b,p.x,p.y,p.z,h,rng,'mid',7.194)
    else{
      b.pole('base',d,x,h*.255,.169,h*.51,0x57473c)
      for(let i=0;i<9;i++){
        const u=d+4.7*(rng()-.5),v=x+4.7*(rng()-.5),height=h*(.531+.299*rng())
        b.rod('base',b.coord(d,x,h*.301),b.coord(u,v,height),.078,0x5e5044)
        b.place(crown,'base',u,v,height,3.793,4.114,3.284,tint(0x54763d,.66+.77*rng()))
      }
    }
    b.pole('base',d,x,.034,.788,.07,0x544435)
    b.box('base',d,x,.01,1.74,.029,1.74,0x504b41)
  }
}

function newsstand(b:Batch){
  const x=5.4,d=north.z+1.037
  b.box('base',d,x,1.323,3.525,2.646,1.789,0x414d43)
  b.box('column',d,x,2.693,4.153,.182,2.733,patina)
  b.box('column',d,x,2.828,4.036,.094,2.573,bronze)
  b.box('paint',d+.943,x,.464,3.542,.928,.409,0x787164)
  const sign=plate(b,'verdi-news',912,109,(p,w,h)=>{
    p.fillStyle='#254139';p.fillRect(0,0,w,h);label(p,'NEWS   •   MAGAZINES',w/2,h/2,74,823,'#f3e9cf','center',500)
  })
  b.face(sign,d+1.371,x,2.661,3.483,.314,PI)
  b.box('lamp',d+1.183,x,2.508,2.817,.032,.076,0xffe0ae)
  for(let j=0;j<4;j++){
    b.box('base',d+1.032,x,1.009+j*.345,3.365,.028,.253,0x776e62)
    for(let i=0;i<13;i++){
      const u=x-1.472+i*.244
      b.box('paint',d+1.035,u,1.161+j*.345,.218,.297,.098,
        [0xe0dad2,0x97423a,0xe1a649,0x506996,0x829657][(j*3+i)%5])
      b.box('paint',d+1.092,u,1.209+j*.345,.179,.043,.015,0xf9e8d3)
    }
  }
}

export function square(state:Layout,b:Batch){
  run(state,b,plaza,()=>{
    paving(state,b,southSide,kiosk);paving(state,b,northSide,north)
    fence(b,[-8.877,7.123],[3.769,2.986])
    fence(b,[-8.751,-26.685],[-8.875,6.994])
    fence(b,[-9.341,27.733],[3.231,23.681])
    fence(b,[9.87,32.818],[9.87,57.02])
    fence(b,[9.87,57.02],[14.308,62.849])
    fence(b,[14.308,62.849],[9.42,80.259])
    for(const d of [36.974,42.215,51.105,55.628])bench(b,d,9.079)
    for(const d of [66.737,73.251])bench(b,d,10.537)
    canopyTrees(b);newsstand(b)
    for(const [x,d,k] of [[-8.36,6.438,1],[7.162,1.541,-1],[-9.433,28.692,1],[9.28,22.284,-1]]){
      trafficMast(b,d,x,k,k*HALF,720,k>0)
      streetBlade(b,d,x,3.896,k===1?-.329:PI-.329,'W 72 St',.099)
      streetBlade(b,d,x,4.158,k*HALF,k>0?'Broadway':'Amsterdam Av',.099)
    }
    for(const d of [33.734,56.118,74.693,-16.848])streetLight(b,d,d<0?-8.624:-9.689,0,1,8.12)
    fireHydrant(b,29.801,-9.25,0,1)
    // Zebra bars follow the skew of W 72 St through both curb returns.
    for(let j=0;j<17;j++){
      const d=4.24+j*1.135
      b.box('base',d,5.697,-.159,3.384,.012,.497,0xe8e6d9,-.318)
    }
    for(const j of [-1,1]){
      b.box('paint',14.717+j*.134,0,-.156,22.137,.009,.091,0xe9b534,-.318)
    }
  })
}
