import {type Batch,PI,random} from './geometry.ts'
import {roomFrame,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {directions} from './outdoor-members.ts'
import {front} from './nostrand-street.ts'
import {streetBlade} from './street-signs.ts'
import {member} from './outdoor-frame.ts'
import {tree} from './streetscape.ts'
import {parkedCar} from './parked-car.ts'
import {streetLight} from './street-fixtures.ts'
import {plate,label} from './union-signs.ts'
import {localLegs} from './west-end-local.ts'
import {house,pavement,pine,green,silver} from './west-end-plan.ts'
import type {WestHouse} from '../nyc-west-end.ts'

// Each cross street meets New Utrecht obliquely. The sign of the skew
// gives the distance north along the avenue per metre to the east.
type Road=[name:string,d:number,slope:number,width:number]
const crossings:Record<string,Road[]>={
  B13:[['45 St',-99.04,-.692,5.29],['Fort Hamilton Pkwy',-33.29,.953,9.673],['44 St',.292,-.749,5.416],['43 St',97.86,-.765,5.219]],
  B14:[['50 St',-52.82,-.657,5.076],['12 Av',-47.313,1.536,6.291],['49 St',39.31,-.633,5.283]],
  B15:[['56 St',-74.65,-.522,5.36],['55 St',14.64,-.501,5.082],['13 Av',40.72,2.327,6.782]],
  B17:[['71 St',-72.84,-.484,5.577],['70 St',15.42,-.493,5.603],['Bay Ridge Av',104.24,-.484,5.806]],
  B18:[['79 St',-99.74,-.482,5.518],['17 Av',-83.66,-.122,5.98],['78 St',-11.38,-.52,5.291],['77 St',77.16,-.512,5.309]],
  B19:[['85 St',-31.32,-.934,5.667],['18 Av',4.24,.997,6.083]]
}
const asphalt=0x555556,white=0xece8d4,curb=5.882,ground=0xb7b09e

function columns(b:Batch,p:WestHouse){
  const lo=p.start-12,hi=p.end+12
  const posts:number[]=[]
  for(let j=0;j<=Math.floor((hi-lo)/12.18);j++)posts.push(lo+j*12.18)
  if(p.annex)posts.push(p.annex.foot-30.521,p.annex.foot-18.542,p.annex.foot-10.653)
  const h=p.rise-p.platform-.842
  for(const d of posts){
    const upper=(d<p.start||d>p.end)&&(!p.annex||d<p.annex.foot-31.444||d>p.annex.foot-10.095)
    const span=upper?p.rise-2.875:h
    b.box('column',d,0,span,18.84,.473,.314,pine)
    for(const y of [span+.213,span-.232])b.box('column',d,0,y,19.18,.091,.453,green)
    for(const s of directions){
      const x=s*5.201
      b.box('cement',d,x,.141,.879,.282,.821,ground)
      b.box('column',d,x,span*.5,.312,span,.372,pine)
      for(const k of directions)b.box('column',d+k*.171,x,span/2,.413,span,.056,green)
      member(b,'column',b.coord(d,x,span-1.524),b.coord(d,x-s*1.864,span-.216),.24,.236,green)
      if(upper)member(b,'column',b.coord(d,x,span-1.343),b.coord(d,x+s*2.217,span-.184),.206,.22,green)
      if(!upper)b.box('column',d,x,span+.284,.311,.565,.336,green)
    }
  }
}

function pocketPark(b:Batch){
  b.box('base',78.25,22.016,.031,18.22,.226,42.671,0x667b42)
  for(const x of [13.198,30.835]){
    b.box('cement',78.25,x,.109,.256,.352,42.732,ground)
    for(let j=0;j<24;j++){
      const d=58.42+j*1.766
      b.pole('column',d,x,.812,.027,1.37,pine)
    }
    b.pipe('column',57.09,99.44,x,1.424,.042,pine)
  }
  for(let i=0;i<5;i++){
    const q=b.coord(61.16+i*7.621,i%2?23.871:17.544,.127)
    tree(b,q.x,q.y,q.z,i%2?8.328:6.137,random(6123+i),true,7.24)
  }
  const key=plate(b,'petrosino-park',650,169,(c,w,h)=>{
    c.fillStyle='#295949';c.fillRect(0,0,w,h)
    label(c,'Lt. Joseph Petrosino',w/2,51,54,w-19,'#fffff4','center',600)
    label(c,'Park',w/2,120,54,w-19,'#fffff4','center',600)
  })
  b.box('column',74.918,13.154,1.665,.102,.81,2.983,pine)
  b.face(key,74.918,13.092,1.664,2.891,.753,-PI/2)
}

export function newUtrechtStreet(state:Layout,b:Batch){
  const p=house(state),axis=pavement(p),roads=crossings[p.id],legs=localLegs(p)
  const {a,z}=state.main.ctx[0].plan
  const half=(z-a)/2
  run(state,b,axis,()=>{
    b.box('base',0,0,-.184,2*curb,.154,2*half,asphalt)
    for(const s of directions){
      const crossing=roads.map(([,d,m,w])=>[d+s*curb*m,w*Math.hypot(m,1)])
      const clear=(d:number,span:number)=>crossing.every(([u,w])=>Math.abs(d-u)>w+span)
      const busy=(d:number,span:number)=>legs.some(q=>q.s===s&&Math.abs(q.d-d)<span)
      for(let i=-Math.floor((half-1)/2.1);i<=Math.floor((half-1)/2.1);i++){
        const d=i*2.1
        if(!clear(d,.562))continue
        b.box('cement',d,curb*s,-.067,.197,.185,2.095,0xc7c2ad)
        b.box('paint',d,.097*s,-.095,.084,.012,2.111,0xdbae38)
        b.box('cement',d,10.269*s,-.108,8.782,.192,2.097,ground)
      }
      const angle=b.frame(0).yaw+(s>0?0:PI)
      for(let d=-half+8,i=0;d<half-8;d+=7.18,i++){
        if(!clear(d,5.157)||busy(d,13.284))continue
        parkedCar(b,d,s*3.777,-.088,angle,i%2?0xc5c4ae:0x4a5967,i%5===0,.073*i)
      }
      const free=(d:number)=>clear(d,4.312)&&!busy(d,15.952)&&
        !(p.id==='B17'&&s>0&&d>54||p.id==='B19'&&Math.abs(d+21)<42.167||p.id==='B15'&&Math.abs(d-12.76)<39.54)
      for(let i=0;i<29;i++){
        const d=(i-14)*6.291
        if(!free(d))continue
        const side=!i||!free(d-6.291)?-1:i===28||!free(d+6.291)?1:0
        front(b,d,12.962*s,s,i+6,false,side)
      }
      for(const d of [-68.15,-22.5,28.34,71.51])if(clear(d,2.331)&&!busy(d,11.61))
        streetLight(b,d,s*8.799,.002,s,6.328)
    }
    if(p.id==='B17')pocketPark(b)
    columns(b,p)
  })
  for(const [i,[name,d,m,w]] of roads.entries()){
    const road=roomFrame(0,d,axis.h,Math.atan2(1,m))
    const y=-.095+i*.004
    run(state,b,road,()=>{
      b.box('base',0,0,y-.081,2*w,.161,103,asphalt)
      for(const s of directions){
        const gap=(curb+2.219)*Math.hypot(1,m)
        b.box('paint',s*(gap+17.7),.063,y+.007,.128,.009,35.391,0xebbf45)
        const x=w+.768,u=s*(gap+m*x+2.087)
        if(!legs.some(q=>Math.hypot(q.u-Math.abs(u)*s,q.d-d)<17)){
          b.pole('column',u,x,1.758,.055,3.566,0x848776)
          streetBlade(b,u,x,3.424,b.frame(u).yaw+PI/2,name)
          streetBlade(b,u,x,3.213,b.frame(u).yaw,p.road)
        }
        for(let j=-4;j<=4;j++)b.box('paint',s*gap+m*j*w*.214,j*w*.214,y+.015,.536,.012,2.433,white)
      }
    })
  }
  for(const q of legs){
    const {axis,run:len}=q
    state.rooms.push(box(axis,-8.625,len+.443,-1.825,2.766))
    run(state,b,axis,()=>{
      const mid=(len-8.717)/2
      b.box('cement',mid,.457,-.092,4.797,.181,len+9.671,0xb9b2a1)
      for(let t=-8.192;t<len-.03;t+=1.92)
        b.box('base',t,.457,.002,4.796,.007,.029,0x9e9484)
      const pole=-2.414,side=q.s*axis.c>.975?1:-1,u=1.736*side
      b.pole('column',pole,u,1.684,.049,3.441,silver)
      streetBlade(b,pole,u,3.327,b.frame(pole).yaw-side*PI/2,q.north?p.annex!.street:p.street)
      streetBlade(b,pole,u,3.072,b.frame(pole).yaw,p.road)
      state.blocks.push(box(axis,pole-.096,pole+.096,u-.13,u+.13))
    })
  }
}
