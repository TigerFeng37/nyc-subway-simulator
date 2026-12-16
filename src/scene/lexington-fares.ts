// In this file +d points from the paid area through the turnstiles
// into the public lobby. The same NYCT cabinets, reader heads, OMNY
// vendors and high exits appear at the West Side stations.
import {HALF,PI,type Batch} from './geometry.ts'
import {plate,exitBoard,transferFace} from './union-signs.ts'
import {label} from './nyc-sign-graphics.ts'
import {pickets,rotors,turnstiles} from './verdi-gates.ts'
import {door} from './lincoln-controls.ts'
import {stair} from './lincoln-street.ts'
import {accessBay} from './union-stairs.ts'
import type {BayContext} from './nyc-bay.ts'

const steel=0x808887,dark=0x282d2f

// Give a gate line, landing or sidewalk stair a local zero floor
// without incorporating the other service's grade a second time.
export function facing(b:Batch,d:number,x:number,h:number,dir:number,cross:boolean,draw:()=>void){
  b.onRail(v=>{
    const q=b.course.place(cross?d:d+v*dir,cross?x+v*dir:x,h)
    const yaw=q.yaw-(cross?dir*HALF:dir<0?PI:0)
    return {...q,yaw,dx:-Math.sin(yaw),dz:-Math.cos(yaw)}
  },draw)
}

export function fareBank(b:Batch,h:number,l:number,r:number,n:number,x:number,street:string,
  back:string,rotor=false,auto=false){
  const half=n*.3915+.099
  turnstiles(b,0,1,n,x)
  pickets(b,0,x-half,x+half,2.293,h-.273)
  if(rotor){
    const a=l+.062
    rotors(b,0,[a+.645])
    pickets(b,0,l,a+1.292,2.345,h-.273)
    pickets(b,0,a+1.292,x-half,0,h-.273)
  }else pickets(b,0,l,x-half,0,h-.273)
  pickets(b,0,x+half,r,0,h-.273)
  if(r-x-half>1.28)door(b,0,x+half+.664,auto)
  if(!rotor&&x-half-l>1.28)door(b,0,x-half-.66,false)
  const mid=(l+r)/2
  b.box('column',0,mid,h-.128,r-l,.266,.252,0x334649)
  b.box('steel',0,mid,h-.271,r-l,.072,.308,steel)
  const sign=plate(b,'lexington-exit-'+street+auto,1296,175,exitBoard(street,'',0,auto,false,undefined,'door'))
  const far=plate(b,'lexington-entry-'+back,1296,175,transferFace(back,'456'))
  const y=Math.min(2.558,h-.522),w=Math.min(r-l-.16,3.213)
  b.box('rubber',0,x,y,w,.438,.231,dark)
  b.face(sign,-.125,x,y,w-.052,.411,0)
  b.face(far,.125,x,y,w-.052,.411,PI)
  if(rotor){
    const key=plate(b,'lexington-high',576,192,exitBoard('','',0,false,false,undefined,'door'))
    b.box('rubber',0,l+.697,y,1.264,.419,.59,dark)
    b.face(key,-.307,l+.697,y,1.199,.384,0)
  }
}

export function streetStair(b:Batch,w:number,street:string,code:string,indoors=false){
  const rise=4.226,run=.274*25
  stair(b,0,0,w,25,rise,street)
  const key=plate(b,'lexington-stair-'+code,346,112,(p,w,h)=>{
    p.fillStyle='#162323';p.fillRect(0,0,w,h)
    label(p,code,w/2,h/2,81,w-26,'#fff','center')
  })
  b.face(key,-.133,w*.398,2.737,.292,.094,0)
  // A short roof from the precast header to the sidewalk opening.
  const pitch=Math.atan2(rise,run)
  b.box('cement',run*.315,0,2.961+rise*.315,w+.12,.203,.63*Math.hypot(run,rise),0xb2ad9e,0,pitch)
  for(const k of [-1,1]){
    b.box('lamp',run*.31,k*(w/2-.224),2.798+rise*.31,.131,.074,.59*Math.hypot(run,rise),0xfff7ec,0,pitch)
    // The return at the mouth of the stair is either a storefront
    // doorway or the first upright of a green iron street railing.
    const x=k*(w/2-.051),h=indoors?2.381:1.208
    b.box(indoors?'steel':'column',run-.206,x,rise+h/2,.105,h,.158,indoors?steel:0x25463e)
    if(!indoors){
      b.pole('column',run-.208,x,rise+1.682,.043,1.884,0x234538)
      b.pole('lamp',run-.208,x,rise+2.657,.198,.188,0xe7f8e6)
      b.pole('paint',run-.208,x,rise+2.826,.193,.158,0x248345)
    }
  }
  if(indoors)b.box('steel',run-.207,0,rise+2.395,w,.211,.165,steel)
}

// These two cars are on the street side of fare control. The paid
// passenger car, EL126, has a separate live shaft in lexington-lift.
export function streetLift(ctx:BayContext,d:number,x:number,code:'EL125'|'EL273'|'EL437'|'EL434'|'EL424'|'EL431'){
  const {b}=ctx
  const q=accessBay(b,d+1.13,x,0,3.166,1,ctx.labels,ctx.plan.site.post)
  q.elevator(0,1,code,0,2.335,2.26,'street')
  const key=plate(b,'lexington-street-'+code,227,71,(p,w,h)=>{
    p.fillStyle='#121824';p.fillRect(0,0,w,h)
    label(p,code,113,35,57,198,'#fff','center')
  })
  b.face(key,d-.012,x,2.237,.349,.109,0)
}
