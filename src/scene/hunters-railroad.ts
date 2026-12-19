// Arch Street and the LIRR, in a straight frame below the climbing,
// curving subway. No playable subway rail takes the shop alignment.
import {weatheredRail} from './rail-oxide.ts'
import {smoothstep} from '../lines.ts'
import {trackOffsets} from '../union.ts'
import {archRail,huntersBridge} from '../nyc-hunters-point.ts'
import {type Batch,HALF,PI} from './geometry.ts'
import {plate,label} from './union-signs.ts'

const iron=0x444844,cream=0xcccac4,teal=0x537e84,oxide=0x633e34,amber=0xe09f2b
type Axis=(d:number)=>number
function road(b:Batch,a:number,z:number,x:Axis,kind:'main'|'shop'|'crossing'='main'){
  const rust=kind==='shop'?weatheredRail(b.kit):undefined
  if(kind!=='crossing'){
    b.sweep('stone',a,z,[[-2.19,-.482],[-1.607,-.308],[1.607,-.308],[2.19,-.482]],0x81766a,1.91,3.17,x)
    for(let d=a+.341;d<z;d+=.684)b.box('base',d,x(d),-.228,2.616,.156,.232,0x5f5147)
  }
  for(const s of [-1,1]){
    const v=(d:number)=>x(d)+s*.754
    b.sweep(rust??'steel',a,z,[[-.077,-.161],[-.03,-.125],[-.031,-.028],[.031,-.028],[.03,-.125],[.077,-.161]],rust?0xc2a995:oxide,1,2.61,v)
    b.sweep(rust??'steel',a,z,[[-.042,-.042],[-.042,0],[.042,0],[.042,-.042]],rust?0xffffff:0xaba79f,1,2.61,v)
  }
}

function stand(b:Batch,d:number,x:number){
  b.box('steel',d,x,.28,2.468,.233,.276,0xa53e26)
  b.box('paint',d,x,.292,.702,.172,.286,0xf0ddc6)
  for(const s of [-1,1])b.rod('steel',b.coord(d,x+s*.764,.378),b.coord(d+1.165,x+s*.764,-.127),.077,oxide,.138)
}

function shop(b:Batch){
  const grey=0xb8bfbd,panel=0xc9cfcf,blue=0x58819c
  b.box('base',153.829,-53.28,5.02,42.794,11.01,133.63,grey)
  b.box('paint',153.829,-53.28,10.623,43.147,.348,134.132,0xd0d3ce)
  b.box('column',153.829,-31.847,9.227,.084,2.386,133.63,blue)
  for(let i=0;i<18;i++){
    const d=90.33+i*7.414
    b.box('column',d,-31.77,5.122,.246,10.779,.186,cream)
    b.box('steel',d,-31.682,6.728,.194,1.957,5.577,0x5d6b71)
    b.box('paint',d,-31.571,6.729,.069,.071,5.529,grey)
    for(let q=-2;q<=2;q++)b.box('base',d+q*.937,-31.575,6.723,.067,1.948,.118,cream)
    if(i%2===1)b.box('column',d,-52.11,11.182,6.177,.981,2.146,0xafb3b1)
  }
  for(let i=0;i<6;i++){
    const x=-36.251-i*6.795
    b.box('rubber',220.735,x,3.017,5.766,6.217,.286,0x2f3032)
    b.box('column',221.021,x,7.121,6.53,1.871,.516,panel)
    b.box('lamp',221.296,x,7.432,1.937,.188,.151,0xffe8bf)
    for(const k of [-1,1])b.box('paint',221.021,x+k*2.675,1.167,.216,2.497,.397,amber)
    if(i>1){
      for(let j=0;j<10;j++)b.box('steel',220.897,x,.357+j*.612,5.375,.587,.122,0xabaeaa)
    }
  }
  b.box('column',220.813,-53.433,9.43,42.713,2.083,.411,blue)
  const name=plate(b,'hunters-arch-street-shops',1180,106,(p,w,h)=>{
    p.fillStyle='#2c506c';p.fillRect(0,0,w,h)
    label(p,'Long Island Rail Road     Arch Street Shop',w/2,h/2,74,w-45,'white','center')
  })
  b.face(name,221.036,-54,9.384,15.317,1.351,PI)
  for(let i=0;i<2;i++){
    const start=-36.251-6.795*i
    const x=(d:number)=>start+(i?11.583:6.931)*smoothstep(221,312,d)
    road(b,221,390,x,'shop')
  }
  for(const x of [-21.4,-15.48]){
    road(b,181,488,()=>x,'shop')
    stand(b,182,x)
  }
  for(const d of [229,284,340,383]){
    for(const x of [-24.483,-11.734]){
      b.box('cement',d,x,.052,.843,1.026,.856,grey)
      b.pole('column',d,x,5.588,.111,10.71,0x73716c)
      b.box('column',d,x,10.96,.783,.373,.456,0x949282)
      b.box('lamp',d,x,10.769,.682,.083,.369,0xe8e8cc)
    }
    b.pipe('rubber',d,d+47,-11.734,10.137,.023,iron)
  }
}

// Parked train silhouette with yellow ends, dark storm doors, narrow
// illuminated number boxes and the separate air-conditioning housings.
function motor(b:Batch,d:number,x:number,lead:boolean){
  b.box('rubber',d,x,.782,2.706,.573,24.682,0x373431)
  b.box('steel',d,x,2.542,3.081,2.936,25.317,0xababa5)
  b.box('steel',d,x,4.066,2.712,.269,25.309,0xb4b2a7)
  for(const s of [-1,1]){
    b.box('base',d+s*9.921,x,.494,2.685,.688,2.858,0x393431)
    b.box('base',d+s*5.45,x,4.252,2.148,.328,4.326,0x9a9e9a)
    b.box('rubber',d+s*5.45,x,4.412,1.953,.059,3.637,0x555652)
    for(let j=-5;j<=5;j++){
      const u=d+j*2.041
      if(Math.abs(j)===5){
        b.box('steel',u,x+s*1.546,2.466,.046,2.648,.924,0x878883)
        b.box('base',u,x+s*1.572,2.835,.037,.961,.324,0x283139)
      }else b.box('base',u,x+s*1.546,2.793,.047,.954,1.738,0x263039)
    }
    b.box('steel',d,x+s*1.561,1.651,.038,.048,19.822,0xe5dfce)
  }
  if(!lead)return
  b.box('rubber',d-12.714,x,2.514,3.034,2.936,.12,0x212427)
  b.box('paint',d-12.79,x,1.661,3.021,.944,.057,amber)
  b.box('steel',d-12.849,x,2.484,.765,2.581,.061,0x63615d)
  for(const k of [-1,1]){
    b.box('steel',d-12.795,x+k*.926,3.088,.982,1.124,.074,0x37454d)
    b.box('lamp',d-12.788,x+k*1.261,3.767,.121,.087,.027,0xe1d8b5)
    b.box('rubber',d-12.837,x+k*.982,1.664,.592,.213,.081,iron)
    b.box('paint',d-12.886,x+k*1.121,1.665,.138,.138,.029,0xa63f31)
  }
}
function hunterspoint(b:Batch){
  const x=(d:number)=>36.525-6.143*(1-smoothstep(-9,104,d))
  const key=plate(b,'hunterspoint-lirr',966,120,(p,w,h)=>{
    p.fillStyle='#eeebe5';p.fillRect(0,0,w,h)
    p.fillStyle='#335177';p.fillRect(0,0,w,12)
    label(p,'Hunterspoint Ave',w*.5,h*.56,90,w-39,'#182028','center')
  })
  for(const s of [-1,1]){
    const track=(d:number)=>x(d)+s*4.476
    road(b,-65,616,track)
    b.sweep('cement',15,291,[[0,1.219],[s*2.55,1.219],[s*2.55,.73],[s*2.21,.73]],0xaaa390,3.867,1.637,x)
    b.sweep('paint',15,291,[[s*1.936,1.224],[s*2.551,1.224],[s*2.551,1.151]],0xe6b94c,2.48,1.821,x)
    b.box('steel',209.841,x(210)+s*1.279,4.676,2.561,.148,158.223,0x665f56,0,0,-s*.079)
    b.box('base',209.841,x(210)+s*2.55,4.482,.097,.271,158.223,teal)
    for(let d=141;d<=284;d+=27){
      b.box('column',d,x(d)-s*1.625,3.917,.091,.971,.097,teal)
      b.box('steel',d,x(d)-s*1.625,3.573,.087,.382,2.956,0x49433d)
      b.face(key,d,x(d)-s*1.675,3.573,2.936,.356,-s*HALF)
    }
    b.box('steel',130.61,x(130),1.213,4.316,.164,.239,0x737577)
  }
  for(let d=17;d<=291;d+=5.943){
    const u=x(d)
    b.box('cement',d,u,.17,3.392,1.939,.581,0x85745f)
    if(d<131)continue
    b.box('column',d,u,2.944,.167,3.412,.147,teal)
    b.box('column',d,u,4.429,4.916,.152,.133,teal)
    for(const k of [-1,1])b.rod('column',b.coord(d,u,3.121),b.coord(d,u+k*1.329,4.427),.071,iron,.121)
  }
  // Both LIRR stairways meet the diagonal 49th Avenue bridge.
  for(const s of [-1,1]){
    const u=s>0?124.36:98.19
    for(let j=0;j<56;j++){
      const d=u-s*j*.301,v=x(d),y=1.214+j*.183
      b.box('cement',d,v,y-.198,2.626,.39,.317,0x918573)
      if(j%8===0)for(const k of [-1,1])b.box('column',d,v+k*1.297,y+1.265,.077,3.475,.127,teal)
    }
    for(const k of [-1,1]){
      const from=(h:number)=>b.coord(u,x(u)+k*1.307,1.241+h)
      const to=(h:number)=>b.coord(u-s*16.55,x(u-s*16.55)+k*1.307,11.403+h)
      b.rod('steel',from(1.139),to(1.139),.062,iron)
      b.rod('steel',from(2.844),to(2.844),.079,teal,1.316)
    }
  }
}

function catenary(b:Batch){
  const posts=[147,210,275,342,408,477,546,604]
  for(const d of posts){
    for(const x of [8.654,23.917,45.612]){
      b.box('column',d,x,5.459,.274,11.904,.279,0x724e3e)
      b.box('cement',d,x,.279,.81,1.337,.867,0xa6a09b)
      b.box('column',d,x,10.202,1.58,.206,.209,iron)
      b.pole('rubber',d,x,11.343,.147,.576,black)
    }
    b.box('column',d,16.285,9.187,15.463,.204,.221,0x776252)
    for(const x of [12.675,18.392]){
      b.pole('rubber',d,x,8.951,.103,.438,iron)
      b.box('column',d,x,7.772,.065,2.78,.078,iron)
    }
  }
  for(let i=1;i<posts.length;i++){
    const a=posts[i-1],z=posts[i]
    for(const x of [12.675,18.392]){
      b.pipe('rubber',a,z,x,6.254,.023,iron)
      for(let j=0;j<6;j++){
        const u=a+(z-a)*j/6,v=a+(z-a)*(j+1)/6
        const h=(j:number)=>8.643-1.667*Math.sin(Math.PI*j/6)
        b.rod('column',b.coord(u,x,h(j)),b.coord(v,x,h(j+1)),.025,iron)
        b.box('rubber',u,x,(h(j)+6.254)/2,.018,h(j)-6.254,.018,iron)
      }
    }
  }
}

const black=0x232424
function tubes(b:Batch){
  for(const [u,x] of [[137,12.675],[91,18.392],[313,48.934]]){
    b.box('cement',u-12,x,2.436,5.88,6.733,24.014,0x716762)
    b.box('base',u-12,x,5.821,6.161,.371,24.187,0x9c8e7c)
    b.box('rubber',u+.031,x,2.136,4.564,5.132,.11,0x151718)
    b.box('rubber',u+.059,x,4.817,3.516,.651,.086,0x161919)
    road(b,u,617,()=>x)
  }
  const shift=(d:number)=>smoothstep(155,274,d)
  road(b,157,415,d=>18.392-12.118*shift(d),'crossing')
  road(b,344,478,d=>40.997-22.605*smoothstep(344,478,d),'crossing')
  for(const x of [25.446,55.754]){
    for(let d=147;d<=555;d+=36.571){
      b.box('cement',d,x,.821,1.631,1.732,2.617,0xbcb9ad)
      b.box('column',d,x,1.758,1.739,.172,2.724,0x6d6251)
    }
  }
}

export function archStreet(b:Batch,mark:number){
  const c=b.course,n=-c.dir,d=mark+n*huntersBridge
  const rails=trackOffsets(c,d),p=b.coord(d,(rails[0]+rails[1])/2,0)
  const f=c.frame(d),dx=f.dx*n,dz=f.dz*n
  const yaw=Math.atan2(-dx,-dz)
  b.onRail(u=>({x:p.x+dx*(u-huntersBridge),z:p.z+dz*(u-huntersBridge),y:archRail,
    yaw,pitch:0,dx,dz}),()=>{
    b.sweep('stone',-86,631,[[-46,-.436],[64,-.436]],0x8a806d,6.7,18)
    b.sweep('cement',59,431,[[-91,-.432],[-46,-.432]],0x807977,6.7,18)
    shop(b)
    for(const [x,count] of [[-15.48,6],[-21.4,4]])for(let i=0;i<count;i++)
      motor(b,199.13+25.833*i,x,i===0)
    tubes(b)
    catenary(b)
    hunterspoint(b)
    b.box('cement',222.11,-80.128,5.344,.682,11.691,318.98,0x7a7367)
  })
}
// The ordinary pairs of columns would stand on shop tracks where the
// viaduct turns. Here broad bents straddle the fan of tracks underneath.
export function archSupports(b:Batch,a:number,z:number){
  const c=b.course,mark=c.scenery.find(q=>q.nyc?.id==='720')!.d
  const green=0x465e51
  for(const reach of [364,c.dir<0?394:390,421]){
    const d=mark-c.dir*reach
    if(!(a<=d&&d<z))continue
    const rails=trackOffsets(c,d),x=(rails[0]+rails[1])/2
    const top=-1.894,base=archRail-b.frame(d).y-.144
    const west=reach===364?-3.82:reach===421?-6.171:-18.1
    const east=reach===364?3.26:reach===421?2.974:11.924
    const offset=(q:number)=>x-c.dir*q
    b.box('column',d,offset((east+west)/2),-1.517,east-west+2.54,.849,1.114,green)
    for(const h of [-1.196,-1.927])b.box('steel',d,offset((east+west)/2),h,east-west+2.537,.098,1.339,green)
    for(const q of [west,east]){
      b.box('column',d,offset(q),(top+base)/2,.719,top-base,.624,green)
      b.box('cement',d,offset(q),base+.238,1.423,1.087,1.489,0x9a9486)
      b.rod('column',b.coord(d,offset(q),top-3),b.coord(d,offset(q-Math.sign(q)*3),top),.168,green,.409)
    }
  }
}
