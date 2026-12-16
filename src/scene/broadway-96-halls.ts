import {type Batch,HALF} from './geometry.ts'
import {type Layout,type Room,local,position} from './hub-plan.ts'
import {box,corners,run,skin,strip} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {cuts} from './paid-wells.ts'
import {spanFlight} from './hub-paid.ts'
import {panel} from './mixed-station.ts'
import {wayfinding} from './union-stairs.ts'
import {helpPoint,litterBin} from './nyc-furniture.ts'
import {inlay} from './broadway-96-tile.ts'
import {gates,turn} from './broadway-96-control.ts'
import {globe} from './broadway-96-entry.ts'
import {corner,gateX,iron,mezz,pass,plaza,red,steel,street,transverse,underD} from './broadway-96-plan.ts'

// A short east-west tunnel between two T-shaped stair landings. The
// original route out to the sidewalks ends at the two red tablets.
export function underpass(state:Layout,b:Batch){
  const y=2.679,c=underD
  const {above}=cuts(state,pass.h)
  const cross=box(pass,c-1.739,c+1.739,-4.49,4.49)
  const ends=[-1,1].map(k=>({k,d:c,w:3.478}))
  lobby(state,b,state.main,cross,y,{open:ends,band:0,tone:1.052})
  for(const k of [-1,1]){
    const q=box(pass,c-11.72,c+11.72,k*4.49,k*7.38)
    const holes=above.filter(h=>k*local(pass,position(h.axis,h.a,h.l)).x>0)
    lobby(state,b,state.main,q,y,{band:0,tone:1.05,above:holes,
      open:[{...ends[0],k:-k}],lights:[k*5.946]})
    run(state,b,pass,()=>{
      inlay(b,c-2.08,c+2.08,k*7.38,-k,true)
      for(const side of [-1,1]){
        const d=c+side*1.63
        b.pipe('steel',d,d+side*.41,k*7.25,.949,.026,steel)
        b.rod('steel',b.coord(d,k*7.25,.949),b.coord(d,k*7.38,.949),.029,steel)
      }
    })
  }
  run(state,b,transverse(c,0,pass.h),()=>{
    strip(b,-4.48,4.48,0,y-.043)
    for(const k of [-1,1]){
      inlay(b,-4.49,4.49,k*1.739,-k)
      b.pipe('steel',-4.49,4.49,k*1.589,y-.116,.042,0xafaba0)
      b.sweep('base',-4.49,4.49,[[k*1.247,.006],[k*1.739,.006]],0x746f68)
      b.box('column',k*1.961,k*1.648,1.421,.111,1.365,2.017,iron)
      for(const t of [-1,1])
        b.face(t<0?'ad0':'ad2',k*1.961+t*.49,k*1.569,1.421,.919,1.243,-k*HALF)
      b.box('column',k*1.964,k*1.57,1.421,.041,1.311,.034,iron)
    }
  })
}

const y=2.976,railGreen=0x245848
const narrow=2.682,split=corner+6.739

function curb(state:Layout,b:Batch,k:number,holes:Room[]){
  const x=k*gateX
  const terrace=box(plaza,corner-13.779,corner+13.779,k*14.181,k*19.117)
  skin(state,b,corners(terrace),street,holes,false,1.29)
  state.rooms.push(terrace)
  run(state,b,plaza,()=>{
    b.box('cement',corner,k*14.187,-.096,.204,.189,27.559,0xc0b8a7)
    for(let i=-8;i<=8;i++)b.box('base',corner+i*1.564,k*18.467,.002,1.21,.004,.011,0x6a675e)
    for(const s of [-1,1]){
      const rear=corner+s*2.16,head=corner+s*9
      for(const side of [-1,1]){
        const edge=x+side*.991
        for(const h of [.173,1.036])b.pipe('column',head,rear,edge,h,.044,railGreen)
        for(let i=0;i<=46;i++)b.box('column',rear+s*i*6.84/46,edge,.561,.031,.921,.032,railGreen)
        for(let i=0;i<=4;i++){
          const d=rear+s*i*1.71
          b.box('column',d,edge,.564,.117,1.128,.117,railGreen)
          b.box('column',d,edge,1.111,.151,.108,.151,railGreen)
          b.box('paint',d,edge,.119,.176,.238,.176,railGreen)
        }
      }
      b.box('column',rear,x,.798,2.11,1.596,.142,railGreen)
      b.box('rubber',rear,x,1.202,2.029,.479,.197,iron)
      for(const t of [-1,1])
        b.face(wayfinding(b,'96 Street Station','123'),rear+t*.116,x,1.201,1.954,.43,t<0?0:Math.PI)
      const pole=x-k*.984
      b.pole('column',head,pole,1.051,.053,2.102,railGreen)
      globe(b,head,pole,2.281,.175)
    }
  })
}

// Both pairs of curb stairs rise away from their shared landings.
// The long approach remains on the paid side of the two gate lines.
function corners94(state:Layout,b:Batch){
  const hall=box(mezz,corner-6.739,split,-11.658,11.658)
  lobby(state,b,state.main,hall,y,{lights:[-10.13,-7.38,-3.562,0,3.562,7.38,10.13],
    open:[{k:2,d:0,w:narrow*2},...[-1,1].map(k=>({k,d:corner,w:8.448}))],band:red})
  for(const k of [-1,1]){
    const out=transverse(corner,0,mezz.h,k)
    gates(state,b,out,11.658,1,'94 St & Broadway|'+(k<0?'SW corner':'SE corner'),false)
    const x=k*gateX,above:Room[]=[],holes:Room[]=[]
    for(const side of [-1,1]){
      const a=corner+side*2.16
      const foot=side>0?mezz:{...mezz,s:-mezz.s,c:-mezz.c}
      const q=spanFlight(state,b,state.main,foot,a*side,x*side,1.981,street,y,railGreen)
      above.push(q.low);holes.push(q.high)
    }
    const end=box(mezz,corner-9.547,corner+9.547,k*11.658,k*18.017)
    lobby(state,b,state.main,end,y,{above,lights:[k*12.682,k*14.53,x],
      open:[{k:-k,d:corner,w:8.448}],band:0x9b5148})
    run(state,b,mezz,()=>{
      inlay(b,corner-2.16,corner+2.16,k*18.017,-k)
      helpPoint(b,corner+4.977,k*11.417,0,-k)
      state.blocks.push(box(mezz,corner+4.794,corner+5.16,k*11.283,k*11.658))
    })
    curb(state,b,k,holes)
  }
  run(state,b,plaza,()=>{
    b.box('cement',corner,0,-.263,28.526,.228,19.025,0x484848)
    b.box('stone',corner,0,-.087,4.458,.161,19.025,0xb7ad9c)
    for(const k of [-1,1])for(const x of [6.279,10.137])
      for(let j=-1;j<=1;j++)b.box('paint',corner+j*7.214,k*x,-.14,.094,.012,3.331,0xeae2d3)
  })
}

export function south(state:Layout,b:Batch){
  const {holes}=cuts(state,mezz.h)
  const approach=box(mezz,split,-78.843,-narrow,narrow)
  const upper=box(mezz,-78.843,-64.7,-7.698,7.698)
  const from={k:-2,d:0,w:2*narrow},to={...from,k:2}
  lobby(state,b,state.main,upper,y,{holes,open:[from],lights:[-5.953,-2.228,2.228,5.953],band:0})
  lobby(state,b,state.main,approach,y,{open:[from,to],lights:[-1.181,1.181],band:0})
  const exit=wayfinding(b,'Exit 94 St & Broadway')
  const board=wayfinding(b,'Uptown & Downtown','123')
  run(state,b,mezz,()=>{
    for(const k of [-1,1]){
      inlay(b,upper.a,upper.z,7.698*k,-k)
      inlay(b,split,approach.z,narrow*k,-k)
      litterBin(b,-84.38,narrow*k-k*.452,0)
      state.blocks.push(box(mezz,-84.782,-83.982,k*(narrow-.798),k*narrow))
      const plate=turn(b,k>0?'Uptown & The Bronx':'Downtown & Brooklyn',k)
      panel(b,-77.769,k*1.493,y,2.767,plate,exit)
      panel(b,corner+4.96,k*1.489,y,2.811,board,turn(b,k>0?'94 St SE corner':'94 St SW corner',-k))
    }
    for(const d of [-106.78,-89.23])panel(b,d,0,y,2.778,board,exit)
    for(let d=split+1.371;d<approach.z;d+=3.048){
      b.box('cement',d,0,y-.073,narrow*2,.139,.278,0xafaca3)
      b.box('column',d,0,y-.14,narrow*2,.036,.223,0x6e6b66)
    }
  })
  corners94(state,b)
}
