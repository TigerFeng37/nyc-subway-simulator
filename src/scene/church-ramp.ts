// A short return ramp and a raised landing under the original vertical
// MEN and WOMEN plaques. The doors themselves close off the public route.
import {PI,type Batch} from './geometry.ts'
import {type Layout,street,avenue} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {porcelain} from './bmt-ceramic.ts'
import {label,plate} from './union-signs.ts'
import {accessibility} from './nyc-sign-graphics.ts'
import {height,roof} from './windsor-hall.ts'

const rise=.2235,edge=1.963,end=3.689,row=1.438
const front=-39.49,back=front-2*row,doors=back-1.854,rear=doors-3.259
const steel=0xb8b8ae,skirt=0x545955

function panels(b:Batch,k:number){
  const title=k<0?'WOMEN':'MEN'
  const plaque=plate(b,'church-letters-'+title,91,91*title.length,(p,w,h)=>{
    p.fillStyle='#171714';p.fillRect(0,0,w,h)
    for(const [i,c] of [...title].entries()){
      label(p,c,w/2,i*91+49,78,73,'#f9f3da','center')
      p.fillStyle='#9a8f7d';p.fillRect(0,i*91,w,2.5)
    }
  })
  const notice=plate(b,'church-wc-'+title,211,207,(p,w,h)=>{
    p.fillStyle='#194975';p.fillRect(0,0,w,h)
    accessibility(p,w/2,72,54)
    label(p,title,w/2,166,42,w-31,'#fff','center')
  })
  const x=k*1.654,high=rise*2
  b.box('column',doors+.04,x,high+1.024,1.109,2.054,.142,0x47463f)
  b.box('paint',doors+.119,x,high+.997,1.029,1.999,.055,0x92928b)
  b.box('steel',doors+.185,x-k*.364,high+.933,.222,.047,.066,steel)
  b.box('column',doors+.161,x,high+.171,.92,.247,.033,0x5a5953)
  for(let i=0;i<7;i++)b.box('steel',doors+.194,x,high+.077+i*.03,.866,.013,.039,0x81817d)
  b.face(plaque,doors+.028,x+k*.768,high+1.414,.163,title.length*.163,PI)
  b.face(notice,doors+.16,x,high+1.427,.341,.343,PI)
  b.box('lamp',doors+.273,x,high+1.971,.75,.051,.126,0xfffaed)
}

// The paired inclined walks both run across the hall. The eastern
// intermediate landing is one continuous room, shared by the two.
export function churchRamp(state:Layout,b:Batch){
  const {main}=state,base=avenue(height)
  const middle=street(height+rise),top=street(height+2*rise)
  const finish=front-row
  state.rooms.push(box(middle,edge-.343,end,-front,-back),
    box(top,-end,-edge+.343,-finish,-doors),box(top,-end,end,-back-.021,-doors))
  state.blocks.push(box(base,rear,finish,-end,end),box(base,finish,front,-edge+.293,end))
  run(state,b,base,()=>{
    const tile=porcelain(b)
    b.box('base',(doors+rear)/2,0,roof/2,end*2,roof,doors-rear-.021,0xe6dfce)
    b.ribbon(tile,0xf7f0df,1,(t,u)=>[b.coord(doors,-end+t*end*2,u*roof),t*2*end/1.829,u*roof/1.829])
    for(const k of [-1,1]){
      b.sweep(tile,rear,doors,[[k*end,0],[k*end,roof]],0xf7f0df,1.829)
      b.box('base',(rear+doors)/2,k*end,.127,.083,.254,doors-rear,skirt)
      panels(b,k)
    }
    const sign=plate(b,'church-headroom',1047,82,(p,w,h)=>{
      p.fillStyle='#ffd32a';p.fillRect(0,0,w,h)
      label(p,'CAUTION   LOW HEADROOM',w/2,h/2,68,w-42,'#201f1e','center')
    })
    b.box('base',doors+.417,0,roof-.084,end*2,.168,.318,0xe4c738)
    b.face(sign,doors+.579,0,roof-.084,2.065,.153,PI)
  })
  const ground=street(height)
  run(state,b,ground,()=>{
    function landing(a:number,z:number,l:number,r:number,y:number){
      b.box('cement',(a+z)/2,(l+r)/2,y/2,r-l,y,z-a,0x99968d)
    }
    landing(edge,end,-front,-back,rise)
    landing(-end,-edge,-finish,-back,2*rise)
    landing(-end,end,-back,-doors,2*rise)
    for(const k of [1,-1]){
      const y=k>0?0:rise
      const l=k>0?-front:-finish,r=l+row
      main.flights.push({ctx:main.ctx[0],from:height+y,to:height+y+rise,axis:ground,
        o:{a:-edge,z:edge,l,r,rise,ascent:k,opening:'up',ramp:true}})
      const point=(t:number,x:number,h:number)=>b.coord(k*edge*(2*t-1),x,h+y+rise*t)
      b.ribbon('cement',0xbcb9af,2,(t,u)=>[point(t,l+u*row,0),t*2.11,u*.811])
      for(const x of [l+.061,r-.061]){
        b.ribbon('base',skirt,1,(t,u)=>[point(t,x,u*.112-(1-u)*(y+rise*t)),t,u])
        for(const h of [.698,.934])b.rod('chrome',point(0,x,h),point(1,x,h),.029,steel)
        for(let i=0;i<=4;i++)b.rod('steel',point(i/4,x,.026),point(i/4,x,.929),.027,steel)
      }
    }
    const rail=(a:number,u:number,z:number,x:number,y:number)=>{
      for(const h of [.121,.694,.929])b.rod('steel',b.coord(a,u,y+h),b.coord(z,x,y+h),.031,steel)
      for(let i=0;i<=4;i++)b.pole('steel',a+i*(z-a)/4,u+i*(x-u)/4,y+.459,.025,.925,steel)
    }
    for(const x of [-front,-back])rail(edge,x,end,x,rise)
    rail(end,-front,end,-back,rise)
    rail(-end,-finish,-edge,-finish,2*rise)
    rail(-end,-finish,-end,-doors,2*rise)
    rail(end,-back,end,-doors,2*rise)
  })
}
