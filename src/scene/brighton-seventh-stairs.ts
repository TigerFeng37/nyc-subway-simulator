import type {BayContext} from './nyc-bay.ts'
import type {Batch} from './geometry.ts'
import type {Line} from './hub-plan.ts'
import {accessBay} from './union-stairs.ts'
import {wells} from './paid-wells.ts'
import {guard} from './atlas-stack-stairs.ts'
import {reveal} from './atlas-service-stairs.ts'
import {directions} from './outdoor-members.ts'
import {hall,clear,width,gap,flight,open,shut,stairs} from './brighton-seventh-plan.ts'

const black=0x363636
export function grille(b:Batch,d:number,l:number,r:number,f:number,h:number){
  const n=Math.ceil((r-l)/.113),mid=(l+r)*.5
  for(let i=0;i<=n;i++)b.box('column',d,l+(r-l)*i/n,f+h/2,i%6?.027:.046,h,.039,black)
  for(const y of [.073,.33,1.127,h-.382,h-.041])b.box('column',d,mid,f+y,r-l,.049,.063,black)
}

export function seventhStairs(ctx:BayContext,line:Line){
  const {b,north,deck,f,y,labels,blocks}=ctx
  const k=deck.uptown?1:-1,mid=(deck.left+deck.right)/2
  const x=line.axis.x+north*stairs(k)
  const bank=wells(ctx,line,hall.h,clear,k>0?'Manhattan':'Brighton Beach & Coney Island','BQ',
    undefined,'Exit Park Pl & Flatbush Av')
  const closed=accessBay(b,line.axis.d,x,f,y,north,labels,ctx.plan.site.post,false,deck.uptown,false,true)
  for(const s of directions){
    const offset=s*(gap+flight/2)
    bank.stairs(open+offset,-s,width,north*(x-mid))

    // The old Sterling Place stairs are still present. The platform
    // slab, upper floor, treads and barred fronts agree on each opening.
    // Only the active Park Place pair registers a walking flight.
    closed.stair(shut+offset,-s,width,'',hall.h)
    const o=closed.openings.at(-1)!
    ctx.openings.push(o)
    reveal(ctx,o,y,f+hall.h)
    guard({...ctx,f:f+hall.h},o)
    const d=line.axis.d+north*(shut+s*(gap+flight+.061))
    grille(b,d,o.l,o.r,f,y-f)
    blocks.push({a:d-.081,z:d+.081,l:o.l,r:o.r})
  }
  // A lengthwise fence closes the recess behind the uppermost steps.
  // Leave the lane along the yellow edge open on both platforms.
  for(const mid of [open,shut]){
    const d=line.axis.d+north*mid,l=x-width/2,r=x+width/2
    const side=x-k*north*(width/2-.036)
    const a=d-gap,z=d+gap
    for(let i=-20;i<=20;i++){
      b.box('column',d+i*gap/20,side,(y+f)/2,.046,y-f,i%10?.029:.059,black)
    }
    for(const h of [.114,.837,1.223,y-f-.36,y-f-.112])
      b.box('column',d,side,f+h,.066,.054,2*gap,black)
    for(const s of directions){
      b.box('cement',d+s*(gap-.099),x,f+.168,width,.332,.12,0x797569)
      b.pipe('steel',a,z,x+s*.244,y-.124,.039,0x6c6964)
    }
    blocks.push({a,z,l,r})
  }
}
