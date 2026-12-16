// Heins & LaFarge's control house south of 72 Street. The high monitor
// spans just the centre aisle, with low plaster ceilings over the stairs.
import {type Batch,HALF,PI} from './geometry.ts'
import {type Layout} from './hub-plan.ts'
import {box,strip} from './hub-room.ts'
import {ceramic} from './irt-surfaces.ts'
import {mosaic} from './bmt-ceramic.ts'
import {border,entryDoors,globe,pendant,streetNumber} from './verdi-house.ts'
import {bronze,cream,kiosk,patina,plaza} from './verdi-plan.ts'
import {skylight} from './verdi-canopy.ts'

const {a,z,r}=kiosk
const mid=(a+z)/2,span=2.427,edge=4.734,peak=5.49,stone=0xd5c6ac

function frieze(b:Batch){
  return mosaic(b,'knotwork',686,62,(p,w,h)=>{
    p.fillStyle='#d9cfb6';p.fillRect(0,0,w,h)
    for(const [i,c] of ['#706957','#f3efda'].entries()){
      p.lineWidth=3;p.strokeStyle=c
      for(let j=0;j<10;j++){
        const x=j*w/10
        p.beginPath();p.moveTo(x,31-i*3)
        p.bezierCurveTo(x+16,1,x+39,8,x+37,26)
        p.bezierCurveTo(x+32,49-i*3,x+14,19,x+38,14)
        p.bezierCurveTo(x+69,5,x+63,70-i*3,x+29,49)
        p.bezierCurveTo(x+9,36-i*3,x+54,20-i*3,x+w/10,31-i*3)
        p.stroke()
      }
    }
  },17,'verdi-')
}

function end(state:Layout,b:Batch,d:number,s:number){
  const opening=s===1?2.041:1.802
  const brick=ceramic(b,'brick'),tile=ceramic(b,'subway')
  entryDoors(state,b,d,s,s===1?5:4,opening*2,false)
  const arch=(u:number)=>3.109+1.138*Math.sqrt(Math.max(0,1-u*u))
  for(const j of [-1,1]){
    const outer=j>0,where=d+j*s*.084,key=outer?brick:tile
    const cladding=(x:number,y:number,lo:number,hi:number)=>{
      b.ribbon(key,outer?0xfffaed:cream,1,(t,k)=>{
        const u=x+(y-x)*t,h=k?hi:lo
        return [b.coord(where,u,h),h/1.75,u/(outer?1.017:1.435)]
      })
    }
    for(const k of [-1,1]){
      cladding(k*opening,span*k,0,4.881)
      cladding(k*span,k*r,0,2.105)
      cladding(k*span,k*r,2.794,3.176)
      for(const [l,h] of [[span,4.13],[5.665,r]])cladding(k*l,k*h,2.105,2.794)
      if(outer){
        b.ribbon(key,0xfdf5df,1,(t,q)=>{
          const u=r-(r-span)*t,h=q?3.19+t*1.405:3.175
          return [b.coord(where,k*u,h),h/1.75,u/1.077]
        })
      }
    }
    b.ribbon(key,outer?0xfffaed:cream,36,(t,k)=>{
      const u=2*t-1,h=k?peak:arch(u)
      return [b.coord(where,opening*u,h),h/1.75,opening*u/(outer?1.017:1.435)]
    })
    for(const k of [-1,1])cladding(k*opening,k*span,4.881,peak)
  }
  // The iron fanlight sits within the segmental limestone arch.
  const face=d+s*.158
  b.ribbon('glass',0xc0d2c1,30,(t,k)=>{
    const u=2*t-1
    return [b.coord(d,u*opening,k?arch(u):2.366),t,k]
  })
  for(let j=-7;j<=7;j++){
    const u=j/7,x=u*opening,high=arch(u),w=j%3?.021:.07
    b.box('column',d,x,(high+2.383)/2,w,high-2.383,.083,patina)
    for(const k of [-1,1])border(b,d-.05*s,x+k*.049,high-.205,.05,.053,.014,patina,0,PI*1.76)
  }
  for(const [depth,thick,tone] of [[-.115,.108,patina],[.104,.328,stone],[.127,.071,0xa99b83],[.146,.042,cream]])
    border(b,d+depth*s,0,3.109,opening,1.138,thick,tone)
  for(const k of [-1,1]){
    const u=k*(opening+.169)
    for(let j=0;j<7;j++)
      b.box('base',d,u,(j+.5)*.448,j%2===0?.385:.297,.441,.403,stone)
    b.box('base',face,u,3.145,.394,.367,.212,stone)
    b.box('column',face+.16*s,u,3.242,.087,.185,.231,patina)
    globe(b,face+.245*s,u,3.096,.134)
    b.box('base',face,k*(r+span)/2,.352,r-span,.702,.159,0xbfb097)
    b.box('base',d,k*(r-.169),1.639,.317,3.274,.31,stone)
    const x=k*4.897
    b.box('glass',d,x,2.429,1.533,.747,.037,0xdac9af)
    for(const h of [2.094,2.805])b.box('base',d,x,h,1.679,.081,.194,stone)
    for(const delta of [-.761,0,.761])b.box('base',d,x+delta,2.451,.057,.69,.126,bronze)
    b.rod('column',b.coord(d,0,2.975),b.coord(d,k*.952,2.674),.057,patina,.078)
  }
  b.box('base',face,0,4.407,.45,.53,.179,stone)
  b.box('column',d,0,2.522,1.881,.308,.175,bronze)
  b.box('base',face,0,4.844,span*2+.119,.127,.188,stone)
  // Stepped Flemish parapet and the raised cross bearing the 72.
  b.ribbon(brick,0xfff3d1,24,(t,k)=>{
    const u=t*2-1,x=u*1.442
    const h=k?5.499+1.078*Math.sqrt(Math.max(0,1-u*u)):5.463
    return [b.coord(d+s*.085,x,h),h/1.75,x/1.127]
  })
  border(b,face,0,5.493,1.395,1.061,.113,stone)
  streetNumber(b,face,s,5.734,false)
  for(const k of [-1,1]){
    border(b,face,k*2.085,6.029,.612,.569,.097,stone,k>0?PI:1.5*PI,k>0?PI*1.5:2*PI)
    b.box('base',face,k*2.247,5.476,.442,.134,.19,stone)
    globe(b,face,k*2.247,5.661,.135,false)
  }
}

function monitor(b:Batch){
  const trim=frieze(b),tile=ceramic(b,'subway')
  for(const k of [-1,1]){
    const x=k*span
    b.sweep(tile,a,z,[[x,3.036,.751],[x,edge,1.194]],0xfffae7,1.216)
    b.sweep(skylight(b,false),a,z,[[0,peak],[x,edge]],0xfffaed,3.072)
    b.sweep('column',a,z,[[x,4.488],[k*(r+.177),3.119]],0x4f5950)
    for(const [h,w] of [[2.952,.255],[3.027,.317],[3.105,.244],[3.154,.332],[edge,.218]])
      b.box('base',mid,x,h,w,.059,z-a,stone)
    for(let j=0;j<9;j++)b.ribbon(trim,cream,1,(t,i)=>
      [b.coord(a+(z-a)*(j+t)/9,x+(i-.5)*.208,2.916),t,i])
    // Raised ceiling, plaster panels and relief bands over the stair flanks.
    const u=k*(span+r)/2
    b.box('paint',mid,u,3.129,r-span,.221,z-a,cream)
    for(const i of [1.937,3.937])strip(b,a+.163,z-.165,x+k*i,3.081,true)
    b.box('column',mid,k*.361,peak-.139,.141,.124,z-a,bronze)
    for(let j=0;j<=30;j++){
      const d=a+j*(z-a)/30
      b.rod('column',b.coord(d,0,peak),b.coord(d,x,edge),.034,bronze,.059)
    }
    for(const d of [-16.719,-12.258,-7.127,-2.466]){
      b.box('base',d,u,3.014,r-span,.139,.238,stone)
      b.face(trim,d,u,2.941,r-span,.223,0,0xfff6d8,HALF)
    }
  }
  b.box('column',mid,0,peak-.063,.157,.119,z-a,bronze)
  for(const d of [-16.719,-12.258,-7.127,-2.466]){
    border(b,d,0,3.191,span-.067,2.007,.084,patina)
    b.box('column',d,0,3.194,2*span,.081,.099,patina)
    b.pole('column',d,0,4.354,.032,2.174,patina)
    for(const k of [-1,1])for(const j of [-1,1]){
      const x=.537*k,z=d+j*.496
      b.rod('column',b.coord(d,0,4.028),b.coord(z,x,4.032),.029,patina)
      b.pole('steel',z,x,3.917,.025,.249,bronze)
      pendant(b,z,x,3.681)
    }
  }
}

function columns(state:Layout,b:Batch){
  for(const k of [-1,1])for(const d of [-12.258,-7.127]){
    const x=k*span
    b.box('column',d,x,1.518,.178,3.036,.178,patina)
    for(const [v,y,w] of [[.086,.172,.29],[.196,.061,.257],[.262,.058,.222],
      [2.675,.062,.215],[2.811,.226,.275],[2.936,.085,.396]]){
      b.box('column',d,x,v,w,y,w,bronze)
    }
    for(const j of [-1,1]){
      const h=2.86
      b.rod('column',b.coord(d,x,2.638),b.coord(d,x+j*.253,h+.061),.058,patina,.141)
      border(b,d-.084,x+j*.17,h,.062,.059,.017,0x778675,0,PI*1.96)
    }
    state.blocks.push(box(plaza,d-.121,d+.121,x-.127,x+.127))
  }
}

function walls(b:Batch){
  const tile=ceramic(b,'subway'),brick=ceramic(b,'brick')
  for(const k of [-1,1]){
    const x=k*r
    const bay=(start:number,end:number,lo:number,hi:number)=>{
      b.sweep(brick,start,end,[[x+k*.111,lo],[x+k*.111,hi]],0xfff4d6,1.84)
      b.sweep(tile,start,end,[[x,lo],[x,hi]],0xfffbeb,1.373)
    }
    bay(a,z,0,2.109);bay(a,z,2.696,3.104)
    b.box('base',mid,x,.144,.087,.288,z-a,0x635e53)
    b.box('base',mid,x,2.929,.227,.078,z-a,stone)
    let start=a
    for(let i=0;i<10;i++){
      const d=a+.979+i*(z-a-1.95)/9
      bay(start,d-.396,2.109,2.696)
      start=d+.396
      for(const j of [-1,1]){
        b.box('base',d+j*.365,x,2.401,.287,.637,.064,stone)
        b.box('column',d+j*.342,x-k*.143,2.401,.051,.62,.034,bronze)
        b.box('base',d,x,2.401+j*.294,.301,.063,.817,stone)
      }
      b.box(skylight(b,false),d,x-k*.11,2.401,.022,.568,.679,0xece9d6)
      b.box('steel',d,x-k*.108,2.091,.272,.036,.817,0x868579)
    }
    bay(start,z,2.109,2.696)
  }
}

export function original(state:Layout,b:Batch){
  walls(b);columns(state,b);monitor(b)
  end(state,b,a,-1);end(state,b,z,1)
}
