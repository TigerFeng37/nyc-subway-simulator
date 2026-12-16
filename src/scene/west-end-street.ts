// Cross streets, curb returns and supports below the West End platforms.
import {type Batch,PI} from './geometry.ts'
import {box,run} from './hub-room.ts'
import {directions} from './outdoor-members.ts'
import {streetBlade} from './street-signs.ts'
import {parkedCar} from './parked-car.ts'
import {streetLight,fireHydrant} from './street-fixtures.ts'
import {axis,member} from './outdoor-frame.ts'
import {front} from './nostrand-street.ts'
import {plate,label} from './union-signs.ts'
import {green,pine,cream,silver,house,pavement} from './west-end-plan.ts'
import type {Layout} from './hub-plan.ts'
import type {WestHouse} from '../nyc-west-end.ts'

const gray=0xb5ac99,asphalt=0x585755,white=0xebe5d5,yellow=0xdfad34
const curb=8.27,lot=15.315

function bents(b:Batch,p:WestHouse){
  const h=p.rise-p.platform
  const piers=p.id==='B23'?[-96.6,-84.48,-72.02,-59.5,-46.5,-34.681,-12.255,1.75]:
    p.id==='B20'?[-43.02,-30.21,-17.43,-4.61,22.631,36.426]:p.id==='B22'?[2.79,14.8,27.953,50.91,63.626]:[-34.681,-20.73,-5.141,25.412,40.2]
  const high=p.rise-2.291
  for(const d of piers){
    const edge=8.35
    const under=d>p.start&&d<p.end
    const span=under?h-.625:high-.481
    b.box('column',d,0,span,edge*2+.816,.477,.433,green)
    for(const y of [span-.242,span+.234])b.box('column',d,0,y,edge*2+1.213,.087,.682,pine)
    for(const s of directions){
      const x=s*edge
      b.box('cement',d,x,.142,.914,.284,.897,gray)
      b.box('column',d,x,.387,.707,.311,.682,pine)
      b.box('column',d,x,span/2,.459,span,.38,green)
      for(const k of directions){
        b.box('column',d+k*.193,x,span/2,.468,span,.073,pine)
        for(let i=1;i<span-.287;i+=.897)
          b.box('steel',d+k*.236,x,i,.331,.053,.026,0x738277)
      }
      member(b,'column',b.coord(d,x,span-1.689),b.coord(d,x-2.42*s,span-.188),.271,.282,green)
      if(under)b.box('column',d,x,span+.234,.342,.447,.37,pine)
    }
  }
}

function storefront(b:Batch,d:number,s:number,w:number,h:number,name:string,ink:number,pale=false){
  const x=s*lot
  const q=axis(b,b.coord(d,x,0),b.coord(d,x-s,0))
  const stone=pale?0xc9c1ac:0x8e6250
  q.box('cement',-6.15,0,h/2,w,h,12.3,stone)
  q.box('cement',0,0,h-.032,w+.185,.234,.334,cream)
  q.box('column',.043,0,1.449,w-.387,2.467,.204,0x363d39)
  const n=Math.ceil((w-.423)/1.017)
  const pane=(w-.479)/n
  for(let i=0;i<n;i++){
    const u=(i-(n-1)/2)*pane,door=i===1
    q.box('glass',.162,u,door?1.319:1.559,pane-.062,door?2.046:1.717,.043,0x698591)
    if(door){
      q.box('steel',.237,u+.369,1.233,.051,.618,.09,silver)
      q.box('paint',.19,u,1.625,.356,.375,.025,0xedd9a0)
    }else q.box('cement',.163,u,.401,pane-.011,.59,.101,stone)
  }
  q.box('paint',.247,0,2.97,w-.173,.817,.476,ink)
  const key=plate(b,'west-end-front-'+name,1066,112,(c,w,h)=>{
    c.fillStyle='#'+ink.toString(16).padStart(6,'0');c.fillRect(0,0,w,h)
    label(c,name,w*.5,h*.51,h*.667,w-.057*w,'#fff1d9','center',700)
  })
  q.sign(key,.49,0,2.973,w-.223,.754,1)
  q.box('base',.14,0,3.441,w+.103,.155,1.196,cream)
  if(h>5.612){
    q.box('column',.083,0,4.963,w*.763,1.683,.142,0x464844)
    for(let i=-2;i<=2;i++)q.box('glass',.162,w*.145*i,4.972,w*.136,1.559,.074,0x405668)
  }
}

function row(b:Batch,p:WestHouse){
  const d=p.corner,h=p.span
  if(p.id==='B23'){
    // The shops along Stillwell fit under the two curving yard leads.
    storefront(b,-96.22,-1,6.794,3.918,'HOYT TRANSPORTATION CORP',0x36494b,true)
    storefront(b,-49.944,1,9.895,4.942,'AUTO SERVICE',0x8e322b)
    storefront(b,-40.518,1,8.739,4.395,'OFFICE SUPPLY',0x335340)
    for(let i=0;i<6;i++)front(b,-66.862+i*6.291,-lot,-1,7+i,false,i===5?1:0)
    for(let i=0;i<5;i++)front(b,-13.768+i*6.291,-lot,-1,15+i,false,i===0?-1:0)
    for(let i=0;i<4;i++)storefront(b,-13.291+8.181*i,1,8.178,4.707,
      ['GROCERY','PIZZA','LAUNDRY','SNACKS'][i],[0x3b5749,0x932d27,0x274a83,0x786043][i])
    const wire=0x5b6a60
    for(let i=-125;i< -55;i+=3.02)b.pole('column',i,15.157,1.385,.043,2.74,wire)
    for(const y of [.234,1.278,2.693])b.pipe('column',-125,-55,15.157,y,.039,wire)
    for(let i=0;i<5;i++)parkedCar(b,-110.387+i*9.244,21.198,-.033,b.frame(d).yaw-1.06,
      [0xa59d91,0x3f4356,0xb37766,0x344033,0xd0d1c6][i],true,i*.135)
    return
  }
  for(const s of directions)for(const k of directions){
    for(let i=0;i<6;i++){
      const v=d+k*(h+6.762+i*6.291)
      if(p.id==='B21'&&s<0&&k>0&&(i===4||i===5))
        storefront(b,v,s,6.29,4.217,i===4?'BOBO PHARMACY':'DUNKIN’',i===4?0x4e8354:0x894927,true)
      else front(b,v,s*lot,s,13+i+2*s+3*k,false,i===0?-k:0)
    }
  }
}

export function westStreet(state:Layout,b:Batch){
  const p=house(state),axis=pavement(p)
  const {corner:d,span:h,foot}=p
  const {a:from,z:to}=state.main.ctx[0].plan
  const a=(from-to)/2,z=-a
  const road=p.id==='B23'
  run(state,b,axis,()=>{
    b.box('base',(a+z)/2,0,-.169,2*curb+.077,.133,z-a,asphalt)
    b.box('base',d,0,-.142,112,.094,h*2,asphalt)
    for(const s of directions){
      const start=s>0?d+h:a,end=s>0?z:d-h
      const length=end-start
      for(const k of directions){
        if(s<0&&k>0&&road)continue
        b.box('paint',(start+end)/2,.124*k,-.093,.094,.012,length-.479,yellow)
        for(let v=start+4.34;v<end-2;v+=6.77)b.box('paint',v,4.479*k,-.096,.116,.013,2.12,white)
      }
      for(let i=-6;i<=6;i++)b.box('paint',d+s*(h+1.605),i*1.206,-.085,.579,.018,2.616,white)
      for(const k of directions){
        const u=(lot+curb)*k/2
        b.box('cement',(start+end)/2,u,-.109,lot-curb,.206,length,gray)
        b.box('cement',(start+end)/2,curb*k,-.083,.179,.172,length,cream)
        for(let v=start+.094;v<end;v+=2.137)b.box('base',v,u,-.004,lot-curb,.008,.021,0x978d7b)
        for(let i=1;i<=3;i++)b.box('base',(start+end)/2,(curb+1.853*i)*k,-.006,.021,.009,length,0x978d7b)
        const side=road&&s<0
        if(!road||s<0){
          const lo=side?-102.951:Math.max(start,foot[0]-12)
          const hi=side?-47.813:Math.min(end,foot[1]+12)
          state.rooms.push(box(axis,lo,hi,(curb+.717)*k,(lot-.51)*k))
        }
        const pole=d+s*(h+2.183)
        const sideX=k*9.056
        b.pole('column',pole,sideX,1.761,.059,3.489,0x819187)
        streetBlade(b,pole,sideX,3.44,b.frame(pole).yaw,p.street)
        streetBlade(b,pole,sideX,3.207,b.frame(pole).yaw+PI/2,p.road)
        state.blocks.push(box(axis,pole-.113,pole+.113,sideX-.114,sideX+.114))
        if(!road&&s===k)fireHydrant(b,pole+s*1.445,sideX,0,k)
        for(let j=0;j<3;j++){
          const v=pole+s*(17.491+j*7.143)
          if(v<start+6||v>end-5)continue
          parkedCar(b,v,k*6.278,-.091,b.frame(v).yaw+(k<0?PI:0),
            [0x314557,0x947566,0xd0d1c8][j],j===1,(j+.17)*.283)
        }
      }
      const v=s>0?z-6.018:a+6.018
      streetLight(b,v,s*9.143,.003,s,6.379)
      for(let i=-4;i<=4;i++)b.box('paint',d+i*h*.211,s*(curb+1.54),-.087,2.756,.014,.713,white)
    }
    bents(b,p)
    row(b,p)
  })
}
