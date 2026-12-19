import {culver,culverDistance,culverLevel} from '../nyc-culver.ts'
import type {Platform} from '../course.ts'
import {mix,smoothstep} from '../lines.ts'
import type {Batch} from './geometry.ts'
import {turnoutGear} from './nyc-points.ts'
import {stopBeam} from './nyc-junction.ts'
import {slab} from './nyc-cut-cover.ts'

type Axis=(d:number)=>number
type Rails=(d:number)=>number[]
const bed=-.395,iron=0x504337,green=0x47584a

// Keep the grades and the running paths independent. In a northbound
// view the pair on the yard side of the cut is now on the right.
function profile(b:Batch,st:Platform,row:Rails){
  const c=b.course,k=c.dir,u=(d:number)=>culverDistance(c,st,d)
  const at=(v:number)=>st.d-k*v
  const track=(i:number)=>(d:number)=>row(d)[k>0?i:2-i]
  const level=(d:number)=>culverLevel(u(d))
  const road=(i:number)=>(d:number)=>{
    const live=row(d),j=k>0?i:2-i
    const gap=i===0?(k>0?0:1):(k>0?1:0)
    const t=i===0?.5:i===1?.333:.667
    const x=mix(live[gap],live[gap+1],k>0?t:1-t)
    return mix(live[j],x,smoothstep(st.half,culver.mouth,u(d)))
  }
  return {at,level,u,road,track}
}

export function culverTracks(b:Batch,st:Platform,a:number,z:number,row:Rails,
  draw:(at:Axis,points:boolean)=>void){
  const {at,level,u,road,track}=profile(b,st,row)
  const v=u((a+z)/2),k=b.course.dir
  if(v<=st.half||v>culver.points)return
  for(let i=0;i<3;i++){
    const main=track(i),lower=road(i)
    if(v>culver.fork){
      const toe=at(culver.points),end=at(culver.fork)
      const join=(d:number)=>mix(lower(d),main(d),smoothstep(culver.fork,culver.points,u(d)))
      draw(join,true)
      turnoutGear(b,a,z,Math.min(toe,end),Math.max(toe,end),k>0?main:lower,k>0?lower:main,join,k>0,k<0,true,'service')
      continue
    }
    if(i!==1&&v<culver.stop)continue
    b.grade(level,()=>{
      draw(lower,false)
      const end=at(culver.stop)
      if(i!==1&&Math.min(Math.abs(a-end),Math.abs(z-end))<.001)stopBeam(b,end,-k,lower(end))
    })
  }
}

function cheek(b:Batch,a:number,z:number,wall:Axis,level:Axis,k:number){
  const top=bed+.134
  b.ribbon('cement',0x94856f,Math.ceil((z-a)/1.37),(t,j)=>{
    const d=a+(z-a)*t,y=j?top:level(d)+bed
    return [b.coord(d,wall(d),y),d/2.68,y/2.68,j?1:.49]
  })
  b.sweep('cement',a,z,[[k*.07,bed],[k*.07,top],[0,top],[-k*.131,top-.037],[-k*.131,bed]],0xa79881,1.77,1.1,wall)
  for(const y of [.295,.813])
    b.sweep('steel',a,z,[[-.031,y-.031],[.035,y-.031],[.035,y+.031],[-.031,y+.031],[-.031,y-.031]],
      iron,1,1.35,wall)
  for(let i=Math.ceil(a/2.286);i*2.286<z;i++){
    const d=i*2.286,x=wall(d),low=bed+level(d)
    b.box('column',d,x,(.823+low)/2,.097,.823-low,.081,iron)
    b.box('column',d,x,top+.068,.181,.213,.213,0x716044)
    if(i%2===0)b.box('cement',d,x-k*.062,(top+low)/2,.276,top-low,.438,0x776f63)
    if(i%3===2){
      b.box('paint',d,x,.706,.108,.097,.096,0xce9840)
      b.box('steel',d,x,.082,.186,.098,.131,0x6c604f)
    }
  }
}

// The concrete deck bridges the low approach, then splits into three
// strips. Retaining walls close the ballast and follow each ramp down.
export function culverBed(b:Batch,st:Platform,a:number,z:number,row:Rails,west:Axis,east:Axis){
  const {u,level,at}=profile(b,st,row),v=u((a+z)/2)
  if(v<st.half||v>culver.grade)return false
  const half=1.969,edges=(i:number,k:number)=>(d:number)=>row(d)[i]+k*half
  const low=culver.floor+bed
  if(v<culver.mouth){
    slab(b,a,z,west,east,bed,'stone',0x917f70,2.61)
    slab(b,a,z,west,east,low,'stone',0x544d43,2.31)
    slab(b,a,z,west,east,bed-.304,'cement',0x594f40,2.439)
    for(const side of [west,east])b.sweep('cement',a,z,[[0,low],[0,bed]],0x574e43,2.438,1.31,side)
    for(let j=Math.ceil(a/4.572);j*4.572<z;j++){
      const d=j*4.572,w=east(d)-west(d)
      b.box('column',d,west(d)+w/2,bed-.51,w,.42,.279,green)
      for(const i of [0,1]){
        const x=(row(d)[i]+row(d)[i+1])/2
        b.box('column',d,x,bed-.776,.217,.154,.739,iron)
        if(j%3===i)b.box('lamp',d,x,bed-.87,.094,.093,.52,0xffc990)
      }
    }
    return true
  }
  for(let i=0;i<3;i++){
    const l=i<2?edges(i,-1):west,r=i>0?edges(i,1):east
    slab(b,a,z,l,r,bed,'stone',0x91816f,2.57)
  }
  const mouth=at(culver.mouth)
  for(const i of [0,1]){
    const left=edges(i+1,1),right=edges(i,-1)
    b.grade(level,()=>slab(b,a,z,left,right,bed,'stone',0x6e6052,2.13))
    cheek(b,a,z,left,level,1)
    cheek(b,a,z,right,level,-1)
    if(Math.min(Math.abs(a-mouth),Math.abs(z-mouth))<.001){
      // The portal fascia carries a pipe rack and a heavy riveted
      // lintel. Rails continue into darkness below the West End line.
      const w=right(mouth)-left(mouth),x=left(mouth)+w/2
      b.box('cement',mouth,x,bed-.232,w+.3,.52,.821,0xad9e82)
      b.box('column',mouth,x,bed-.548,w+.36,.236,1.108,green)
      for(const y of [bed-.44,bed-.65])b.box('steel',mouth,x,y,w+.469,.07,1.19,iron)
      for(const s of [-1,1]){
        const post=x+s*(w/2-.042)
        b.box('cement',mouth,post,(low+bed)/2,.343,bed-low,1.063,0x807865)
        b.box('paint',mouth-b.course.dir*.541,post,-1.053,.34,.198,.023,0xdcb45a)
      }
      for(let j=0;j<Math.floor(w/.165);j++)
        b.box('steel',mouth-b.course.dir*.562,left(mouth)+.141+j*.165,bed-.556,.053,.056,.038,0xaf9a72)
      for(const y of [.132,.247,.361])b.box('rubber',mouth,x,y,w+.117,.092,.094,0x383334)
      for(let j=0;j<=4;j++)b.box('column',mouth,left(mouth)+j*w/4,.084,.076,.936,.15,green)
    }
  }
  return true
}
