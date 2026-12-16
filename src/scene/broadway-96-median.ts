// The east and west carriageways leave only the shorter southern
// forecourt to the 95 St doors. The north doors open to the long median.
import {type Batch,HALF,PI,random} from './geometry.ts'
import type {Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {tree} from './streetscape.ts'
import {orchardGrass} from './understory.ts'
import {label,plate} from './union-signs.ts'
import {litterBin} from './nyc-furniture.ts'
import {iron,middle,plaza,steel} from './broadway-96-plan.ts'

const south=3.16,north=70.67,wall=7.571

function barrier(b:Batch,x:number,a:number,z:number){
  // Battered precast panels meet the sill of the curtain wall.
  const s=x>0?1:-1
  b.sweep('cement',a,z,[[x-s*.216,-.187],[x-s*.181,.778],
    [x+s*.097,.778],[x+s*.278,.209],[x+s*.294,-.187]],0xc2bdb7,1.56)
  const n=Math.ceil((z-a)/2.71)
  for(let j=0;j<=n;j++){
    const d=a+j*(z-a)/n
    b.box('base',d,x,.241,.573,1.07,.022,0x776f67)
  }
  b.box('base',(a+z)/2,x,.781,.322,.034,z-a,0xcfc5b5)
  for(const [u,v] of [[a,middle-9.93],[middle+9.93,z]]){
    b.pipe('steel',u,v,x,1.216,.027,steel)
    for(let d=u;d<v;d+=.119)b.box('steel',d,x,1.069,.041,.627,.021,steel)
  }
}

function seats(state:Layout,b:Batch,d:number,x:number,s:number){
  state.blocks.push(box(plaza,d-1.287,d+1.287,x-.321,x+.348))
  for(let j=0;j<8;j++){
    const a=.049+j*.231,h=.819-.392*Math.sin(a),u=x+s*.322*Math.cos(a)
    b.box('steel',d,u,h,.067,.035,2.462,steel,0,0,-s*a)
  }
  for(const offset of [-1.117,0,1.117]){
    const u=d+offset
    b.pole('steel',u,x,.245,.033,.488,steel)
    b.box('steel',u,x,.038,.452,.076,.149,0x736e61)
    for(let j=0;j<8;j++){
      const a=j*PI/8,z=(j+1)*PI/8
      const arc=(t:number)=>b.coord(u,x+.262*Math.cos(t),.474+.188*Math.sin(t))
      b.rod('steel',arc(a),arc(z),.023,steel)
    }
  }
  b.pipe('steel',d-1.267,d+1.267,x-s*.156,.46,.057,0x888783)
  b.pipe('steel',d-1.267,d+1.267,x+s*.328,.842,.03,0xe0dfdc)
  b.face('shadow',d,x,.013,1.361,3.125,0,0xffffff,-HALF)
}
function plant(state:Layout,b:Batch,d:number,x:number,w:number,len:number){
  state.blocks.push(box(plaza,d-len/2,d+len/2,x-w/2,x+w/2))
  b.box('base',d,x,.218,w,.436,len,0x908b84)
  b.box('base',d,x,.418,w+.052,.076,len+.045,0xb4ab9c)
  b.box('cement',d,x,.448,w-.227,.038,len-.193,0x514632)
  const rng=random(Math.round(d*443+x*751))
  if(b.kit.has('cityWild'))for(let j=0;j<len*10;j++){
    const a=d+(rng()-.5)*(len-.23),u=x+(rng()-.5)*(w-.29)
    b.place(orchardGrass,'cityWild',a,u,.447,.842,rng()*.564+.31,.811,0xc3c998,rng()*PI*2)
  }
  for(let j=0;j<3;j++){
    const a=d+(j-1)*len/3.41,p=b.coord(a,x,.45)
    tree(b,p.x,p.y,p.z,j===1?4.922:1.725,rng,true,j===1?3.6:1.92)
  }
}

function signs(b:Batch,d:number,x:number,k:number){
  const name=k>0?'W 96 St':'W 95 St'
  const key=plate(b,'broadway-96-'+k,624,173,(p,w,h)=>{
    p.fillStyle='#176a3d';p.fillRect(0,0,w,h)
    p.strokeStyle='#fff';p.lineWidth=6;p.strokeRect(5,5,w-10,h-10)
    label(p,name,w/2,h*.541,116,w-67,'#fff','center',500)
  })
  b.pole('steel',d,x,2.135,.076,4.273,0x6d6b5d)
  b.pole('steel',d,x,.267,.185,.534,0x777263)
  b.box('base',d,x+k*.772,3.833,1.54,.427,.068,0x325244)
  for(const s of [-1,1])b.face(key,d+s*.039,x+k*.772,3.836,1.521,.421,s>0?PI:0)
  b.box('paint',d,x+k*.396,2.682,.539,.576,.527,0xe89d2e)
  b.box('rubber',d+k*.256,x+k*.396,2.682,.466,.491,.069,iron)
  for(let j=0;j<4;j++){
    b.box('light',d+k*.296,x+k*.396+(j-1.5)*.034,2.744,.022,.143-.023*j,.015,0xff8733)
  }
  b.box('light',d+k*.296,x+k*.396,2.628,.134,.141,.015,0xff8733)
}

export function median(state:Layout,b:Batch){
  const low=middle-15.009,high=middle+15.009
  state.rooms.push(box(plaza,south,low+.614,-7.016,7.016),
    box(plaza,high-.614,north,-7.016,7.016))
  run(state,b,plaza,()=>{
    for(const [a,z] of [[south,low],[high,north]]){
      b.box('cement',(a+z)/2,0,-.123,wall*2,.241,z-a,0xb8afa3)
      const pitch=(z-a)/Math.round((z-a)/1.54)
      for(let j=a;j<z-.3;j+=pitch)b.box('base',j,0,.003,wall*2,.006,.014,0x746e69)
      for(let x=-6.4;x<=6.401;x+=1.6)b.box('base',(a+z)/2,x,.003,.016,.006,z-a,0x76706b)
    }
    for(const k of [-1,1]){
      barrier(b,k*wall,south,north)
      // Paved transition along the two narrow shoulders outside the
      // entry doors. Keep the footprint above the stairs fully sealed.
      for(const s of [-1,1]){
        b.box('cement',middle+s*12.474,k*5.976,-.124,3.193,.242,5.136,0xb5ac9f)
        plant(state,b,middle+s*12.065,k*5.966,2.411,4.179)
      }
      for(const d of [41.53,50.212,58.891,67.571]){
        plant(state,b,d,k*5.737,2.59,4.828)
        seats(state,b,d,k*3.913,k)
      }
      const d=k<0?south+.438:north-.525
      signs(b,d,k*5.81,k)
      state.blocks.push(box(plaza,d-.209,d+.209,k*5.603,k*6.018))
      litterBin(b,d,k*4.712,0)
      state.blocks.push(box(plaza,d-.339,d+.339,k*4.374,k*5.05))
      for(const u of [-1,1])for(let i=0;i<7;i++){
        const v=d+k*1.825
        b.box('paint',v,u*(1.214+i*2.34),-.112,.488,.026,2.936,0xe8e4db)
      }
      for(let i=0;i<4;i++){
        const y=4.768+i*17.497
        b.box('paint',y,k*11.177,-.118,.115,.019,4.128,0xddd9c5)
      }
    }
  })
}
