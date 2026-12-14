import {PI} from './geometry.ts'
import {levelRise} from '../nyc-grades.ts'
import {center,sharedPlan} from './atlas-sas-layout.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import {registerFlight} from './atlas-levels.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {plate} from './union-signs.ts'
import {exitModule,panel} from './nyc-sign-graphics.ts'

const steel=0xb8bcb5,dark=0x343636
export function stackAxis({north,id,b}:BayContext){
  return id==='D14'&&b.course.line.code!=='NYCE'?-north:north
}
export const stairRun=(rise:number)=>Math.round(rise/.33)*.568+1.16
export const beltRun=(rise:number)=>(Math.ceil(rise/.196)+6)*.35

export function header(ctx:BayContext,o:Opening,key:string,upper=false,exit=false){
  const {b,y,f}=ctx
  const sign=o.ascent!*(upper?-1:1)
  const d=(sign>0?o.a:o.z)-sign*.284
  const x=center(o.l,o.r),w=Math.min(2.769,o.r-o.l-.057),h=w*.218
  const base=Math.min(f+2.537,y-h/2-.026)
  b.box('rubber',d,x,base,w+.035,h+.033,.114,0x181919)
  b.face(key,d-sign*.065,x,base,w,h,sign>0?0:PI)
  b.face(ctx.deck.panels.name,d+sign*.065,x,base,w,h,sign>0?PI:0)
  for(const k of [-1,1]){
    b.box('column',d,x+k*w*.394,center(base,y),.044,y-base,.057,dark)
    b.box('steel',d,x+k*w*.394,y-.046,.138,.091,.16,dark)
  }
  if(exit){
    // A 24 by 13⅝ inch red module beside the interlevel direction sign.
    // Wilson is the sole station here with its gates on the lower side.
    const mark=plate(b,'atlas-stack-exit',384,218,panel((p,w)=>exitModule(p,0,w)))
    // At 86 St the outside of the stair is flush against the tile.
    // Keep the red blade on the open side regardless of stair direction.
    const side=ctx.id==='626'?ctx.deck.inward:sign
    const u=x-side*(w/2+.355)
    b.box('rubber',d,u,base,.642,.378,.115,0x17191a)
    b.face(mark,d-sign*.065,u,base,.6096,.3461,sign>0?0:PI)
    b.box('column',d,u-side*.201,center(base,y),.041,y-base,.054,dark)
  }
}

// Downstairs and upstairs are sections of the same well. The lower
// platform draws the tread, door enclosure and balusters once. The
// upper platform contributes the return rail and the slab edge.
export function guard(ctx:BayContext,o:Opening){
  const {b,f}=ctx
  const {a,z,l,r,ascent}=o
  const back=ascent!>0?a:z
  for(const k of [-1,0,1]){
    if(ctx.id==='626'&&k===ctx.deck.inward)continue
    const length=k?z-a:r-l
    const pos=(u:number,h:number)=>b.coord(k?a+u:back,k?(k>0?r-.072:l+.072):l+u,f+h)
    for(const h of [.12,.442,.751,1.067])b.rod('steel',pos(0,h),pos(length,h),h>1?.032:.022,steel)
    const n=Math.ceil(length/1.07)
    for(let i=0;i<=n;i++)b.rod('steel',pos(length*i/n,0),pos(length*i/n,1.076),.027,steel)
    if(k)b.box('base',center(a,z),k>0?r-.072:l+.072,f+.044,.113,.088,length,dark)
    else b.box('base',back,center(l,r),f+.044,length,.088,.119,dark)
  }
  const head=back===a?z:a
  b.box('paint',head+ascent!*.075,center(l,r),f+.009,r-l-.163,.017,.127,0xf4ba2c)
}

export function link(ctx:BayContext,offset:number,orientation:number,width:number,
                     sideX?:number,display?:[string,string]){
  const {id,deck,b,f,y,labels}=ctx
  const east=stackAxis(ctx),lower=deck.level===1
  const edge=deck.inward>0?deck.right:deck.left
  const x=sideX??(deck.island?center(deck.left,deck.right):edge+deck.inward*2.247)
  const rise=Math.abs(levelRise(id,'lower')-levelRise(id,'upper'))
  const targets=id==='F12'?['Downtown','Queens','EF']:id==='D14'?
    ['Downtown','Uptown, The Bronx & Queens','BDE']:['Downtown & Brooklyn','Uptown & Queens','MQ']
  const key=wayfinding(b,display?.[0]??targets[lower?0:1],display?.[1]??targets[2],'',!lower)
  let o:Opening
  if(lower){
    const q=accessBay(b,deck.d,x,f,y,east,labels,ctx.plan.site.post,false,false,false,true)
    q.stair(offset,orientation,width,'',rise)
    o=q.openings[0]
    registerFlight(ctx,o,0,rise)
    // Close the floor thickness around the opening. The plate on the
    // far side of the stair remains visible from the lower platform.
    const h=f+rise
    for(const u of [o.l,o.r]){
      b.sweep('cement',o.a,o.z,[[u,y-.002],[u,h-.155]],0xada799)
      b.sweep('steel',o.a,o.z,[[u,y-.072],[u,y+.061]],0x6c716e)
    }
    const back=o.ascent!>0?o.a:o.z,front=back===o.a?o.z:o.a
    b.box('column',back,x,center(y,h),width,h-y,.133,0x777469)
    b.box('column',front,x,center(y,h),width,h-y,.135,0x777469)
    b.box('lamp',center(o.a,o.z),x,h+2.912,width-.274,.079,.153,0xfff5e3)
  }else{
    const at=deck.d+east*offset,run=stairRun(rise)
    o={a:at-run/2,z:at+run/2,l:x-width/2,r:x+width/2,
      rise,ascent:east*orientation,opening:'down'}
    guard(ctx,o)
  }
  header(ctx,o,key,!lower,!!display&&(id==='L20'?!lower:lower))
  ctx.openings.push(o)
  return o
}

function lexingtonLifts(ctx:BayContext){
  const {b,deck,f,y,north,labels}=ctx
  const x=center(deck.left,deck.right)
  const q=accessBay(b,deck.d,x,f,y,north,labels,0x72736e)
  q.elevator(-40,-1,'EL402')
  sharedPlan(b).lifts.push(q.openings[0])
  const middle=deck.d+north*50
  ctx.openings.push(...q.openings,{a:middle-6.84,z:middle+6.84,l:x-1.419,r:x+1.419,opening:'both',entry:false})
}

export function stackedStairs(ctx:BayContext){
  switch(ctx.id){
    case 'B08':
      lexingtonLifts(ctx)
      link(ctx,-20,1,2.46)
      link(ctx,22,-1,2.46)
      link(ctx,79,1,2.46)
      break
    case 'D14':
      link(ctx,-43,-1,2.068)
      link(ctx,1.88,1,2.068)
      link(ctx,57,1,2.068)
      break
    case 'F12':
      for(const k of [-1,1])link(ctx,k*69.23,k,2.471)
      break
  }
}
