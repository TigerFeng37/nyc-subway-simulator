import type {Course} from '../course.ts'
import type {Batch} from './geometry.ts'
import {interval} from './tunnels.ts'

type Gap=(c:Course,d:number)=>number
const iron=0x3c514e, edge=0x60756b, dark=0x263633
const rise=(c:Course,d:number)=>c.frame(d).y-c.surfaceLevel(d)
// Both the track's tie depth and the viaduct use this same section test.
export function openDeck(c:Course,d:number){
  return rise(c,d)>2.35
}

function bent(b:Batch,d:number,gap:number,h:number,gapAt:Gap){
  if(h<=2.35)return
  const width=gap+4.62
  b.box('paint',d,gap/2,-1.48,width,.62,.34,iron)
  for(const y of [-1.17,-1.8])b.box('paint',d,gap/2,y,width+.09,.075,.64,edge)
  const height=h-1.75
  for(const s of [-1,1]){
    const x=s<0?-1.64:gap+1.64
    b.box('cement',d,x,-h+.13,.98,.46,1.1,0xc2b9ad)
    b.box('paint',d,x,-h+.385,.81,.084,.96,dark)
    b.box('paint',d,x,-h+height/2,.42,height,.38,iron)
    for(const dx of [-.238,.238])b.box('paint',d,x+dx,-h+height/2,.072,height,.58,edge)
    b.box('paint',d,x,-1.85,.78,.21,.79,edge)
    const arm=Math.min(height*.64,1.75)
    b.rod('paint',b.coord(d,x,-1.77-arm),b.coord(d,x-s*arm,-1.75),.114,iron,.245)
    for(const offset of [-.34,.34]){
      // The outer stringer moves laterally on flared station approaches.
      const at=d+Math.sign(offset)*arm
      const endX=s<0?-1.64:gapAt(b.course,at)+1.64
      b.rod('paint',b.coord(d+offset*.52,x,-1.75-arm),b.coord(at,endX,-1.09),.094,iron,.16)
      b.box('paint',d+offset,x,-1.96,.5,.37,.076,dark)
      for(const dx of [-.172,.172]){
        b.box('steel',d+offset*1.14,x+dx,-2.04,.052,.052,.041,0x88938a)
      }
    }
  }
}

// Continue the side streets in streetscape.ts underneath the open deck.
// The yellow stripes run between the piers. Raised islands and the two
// curbs leave the post footings clear of the adjacent travel lanes.
function street(b:Batch,d:number,gap:number,h:number,i:number){
  const c=b.course,grade=Math.atan((c.surfaceLevel(d+1.25)-c.surfaceLevel(d-1.25))/2.5)
  const slab=(x:number,y:number,w:number,dy:number,l:number,col:number)=>
    b.box('base',d,x,y-h,w,dy,l,col,0,grade)
  slab(gap/2,-.068,gap+8.65,.2,2.65,0x414448)
  for(const s of [-1,1]){
    const at=s<0?0:gap
    slab(at+s*3.83,.079,.88,.12,2.63,0x999792)
    slab(at+s*3.42,.105,.15,.18,2.61,0xb6b2aa)
    slab(gap/2+s*.101,.043,.097,.012,2.55,0xe1a743)
    if(i%6===0){
      slab(at+s*1.64,.095,1.25,.15,2.36,0x938f85)
      for(const j of [-1,1])b.box('paint',d+j*1.07,at+s*1.64,.184-h+j*1.07*Math.tan(grade),
        1.21,.025,.11,0xe5bc49,0,grade)
    }
  }
}

function overpass(b:Batch,d:number,gap:number,ground:number){
  // Keep the underside above the roof on both approaches, including
  // gradients. The parapets sit on a raised sidewalk outside each curb.
  const clear=b.course.line.train.height+1.08
  const h=Math.max(clear+1.03,ground)
  const span=gap+9.6
  b.box('cement',d,gap/2,h-.252,span,.42,12.1,0xaaa292)
  b.box('base',d,gap/2,h-.021,span,.059,9.03,0x46484a)
  for(const s of [-1,1]){
    b.box('paint',d+s*.106,gap/2,h+.02,span,.015,.108,0xffc354)
    b.box('base',d+s*5.27,gap/2,h+.03,span,.25,1.52,0xc1bbb1)
    b.box('cement',d+s*5.93,gap/2,h+.53,span,.91,.26,0x98938a)
    b.box('paint',d+s*5.93,gap/2,h+1.015,span,.08,.39,iron)
    const x=s<0?-2.93:gap+2.93
    b.box('cement',d,x,(h-1.54)/2,.57,h-.5,12.2,0x998f81)
    b.box('cement',d,x,h-1.04,.78,.29,12.35,0xb0ab9f)
  }
  for(let k=-3;k<=3;k++){
    const at=d+k*1.965
    b.box('paint',at,gap/2,h-.68,gap+6,.52,.123,iron)
    b.box('paint',at,gap/2,h-.935,gap+6,.068,.412,edge)
  }
}

export function viaduct(b:Batch,start:number,end:number,gapAt:Gap){
  const c=b.course,mid=(start+end)/2,deck=openDeck(c,mid)
  for(const s of [-1,1]){
    const shift=s<0?()=>0:(d:number)=>gapAt(c,d)
    if(deck){
      // Two longitudinal plate girders directly below each timber tie.
      for(const x of [-.76,.76]){
        b.sweep('paint',start,end,[[x-.21,-.34],[x+.21,-.34],[x+.21,-.411],
          [x+.034,-.411],[x+.034,-1.08],[x+.21,-1.08],[x+.21,-1.15],
          [x-.21,-1.15],[x-.21,-1.08],[x-.034,-1.08],[x-.034,-.411],
          [x-.21,-.411],[x-.21,-.34]],iron,1,2,shift)
      }
      // Outboard maintenance walk with open joints and a steel toe board.
      for(let k=0;k<5;k++){
        const x=s*(1.43+k*.207)
        b.sweep('sleeper',start,end,[[x-.097,-.245],[x-.097,-.169],[x+.097,-.169],
          [x+.097,-.245]],0x917660,1.65,2,shift)
      }
      b.sweep('paint',start,end,[[s*1.5,-.25],[s*1.64,-.25],[s*1.64,-1.11],
        [s*1.51,-1.11],[s*1.51,-1.16],[s*1.8,-1.16],[s*1.8,-1.11],
        [s*1.69,-1.11],[s*1.69,-.25],[s*1.8,-.25]],dark,1,2,shift)
      b.sweep('paint',start,end,[[s*2.38,-.44],[s*2.38,-.054],[s*2.32,-.054]],iron,1,2,shift)
      for(const y of [.36,.91])b.sweep('paint',start,end,[[s*2.355,y],[s*2.355,y+.05],
        [s*2.405,y+.05],[s*2.405,y]],edge,1,2,shift)
      interval(start,end,2.5,d=>{
        const x=shift(d)
        b.box('paint',d,x+s*2.38,.29,.073,1.35,.085,iron)
        b.box('paint',d,x+s*1.51,-.389,1.91,.115,.154,edge)
        b.rod('paint',b.coord(d,x+s*.81,-1.02),b.coord(d,x+s*2.31,-.43),.062,iron,.105)
        for(const a of [-.76,.76])b.box('paint',d,x+a,-.745,.32,.686,.056,edge)
      })
    }else{
      b.sweep('cement',start,end,[[s*1.77,-.38],[s*2.64,-.38],[s*2.64,.34],[s*2.91,.34]],
        0xada599,1.8,2,shift)
    }
  }
  interval(start,end,2.5,(d,i)=>{
    const gap=gapAt(c,d),height=rise(c,d)
    const st=c.nearest(d),margin=Math.abs(d-st.d)-st.half
    if(deck){
      b.box('paint',d,gap/2,-.664,gap+1.58,.38,.16,iron)
      street(b,d,gap,height,i)
      if(i%6===0&&margin>2)bent(b,d,gap,height,gapAt)
    }else{
      // A low embankment fills the space between street level and the
      // ballast on ramps where there is no longer room for steelwork.
      const depth=Math.max(.55,height-.2)
      b.box('cement',d,gap/2,-.346-depth/2,gap+5.78,depth,2.58,0x837e75)
      for(const x of [-2.815,gap+2.815]){
        const h=Math.max(1.08,.97-height)
        b.box('cement',d,x,h/2-.34,.33,h,2.58,0x9b988f)
        b.box('base',d,x,h-.32,.44,.116,2.58,0x777067)
      }
      if(i%48===0&&margin>10&&height< -5.75&&!c.tunnel(d-9)&&!c.tunnel(d+9))overpass(b,d,gap,-height)
    }
  })
}
