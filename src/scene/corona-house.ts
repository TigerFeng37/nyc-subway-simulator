import type {Layout} from './hub-plan.ts'
import {type Batch,tint} from './geometry.ts'
import {box,run} from './hub-room.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {slab,tubes,column,brace} from './willets-point-steel.ts'
import {outlet} from './corona-bridge.ts'
import {streetAccess,portals} from './corona-street.ts'
import {ticketHall} from './corona-tickets.ts'
import {plaza} from './corona-plaza.ts'
import {hall,cross,rail,sites,type Plan,half,cream,white,green,teal,paint,coal,steel,
  roof,stairs,platformX,stairAt,wellWidth,ascent} from './corona-plan.ts'

type Gap=[number,number]

function wall(b:Batch,a:number,z:number,x:number,side:number,holes:Gap[],color:number){
  function length(lo:number,hi:number){
    if(hi-lo<.011)return
    const d=(lo+hi)/2,w=hi-lo
    b.sweep(exteriorSkin(b,'siding'),lo,hi,[[x,.043],[x,roof]],color,1.524)
    for(const h of [.095,roof-.09])b.box('column',d,x,h,.108,.174,w,green)
    const n=Math.ceil(w/1.312)
    for(let i=0;i<=n;i++)b.box('paint',lo+w*i/n,x+side*.035,1.522,.128,3.046,.078,color)
    b.box('paint',d,x+side*.062,.689,.132,.077,w,color)
    for(const h of [.206,roof-.285])b.box('paint',d,x-side*.074,h,.061,.131,w,tint(color,.824))
  }
  let at=a
  for(const [l,r] of holes.sort(([u],[v])=>u-v)){
    length(at,l)
    at=r
    b.box('column',(l+r)/2,x,roof-.21,.152,.418,r-l,teal)
  }
  length(at,z)
}

function siding(b:Batch,site:Plan){
  const {outer,id,mid}=site,a=mid-half,z=mid+half
  const north=portals(site)
  const color=id==='706'?white:cream
  const riser=ascent(hall.h)
  for(const k of [-1,1]){
    const windows:Gap[]=id==='707'&&k<0?[[-outlet[1],-outlet[0]]]:[]
    for(const q of north)if(q.across&&q.side===k)windows.push([-q.r,-q.l])
    for(const q of north)if(q.turn&&q.south===k&&q.side>0)windows.push([q.landing-1.127,q.landing+1.127])
    wall(b,a,z,k*outer,k,windows,color)
    // Wood panelling lines the two sides of each platform stair. Carry
    // it right up to the depressed platform floor around the cut.
    for(const j of stairs(site)){
      const d=stairAt(site,j),x=platformX(id,k<0?0:1),width=wellWidth(site)
      for(const s of [-1,1]){
        const side=x+s*width/2
        b.sweep(exteriorSkin(b,'siding'),d-riser/2,d+riser/2,[[side,0],[side,roof]],color,1.016)
        for(const h of [.077,roof-.066])b.box('column',d,side,h,.087,.133,riser,site.color)
      }
      const back=d+j*(riser/2+.021)
      b.box('base',back,x,roof/2,width,roof,.087,color)
      b.box('steel',d,x,-.171,width+.156,.314,riser,green)
      b.box('lamp',d-j*riser*.368,x,roof-.157,.131,.069,1.686,0xfff5db)
    }
  }
}

function underframe(state:Layout,b:Batch,site:Plan){
  const {mid,id,street:bottom,outer}=site
  const trackWidth=id==='705'?5.79:id==='707'?8.028:3.86
  const span=id==='705'?11.041:9.672
  const platform=87.5
  run(state,b,rail,()=>{
    for(const x of id==='705'?[-trackWidth,-1.93,1.93,trackWidth]:[-trackWidth,0,trackWidth]){
      for(const s of [-1,1]){
        const p=x+s*.799
        for(const side of [-1,1]){
          const a=side*platform,z=mid+side*half
          b.box('column',(a+z)/2,p,-1.862,.083,.974,Math.abs(z-a),teal)
          for(const h of [-1.39,-2.327])b.box('column',(a+z)/2,p,h,.377,.082,Math.abs(z-a),paint)
        }
      }
    }
    for(let i=-6;i<=6;i++){
      const d=i*13.716
      if(Math.abs(d-mid)<half+10.084)continue
      b.box('column',d,0,-2.465,span*2,.473,.317,teal)
      b.box('column',d,0,-2.717,span*2,.056,.544,paint)
      for(const k of [-1,1]){
        const x=k*(span-1.994)
        column(b,d,x,bottom,-2.624-bottom,true,.431)
        brace(b,d,x,-2.638,-k*1.032)
        brace(b,d,x,-2.638,k*1.032)
        b.box('column',d,x,bottom+.266,.531,.515,.531,teal)
      }
    }
    for(let j=-1;j<=1;j+=2){
      const boundary=mid+j*half
      const d=boundary-j*.513
      b.box('column',d,0,hall.h-.426,2*outer,.625,.347,teal)
      for(const k of [-1,1]){
        const x=k*(outer-2.131)
        column(b,d,x,bottom,hall.h-.701-bottom,true,.341)
        brace(b,d,x,hall.h-.574,-k*1.012)
        b.box('cement',d,x,bottom+.175,.59,.581,.71,0x777169)
      }
    }
  })
}

export function mainHouse(state:Layout,b:Batch){
  const site=sites[state.main.id as Plan['id']]
  const {id,outer,mid}=site
  const a=mid-half,z=mid+half
  const color=id==='706'?0xa49f93:id==='705'?0x87796a:0xa7624d
  const gaps=portals(site)
  state.rooms.push(box(hall,a-.313,z+.313,-outer-.075,outer+.075))
  run(state,b,hall,()=>{
    slab(b,a,z,-outer,outer,0,.238,color)
    for(let j=1;j<14;j++)b.box('paint',a+half*2*j/14,0,.001,outer*2,.004,.014,0x574438)
    for(let j=-6;j<=6;j++)b.box('paint',mid,j*outer/7,.001,.012,.004,half*2,0x574438)
    for(const x of [-outer+.24,outer-.24,0])b.box('column',mid,x,-.356,.278,.457,z-a,teal)
    // Keep both the waterproofing and the soffit below the rail seats.
    // The upper face is visible through the open ties on all three roads.
    slab(b,a+.127,z-.127,-outer,outer,roof-.144,.102,white)
    slab(b,a+.126,z-.126,-outer,outer,roof-.109,.036,0x483e38,0,'paint')
    siding(b,site)
    for(let j=-4;j<=4;j++){
      const d=mid+j*2.286
      b.box('column',d,0,roof-.215,2*outer,.178,.12,green)
      b.box('paint',d,0,roof-.316,2*outer,.031,.191,paint)
    }
    for(const x of [-outer+.289,-outer*.462,0,outer*.462,outer-.289]){
      b.box('column',mid,x,roof-.157,.091,.58,2*half,teal)
      for(const h of [roof-.421,roof+.054])b.box('column',mid,x,h,.317,.067,2*half,paint)
      for(let j=0;j<16;j++)b.box('paint',a+(j+.5)*half/8,x,roof-.176,.191,.554,.043,green)
      for(const k of [-1,1])for(let i=0;i<46;i++)
        b.rivet(a+.249+i*.461,x+k*.049,roof-.312,green,k<0?0:Math.PI,.016,.009)
    }
    for(const x of [-outer*.707,-outer*.204,outer*.204,outer*.707]){
      tubes(b,a+.104,z-.104,x,2.662,2.434)
      b.pipe('steel',a+.069,z-.069,x+.219,2.712,.041,steel)
      b.pipe('column',a+.069,z-.069,x+.278,2.712,.032,coal)
    }
    ticketHall(state,b,site)
  })
  run(state,b,cross,()=>{
    for(const k of [-1,1]){
      const doors:Gap[]=[]
      if(stairs(site).includes(k))for(let i=0;i<2;i++){
        const x=platformX(id,i),w=wellWidth(site)
        doors.push([x-w/2,x+w/2])
      }
      for(const q of gaps)if(!q.across&&!q.turn&&q.side===k)doors.push([q.l,q.r])
      wall(b,-outer,outer,-(mid+k*half),-k,doors,cream)
    }
  })
  underframe(state,b,site)
  streetAccess(state,b,site)
  if(id==='706')plaza(state,b,site)
}
