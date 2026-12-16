// NYW&B Administration Building. The restored front has five arched
// bays under paired windows, between projecting four-storey pavilions.
// Dimensions across the front follow the 2013 restoration photographs.
import {CylinderGeometry,SphereGeometry} from 'three'
import {type Batch,PI,HALF} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {entranceFace,plate} from './union-signs.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {inlay} from './bronx-180-mosaic.ts'
import {mercury} from './bronx-180-clock.ts'
import {ivory,passage} from './bronx-180-plan.ts'
import {portal,villa} from './bronx-180-hall.ts'

const front=70.612,projection=71.501,span=3.096,wide=span*2.5
const joint=0xd7c4a7,stone=0xefe1c9,shade=0xb8a991,reveal=0xdfceb3
const black=0x262729,sash=0x30332f,navy=0x404858
const disk=new CylinderGeometry(.5,.5,1,36).rotateX(HALF)
const ball=new SphereGeometry(.5,10,8)
const lantern=new CylinderGeometry(.481,.319,1,6)
const cap=new CylinderGeometry(.057,.5,1,6)

function arch(b:Batch,d:number,x:number,y:number,r:number,w:number,c:number,steps=18){
  b.ribbon('base',c,steps,(t,k)=>{
    const a=PI*t,radius=r+k*w
    return [b.coord(d,x+radius*Math.cos(a),y+radius*Math.sin(a)),t,k]
  })
}

function medallion(b:Batch,d:number,x:number,y:number,r:number){
  b.place(disk,'base',d,x,y,2.21*r,2.21*r,.074,shade)
  b.place(disk,'base',d+.034,x,y,2*r,2*r,.059,joint)
  for(let i=0;i<6;i++){
    const a=i*PI/3
    b.place(ball,'base',d+.071,x+.501*r*Math.cos(a),y+.501*r*Math.sin(a),
      .683*r,.407*r,.039,stone,0,0,a)
  }
  b.place(ball,'base',d+.073,x,y,.67*r,.67*r,.047,reveal)
}

// Tall metal casements, with the half-round lights over each narrow
// leaf and a larger, shallow blind arch common to each group.
function sashSet(b:Batch,d:number,x:number,y:number,height:number,n:number,curve=true,side=1){
  const spacing=n===3?.82:.848,w=n===3?.659:.616,r=w/2
  if(curve){
    const rad=n===3?1.269:.921,spring=y+height-.221
    arch(b,d+.047*side,x,spring,0,rad+.066,joint)
    arch(b,d+.061*side,x,spring,rad,.08,shade)
    arch(b,d+.091*side,x,spring,rad+.074,.046,stone)
    b.box('base',d+.019*side,x,(y+spring)/2,rad*2,spring-y,.062,0xe4d5bb)
    for(const k of [-1,1]){
      b.box('base',d+.041*side,x+k*rad,(y+spring)/2,.087,spring-y,.092,joint)
      b.box('base',d+.112*side,x+k*.409,(y+spring)/2,.056,spring-y,.109,stone)
    }
    medallion(b,d+.097*side,x,spring+.457,.154)
  }
  for(let i=0;i<n;i++){
    const u=x+(i-(n-1)/2)*spacing,h=height-(curve?r:0)
    if(curve){
      arch(b,d+.118*side,u,y+h,0,r,sash,11)
      arch(b,d+.124*side,u,y+h,.016,r-.061,0x596568,11)
      arch(b,d+.131*side,u,y+h,r+.018,.034,ivory,11)
    }
    b.box('base',d+.077*side,u,y+h*.5,w,h,.077,black)
    b.box('paint',d+.118*side,u,y+h*.5,w-.076,h-.069,.026,i%2?0x586469:0x484f53)
    b.box('base',d+.139*side,u,y+height*.5,.024,height,.035,sash)
    const count=Math.ceil(h/.511)
    for(let j=1;j<=count;j++)b.box('base',d+.14*side,u,y+h*j/count,w,.029,.041,sash)
  }
  b.box('base',d+.121*side,x,y-.06,n*spacing+.182,.116,.189,stone)
}

function balcony(b:Batch,d:number,x:number){
  for(const [y,w,h,len] of [[8.716,2.291,.146,.824],[8.863,2.541,.17,.976],[9.023,2.238,.136,.903],[9.69,2.268,.119,.921]]){
    if(y<=9.03)b.box('base',d+len/2,x,y,w,h,len,stone)
    else{
      b.box('base',d+len-.085,x,y,w,h,.237,stone)
      for(const k of [-1,1])b.box('base',d+len/2,x+k*1.014,y,.217,h,len,stone)
    }
  }
  for(const dx of [-.94,0,.94]){
    b.box('base',d+.228,x+dx,8.426,.274,.541,.36,joint)
    b.place(ball,'base',d+.431,x+dx,8.543,.302,.327,.384,stone)
    b.box('base',d+.811,x+dx,9.37,.199,.617,.198,ivory)
  }
  for(const k of [-1,1])for(let j=0;j<4;j++){
    const u=x+k*(.187+j*.18)
    b.pole('base',d+.819,u,9.337,.048,.593,stone)
    b.place(ball,'base',d+.819,u,9.289,.137,.282,.137,ivory)
    b.pole('base',d+.124+j*.17,x+1.016*k,9.336,.061,.589,stone)
  }
}

function roof(b:Batch,a:number,z:number,x:number,w:number,h:number,rise:number){
  const tiles=exteriorSkin(b,'roof'),m=(a+z)/2,len=z-a,half=w/2
  const soffit=0x453a2d
  b.box('base',m,x,h-.102,w,.199,len,soffit)
  const hip=Math.min(w/2,len/2)*.976
  for(const k of [-1,1]){
    b.ribbon(tiles,0xa74b32,1,(t,j)=>{
      const offset=t-.5,side=x+k*(half-j*hip)
      return [b.coord(m+offset*(len-2*j*hip),side,h+j*rise),offset*(len-2*j*hip)/1.59,j*hip/1.22]
    })
    b.ribbon(tiles,0xad5239,1,(t,j)=>{
      const offset=t-.5,end=m+k*(len/2-j*hip)
      return [b.coord(end,x+offset*(w-2*j*hip),h+j*rise),offset*(w-2*j*hip)/1.59,j*hip/1.22]
    })
    b.box('base',m,x+k*(half-.024),h-.091,.083,.227,len,0x69462f)
    b.box('base',m+k*(len/2-.024),x,h-.091,w,.227,.083,0x69462f)
    for(let d=a+.117;d<z;d+=.457)b.box('base',d,x+k*(half-.487),h-.257,1,.135,.145,soffit)
    for(let u=x-half+.12;u<x+half;u+=.457)b.box('base',m+k*(len/2-.483),u,h-.257,.145,.135,1,soffit)
    for(const j of [-1,1])b.rod('base',b.coord(m+k*(len/2-.021),x+j*half,h+.041),
      b.coord(m+k*(len/2-hip),x+j*(half-hip),h+rise),.083,0x9c5139)
  }
  b.box('base',m,x,h+rise-.034,w-2*hip+.127,.162,len-2*hip+.127,0x97533d)
}

function tower(b:Batch,k:number){
  const d=projection,width=5.487,x=k*(wide+width/2)
  const back=57.051,mid=(back+d)/2,len=d-back
  b.box('base',mid,x,7.471,width,19.057,len,ivory)
  for(const j of [-1,1]){
    const edge=x+j*(width/2-.291)
    b.box('base',d+.042,edge,8.285,.557,17.42,.127,stone)
    b.box('base',back-.042,edge,8.285,.557,17.42,.127,stone)
    for(const h of [3.051,5.836,12.884])
      b.box('base',d+.097,edge,h,.628,.14,.185,joint)
  }
  for(const [y,h] of [[5.749,.237],[12.853,.248],[16.872,.196]])
    b.box('base',mid,x,y,width+.207,h,len+.298,stone)
  arch(b,d+.062,x,3.062,1.391,.084,joint)
  for(const j of [-1,1]){
    b.box('base',d+.051,x+j*1.428,1.532,.097,3.064,.107,joint)
    b.box('base',d+.119,x+j*.631,1.75,.184,2.17,.215,stone)
    b.box('base',d+.167,x+j*.617,.649,.217,.237,.238,joint)
  }
  b.box('base',d+.068,x,1.827,1.112,1.912,.115,sash)
  b.box('paint',d+.155,x,1.84,.942,1.771,.076,0x5e6e73)
  for(let j=-3;j<=3;j++)b.box('column',d+.224,x+j*.129,1.798,.028,1.728,.039,black)
  for(const y of [1.221,2.302])b.box('column',d+.239,x,y,.994,.034,.035,black)
  for(const [y,w] of [[.787,1.56],[2.746,1.529],[2.873,1.774]])b.box('base',d+.17,x,y,w,.119,.348,joint)
  sashSet(b,d,x,6.446,1.576,2,false)
  sashSet(b,d,x,8.973,2.307,2)
  sashSet(b,d,x,13.119,2.284,3)
  sashSet(b,back,x,13.119,2.284,3,true,-1)
  sashSet(b,back,x,8.973,2.307,2,true,-1)
  balcony(b,d,x)
  // Side casements visible above the railway viaduct.
  for(const j of [-1,1]){
    const at=x+j*(width/2+.039)
    for(const d of [60.217,64.231,68.36]){
      for(const y of [6.223,8.781,13.24]){
        b.box('base',d,at,y+.955,.082,1.91,1.298,shade)
        b.box('paint',d,at+j*.058,y+.955,.054,1.791,1.185,0x50565b)
        b.box('base',d,at+.096*j,y+.96,.059,1.874,.075,sash)
        b.box('base',d,at+.096*j,y+1.267,.059,.055,1.189,sash)
        b.box('base',d,at+.083*j,y,.173,.094,1.42,stone)
      }
    }
  }
  roof(b,back-.82,d+.971,x,width+1.853,17.488,1.048)
}

function pendant(b:Batch,d:number,x:number){
  b.pole('paint',d,x,4.492,.215,.088,black)
  b.pole('paint',d,x,4.089,.019,.802,black)
  b.place(cap,'paint',d,x,3.714,.443,.116,.443,black)
  b.place(lantern,'strip',d,x,3.406,.416,.511,.416,0xffedc6)
  for(let j=0;j<6;j++){
    const a=PI*j/3,u=Math.sin(a),v=Math.cos(a)
    b.rod('paint',b.coord(d+.134*u,x+.134*v,3.145),b.coord(d+.206*u,x+.206*v,3.67),.017,black)
  }
  b.pole('paint',d,x,3.169,.155,.068,black)
  b.pole('paint',d,x,3.087,.056,.139,black)
}

function doors(state:Layout,b:Batch){
  const d=portal,w=1.936
  const station=plate(b,'east-180-main',1043,191,entranceFace('E 180 St','25',true))
  for(const n of [-2,-1,0,1,2]){
    const x=n*span
    const open=Math.abs(n)<2
    if(open){
      b.box('column',d,x,2.672,w+.122,.453,.253,navy)
      b.face(station,d+.139,x,2.68,w-.126,.374,PI)
      inlay(b,n+1,d+.182,x,2.927,2.037,1.23,1,1.012,true)
      arch(b,d+.188,x,3.137,1.018,.071,reveal)
      for(const k of [-1,1]){
        const u=x+.977*k
        b.box('column',d,u,1.44,.137,2.881,.227,navy)
        b.box('column',d+.466,u,1.12,.079,2.233,.941,navy)
        b.box('glass',d+.471,u+k*.052,1.381,.023,1.25,.844,0xa5bec1)
        b.box('steel',d+.45,u-k*.062,1.011,.079,.063,.773,0xc1c4bb)
        state.blocks.push(box(passage,d-.154,d+.964,u-.081,u+.081))
      }
    }else{
      b.box('base',d,x,1.491,w+.222,2.988,.26,navy)
      b.box('paint',d+.149,x,1.435,w-.051,2.633,.042,0x718184)
      arch(b,d+.139,x,2.89,0,1.032,navy)
      for(let j=-4;j<=4;j++)b.box('column',d+.187,x+.211*j,1.491,.032,2.753,.038,black)
      state.blocks.push(box(passage,d-.179,d+.228,x-1.11,x+1.11))
    }
    for(const k of [-1,1]){
      const u=x+k*(span/2+.508)
      b.box('base',d-.017,x+k*1.287,2.253,.524,4.566,.324,ivory)
      b.box('base',d-.032,u-k*.508,2.259,.116,4.543,.376,stone)
      state.blocks.push(box(passage,d-.194,d+.203,x+k*1.009,x+k*1.551))
    }
    b.box('base',d-.037,x,3.717,2.071,1.676,.205,ivory)
    for(const p of [66.927,68.978])pendant(b,p,x)
  }
}

function loggia(state:Layout,b:Batch){
  const d=front,r=1.352,h=2.986
  for(const n of [-2,-1,0,1,2]){
    const x=n*span
    // The intrados has real depth and no hidden rectangular infill.
    for(const s of [d,d-.454]){
      b.ribbon('base',ivory,32,(t,k)=>{
        const a=PI*t
        return [b.coord(s,x+r*Math.cos(a),k?4.523:h+r*Math.sin(a)),t,k,.92+.08*k]
      })
      arch(b,s+(s===d?.042:-.04),x,h,r,.097,reveal)
    }
    b.ribbon('base',0xe1cdb2,32,(t,k)=>
      [b.coord(d-.454*k,x+r*Math.cos(t*PI),h+r*Math.sin(t*PI)),t,k])
  }
  for(let j=0;j<6;j++){
    const x=(j-2.5)*span
    b.box('base',d-.227,x,3.718,.397,1.611,.454,ivory)
    b.pole('base',d-.227,x,1.527,.161,2.786,stone)
    for(const [y,r,h] of [[.112,.231,.224],[.267,.191,.104],[2.761,.197,.098],[2.837,.222,.09],[2.953,.267,.156]])
      b.pole('base',d-.227,x,y,r,h,joint)
    b.box('base',d-.227,x,3.042,.569,.124,.546,stone)
    state.blocks.push(box(passage,d-.448,d,x-.191,x+.191))
    if(j>0&&j<5)medallion(b,d+.027,x,4.893,.219)
  }
  b.box('base',(d+portal)/2,0,4.609,wide*2,.159,d-portal,ivory)
  for(const at of [66.036,67.918,70.082])b.box('base',at,0,4.478,wide*2,.139,.21,stone)
  for(const k of [-1,1]){
    b.box('base',68.205,k*wide,2.272,.194,4.544,4.684,ivory)
    b.box('paint',68.247,k*(wide-.114),1.79,.044,3.514,4.124,0x687478)
    for(const at of [66.21,67.231,68.247,69.265,70.281])b.box('base',at,k*(wide-.175),1.776,.098,3.541,.069,navy)
    for(const y of [.092,2.703,3.542])b.box('base',68.247,k*(wide-.178),y,.101,.097,4.24,navy)
  }
  doors(state,b)
}

export function administration(state:Layout,b:Batch){
  run(state,b,passage,()=>{
    const m=(front+villa)/2,depth=front-villa
    b.box('base',m,0,8.48,wide*2,7.944,depth,ivory)
    b.box('base',(portal+villa)/2,0,3.996,wide*2,1.102,portal-villa,ivory)
    for(const k of [-1,1]){
      b.box('base',(villa+portal)/2,k*7.01,.69,1.356,5.516,portal-villa,stone)
      tower(b,k)
      b.pole('base',front+.086,k*(wide-.118),8.548,.083,7.952,0x746044)
    }
    for(const [y,h] of [[5.496,.108],[5.687,.179],[8.063,.079],[12.062,.147]])
      b.box('base',m,0,y,wide*2,h,depth+.312,stone)
    for(const n of [-2,-1,0,1,2]){
      if(n)sashSet(b,front,n*span,6.168,1.474,2,false)
      sashSet(b,front,n*span,8.625,2.191,2)
      sashSet(b,villa,n*span,8.625,2.191,2,true,-1)
      sashSet(b,villa,n*span,6.168,1.474,2,false,-1)
    }
    roof(b,villa-.942,front+.943,0,2*wide,12.482,1.461)
    loggia(state,b)
    mercury(b,front)
  })
}
