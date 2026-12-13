import type { TrainSpec } from './fleet'
import {
  CoachMesh, alloy, chrome, gel, ink, led, light, lining, mix, paint, rubber, sides, tint, trim, window, type Surface
} from './geometry'
import type { CarSpace } from './shell'
import {placard} from './printing'
import {styleOf} from './classes.ts'

/** New York cabs sit on the right-hand side of the car, looking forward. */
export const drivingSide=(_f:TrainSpec)=>-1
const mask=0x14181c
const gasket=0x101418

/**
 * A flat full-width cab end in the New York manner: a stainless lower end,
 * a black fibreglass mask carrying three openings (left window, the centre
 * storm door and the operator's window), lit route and destination signs
 * above them and paired head and tail lamps below. Every opening is a real
 * hole, so the cab view looks out through glass.
 */
export function nose(m:CoachMesh,f:TrainSpec,g:CarSpace,rear:boolean) {
  const b=f.floor,h=g.half,zf=g.front,base=b-.225
  // Depth > 0 moves outward, away from the car body.
  const S=(depth=0):Surface=>(x,y)=>[x,y,zf-depth]
  const face=S()
  const style=styleOf(f)
  // Cab end colours: stainless or fibreglass below, the black window surround
  // (the full upper face on the New Technology Trains, a band on older cars).
  const steel=style.front==='ntt'?tint(f.body,.95):style.face
  const upper=style.front==='ntt'?mask:style.face
  const dark=style.mask
  const big=style.front==='r211'
  const y0=b+(big?.9:.98),y1=b+(big?1.86:style.front==='ntt'?1.78:1.72),maskLo=y0-.1
  const doorHalf=.36,doorTop=b+1.93
  const cap=(x:number)=>g.eave+(f.height-g.eave)*Math.pow(Math.max(0,1-(x/h)**2),.29)
  const holes:[number,number][]=[[-(h-.17),-.5],[-.235,.235],[.5,h-.17]]

  m.sheet(alloy,steel,face,-h,base,h,maskLo)
  m.sheet(paint,dark,face,-h,maskLo,h,y0)
  if(style.front==='ntt'||big)m.sheet(paint,upper,face,-h,y1,h,g.eave)
  else{
    m.sheet(paint,dark,face,-h,y1,h,y1+.06)
    m.sheet(paint,upper,face,-h,y1+.06,h,g.eave)
  }
  let last=-h
  for(const [l,r] of holes){
    m.sheet(paint,dark,face,last,y0,l,y1)
    last=r
  }
  m.sheet(paint,dark,face,last,y0,h,y1)
  const n=m.detailed?24:10
  // Roof cap; the R68 fibreglass bonnet bulges forward at the top.
  const bulge=style.front==='bonnet'?.12:0
  m.patch(style.front==='ntt'?alloy:paint,style.front==='ntt'?tint(f.body,.8):tint(style.face,.92),(u,v)=>{
    const x=mix(-h,h,u)
    return [x,mix(g.eave,cap(x)-.002,v),zf+bulge*Math.sin(v*Math.PI)*Math.max(0,1-(x/h)**4)]
  },n,2)
  // Bright trim along the top and bottom of the mask.
  m.box(chrome,0xc8cfd2,[0,maskLo,zf-.006],[2*h-.02,.02,.012])
  m.box(chrome,0xc8cfd2,[0,g.eave,zf-.006],[2*h-.02,.02,.012])

  // Painted inner skin facing the cab, around the same three openings.
  if(!m.distant){
    const inner=S(-.031),grey=0x7d8387
    m.sheet(lining,grey,inner,-h+.05,b,h-.05,y0)
    m.sheet(lining,grey,inner,-h+.05,y1,h-.05,g.eave-.02)
    let at=-h+.05
    for(const [l,r] of holes){m.sheet(lining,grey,inner,at,y0,l,y1);at=r}
    m.sheet(lining,grey,inner,at,y0,h-.05,y1)
  }
  for(const [l,r] of holes){
    const cx=(l+r)/2,w=r-l
    const k=m.detailed?5:1
    m.ring(rubber,gasket,face,cx,(y0+y1)/2,w,y1-y0,.035,.028,S(-.03),.02,k)
    m.round(window,0x1f3440,S(-.03),cx,(y0+y1)/2,w-.05,y1-y0-.05,.02,k)
  }

  // Storm door: seams, hinges, grab irons and the step below.
  for(const d of sides){
    m.box(rubber,0x0b0d0f,[d*doorHalf,(b+doorTop)/2,zf-.008],[.016,doorTop-b,.012])
    m.box(chrome,0xd3d9db,[d*(doorHalf+.13),b+.95,zf-.05],[.024,.024,.06])
    m.rod(chrome,0xd3d9db,[d*(doorHalf+.13),b+.25,zf-.07],[d*(doorHalf+.13),b+.95,zf-.07],.013,8)
    m.rod(chrome,0xd3d9db,[d*(doorHalf+.13),b+.25,zf],[d*(doorHalf+.13),b+.25,zf-.07],.012,8)
  }
  m.box(rubber,0x0b0d0f,[0,doorTop,zf-.008],[2*doorHalf,.016,.012])
  m.box(alloy,0x9aa2a6,[0,b-.12,zf-.12],[2*doorHalf+.1,.03,.24])
  m.box(chrome,0xbfc6c8,[0,b+1.0,zf-.04],[.16,.03,.03])

  // Signs: destination over the left window, the lit route bullet over the
  // storm door, and the local / express panel over the operator's window.
  const signY=(y1+g.eave)/2
  const signH=Math.min(.24,g.eave-y1-.08)
  const ledFace=S(.006)
  const card=(rect:typeof placard.destination,cx:number,w:number,hh:number)=>{
    m.box(rubber,0x07090b,[cx,signY,zf-.003],[w+.03,hh+.03,.006])
    m.sticker(ink,rect,ledFace,cx,signY,-w,hh)
  }
  const sideW=h-.17-.5
  if(style.front==='ntt'){
    card(placard.destination,-(h-.17+.5)/2,sideW,signH)
    card(placard.emblem,0,signH*1.1,signH*1.1)
    card(placard.service,(h-.17+.5)/2,Math.min(sideW,signH*2.2),signH)
  }else if(big){
    // R211: destination over the storm door, a large route bullet screen to its left.
    card(placard.destination,0,Math.min(1.1,2*h-1.4),signH)
    card(placard.emblem,-(h-.17+.5)/2,signH*1.25,signH*1.25)
  }else{
    // Older cars: route sign over the storm door, destination over the left window.
    card(placard.emblem,0,signH*1.15,signH*1.15)
    if(style.front==='bonnet')card(placard.destination,-(h-.17+.5)/2,sideW,signH*.8)
  }

  // Car number on the stainless below the left window.
  if(m.detailed)m.sticker(ink,placard.number,S(.004),-(h*.55),b+.62,-.36,.1)

  // Head, tail and marker lamps.
  const lamp=(x:number,y:number,r:number,lit:boolean,color:number)=>{
    const k=m.detailed?18:8
    m.rod(rubber,0x0d1216,[x,y,zf+.01],[x,y,zf-.02],r+.022,k)
    m.rod(chrome,0xd4d6dc,[x,y,zf-.02],[x,y,zf-.028],r+.012,k,r+.006)
    m.rod(lit?led:gel,lit?color:tint(color,.35),[x,y,zf-.028],[x,y,zf-.036],r,k,r*.92)
  }
  for(const d of sides){
    lamp(d*(h-.36),b+.45,.075,!rear,0xfffaf0)
    lamp(d*(h-.16),b+.45,.05,rear,0xff2a2a)
    lamp(d*(h-.12),y1+.07,.03,!rear,0xfff1d8)
    lamp(d*(h-.12),y1+.15,.03,rear,0xff2a2a)
  }
  if(m.detailed){
    for(const d of sides)for(let i=0;i<4;i++)
      m.box(light,rear?0x2a0505:0x3a3a38,[d*(h-.36),b+.45+(i-1.5)*.025,zf-.037],[.11,.004,.002])
  }

  // Anticlimber: three heavy horizontal ribs at the floor line.
  for(let i=0;i<3;i++)m.box(trim,0x3b4245,[0,b-.03+i*.055,zf-.06],[2*h-.12,.035,.12])
  m.box(trim,0x2e3436,[0,b+.04,zf-.01],[2*h-.08,.18,.02])

  // Wiper on the operator's window.
  const op=drivingSide(f)<0?1:-1
  const px=op*(h-.17+.5)/2,py=y0+.04
  m.rod(trim,0x1a1d20,[px,py,zf-.04],[px,py,zf],.018,8)
  m.rod(rubber,0x101214,[px,py,zf-.045],[px+op*.05,py+.62,zf-.045],.007,6)
}
