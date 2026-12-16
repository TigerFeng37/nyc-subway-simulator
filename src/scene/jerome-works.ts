// The regular service model keeps Burnside open during accessibility
// work. A protected construction footprint has no callable car or doors.
import type {BayContext} from './nyc-bay.ts'
import {concourse} from './outdoor-concourse.ts'
import type {Axis} from './outdoor-frame.ts'
import {plate,label,accessibility} from './union-signs.ts'
import {localPlans} from './jerome-local-plan.ts'
import {drop} from './jerome-plan.ts'

const chalk=0xdcd8c7,pine=0x245c4d,brace=0x887963
function workBay({box,sign,b}:Axis,h:number){
  const key=plate(b,'burnside-shell',666,254,(p,w,h)=>{
    p.fillStyle='#fefdf7';p.fillRect(0,0,w,h)
    p.fillStyle='#184878';p.fillRect(0,0,w,76)
    label(p,'Building a better station',26,41,43,w-40,'#fff','left')
    p.save();p.scale(11,11);accessibility(p,7,14.8,4.7);p.restore()
    label(p,'New elevator',158,153,57,w-189,'#16335f','left')
    label(p,'Burnside Av',158,215,37,w-188,'#584c41','left')
  })
  for(const s of [-1,1]){
    box('paint',s*1.727,0,h/2,2.364,h,.095,pine)
    box('paint',0,s*1.164,h/2,.108,h,3.486,pine)
    for(const k of [-1,1])box('column',k*1.732,s*1.181,h/2,.099,h,.122,brace)
    for(const y of [.115,h-.161]){
      box('column',s*1.779,0,y,2.43,.11,.071,brace)
      box('column',0,s*1.215,y,.072,.11,3.588,brace)
    }
    for(let j=-2;j<=2;j++)box('paint',j*.593,s*1.219,h/2,.043,h,.018,0x1a4c42)
    box('steel',s*1.784,0,1.463,1.61,.628,.034,chalk)
    sign(key,s*1.808,0,1.463,1.566,.594,s)
  }
  box('paint',0,0,h,2.464,.079,3.599,brace)
}

export function burnsideWorks(ctx:BayContext){
  const {center}=localPlans['409']
  for(const deck of ctx.plan.decks){
    const {mid}=concourse(ctx,0)
    const x=ctx.north*((deck.left+deck.right)/2-mid)
    workBay(concourse(ctx,0).along(center,x),2.76)
    workBay(concourse(ctx,drop).along(center,x),2.503)
  }
}
