// Park Place has two street grades along the west side of the former
// two-track embankment. Follow the mapped switchback at Prospect Place.
import type {Batch} from './geometry.ts'
import {avenue,roomFrame,type Axis,type Layout} from './hub-plan.ts'
import {block,box,run} from './hub-room.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {shelter,streetSign} from './prospect-shelter.ts'

const green=0x345249,bronze=0x253328,silver=0xaaa99e,street=-4.834,mid=-2.026
const grid=avenue(0),start=-1.72,turn=4.71,near=-11.12,far=-23.22,r=1.006
const deck=0xaba89c

function curb(b:Batch,d:number,x:number,h:number,k:number){
  b.box('column',d,x,h+.599,.061,1.239,.061,green)
  b.box('column',d,x,h+.07,.143,.136,.135,green)
  b.box('chrome',d,x-k*.062,h+.931,.15,.045,.041,silver)
}
function rail(b:Batch,a:number,z:number,x:number,k:number,lo:number,hi:number){
  const n=Math.max(1,Math.ceil((z-a)/1.55))
  for(const [y,radius] of [[.135,.032],[.537,.026],[1.197,.028],[.941,.037]]){
    const u=x-(y===.941?.115:0)*k
    b.rod(y===.941?'chrome':'column',b.coord(a,u,lo+y),b.coord(z,u,hi+y),radius,y===.941?silver:green)
  }
  for(let j=0;j<=n*10;j++){
    const t=j/(n*10),d=a+(z-a)*t,h=lo+(hi-lo)*t
    if(j%10===0)curb(b,d,x,h,k)
    else{
      b.pole('column',d,x,h+.663,.011,1.061,green)
      if(j%2===1)b.rod('column',b.coord(d,x,h+.543),b.coord(d+.112,x,h+.901),.012,green)
    }
  }
}

function slab(b:Batch,a:number,z:number,l:number,u:number,h:number){
  b.box('cement',(a+z)/2,(l+u)/2,h-.126,u-l,.252,z-a,deck)
}
function landing(state:Layout,b:Batch,d:number,x:number,h:number){
  state.rooms.push(box(avenue(h),d-r-.349,d+r+.349,x-r-.018,x+r+.018))
  state.rooms.push(box(avenue(h),d-r-.018,d+r+.018,x-r-.349,x+r+.349))
  slab(b,d-r,d+r,x-r,x+r,h)
  b.box('column',d,x,h+3.022,2*r+.23,.106,2*r+.234,0x963f3b)
  if(x===far)rail(b,d-r,d+r,x-r,-1,h,h)
  else rail(b,d-r,d+r,x+r,1,h,h)
  if(x===far){
    const back=d===start?-1:1
    for(const y of [.138,.53,1.196])b.box('column',d+back*r,x,h+y,r*2,.061,.045,green)
    for(let j=-7;j<=7;j++)b.pole('column',d+back*r,x+j*.128,h+.657,.011,1.083,green)
  }
}

// The rise profile is shared by the treads, handrails, walking surface
// and passengers. d increases into the flight in this local frame.
export function leg(state:Layout,b:Batch,axis:Axis,length:number,from:number,to:number,width:number,steps=0,twin=false){
  const ctx=state.main.ctx[0],slope=to-from
  const pad=steps?1.16:0,incline=(length-pad)/2,f=width/2
  const o={a:0,z:length,l:-f,r:f,ascent:Math.sign(slope),rise:Math.abs(slope),
    ramp:!steps,opening:'up' as const}
  state.main.flights.push({ctx,axis,o,from,to,divided:twin})
  run(state,b,axis,()=>{
    if(ctx.id==='S03')shelter(b,0,length,0,from,to,width)
    for(const half of [0,1]){
      if(!steps&&half)break
      const a=half*(incline+pad),z=steps?a+incline:length
      const low=steps?from+half*slope/2:from,high=steps?low+slope/2:to
      if(!steps){
        b.box('cement',length/2,0,(low+high)/2-.124,width,.244,Math.hypot(length,slope)+.009,deck,0,Math.atan2(slope,length))
      }else{
        const dy=slope/steps,pitch=incline*2/steps
        for(let j=0;j<steps/2;j++){
          const h=low+(j+(dy>0?1:0))*dy,d=a+pitch*(j+.5)
          b.box('cement',d,0,h-.144,width,.285,pitch+.008,deck)
          b.box('steel',d-Math.sign(dy)*(pitch/2-.016),0,h-.012,width,.032,.047,0x61625d)
          if(!j||j===steps/2-1)b.box('paint',d,0,h+.009,width-.061,.014,.107,0xeab648)
        }
      }
      for(const k of [-1,1]){
        const x=k*(f-.079)
        rail(b,a,z,x,k,low,high)
        b.box('cement',(a+z)/2,x,(low+high)/2-.394,.171,1.02,Math.hypot(z-a,high-low)+.08,0x958e7b,0,Math.atan2(high-low,z-a))
      }
      if(twin){
        b.rod('chrome',b.coord(a,0,low+.967),b.coord(z,0,high+.967),.032,silver)
        for(let j=0;j<=4;j++)b.pole('steel',a+(z-a)*j/4,0,low+.49+(high-low)*j/4,.03,.979,silver)
      }
    }
    if(pad){
      const h=(from+to)/2
      slab(b,incline,incline+pad,-f,f,h)
      for(const k of [-1,1])rail(b,incline,incline+pad,k*(f-.079),k,h,h)
      if(twin)b.pipe('chrome',incline,incline+pad,0,h+.967,.033,silver)
    }
  })
}

const northStart=turn+r,northEnd=47.57,bayWidth=(northEnd-northStart)/4
const level=(n:number)=>mid+(street-mid)*n/4
function grade(d:number){
  const i=Math.min(3,Math.max(0,Math.floor((d-northStart)/bayWidth)))
  const a=northStart+i*bayWidth+(i?.792:0),z=northStart+(i+1)*bayWidth-(i<3?.792:0)
  return level(i)+(level(i+1)-level(i))*Math.min(1,Math.max(0,(d-a)/(z-a)))
}

function northRamp(state:Layout,b:Batch){
  run(state,b,grid,()=>{
    landing(state,b,start,near,0)
    landing(state,b,start,far,-.83)
    landing(state,b,turn,far,mid+.83)
    landing(state,b,turn,near,mid)
    slab(b,-3.89,start-r,near-r,near+r,0)
    shelter(b,-3.89,start-r,near,0,0,2*r)
    for(const k of [-1,1])rail(b,-3.89,start-r,near+k*r,k,0,0)
    for(let i=1;i<=3;i++){
      const d=northStart+i*bayWidth,h=level(i)
      slab(b,d-.792,d+.792,near-1.169,near+1.169,h)
      shelter(b,d-.792,d+.792,near,h,h,2.338)
      state.rooms.push(box(avenue(h),d-1.21,d+1.21,near-1.169,near+1.169))
      block(state,box(avenue(h),d-.792,d+.792,near-.029,near+.029))
      for(const k of [-1,1])rail(b,d-.792,d+.792,near+k*1.09,k,h,h)
      b.pipe('chrome',d-.792,d+.792,near,h+.967,.033,silver)
    }
    slab(b,northEnd,50.3,near-r-.22,near+r+.22,street)
    for(let d=northStart;d<46;d+=3.321){
      const h=grade(d),v=h-street
      b.box('cement',d,near,h-v/2-.137,1.498,v,.333,0x847f71)
    }
    // The rail-side concrete abutment and tall chain link continue to
    // the mouth of the ramp at the Prospect Place sidewalk.
    const u=near+r+.211
    b.sweep(exteriorSkin(b,'concrete'),-2.6,50.23,[[u,street-.536],[u,-.133],[u+.362,-.133]],0x9a9386,2.138)
    b.sweep(exteriorSkin(b,'wire'),-2.6,50.23,[[u,-.15],[u,2.248]],0x656862,1.477)
    for(let d=-2.55;d<50.36;d+=2.22)b.pole('steel',d,u,.98,.027,2.547,0x676f68)
    b.pipe('steel',-2.6,50.234,u,2.261,.037,0x747d71)
    streetSign(b,northEnd,near,street,1.169,true)
  })
  state.rooms.push(box(grid,-4.31,start,near-r,near+r),box(avenue(street),northEnd-.46,50.27,near-r,near+r))
  leg(state,b,roomFrame(near-r,start,0,-Math.PI/2),near-far-2*r,0,-.83,2*r)
  leg(state,b,roomFrame(far,start+r,0),turn-start-2*r,-.83,mid+.83,2*r)
  leg(state,b,roomFrame(far+r,turn,0,Math.PI/2),near-far-2*r,mid+.83,mid,2*r)
  leg(state,b,roomFrame(near,start+r,0),turn-start-2*r,0,mid,2*r,12)
  for(let i=0;i<4;i++){
    const a=northStart+i*bayWidth+(i?.792:0),z=northStart+(i+1)*bayWidth-(i<3?.792:0)
    leg(state,b,roomFrame(near,a,0),z-a,level(i),level(i+1),2.338,0,true)
  }
  return [{axis:grid,a:northStart+.625,z:northEnd-.59,lanes:[near-.538,near+.538],grade,spacing:19.55}]
}

export function parkPlaceExits(state:Layout,b:Batch){
  const x=-17.74,lo=-32.74,hi=-21.83,w=3.21
  leg(state,b,roomFrame(x,lo,0),hi-lo,street,0,w,30,true)
  state.rooms.push(box(grid,hi-.412,-19.96,x-w/2,x+w/2),box(avenue(street),lo-2.888,lo+.418,x-w/2,x+w/2))
  run(state,b,grid,()=>{
    slab(b,hi,-20.369,x-w/2,x+w/2,0)
    slab(b,lo-2.981,lo,x-w/2,x+w/2,street)
    for(const k of [-1,1]){
      const u=x+k*w/2
      b.box('cement',(hi-20.36)/2,u,1.544,.235,3.163,1.503,0xc4bdad)
      rail(b,lo-2.81,lo,u,k,street,street)
    }
    b.box('column',(hi-20.36)/2,x,3.114,w+.404,.255,1.62,green)
    b.box('column',hi,x,2.654,w,.441,.149,bronze)
    streetSign(b,lo,x,street,w/2,false)
  })
  return northRamp(state,b)
}
