import type {Layout} from './hub-plan.ts'
import {run} from './hub-room.ts'
import {type Batch,random,tint} from './geometry.ts'
import {trackOffsets} from '../union.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {guard,slab,column,brace} from './willets-point-steel.ts'
import {track,edge,bay,black,green,steel,concrete,island,event} from './willets-point-plan.ts'

const cream=0xbdb8a8,coal=0x373a3a

// The 1920s stop continues east of the present Manhattan-bound platform.
// The abandoned part follows the curve and rise out to Flushing Creek,
// unlike the level paid station. Measure its edge from track 1 throughout.
function oldStop({main}:Layout,b:Batch){
  const {course:c}=b
  const a=edge,z=a+16*bay,l=-5.364,r=-1.459
  const rng=random(1927)
  b.onRail(v=>{
    const d=main.st.d-c.dir*v
    const rails=trackOffsets(c,d)
    const p=c.place(d,c.dir>0?rails[0]:rails.at(-1)!,main.ctx[0].f)
    return c.dir<0?p:{...p,dx:-p.dx,dz:-p.dz,yaw:p.yaw+Math.PI}
  },()=>{
    b.sweep('base',a,z,[[l,-.286],[l,0],[r,0],[r,-.286],[l,-.286]],concrete,1,1.524)
    b.sweep('paint',a,z,[[r-.153,.005],[r,.005]],0xdbd3c3)
    for(const x of [l+.239,r-.354]){
      b.sweep('column',a,z,[[x-.156,-.26],[x-.048,-.32],[x-.048,-.937],
        [x-.158,-.937],[x-.158,-1.011],[x+.158,-1.011],[x+.158,-.937],
        [x+.048,-.937],[x+.048,-.32],[x+.156,-.26]],green)
    }
    const eave=r+.193
    b.sweep(exteriorSkin(b,'roof'),a,z,[[l-.09,3.156],[eave,3.515]],0x84817a,1.524)
    b.sweep(exteriorSkin(b,'board'),a,z,[[eave,3.39],[l-.09,3.034]],cream,1.524)
    b.sweep(exteriorSkin(b,'tin'),a,z,[[l,.09],[l,3.087]],0xbbb8a9,1.524)
    b.sweep('column',a,z,[[eave,3.519],[eave,3.176],[eave-.151,3.176]],green)
    b.sweep('column',a,z,[[l+.126,.14],[l+.126,0],[l,0]],0xa49c8f)
    for(let i=0;i<16;i++){
      const d=a+i*bay,post=d+.208
      b.box('column',post,(l+r)/2,-.682,r-l,.64,.225,green)
      b.box('paint',d+bay/2,(l+r)/2,-.003,.017,.011,bay,0x655f52)
      for(const u of [d+.014,d+bay/2])
        b.box('paint',u,(l+r)/2,-.002,r-l-.34,.01,.018,0x61574c)
      for(let j=0;j<15;j++){
        const h=.18+2.89*rng()
        b.box('paint',d+.143+j*.301,l+.021,3.095-h/2,.029,h,.038+rng()*.047,
          tint(0x524e40,rng()+.4))
      }
      const x=l+.471
      column(b,post,x,0,2.838,false,.19)
      brace(b,post,x,2.996,.581)
      b.rod('column',b.coord(post,l,2.948),b.coord(post,eave,3.244),.092,green,.18)
      b.box('column',d+bay/2,r-.212,3.169,.156,.102,bay,coal)
      for(const j of [1,3]){
        b.box('steel',d+bay*j/4,r-.212,3.106,.11,.058,bay/2-.133,j===1?0xcec7ae:steel)
      }
    }
    for(const y of [.18,.641,1.101])b.rod('column',b.coord(z,l,y),b.coord(z,r,y),.032,green)
    for(const x of [l+.084,r-.084])b.pole('column',z,x,.553,.051,1.109,green)
  })
}

// Timber office and two service houses at the Corona end, behind the
// passenger fences. Use separate hip planes, a deep eave and sash windows.
function house(b:Batch,a:number,z:number,x:number,w:number,h:number,hip:boolean){
  const m=(a+z)/2,span=z-a
  const u=w/2+.337,v=span/2+.386
  slab(b,a,z,x-w/2-.206,x+w/2+.206,0,.612)
  b.box('column',m,x,-.859,w+.18,.6,span,green)
  b.box('base',m,x,h/2,w,h,span,cream)
  const n=Math.max(2,Math.round(span/2.147)),step=(span-.729)/n
  for(const k of [-1,1]){
    const face=x+k*w/2
    b.sweep(exteriorSkin(b,'siding'),a,z,[[face+k*.008,0],[face+k*.008,h]],cream,2.032)
    for(const t of [-1,1])b.box('paint',m+t*(span/2-.06),face,h/2,.133,h,.143,steel)
    for(let j=0;j<n;j++){
      const d=m+(j-(n-1)/2)*step
      const sash=(y:number,hh:number)=>{
        b.box('paint',d,face+k*.024,y,.096,hh+.077,step*.67,coal)
        b.box('steel',d,face+k*.081,y,.027,hh,step*.62,0x536564)
        b.box('paint',d,face+k*.114,y,.03,hh,.04,black)
        b.box('paint',d,face+k*.114,y+.244*hh,.03,.037,step*.643,coal)
        b.box('paint',d,face+k*.1,y-hh/2-.048,.204,.071,step*.716,steel)
      }
      sash(h-1.284,1.431)
      if(h>4)sash(1.942,.657)
    }
    const d=m+k*span/2
    for(let j=-1;j<=1;j++){
      const center=x+j*w*.283
      b.box('paint',d+k*.028,center,h-1.274,w*.243,1.491,.104,coal)
      b.box('steel',d+k*.087,center,h-1.274,w*.227,1.38,.023,0x506164)
      b.box('paint',d+k*.108,center,h-1.274,.043,1.421,.028,coal)
    }
    if(k>0)b.box('paint',d+.04,x,1.168,1.06,2.336,.093,0x767971)
  }
  if(h>4)b.box('paint',m,x,2.903,w+.214,.228,span+.156,steel)
  b.box('paint',m,x,h,u*2,.157,v*2,0xe1dccf)
  if(!hip)return
  const rise=.836
  for(const k of [-1,1]){
    b.ribbon('paint',0x6b3d31,1,(t,side)=>{
      const half=v-t*u,d=side?half:-half
      return [b.coord(m+d,x+(1-t)*u*k,h+.08+rise*t),d,t*u,1]
    })
    b.ribbon('paint',0x734037,1,(t,side)=>{
      const dx=(side?1:-1)*(1-t)*u
      return [b.coord(m+k*(v-t*u),x+dx,h+.08+rise*t),dx,t*u,1]
    })
    for(const j of [-1,1])b.rod('paint',b.coord(m+k*v,x+j*u,h+.086),
      b.coord(m+k*(v-u),x,h+.086+rise),.036,0x402924)
  }
  b.box('paint',m,x,h+rise+.106,.129,.094,(v-u)*2,0x402924)
}

function endHouses(b:Batch){
  const x=-11.912
  house(b,-113.325,-104.956,x,4.751,5.813,true)
  house(b,-108.285,-edge,island,3.761,3.189,false)
  house(b,-113.038,-edge,event,4.701,3.374,true)
  const base=-104.956,landing=base+1.123
  slab(b,base,-edge,x-2.453,x+2.453,0,.461)
  slab(b,base,landing,x-.61,x+.61,2.916,.147,coal)
  for(const k of [-1,1]){
    guard(b,base,landing,x+k*.586,2.916)
    guard(b,landing,-edge,x+k*.586,2.916,-2.916)
    b.rod('column',b.coord(landing,x+k*.517,2.811),b.coord(-edge,x+k*.517,-.042),.096,coal,.128)
  }
  for(let i=0;i<16;i++)slab(b,landing+i*(-edge-landing)/16,landing+(i+1)*(-edge-landing)/16,
    x-.557,x+.557,2.916*(1-i/16),.053,coal)
  b.box('paint',base+.116,x,4.044,1.042,2.223,.099,0x667068)
  b.pole('steel',-78.31,-15.02,1.669,.047,3.343,0x817366)
  for(const k of [-1,1]){
    const wire=(u:number)=>b.coord(base+(-78.31-base)*u,x-2.153-0.955*u,5.632+k*.061-2.41*u-.53*Math.sin(u*Math.PI*2)**2)
    for(let i=0;i<12;i++)b.rod('rubber',wire(i/12),wire((i+1)/12),.014,black)
  }
}

export function remnants(state:Layout,b:Batch){
  run(state,b,track,()=>endHouses(b))
  oldStop(state,b)
}
