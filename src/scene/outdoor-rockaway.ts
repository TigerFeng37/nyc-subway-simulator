// The LIRR building at Beach 116 St stands across the buffer stops.
// Its long axis follows the street. The passenger space opens through
// one side of the yard elevation and the three arches face the street.
import {ExtrudeGeometry,Matrix4,Shape,SphereGeometry,Vector3} from 'three'
import type {BayContext} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import {drawBullet} from '../nyc-brand.ts'
import {plate,enamel,label,accessibility,towardExit} from './union-signs.ts'
import {registerAlcove} from './union-gallery-layout.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {axis,member,type Axis} from './outdoor-frame.ts'
import {center,directions} from './outdoor-members.ts'

const green=0x184c42,lintel=0x253a35,stone=0xafa99b,brass=0xb7996a,brick=0x9e523b,sky=0x8aa8af
const dark=0x1b2323,roof=0x687354,bulk=0x515351,white=0xe2ded0
const up=new Vector3(0,1,0)
const globe=new SphereGeometry(.17,14,9),hood=new SphereGeometry(.179,14,6,0,Math.PI*2,0,Math.PI*.5)
const width=4.624,r=1.571,spring=4.158
const street=43.686,offset=-1.484

// Solid flared plates, paired on the rail side and transverse beams.
function makeHaunch(){
  const shape=new Shape()
  shape.moveTo(0,0);shape.lineTo(.812,0)
  shape.bezierCurveTo(.397,-.024,.124,-.219,.054,-.659)
  shape.lineTo(0,-.659);shape.closePath()
  return new ExtrudeGeometry(shape,{bevelEnabled:false,depth:.062,curveSegments:6}).translate(0,0,-.031)
}
const haunch=makeHaunch()
export function beachHaunch(b:Batch,d:number,x:number,y:number,c:number){
  for(let j=0;j<4;j++)b.place(haunch,'paint',d,x,y,1,1,1,c,j*Math.PI/2)
  b.box('paint',d,x,y-.549,.262,.174,.287,c)
}

function ticket(b:Batch){
  return plate(b,'outdoor-rockaway-title',1452,242,(p,w,h)=>{
    enamel(p,w,h)
    label(p,'Rockaway Park Station–',19,77,97,921)
    label(p,'Beach 116 Street',19,179,97,923)
    drawBullet(p,'A',1057,134,83)
    drawBullet(p,'S',1251,134,83)
    accessibility(p,1385,85,41)
  })
}

function archedOpening(){
  const shape=new Shape()
  shape.moveTo(-width/2,0);shape.lineTo(-r,0);shape.lineTo(-r,spring)
  shape.absarc(0,spring,r,Math.PI,0,true)
  shape.lineTo(r,0);shape.lineTo(width/2,0)
  shape.lineTo(width/2,6.039);shape.lineTo(-width/2,6.039);shape.closePath()
  const arch=new ExtrudeGeometry(shape,{depth:.497,bevelEnabled:false,curveSegments:19})
  // Masonry texture has vertical U. Give the three arches true running bond.
  const uv=arch.getAttribute('uv'),pos=arch.getAttribute('position')
  for(let i=0;i<uv.count;i++)uv.setXY(i,pos.getY(i)/1.219,pos.getX(i)/1.219)
  return arch
}
const arch=archedOpening()
function facade(a:Axis){
  const {b,box,at,sign}=a
  const title=ticket(b)
  const police=plate(b,'outdoor-district23',1304,215,(p,w,h)=>{
    p.fillStyle='#f4f4ea';p.fillRect(0,0,w,h)
    label(p,'New York City Police Department',w/2,67,71,w-66,'#17355c','center')
    label(p,'Transit District 23',w/2,152,72,w-66,'#17355c','center')
  })
  for(const i of [-1,0,1]){
    const x=offset+i*width,d=street
    b.add(arch,exteriorSkin(b,'brick'),new Matrix4().makeBasis(a.v,up,a.u).setPosition(at(d-.497,x,0)),0xbb7658)
    for(const s of directions){
      box('cement',d-.24,x+s*(width/4+r*.5),.363,width*.5-r,.726,.589,stone)
      box('paint',d-.234,x+s*r,2.081,.074,4.165,.281,lintel)
    }
    for(let j=0;j<19;j++){
      const pos=(t:number,R:number)=>at(d-.021,x+R*Math.cos(Math.PI*t/19),spring+R*Math.sin(Math.PI*t/19))
      for(const R of [1.576,1.664])b.rod(R===1.576?'paint':'cement',pos(j,R),pos(j+1,R),R===1.576?.035:.078,R===1.576?lintel:brick)
    }
    for(let j=-4;j<=4;j++){
      const u=x+j*.346,top=spring+Math.sqrt(r*r-(u-x)**2)
      box('paint',d-.171,u,center(i?2.317:.765,top),.047,top-(i?2.317:.765),.096,lintel)
    }
    for(let y=i?2.317:.765;y<spring+r;y+=.517){
      const w=2*Math.sqrt(r*r-Math.max(0,y-spring)**2)
      box('glass',d-.213,x,y+Math.min(.258,(spring+r-y)*.5),w,Math.min(.508,spring+r-y),.054,sky)
      box('paint',d-.154,x,y,w,.052,.087,lintel)
    }
    if(!i){box('cement',d-.214,x,.39,3.17,.78,.58,stone);continue}
    for(let j=-1;j<=1;j++){
      const u=x+j*1.034
      box('glass',d-.216,u,1.16,.961,2.211,.071,sky)
      for(const s of directions)box('paint',d-.195,u+s*.465,1.157,.11,2.31,.115,green)
      for(const y of [.107,.927,2.191])box('paint',d-.195,u,y,.978,.197,.116,green)
      b.rod('steel',at(d-.087,u+.325,.963),at(d-.087,u+.325,1.255),.023,stone)
      box('steel',d-.283,u,.953,.79,.058,.137,stone)
    }
    box('rubber',d-.137,x,2.565,3.139,.526,.175,dark)
    sign(title,d-.043,x,2.565,3.102,.511,1)
    if(i===-1){
      box('paint',d-.109,x,3.382,3.075,.515,.167,white)
      sign(police,d-.018,x,3.382,3.054,.502,1)
    }
  }
  for(const i of [-1.5,-.5,.5,1.5]){
    const x=offset+i*4.453
    box('paint',street+.096,x,2.624,.133,.872,.185,green)
    box('paint',street+.234,x,2.737,.103,.183,.383,green)
    const matrix=new Matrix4().setPosition(at(street+.396,x,2.934))
    b.add(globe,'lamp',matrix,0xfdfcf4);b.add(hood,'paint',matrix,green)
  }
  // Tiled street roof and the curved iron brackets visible below it.
  const ridge=street-3.185
  for(const s of directions){
    member(b,'paint',at(ridge,offset,7.134),at(ridge+s*3.932,offset,5.916),14.186,.152,roof)
    for(let j=-39;j<=39;j++){
      const x=offset+j*.178
      b.rod('paint',at(ridge,x,7.186),at(ridge+s*3.933,x,5.988),.049,j%3?0x6d7856:0x626e4b)
    }
    const x=offset+s*6.955
    for(const k of directions)member(b,'cement',at(ridge,x,7.198),at(ridge+k*3.942,x,6.026),.277,.349,brick)
    b.rod('paint',at(street+.023,x,0),at(street+.023,x,5.917),.092,green)
  }
  for(let j=-6;j<=6;j++){
    const x=offset+j*1.071
    box('paint',street+.164,x,5.89,.097,.147,1.188,green)
    b.rod('paint',at(street,x,5.439),at(street+.535,x,5.862),.049,green)
  }
  box('paint',street+.691,offset,5.956,14.233,.186,.139,green)
}

// A coloured transom in the palette of the seaside glass installations.
// The design is an original view of the coast, including distant fireworks.
function seaside(b:Batch,day:boolean){
  return plate(b,day?'outdoor-rockaway-daylight':'outdoor-rockaway-window',1200,366,(p,w,h)=>{
    p.fillStyle='#dfdacc';p.fillRect(0,0,w,h)
    p.beginPath();p.moveTo(4,h);p.lineTo(4,93)
    p.quadraticCurveTo(600,-66,1196,93);p.lineTo(w-4,h);p.closePath()
    p.fillStyle=day?'#82b8d0':'#302859';p.strokeStyle='#3b362b';p.lineWidth=14;p.fill();p.stroke();p.clip()
    for(let j=0;j<8;j++){
      p.fillStyle=['#6653b2','#53418b','#ed9671','#247497','#218499','#efd869','#e3c185','#ed8d64'][j]
      p.beginPath();p.moveTo(0,h)
      for(let x=0;x<=w;x+=5)p.lineTo(x,198+j*22+Math.cos(x*.014+j*.66)*11)
      p.lineTo(w,h);p.fill()
    }
    if(day){
      p.beginPath();p.arc(213,139,55,0,Math.PI*2);p.fillStyle='#ffe08c';p.fill()
      for(const x of [318,659,907]){
        p.fillStyle='#353344';p.fillRect(x,148,7,156)
        for(let j=0;j<6;j++){
          p.beginPath();p.moveTo(x,128);p.lineTo(x+(j-3)*36,197)
          p.quadraticCurveTo(x+(j-2.5)*36,216,x+(j-2)*36,197);p.closePath()
          p.fillStyle=j%2?'#f3e6cb':'#e76736';p.fill()
        }
      }
    }else for(const [x,y,r] of [[173,152,52],[530,128,73],[937,141,58]]){
      for(let j=0;j<23;j++){
        const t=j*Math.PI*2/23
        p.strokeStyle=['#eead58','#f16032','#d8eab3'][j%3];p.lineWidth=5
        p.beginPath();p.moveTo(x+9*Math.sin(t),y+9*Math.cos(t))
        p.quadraticCurveTo(x+.78*r*Math.sin(t),y+r*Math.cos(t)-16,x+r*Math.sin(t),y+r*Math.cos(t)+13);p.stroke()
      }
    }
    p.fillStyle='#373330'
    for(const x of [2,368,808,w-9])p.fillRect(x,0,9,h)
  })
}

function fares(a:Axis){
  const {b,box,sign,at}=a,gate=32.352
  for(let i=-2;i<=2;i++){
    const x=i*.951-1.531
    box('steel',gate,x,.53,.227,1.058,1.267,0xa8a99e)
    box('rubber',gate,x,1.069,.281,.133,1.321,bulk)
    box('steel',gate-.374,x,1.282,.138,.419,.177,stone)
    box('rubber',gate-.481,x,1.294,.115,.281,.075,dark)
    box('strip',gate-.522,x,1.326,.066,.095,.016,0x26c57d)
    box('rubber',gate+.543,x,1.212,.183,.282,.147,dark)
    box('light',gate+.622,x,1.253,.13,.117,.02,0x71cae1)
    if(i<2)for(let j=0;j<3;j++){
      const t=Math.PI*2*j/3
      b.rod('steel',at(gate,x+.092,.671),at(gate+.47*Math.sin(t),x+.618,.607+.34*Math.cos(t)),.027,stone)
    }
  }
  for(const [l,r] of [[-7.78,-3.59],[.491,4.635]]){
    const m=center(l,r)
    for(const y of [.13,1.031,2.233])box('paint',gate,m,y,r-l,.078,.104,green)
    for(let x=l;x<r;x+=.142)box('paint',gate,x,1.097,.031,2.186,.037,lintel)
    if(l<0)continue
    box('paint',gate-.039,1.359,.998,1.473,.414,.065,dark)
    box('steel',gate-.111,1.359,.92,1.214,.079,.16,stone)
    const key=plate(b,'outdoor-rockaway-emergency',578,123,(p,w,h)=>{
      p.fillStyle='#a52c1f';p.fillRect(0,0,w,h)
      label(p,'Emergency Exit',w/2,67,63,w-42,'#fff','center')
    })
    sign(key,gate-.093,1.359,1.675,1.214,.264,-1)
  }
  // Glazed service window and the adjacent shuttered ticket openings.
  box('paint',gate,-5.944,.522,3.162,1.036,2.869,green)
  box('paint',gate,-5.944,2.721,3.162,.421,2.869,green)
  box('paint',gate,-5.944,2.934,3.399,.119,3.113,stone)
  for(const k of directions){
    const u=gate+k*1.371
    box('steel',u,-5.944,1.069,3.34,.071,.494,stone)
    box('glass',u,-5.944,1.783,3.115,1.431,.087,sky)
    box('glass',gate,-5.944+k*1.519,1.783,.087,1.431,2.826,sky)
    for(let j=-2;j<=2;j++)box('paint',u,-5.944+j*.76,1.79,.066,1.493,.132,green)
    box('paint',u,-5.944,1.444,.483,.376,.18,lintel)
    box('steel',u,-5.944,1.215,.646,.036,.426,stone)
  }
  const agent=plate(b,'outdoor-rockaway-agent',872,125,(p,w,h)=>{
    p.fillStyle='#193554';p.fillRect(0,0,w,h)
    label(p,'Station Agent',w/2,67,91,w-82,'#fff','center')
  })
  sign(agent,gate-1.441,-5.944,2.717,2.28,.327,-1)
  const title=ticket(b),exit=towardExit(b,'Beach 116 St','',true)
  for(const [d,x] of [[11.076,0],[gate,-1.559]]){
    box('rubber',d,x,2.699,3.984,.604,.174,dark)
    sign(exit,d-.094,x,2.699,2.605,.57,-1)
    sign(title,d+.094,x,2.699,3.562,.581,1)
    for(const k of directions)box('steel',d,x+k*1.493,3.979,.046,2.512,.048,bulk)
  }
}

function hall(a:Axis){
  const {b,box,sign}=a
  const mid=center(11,street)
  box('cement',mid,-1.5,-.463,13.589,.913,street-10.989,stone)
  for(let i=-3;i<=3;i++){
    const v=-1.496+i*1.816
    box('granite',mid,v,-.023,1.794,.046,street-10.99,0xc9beb3)
    for(let j=0;j<18;j++)box('paint',11.229+j*1.875,v,.001,1.805,.004,.018,0x786754)
  }
  box('cement',43.377,-1.484,-.518,14.333,1.019,1.195,stone)
  // Sidewalk lands at the doors, over a raised apron below the shopfronts.
  box('cement',45.767,-1.061,-.469,44.405,.925,4.471,stone)
  // Blend the raised curb into the roadway beyond the sidewalk apron.
  member(b,'base',a.at(47.89,-1.06,-.268),a.at(53.623,-1.06,-.957),44.426,.206,0x4c4d48)
  for(let j=-14;j<=14;j++)box('paint',45.77,-1.061+j*1.511,-.005,.018,.012,4.469,bulk)
  for(let j=0;j<4;j++)box('paint',45.77+(j-1.5)*1.371,-1.061,-.005,44.404,.012,.019,bulk)
  for(const x of [offset-width,offset+width])box('paint',44.204,x,.002,3.057,.018,.319,0xf0c747)
  box('paint',mid,-1.5,5.811,13.602,.273,street-10.81,white)
  for(const k of directions){
    const x=k*6.332-1.483
    box('cement',mid,x,2.835,.392,5.681,street-10.918,white)
    box('paint',mid,x, .516,.418,1.031,street-10.898,0x969377)
    box('paint',mid,x,1.081,.472,.144,street-10.934,green)
    box('paint',mid,x,.118,.483,.229,street-10.947,lintel)
    for(let j=0;j<3;j++){
      const d=35.295+2.74*j
      box('paint',d,x-k*.258,1.788,.158,1.478,1.913,green)
      box('steel',d,x-k*.346,1.808,.072,1.312,1.712,brass)
      for(let h=1.19;h<2.422;h+=.099)box('paint',d,x-k*.379,h,.036,.022,1.692,bulk)
      box('paint',d,x-k*.316,1.069,.467,.127,2.104,green)
    }
    for(let j=0;j<4;j++){
      const d=14.412+5.89*j
      if(j===2){
        box('paint',d,x-k*.198,3.546,.077,1.679,5.283,white)
        sign(seaside(b,k===1),d,x-k*.253,3.546,5.194,1.601,-k,true)
      }else{
        box('paint',d,x-k*.222,3.546,.065,1.687,5.291,green)
        for(let i=-4;i<=4;i++)for(const h of [3.173,3.94]){
          const y=d+i*.58
          box('glass',y,x-k*.26,h,.051,.711,.535,sky)
          box('paint',y,x-k*.256,h,.025,.721,.536,0x8fa598)
        }
      }
    }
  }
  for(let i=0;i<=9;i++){
    const d=11.602+i*3.437
    box('paint',d,-1.5,5.469,12.649,.496,.205,white)
    for(let j=-1;j<=1;j++){
      const x=-1.5+j*3.636
      box('steel',d,x,4.788,.033,.906,.033,brass)
      box('paint',d,x,4.315,.468,.161,.477,stone)
      box('lamp',d,x,4.219,.409,.136,.395,0xffefce)
      box('paint',d,x,4.103,.239,.085,.207,brass)
    }
  }
  for(const k of directions){
    const x=-1.483+k*6.063
    for(let j=0;j<5;j++){
      const d=11.368+j*4.317
      box('paint',d,x,2.617,.21,5.312,.234,white)
      box('paint',d,x,.539,.257,1.082,.286,green)
      box('paint',d,x,5.335,.44,.291,.448,white)
    }
    for(let j=0;j<10;j++){
      const d=12.463+j*2.051
      box('paint',d,x-k*.03,1.047,.108,.068,1.984,brass)
      for(const v of [-1,1])box('paint',d+v*.989,x-k*.038,.55,.111,1.063,.067,brass)
    }
  }
  // Yard end opens onto the ramp. The terminal name reads from outside.
  for(const [l,r] of [[-8.116,-2.286],[2.286,5.079]]){
    const x=center(l,r)
    box('cement',11.202,x,2.838,r-l,5.694,.417,brick)
    box('cement',11.118,x,.457,r-l,.923,.321,stone)
    for(const y of [1.429,2.438,3.447,4.456]){
      box('paint',10.984,x,y,r-l-.467,1.019,.124,green)
      for(let j=0;j<3;j++)box('glass',10.911,l+.284+(r-l-.568)*(j+.5)/3,y,(r-l-.762)/3,.92,.069,sky)
    }
  }
  box('glass',11.31,0,4.378,4.624,2.696,.18,sky)
  for(let j=-4;j<=4;j++)box('paint',11.13,j*.551,4.378,.073,2.696,.186,green)
  for(let j=0;j<=4;j++)box('paint',11.13,0,3.143+.614*j,4.61,.074,.186,green)
  fares(a)
  facade(a)
}

export function rockawayTerminal(ctx:BayContext){
  const {b,deck,north,f}=ctx,x=center(deck.left,deck.right)
  const d=north>0?deck.a:deck.z,at=(u:number)=>d-north*u
  const a=axis(b,b.coord(d,x,f-.82),b.coord(at(11),x,f-.82))
  const {box}=a
  hall(a)
  for(const [l,r,p] of [[-23.162,-10.406,26.1],[-10.408,-8.227,11],[5.247,20.828,11]]){
    const u=center(p,street),z=street-p
    box('cement',u,center(l,r),1.757,r-l,5.232,z,brick)
    box('paint',u,center(l,r),4.426,r-l+.178,.23,z+.306,roof)
    box('cement',u,center(l,r),5.077,r-l,.956,z-.49,stone)
    box('cement',u,center(l,r),5.574,r-l+.294,.157,z-.407,bulk)
    for(let j=l+1.323;j<r-1.148;j+=2.236){
      box('paint',p-.064,j,2.176,1.753,2.665,.167,green)
      box('glass',p-.155,j,2.176,1.591,2.431,.068,sky)
      for(let i=-1;i<=1;i++)box('paint',p-.191,j+i*.411,2.176,.036,2.518,.061,green)
      for(let i=-1;i<=1;i++)box('paint',p-.191,j,2.176+i*.611,1.649,.031,.063,green)
      box('paint',street+.061,j,1.429,1.891,2.838,.177,green)
      box('glass',street+.174,j,1.489,1.746,2.354,.074,sky)
      box('paint',street+.189,j,2.995,2.254,.492,.515,0x7c3032)
    }
  }
  // Canopy continues over the narrowing ramp and meets the transom.
  const begin=-7.118,mid=center(begin,10.89),length=10.89-begin
  box('paint',mid,0,4.481,5.981,.199,length,0xcfc6ae)
  for(const k of directions){
    box('paint',mid,2.911*k,4.296,.178,.283,length,green)
    for(const p of [-2.92,1.664,6.242,10.583]){
      const h=.82*Math.min(1,Math.max(0,(10.5-p)/10))
      box('paint',p,k*2.569,center(h,4.236),.207,4.236-h,.244,green)
      if(k===1)box('paint',p,0,4.276,5.875,.266,.197,green)
      box('lamp',p+1.741,1.538*k,4.024,.175,.068,2.17,0xfff4db)
    }
  }
  registerAlcove(b,{a:at(10.211),z:at(12.39),l:x-2.157,r:x+2.157},()=>-.82)
  registerAlcove(b,{a:at(11.543),z:at(31.383),l:x+(north>0?-7.356:-4.337),r:x+(north>0?4.337:7.356)},()=>-.82)
}
