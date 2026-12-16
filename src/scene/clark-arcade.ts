import {HALF,PI,type Batch} from './geometry.ts'
import {box} from './hub-room.ts'
import type {Axis,Layout} from './hub-plan.ts'
import {plate,label,gateArrow,controlEntry} from './union-signs.ts'
import {porcelain,mosaic,frame} from './bmt-ceramic.ts'
import {face,span} from './clark-lifts.ts'

const steel=0xb4b5ae,blue=0x245281,black=0x222328
const y=3.228,gates=20.412,from=-span,to=10.633
const center=1.562,step=.83,first=center-2*step,last=center+2*step

function office(b:Batch){
  const x=gates-.237,d=-1.714
  const name=plate(b,'clark-booth-r600',1080,67,(p,w,h)=>{
    p.fillStyle='#19456b';p.fillRect(0,0,w,h)
    label(p,'CLARK ST',16,34,59,362)
    label(p,'Booth R600',w-416,34,59,406)
  })
  b.box('base',d,x,.572,1.767,1.144,3.09,0xcfcec5)
  b.box('paint',d,x,1.221,1.778,.217,3.092,blue)
  b.box('steel',d,x,1.316,1.803,.061,3.136,steel)
  b.box('glass',d,x,1.642,1.737,.605,3.06,0x596a73)
  b.box('column',d+.519,x,1.565,.269,.34,.55,black)
  b.box('light',d+.519,x+.141,1.565,.019,.315,.5,0x8bbccf)
  b.box('steel',d,x,2.107,1.833,.224,3.138,steel)
  b.box('lamp',d,x,1.976,1.66,.03,2.993,0xfffbdb)
  for(const k of [-1,1]){
    const u=x+k*.884
    b.face(name,d,x+k*.919,2.106,3.081,.19,k*HALF)
    for(const v of [d-1.532,d,d+1.532])b.box('steel',v,u,1.649,.06,.757,.047,steel)
    b.pole('steel',d+k*1.357,x,2.692,.034,1.058,steel)
    b.box('steel',d+.658,u,1.193,.284,.052,.613,steel)
    b.box('rubber',d+.658,u,1.225,.162,.013,.452,black)
  }
}

function turnstiles(b:Batch){
  for(let i=0;i<5;i++){
    const d=first+i*step
    b.box('steel',d,gates,.497,1.311,.982,.213,steel)
    b.box('steel',d,gates,.993,1.26,.176,.217,0xc4c3ba)
    b.box('steel',d,gates,1.373,.446,.619,.181,steel)
    b.box('rubber',d,gates+.241,1.376,.06,.346,.156,black)
    b.box('lamp',d,gates+.278,1.409,.012,.051,.047,0x65d78b)
    b.box('rubber',d,gates-.539,1.148,.174,.19,.197,black)
    b.box('light',d,gates-.633,1.148,.021,.137,.156,0x3773ab)
    b.pole('chrome',d,gates,1.883,.036,.442,steel)
    if(i){
      for(let j=0;j<3;j++){
        const a=j*PI*2/3
        b.rod('chrome',b.coord(d-.123,gates,.829),
          b.coord(d-.554-.185*Math.cos(a),gates+.33*Math.sin(a),.56+.268*Math.cos(a)),.024,steel)
      }
      for(let j=0;j<18;j++){
        const p=(v:number)=>b.coord(d-step/2-.415*Math.cos(PI*v/18),gates,2.089+.211*Math.sin(PI*v/18))
        b.rod('chrome',p(j),p(j+1),.036,steel)
      }
    }
  }
  const bars=(a:number,z:number)=>{
    const count=Math.ceil((z-a)/.132)
    for(let i=0;i<=count;i++)b.box('column',a+(z-a)*i/count,gates,y/2,.033,y-.053,.026,black)
    for(const h of [.11,1.116,1.827,2.618])b.box('column',(a+z)/2,gates,h,.071,.074,z-a+.062,black)
  }
  bars(-span,-3.245)
  bars(last+.111,span)
  b.box('paint',last+.847,gates+.082,1.029,.125,.105,1.092,0xe3b255)
  const exit=gateArrow(b,'Clark Street & Henry Street',0,false,'',['St George Hotel'])
  b.box('rubber',center,gates+.686,2.566,.052,.461,2.856,black)
  b.face(exit,center,gates+.717,2.566,2.829,.448,HALF)
  b.face(controlEntry(b,'23'),center,gates+.655,2.566,2.787,.445,-HALF)
  for(const k of [-1,1])b.pole('column',center+k*.969,gates+.686,2.977,.019,.519,black)
  office(b)
}

// The little arcade and both exterior doors are visible through the
// turnstiles. The paid route ends on the elevator side of the booth.
function doors(b:Batch,d:number,x:number,k:number,street:string){
  const board=plate(b,'clark-arcade-'+street,886,119,(p,w,h)=>{
    p.fillStyle='#151617';p.fillRect(0,0,w,h)
    p.fillStyle='#b23928';p.fillRect(0,6,206,h-6)
    label(p,'Exit',9,65,97,189)
    label(p,street,224,65,96,643)
  })
  b.box('light',d,x,1.526,.031,3.031,3.922,0xe6f3f7)
  b.box('glass',d,x+k*.043,1.494,.031,3.008,3.876,0xa5c9cb)
  for(const h of [.081,1.011,2.296,3.061])b.box('column',d,x+k*.103,h,.075,.079,3.922,black)
  for(let n=-2;n<=2;n++)b.box('column',d+n*.967,x+k*.089,1.54,.108,3.092,.066,black)
  b.box('rubber',d,x+k*.143,2.473,.184,.398,2.863,black)
  b.face(board,d,x+k*.242,2.473,2.836,.387,k*HALF)
}

function arcadeShops(b:Batch){
  const edge=12.469
  const tile=porcelain(b)
  b.sweep(tile,from,to,[[edge,0],[edge,y]],0xe7dfc9,1.829)
  b.sweep(tile,span,to,[[face,0],[face,y]],0xe7dfc9,1.829)
  doors(b,8.439,face-.045,-1,'Henry Street')
  doors(b,5.116,edge+.045,1,'Clark Street')
  const ad=plate(b,'clark-flower-market',972,171,(p,w,h)=>{
    p.fillStyle='#eee2c8';p.fillRect(0,0,w,h)
    label(p,'MARKET',22,61,110,882,'#872d26','left',500)
    p.fillStyle='#742423';p.fillRect(0,121,w,50)
    label(p,'Flowers    •    Sandwiches    •    Juice Bar',21,147,41,923)
  })
  const hotel=mosaic(b,'clark-hotel',1184,144,(p,w,h)=>{
    frame(p,w,h,[[0,'#48645f'],[13,'#c7a576'],[23,'#27394a']])
    label(p,'HOTEL ST. GEORGE',w/2,h/2,97,w-72,'#fff4db','center',500)
  },8,'atlas-')
  const d=-.241
  b.box('base',d,edge+.326,.422,.643,.845,5.482,0x243446)
  b.box('glass',d,edge+.113,1.588,.137,1.431,5.37,0x4c665c)
  b.box('light',d,edge+.062,1.581,.04,1.426,5.3,0xd8c099)
  b.box('paint',d,edge+.297,2.347,.712,.606,5.454,0x672926)
  b.face(ad,d,edge+.659,2.365,5.364,.581,HALF)
  for(let i=-3;i<=3;i++)b.box('column',d+i*.894,edge+.208,1.493,.086,1.473,.065,black)
  for(let i=0;i<13;i++){
    const v=d+(i-6)*.294
    const h=.379+Math.sin(i*42)*.094
    const u=edge+1.042
    b.pole('base',v,u,.222,.132,.443,0xdfd7c1)
    for(let j=0;j<4;j++){
      const tip=b.coord(v+.089*Math.sin(j*41),u+.077*Math.cos(j*41),h+.327+j*.044)
      b.rod('paint',b.coord(v,u,.381),tip,.021,0x2a5d2e)
      b.block('paint',tip.x,tip.y,tip.z,.099,.071,.087,[0xefbc49,0xf0d8d4,0xb73841,0xf1a227][(i+j)%4],i)
    }
  }
  b.face(hotel,-4.568,edge+.072,2.347,3.145,.401,HALF)
  b.box('steel',-4.563,edge+.417,.945,.775,1.89,1.243,steel)
  b.box('rubber',-4.563,edge+.823,1.118,.072,.83,.965,black)
  b.box('light',-4.563,edge+.864,1.226,.029,.487,.773,0x6c99c3)
  for(let i=0;i<3;i++)b.box('paint',-4.874+i*.313,edge+.878,.842,.054,.139,.229,
    [0xb43628,0xeaba49,0x468748][i])
}

export function arcade(state:Layout,b:Batch,axis:Axis){
  state.rooms.push(box(axis,from,span,gates+.703,face))
  const edge=12.469
  const tile=porcelain(b)
  const middle=(edge+face)/2
  b.sweep(tile,from,to,[[edge,0],[face,0]],0xb59872,1.829)
  b.sweep('base',from,to,[[edge,y],[face,y]],0xbbb5a3)
  for(const d of [from,to])b.box(tile,d,middle,y/2,face-edge,y,.11,0xe5d7ba)
  b.box('base',span,(face+gates)/2,y/2,face-gates,y,.124,0xc6bba6)
  for(let i=0;i<6;i++)b.box('paint',i*1.332-2.659,16.934,.005,6.445,.009,.046,0xdcc04b)
  for(let d=from+.126;d<to;d+=.224){
    b.box('column',d,middle,y-.073,face-edge,.139,.157,0xc7c2b1)
  }
  for(let u=edge+1.064;u<face;u+=2.292){
    b.sweep('steel',from,to,[[u-.118,y-.121],[u-.118,y-.239],[u+.118,y-.239],[u+.118,y-.121]],0x96917f)
    for(let j=0;j<8;j++){
      const step=(to-from)/8
      b.box('lamp',from+(j+.5)*step,u,y-.254,.188,.033,step-.108,0xfff3d5)
    }
  }
  turnstiles(b)
  arcadeShops(b)
}
