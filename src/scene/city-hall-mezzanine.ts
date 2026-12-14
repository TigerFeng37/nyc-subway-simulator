import {domeSails} from './city-hall-sails.ts'
import {oculus} from './city-hall-oculus.ts'
import {PI,HALF,type Batch} from './geometry.ts'
import type {CityHallTiles} from './nyc-terminal-faience.ts'
import {stairHall} from './city-hall-shapes.ts'
import {litArch,lamp,reliefTile} from './city-hall-ceramic.ts'

const {radius,half,rise,centre,top,sill,dome}=stairHall
const jade=0x30503c,ivory=0xf5e3b9,bronze=0x936d35

function rotunda(b:Batch,t:CityHallTiles){
  b.box('cement',0,centre,top-.079,radius*2,.15,radius*2,0x887764)
  b.ribbon(t.floor,0xb5a393,1,(u,k)=>[b.coord(radius*(u*2-1),centre+radius*(k*2-1),top),2*u,2*k])
  // Four intersecting sails and diagonal ribs with a glazed opening at
  // the crown. Interpolate from each wall to the circular oculus rim.
  domeSails(b,t)
  const high=(r:number)=>sill+dome*Math.sqrt(Math.max(0,1-.5*(r/radius)**2))
  for(let j=0;j<4;j++){
    const a=j*HALF,c=Math.cos(a),s=Math.sin(a)
    const point=(l:number,w:number,h:number)=>b.coord(s*l+c*w,centre+c*l-s*w,h)
    b.ribbon(t.white,0xfee9c4,48,(u,k)=>{
      const angle=(u-.5)*PI,w=radius*Math.sin(angle)
      const base=j!==2?sill:Math.abs(w)<half?sill+rise*Math.sqrt(1-(w/half)**2):sill
      const y=k?high(Math.hypot(radius,w))+.034:base-.011
      return [point(radius,w,y),w/2.32,y/2.32,k?.79:1]
    })
    const arch=(u:number,h:number,depth:number)=>{
      const angle=(u-.5)*PI
      return point(radius-depth,(radius-h)*Math.sin(angle),sill+(dome/Math.SQRT2-h)*Math.cos(angle))
    }
    b.ribbon('column',0x493421,96,(u,k)=>[arch(u,.14*k,.051),u,k])
    for(let i=0;i<48;i++)reliefTile(b,t,i%2?0x506c45:0x61794f,(u,v,h)=>
      arch((i+u)/48,.123*v,.054+h),.011,2)
    const diagonal=(u:number,side:number,dy=0)=>{
      const r=radius*Math.SQRT2*Math.cos(u*Math.acos(1.506/(radius*Math.SQRT2)))
      return point((r+side)/Math.SQRT2,(r-side)/Math.SQRT2,high(r)-.074+dy)
    }
    const sockets=[10,22,34]
    litArch(b,t,40,sockets,(u,v,h)=>diagonal(u,.56*(v-.5),-h))
    for(const v of [-.28,.28])b.ribbon('column',0x523829,80,(u,k)=>[diagonal(u,v,.128*k-.008),u,k])
    for(const socket of sockets){
      const pos=diagonal((socket+.5)/40,0,-.13)
      const f=b.frame(0),dx=pos.x-f.x,dz=pos.z-f.z
      lamp(b,f.dx*dx+f.dz*dz,f.dx*dz-f.dz*dx,pos.y-f.y)
    }
    if(j===2)continue
    b.ribbon(t.wall,0xdcb083,1,(u,k)=>[point(radius,radius*(2*u-1),top+k*(sill-top)),u*2.38,k*.58])
    const band=(h:number,size:number,key:string,col:number)=>{
      const p=point(radius-.038,0,h)
      b.block(key,p.x,p.y,p.z,.098,size,radius*2,col,b.frame(0).yaw+a)
    }
    band(sill-.086,.172,t.stone,ivory)
    band(sill+.071,.138,'paint',jade)
    band(top+.06,.12,'column',0x806c54)
  }
  oculus(b,t,centre,high)

}

// The old street stairs have paired metal closures set under tiled
// arches. Recess the leaves behind the return and the inner steel trim.
function formerExit(b:Batch,t:CityHallTiles,s:number){
  const d=(h:number)=>s*(radius-h)
  const w=1.462,arch=1.258
  const door=(u:number,v:number,h:number)=>{
    const a=(u-.5)*PI
    return b.coord(d(h),centre+(w+v)*Math.sin(a),sill+(arch+v)*Math.cos(a))
  }
  b.ribbon('paint',0x34433b,64,(u,k)=>{
    const a=(u-.5)*PI
    return [b.coord(d(.101),centre+(w+.016)*Math.sin(a),
      k?sill+(arch+.013)*Math.cos(a):top),u,k,k?.87:.58]
  })
  b.ribbon('column',0x514231,64,(u,k)=>[door(u,.205*k,.131),u,k])
  b.ribbon('steel',0x414739,64,(u,k)=>[door(u,0,.1+k*.055),u,k])
  for(let i=0;i<32;i++){
    reliefTile(b,t,i%2?0x4f724c:0x506844,(u,v,h)=>door((i+u)/32,.185*v,.133+h),.016,2)
  }
  for(const [a,z,h,color] of [[-.014,.018,.156,0x23261e],[.017,.031,.157,0x988661],
    [.183,.199,.149,0x7a6a41],[.2,.214,.142,0x493726]]){
    b.ribbon('paint',color,64,(u,k)=>[door(u,k?z:a,h),u,k])
  }
  const height=sill+arch-top
  b.box('rubber',d(.112),centre,top+height*.5,.025,height,.024,0x100f09)
  b.box('steel',d(.135),centre,top+.027,2*w,.053,.113,0x6b5844)
  for(const j of [-1,1]){
    const x=centre+(w+.094)*j,handle=centre+j*.104
    b.box('column',d(.09),x,(sill+top)/2,.192,sill-top,.109,jade)
    b.box('paint',d(.135),centre+j*w,(top+sill)/2,.04,sill-top,.061,0x23261e)
    b.box('steel',d(.114),handle,top+1.008,.101,.223,.029,0x594d3d)
    const pull=(h:number,y:number)=>b.coord(d(h),handle,top+y)
    for(const y of [.93,1.086])b.rod('steel',pull(.123,y),pull(.2,y),.016,bronze)
    b.rod('steel',pull(.2,.918),pull(.2,1.098),.017,bronze)
    const hinge=centre+j*(w-.046)
    for(const y of [.216,.618,1.019,1.414]){
      b.box('steel',d(.114),hinge-.057*j,top+y,.166,.056,.023,0x534a39)
      b.pole('steel',d(.14),hinge,top+y,.028,.112,0x877047)
      for(const dx of [.049,.117]){
        const bolt=centre+j*(w-.046-dx)
        b.rod('steel',b.coord(d(.126),bolt,top+y),b.coord(d(.137),bolt,top+y),.012,0x967f55)
      }
    }
  }
  b.box('steel',d(.116),centre+.068,top+1.354,.236,.046,.024,0x725d42)
  b.box('steel',d(.139),centre+.043,top+1.315,.058,.075,.031,0xad8a46)
}

function fittings(b:Batch,t:CityHallTiles){
  // Wall box and remnants of the iron fittings at the far end of the hall.
  const x=centre+radius
  b.box('column',0,x-.094,sill+.352,.187,.724,.517,0x332922)
  b.box('steel',0,x-.19,sill+.362,.031,.558,.411,0x665d4c)
  for(const y of [.021,.348,.678])
    b.box('steel',0,x-.168,sill+y,.172,.053,.55,0x392f27)
  for(const s of [-1,1]){
    b.box('steel',s*.215,x-.211,sill+.362,.045,.643,.033,0x342b20)
    b.box('steel',s*.148,x-.21,sill+.186,.03,.179,.013,0xa69671)
  }
  for(let j=0;j<7;j++){
    const y=sill+.417+.032*j
    b.box('steel',0,x-.215,y,.029,.014,.323,0x27201a,0,0,.272)
  }
  b.box(t.stone,0,x-.221,sill+.186,.016,.166,.261,0xbaa37e)
  b.rod('steel',b.coord(0,x-.225,sill+.189),b.coord(0,x-.242,sill+.189),.036,0x493c29)
  for(let i=0;i<16;i++){
    const d=i*.395-2.9625
    b.rod('steel',b.coord(d,x-.37,top),b.coord(d,x-.102,top+.826),.024,0x413526)
    b.box('column',d,x-.365,top+.017,.143,.033,.106,0x504130)
    b.pole('steel',d,x-.106,top+.81,.031,.095,0x574027)
    if(i%4===0){
      b.rod('steel',b.coord(d,x-.127,top+.87),b.coord(d,x,top+.87),.05,0x54402b)
      b.rod('steel',b.coord(d,x-.05,top+.87),b.coord(d,x,top+.87),.098,0x362b22)
    }
  }
  b.box('steel',0,x-.366,top+.05,.057,.068,6.117,0x3e342c)
}

export function mezzanine(b:Batch,t:CityHallTiles){
  rotunda(b,t)
  formerExit(b,t,-1)
  formerExit(b,t,1)
  fittings(b,t)
}
