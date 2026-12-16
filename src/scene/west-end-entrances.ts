// At each corner a pair of exposed steel flights, with a landing
// between runs, leads to the covered gallery outside the paid room.
import type {Batch} from './geometry.ts'
import type {WestHouse} from '../nyc-west-end.ts'
import {roomFrame,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {stairRun} from './atlas-stack-stairs.ts'
import {entryBoard,globePost} from './outdoor-vestibule.ts'
import {wayfinding} from './union-stairs.ts'
import {installLift} from './hub-lift.ts'
import {stationLifts} from './paid-wells.ts'
import {member} from './outdoor-frame.ts'
import {directions} from './outdoor-members.ts'
import {facing} from './sheepshead-plan.ts'
import {house,hall,pavement,pine,cream,green,navy,roof,silver} from './west-end-plan.ts'

const width=2.083,lip=width/2,porch=1.173
export const car={x:12.887,d:29.912,depth:2.413,width:2.237}
const turn=car.d-car.depth
const gray=0x8c8b7b,brown=0x765240

export function stairs(state:Layout,b:Batch,p:WestHouse,d:number,x:number,k:number,axis=pavement(p),pole=Math.sign(x)){
  const rise=-axis.h,run=stairRun(rise)
  const head=d+k*run,l=x-lip,r=x+lip
  const a=Math.min(d,head),z=Math.max(d,head)
  const o={a,z,l,r,rise,ascent:k,opening:'up' as const}
  state.main.flights.push({o,axis,from:axis.h,to:0,ctx:state.main.ctx[0]})
  state.blocks.push(box(axis,d+k*.312,head,l-.017,r+.017))
  const n=Math.round(rise/.33),step=rise/(2*n),length=n*.284,landing=1.16
  const mid=d+k*(length+landing/2)
  const at=(u:number)=>d+k*u
  const beam=(key:string,u:number,y:number,v:number,h:number,x:number,w:number,t:number,ink:number)=>
    member(b,key,b.coord(at(u),x,y),b.coord(at(v),x,h),w,t,ink)
  for(let j=0;j<2;j++){
    const first=j*(length+landing),start=rise*j/2
    for(let i=0;i<n;i++){
      const d=at(first+(i+.5)*.284),y=start+(i+1)*step
      b.box('cement',d,x,y-.056,width,.11,.29,gray)
      b.box('column',d-k*.126,x,y-step/2,width,step,.037,green)
      b.box('steel',d-k*.106,x,y+.004,width,.014,.066,silver)
      if(!i||i===n-1)b.box('paint',d-k*.042,x,y+.006,width,.015,.076,0xfdd338)
    }
    for(const s of directions){
      const edge=x+s*(lip-.044)
      beam('column',first,start-.1,first+length,start+rise/2-.1,edge,.138,.326,pine)
      beam('column',first,start+.132,first+length,start+rise/2+.132,edge,.14,.193,green)
      for(const y of [.462,1.019])
        beam('column',first,start+y,first+length,start+rise/2+y,edge,.081,.058,green)
      b.rod('steel',b.coord(at(first),edge-.116*s,start+.929),
        b.coord(at(first+length),edge-.116*s,start+rise/2+.929),.034,silver)
      for(let i=0;i<n*2;i++){
        const u=first+i*.142,h=start+i*step/2
        b.box('column',at(u),edge,h+.588,.038,.872,.032,green)
        if(i%6===0)b.box('column',at(u),edge,h+.563,.084,1.063,.079,pine)
      }
    }
  }
  b.box('cement',mid,x,rise/2-.084,width,.165,landing,gray)
  for(const s of directions){
    const u=x+s*(lip-.044)
    b.box('column',mid,u,rise/2-.139,.155,.285,landing+.19,pine)
    b.pipe('steel',mid-.58,mid+.58,u-s*.116,rise/2+.929,.034,silver)
    for(const h of [.162,.462,1.019])b.box('column',mid,u,rise/2+h,.101,.091,landing,green)
    for(let i=-4;i<=4;i++)b.box('column',mid+i*.129,u,rise/2+.578,.048,.901,.044,green)
    for(const [d,y] of [[mid,rise/2],[head,rise]]){
      b.box('column',d,u,y/2,.162,y,.182,green)
      b.box('cement',d,u,.198,.327,.396,.369,0xada79a)
    }
    // A deep fascia hides the timber and corrugated rain hood.
    const x1=x+s*(lip+.032)
    for(const t of [0,run/2,run]){
      b.box('column',at(t),x1,rise*t/run+1.413,.126,2.789,.149,pine)
      b.box('paint',at(t),x1,rise*t/run+.183,.159,.38,.191,green)
    }
    beam('column',0,2.817,run,rise+2.817,x1,.136,.264,green)
    beam('column',0,2.717,run,rise+2.717,x1-.118*s,.146,.137,cream)
    beam('paint',-.262,2.892,run,rise+2.966,x1,.137,.135,brown)
  }
  beam('paint',-.26,2.863,run,rise+2.988,x,width+.232,.142,brown)
  beam('base',-.13,2.733,run,rise+2.788,x,width+.118,.105,cream)
  for(let i=1;i<5;i++){
    const t=i*run/5,y=rise*i/5
    b.box('column',at(t),x,y+2.615,width+.079,.107,.162,green)
    b.box('lamp',at(t),x,y+2.553,1.362,.043,.127,0xfff4db)
  }
  const entrance=facing(b,d,x,-k)
  entrance.box('column',0,0,2.515,width+.289,.608,.176,green)
  entrance.box('paint',.086,0,2.512,width+.177,.501,.064,navy)
  entrance.sign(entryBoard(b,p.title,'D',p.interchange),.125,0,2.514,width+.129,.448,1)
  entrance.sign(wayfinding(b,p.road),-.094,0,2.516,1.951,.31,-1)
  globePost(entrance,-.067,k*pole*(lip+.113),0,pine)
}

function fence(b:Batch,a:number,z:number,x:number){
  if(z<a+.035)return
  const d=(a+z)/2,len=z-a,n=Math.ceil(len/.118)
  for(const y of [.114,.498,1.134])b.box('column',d,x,y,.087,.071,len,green)
  for(let i=0;i<=n;i++)b.box('column',a+i*len/n,x,.601,.032,1.044,i%8?.027:.092,green)
}

function gallery(state:Layout,b:Batch,p:WestHouse,s:number){
  const rise=p.rise-p.platform,len=stairRun(rise)
  const a=p.foot[0]+len,z=p.foot[1]-len,mid=(a+z)/2,t=z-a,x=s*p.x
  const outer=x+s*porch,inner=x-s*porch,m=p.mid
  const el=p.interchange&&s>0
  state.rooms.push(box(hall,a-.28,z+.28,x-porch,x+porch))
  state.rooms.push(box(hall,m-2.276,m+2.276,(p.half-.594)*s,x))
  b.box('cement',mid,x,-.107,2*porch,.213,t,gray)
  b.box('cement',m,(p.half*s+inner)/2,-.107,Math.abs(inner-p.half*s)+.038,.213,4.618,gray)
  b.box('base',mid,x,roof+.098,2*porch+.085,.176,t,cream)
  for(const [q,r] of [[a,m-2.295],[m+2.295,z]])fence(b,q,r,inner)
  if(el)fence(b,a,turn-2.92,outer)
  else fence(b,a,z,outer)
  for(const u of [outer,inner]){
    b.box('column',mid,u,-.203,.229,.349,t+.284,pine)
    b.box('column',mid,u,roof-.01,.201,.237,t+.312,green)
    for(let j=0;j<=Math.ceil(t/3.33);j++){
      const d=a+j*t/Math.ceil(t/3.33)
      if(u===inner&&Math.abs(d-m)<2.203||u===outer&&el&&d>turn-3.221&&d<turn+.433)continue
      b.box('column',d,u,1.206,.128,2.746,.151,green)
    }
  }
  for(let d=a+1;d<z;d+=2.461)b.box('lamp',d,x,roof-.092,.221,.07,1.96,0xffefd2)
  for(const k of directions){
    const u=k>0?z:a
    const q=facing(b,u,x,-k)
    q.box('column',0,0,2.332,width+.136,.362,.113,navy)
    q.sign(wayfinding(b,'Exit '+(p.id==='B23'?(k>0?'Bay 50 St':'Harway Av'):p.street)),.062,0,2.332,width+.081,.334,1)
  }
}

function streetLift(state:Layout,b:Batch,p:WestHouse){
  const {x,d,width:w,depth}=car
  const ground=pavement(p),axis=roomFrame(x,d,ground.h,Math.PI),rise=-axis.h
  installLift(state,b,{axis,width:w,depth,code:'EL376',door:1.213,rise,through:true,glazedSides:true})
  run(state,b,axis,()=>{
    const top=rise+2.887
    for(const s of directions){
      const u=s*(w/2+.086)
      b.box('glass',depth/2,u,top/2,.062,top,depth,0x568786)
      for(const d of [-.033,depth/2,depth+.033])b.box('column',d,u,top/2,.138,top,.115,green)
      for(let h=.297;h<top;h+=1.374)b.box('column',depth/2,u,h,.111,.096,depth,green)
    }
    for(const k of directions){
      const y=k>0?rise:0,q=facing(b,k>0?depth:0,0,k)
      for(const s of directions){
        q.box('steel',0,s*.897,y+1.15,.576,2.3,.157,silver)
        q.box('steel',.103,s*.744,y+1.153,.163,.356,.072,0x4b514b)
        q.box('paint',.148,s*.744,y+1.183,.082,.098,.043,0xf8ba44)
      }
      q.box('column',0,0,y+2.561,w+.257,.556,.225,green)
      const label=k>0?wayfinding(b,'Elevator to Street'):entryBoard(b,p.title,'D',true)
      q.sign(label,.119,0,y+2.561,w+.215,.456,1)
      q.box('glass',0,0,k>0?rise/2:(top+2.839)/2,w,k>0?rise:top-2.839,.081,0x476e65)
    }
    b.box('column',depth/2,0,top,w+.562,.294,depth+.438,pine)
    b.box('base',depth/2,0,top+.162,w+.486,.094,depth+.41,cream)
  })
  const a=turn-2.926
  state.blocks.push(box(ground,turn,d-.165,x-w/2,x+w/2))
  state.rooms.push(box(hall,a,turn+.25,p.x,x+w/2))
  run(state,b,hall,()=>{
    const left=p.x+porch,right=x+w/2+.135,len=turn-a
    b.box('cement',(a+turn)/2,(left+right)/2,-.107,right-left,.212,len,gray)
    b.box('base',(a+turn)/2,(left+right)/2,roof+.073,right-left,.194,len,cream)
    fence(b,a,turn,right)
    b.box('column',a,(left+right)/2,.611,right-left,1.222,.124,green)
  })
}

export function westGalleries(state:Layout,b:Batch){
  const p=house(state)
  for(const s of directions){
    run(state,b,pavement(p),()=>{
      stairs(state,b,p,p.foot[0],p.x*s,1)
      stairs(state,b,p,p.foot[1],p.x*s,-1)
    })
    run(state,b,hall,()=>gallery(state,b,p,s))
  }
  if(p.interchange){
    stationLifts(state,b)
    streetLift(state,b,p)
  }
}
