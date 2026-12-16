import type {Line} from './hub-plan.ts'
import type {BayContext} from './nyc-bay.ts'
import {wells} from './paid-wells.ts'
import {postNotices,postPair} from './nyc-sign-placement.ts'
import {wayfinding} from './union-stairs.ts'
import {fence} from './outdoor-walls.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {column,brace,tubes} from './willets-point-steel.ts'
import {bay,paint,green,worn,black,mezz,rampHead,rampEnd,landing,citi,east,
  walkL,walkR,edge} from './willets-point-plan.ts'

// Built for the World's Fair. Four pairs of stairs under the island,
// two separate event-platform stairs and no holes in the north platform.
export function willetsAccess(ctx:BayContext,line:Line){
  const {deck,b,north,f}=ctx
  const {slot,left:l,right:r,panels}=deck
  if(slot!==0){
    const stair=wells(ctx,line,mezz.h,3.29,slot===2?east:'Local & Express','7',undefined,'Exit '+citi)
    for(const k of [-1,1]){
      if(slot===1){
        const width=(k>0?20:19)*.3048/2
        for(const j of [-1,1])stair.stairs(k*(landing+j*9.906),k*j,width)
      }else stair.stairs(k*23.677,k,2.741)
    }
  }

  const d=(v:number)=>line.axis.d+north*v
  const m=(l+r)*.5
  const a=line.axis.d-16.41*bay,z=line.axis.d+16.41*bay
  const shape:[number,number][]=[[l-.074,f+3.486],[m,f+3.953],[r+.074,f+3.486]]
  b.sweep(exteriorSkin(b,'board'),a,z,shape,0xc0bcb2,1.524,3.048)
  b.sweep(exteriorSkin(b,'roof'),a,z,shape.map(([x,h])=>[x,h+.139]),0x8f9490,1.524,3.048)
  for(const k of [-1,1]){
    const end=m+k*((r-l)/2+.043)
    b.box('column',line.axis.d,end,f+3.411,.132,.44,z-a,green)
    b.pipe('steel',a,z,end+k*.077,f+3.583,.064,worn)
    tubes(b,a,z,end-k*.301,f+3.267)
    const post=slot===1?m+k*2.172:
      (k===deck.inward?m+k*2.663:m+k*1.766)
    b.box('column',line.axis.d,post,f+3.28,.177,.339,z-a,paint)
    b.box('paint',line.axis.d,post,f+3.112,.289,.028,z-a,worn)
    for(let i=-16;i<=16;i++){
      const u=d(i*bay)
      if(k>0){
        b.box('column',u,m,f+3.399,r-l+.109,.174,.182,paint)
        for(const s of [-1,1])b.rod('column',b.coord(u,m,f+3.849),
          b.coord(u,m+s*(r-l)/2,f+3.427),.061,paint,.148)
      }
      const opening=k===deck.inward&&(slot===0&&Math.abs(i)===11||
        slot===2&&i*bay> -walkR&&i*bay< -walkL)
      if(opening)continue
      column(b,u,post,f,3.181,i%3===0,.243)
      brace(b,u,post,f+3.358,-k*.692)
      brace(b,u,post,f+3.358,k*(k===deck.inward&&slot!==1?.401:.692))
      if((i+16)%3===0)postNotices(b,deck,u,post,f,i+16,.261)
      ctx.blocks.push({a:u-.137,z:u+.137,l:post-.147,r:post+.147})
    }
  }
  if(slot===1)return

  const x=deck.inward>0?r-.074:l+.074
  deck.rearScreen={a:line.axis.d-72.37,z:line.axis.d+72.37,face:x,end:x-deck.inward*.062}
  const wall=(from:number,to:number,high=true)=>{
    const lo=Math.min(d(from),d(to)),hi=Math.max(d(from),d(to))
    if(!high)return fence(b,lo,hi,x,f,1.167,black)
    b.sweep(exteriorSkin(b,'tin'),lo,hi,[[x,f+.118],[x,f+2.718]],0x544644,1.524,2.286)
    for(const h of [.095,1.024,2.681])b.box('column',(lo+hi)/2,x,f+h,.096,.106,hi-lo,green)
    for(let u=lo;u<=hi;u+=2.286)b.box('column',u,x,f+1.37,.077,2.665,.078,green)
    for(let u=lo+4.57;u<hi-1.76;u+=18.288){
      b.box('rubber',u,x-deck.inward*.067,f+1.637,.041,.534,2.636,black)
      b.face(panels.name,u,x-deck.inward*.094,f+1.637,2.599,.486,
        -deck.inward*Math.PI/2)
    }
  }
  wall(-edge,-72.37,false);wall(72.37,edge,false)
  if(slot===0){
    wall(-72.37,-rampEnd);wall(rampEnd,72.37)
    wall(-rampHead,rampHead)
  }else{
    wall(-72.37,-walkR);wall(-walkL,72.37)
    const event=wayfinding(b,'Special events • '+east,'7')
    for(const u of [-27.432,3.429,29.718]){
      b.box('rubber',d(u),m,f+2.674,3.525,.515,.124,black)
      postPair(b,event,d(u),m,f+2.674,.124,3.486,.499)
      for(const k of [1,-1])b.box('column',d(u),m+k*1.36,f+3.171,.052,.603,.047,black)
    }
  }
}
