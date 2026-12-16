// Public concourse below Eighth Avenue. The original gallery is
// separated from the paid mezzanine by N-51, not a second fare line.
import {avenueCenter,circleStreet,circleIND} from '../nyc-columbus.ts'
import {HALF,PI,random,type Batch} from './geometry.ts'
import {type Layout,avenue} from './hub-plan.ts'
import {blade,box,run,strip} from './hub-room.ts'
import {paidHall} from './hub-paid.ts'
import {streetFlight} from './ind-west-street.ts'
import {label,plate,controlEntry} from './union-signs.ts'
import {wayfinding} from './union-stairs.ts'

const q=avenue(0),roof=3.538,orange=0xdf5a22,pale=0xefece4,steel=0x383a3b
const corners=avenueCenter
const names=['Loop Coffee','DOG & CO.','Soda Fountain','Market Goods','Criollas','Folio',
  'Flower Stand','Bakery','Dumpling Bar','Candy Corner','Oak & Rye','Fresh Juice']
export function marketSign(b:Batch){
  return plate(b,'circle-turnstyle-banner',1012,166,(p,w,h)=>{
    p.fillStyle='#121414';p.fillRect(0,0,w,h)
    p.fillStyle='#ef6723';p.fillRect(0,4,w,13)
    label(p,'TURNSTYLE',20,84,86,495)
    label(p,'UNDERGROUND MARKET',529,69,39,464)
    label(p,'West 57 Street  ↑',530,119,29,458)
  })
}
function panel(b:Batch,i:number){
  return plate(b,'circle-turnstyle-store-'+i,624,138,(p,w,h)=>{
    const ink=['#084035','#5d2246','#293e56','#ab451e'][i%4]
    p.fillStyle=ink;p.fillRect(0,0,w,h)
    p.fillStyle='#f1efe0';p.fillRect(13,12,w-26,3)
    label(p,names[i],w/2,h*.538,78,w-42,'#fff1d1','center')
  })
}
function pavers(b:Batch){
  return plate(b,'circle-herringbone',850,850,(p,w,h)=>{
    const rng=random(5914)
    p.fillStyle='#3c3830';p.fillRect(0,0,w,h)
    p.translate(w/2,h/2);p.rotate(PI/4)
    for(let j=-21;j<=21;j++)for(let i=-11;i<=11;i++){
      const x=136*i-j*34,y=34*j
      const c=82+Math.floor(41*rng())
      p.fillStyle='rgb('+(c+18)+','+(c+11)+','+(c-3)+')';p.fillRect(x,y,66,32)
      p.fillStyle='rgb('+(c+11)+','+(c+1)+','+(c-10)+')';p.fillRect(x+68,y,32,66)
    }
  })
}
function screen(b:Batch){
  return plate(b,'circle-turnstyle-spine',624,192,(p,w,h)=>{
    p.fillStyle='#e0dbca';p.fillRect(0,0,w,h)
    for(let i=0;i<8;i++)for(let j=0;j<3;j++){
      p.save();p.translate(39+i*78,27+j*67);p.rotate(PI/4)
      p.fillStyle='#685749';p.fillRect(-18,-18,36,36)
      p.fillStyle='#ddd9cc';p.fillRect(-9,-9,18,18)
      p.restore()
    }
  })
}
function bay(b:Batch,d:number,k:number,len:number,i:number){
  const x=corners+k*4.116
  const rng=random(i*514+37),counter=i%3!==1
  b.box('column',d+len/2-.082,x,1.712,.228,3.424,.198,pale)
  b.box('base',d+len/2-.082,x,.134,.332,.269,.311,steel)
  b.box('steel',d,x,2.705,.109,.113,len,steel)
  b.box('glass',d,x,2.997,.047,.414,len-.241,0x9bb5b4)
  b.box('base',d,x+.362*k,2.518,.863,.515,len-.225,0x41342d)
  b.face(panel(b,i),d,x-.089*k,2.524,Math.min(len*.74,3.449),.519,-k*HALF)
  b.box('base',d,x+3.916*k,1.734,.128,3.509,len+.018,i%3===0?0xd69c63:0xb3a88f)
  for(const t of [-1,1]){
    b.box('steel',d+t*(len/2-.203),x,1.128,.047,2.259,.043,steel)
    b.box('steel',d+t*(len/2-.051),x+2.011*k,1.171,4.036,2.334,.093,0x664e3a)
  }
  for(let j=0;j<3;j++){
    const y=.561+j*.587
    b.box('base',d,x+k*3.462,y,.681,.057,len-.251,0x704b34)
    for(let m=0;m<8;m++){
      const h=.139+rng()*.235
      b.box('paint',d+(m-3.5)*len/8.98,x+k*3.417,y+h/2+.032,.248,h,.316,
        [0x846842,0xe8d9b4,0x96463b,0xd9ac62,0x538477][Math.floor(rng()*5)])
    }
  }
  if(counter){
    b.box('base',d,x+.388*k,.472,.862,.944,len-.369,0x76553b)
    b.box('stone',d,x+.368*k,.967,.961,.107,len-.267,0xeee8d6)
    b.box('glass',d,x+.134*k,1.278,.057,.579,len*.6,0x91bcb6)
    for(let j=0;j<4;j++){
      const u=d+(.281*j-.422)*len
      b.pipe('steel',u-.105,u+.105,x+.34*k,2.054,.171,0xb0783d)
      b.pole('column',u,x+.34*k,2.483,.021,.82,steel)
      b.box('lamp',u,x+.34*k,1.936,.232,.056,.208,0xffdfa1)
    }
  }else{
    b.box('glass',d,x,1.113,.044,2.226,len-.361,0xb4d8dd)
    for(const k2 of [-1,1])b.box('steel',d+.746*k2,x,1.135,.117,2.269,.044,steel)
    b.box('steel',d,x,1.037,.126,.041,len-.262,0x999a95)
  }
  b.box('lamp',d,x+k*2.184,2.932,.146,.037,len*.785,0xffe6be)
}
function arcade(state:Layout,b:Batch,south:number,north:number,l:number,r:number,n:number){
  const x=corners,len=(north-south)/n
  state.rooms.push(box(q,south-.671,north+.671,x-4.012,x+4.012))
  run(state,b,q,()=>{
    const tile=pavers(b),perforated=screen(b)
    b.box('stone',(south+north)/2,x,-.086,r-l,.172,north-south,0x8d7f6b)
    b.box('cement',(south+north)/2,x,3.682,r-l,.241,north-south,0xc6c2b6)
    for(const k of [-1,1]){
      strip(b,south,north,x+k*3.662,3.251,true)
      for(const t of [1.352,1.487,1.609])b.pipe('column',south,north,x+k*t,3.32,.053,pale)
      for(const end of [north,south])b.box('stone',end,x+k*6.131,1.71,4.132,3.428,.148,0xb1a597)
    }
    for(let i=0;i<n;i++){
      const mid=north-(i+.5)*len
      b.face(tile,mid,x,.006,8.162,len-.002,0,0xffffff,-HALF)
      for(const k of [-1,1])bay(b,mid,k,len,(i+(k<0?3:8)+(n<5?6:0))%12)
      for(const k of [-1,0,1]){
        const d=mid+k*len/3
        b.box('column',d,x,3.38,r-l,.193,.141,pale)
        b.box('paint',d,x,3.274,r-l,.061,.188,0xe3dece)
        b.box('base',d,x,3.373,1.227,.37,len/3,0x978c7b)
        b.face(perforated,d,x,3.174,1.209,len/3,0,0xffffff,HALF)
      }
    }
    const main=controlEntry(b,'ACBD1'),exit=wayfinding(b,'Exit 57 St & 8 Av')
    for(const d of n>5?[south+3.633,(south+north)/2,north-3.633]:[south+3.413])
      blade(b,d,x,3.121,3.33,main,exit)
  })
}
function counter(state:Layout,b:Batch,d:number,x:number){
  state.blocks.push(box(q,d-1.224,d+1.224,x-.596,x+.596))
  b.pole('column',d,x,.526,.073,1.052,steel)
  b.pole('stone',d,x,1.116,.623,.089,0xd6c9ae)
  for(const k of [-1,1]){
    b.pole('column',d+k*.96,x,.343,.044,.682,steel)
    b.pole('base',d+k*.96,x,.705,.294,.104,0x874d31)
  }
}
export function turnStyle(state:Layout,b:Batch,north:number,l:number,r:number){
  const {O21,S2,H57,H8,O5}=circleIND,plan=[O21,S2,H57,H8,O5]
  const arms=plan.map(s=>streetFlight(state,b,q,s,circleStreet,roof,orange,state.lines.get('A24')!))
  const a=-171.954,z=-195.974,south=-211.89,center=corners
  arcade(state,b,a,north,l,r,9)
  arcade(state,b,south,z,l,r,3)
  paidHall(state,b,box(q,z,a,-5.775,44.169),roof,[],arms.slice(0,2),
    [[2,center-4.01,center+4.01],[-2,center-4.01,center+4.01]],
    [-3.494,1.09,5.645,10.25,14.817,19.434,24.017,28.605,33.174,37.742,42.314],orange)
  paidHall(state,b,box(q,-246.601,south,-24.25,49.661),roof,[],arms.slice(2),
    [[2,center-4.01,center+4.01]],[-20.617,-15.191,-9.723,-4.26,1.179,6.602,12.07,17.492,22.983,28.427,33.934,39.36,44.816],orange)
  run(state,b,q,()=>{
    const main=controlEntry(b,'ACBD1'),exit=wayfinding(b,'Exit West 57 St')
    blade(b,-186.07,center,roof,3.147,main,exit)
    blade(b,-216.639,center,roof,3.119,main,exit)
    blade(b,-226.027,6.294,roof,3.415,main,wayfinding(b,'Exit Hearst Tower'))
    for(const x of [11.323,24.978]){
      counter(state,b,-176.729,x)
      counter(state,b,-192.587,x)
      counter(state,b,-220.069,x)
    }
    for(let i=0;i<6;i++){
      const x=8.534+6.554*i
      b.box('column',-239.287,x,1.747,.276,3.498,.292,pale)
      b.box('base',-243.746,x,.576,5.118,1.15,2.23,0x8f684d)
      b.box('stone',-243.746,x,1.201,5.19,.113,2.294,0xeee2ce)
      b.box('paint',-243.746,x,2.715,5.453,.727,2.496,0x4b3a31)
      b.face(panel(b,i+3),-242.471,x,2.722,4.457,.684,PI)
      state.blocks.push(box(q,-245.117,-242.493,x-2.591,x+2.591))
    }
  })
}
