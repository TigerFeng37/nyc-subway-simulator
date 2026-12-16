// The two old maroon locals have quite different circulation today.
// At Ralph the old eastern stairs land behind a locked grille. At
// Rockaway there are open platform gates as well as an upper crossover.
import {type Batch,HALF} from './geometry.ts'
import type {Crossing} from './paid-station.ts'
import type {BayContext} from './nyc-bay.ts'
import {avenue,mapped,street,type Layout,type Line} from './hub-plan.ts'
import {box,run,blade,strip,skin,corners,side} from './hub-room.ts'
import {lobby} from './paid-halls.ts'
import {cuts,wells} from './paid-wells.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {fence} from './bergen-control.ts'
import {controlRow,roof,hallPost,flight,shell} from './fulton-ticket.ts'
import {fultonTablet,localRibs} from './fulton-local.ts'
import {directAccess,directRooms} from './fulton-controls.ts'

const axis=avenue(4.264),span=12.743,wine=0x84342e,iron=0x2d3732
const ralph='Ralph Av & Fulton St',boyland='Thomas S Boyland St'
const end=-29.337

function howard(ctx:BayContext,side:number,width:number){
  const {b,deck,f,y,north}=ctx,x=(deck.left+deck.right)/2+side*north
  const bay=accessBay(b,deck.d,x,f,y,north,ctx.labels,wine,false,deck.uptown,false,true)
  bay.stair(-66.294,-1,width,'',axis.h)
  const [o]=bay.openings
  o.entry=false
  ctx.openings.push(o)
  ctx.blocks.push({a:o.a-.212,z:o.z+.212,l:o.l,r:o.r})
  const foot=(north>0?o.z:o.a)+north*.073
  for(let i=0;i<=14;i++)b.box('column',foot,o.l+i*width/14,f+1.287,.034,2.573,.056,iron)
  for(const h of [.187,1.361,2.483])b.box('column',foot,x,f+h,width,.078,.071,iron)
  b.box('column',foot+north*.043,x,f+1.702,1.435,.315,.065,iron)
  b.face(wayfinding(b,'No Entry'),foot+north*.084,x,f+1.702,1.404,.294,north>0?Math.PI:0)
}

function access(ctx:BayContext,line:Line){
  const {deck,id}=ctx,first=id==='A49'
  const width=first?1.768:2.079
  const side=(deck.uptown?1:-1)*((deck.right-deck.left-width)/2-.125)
  const title=deck.uptown?'Manhattan':'Euclid Av'
  const bank=wells(ctx,line,axis.h,roof,title,'C',undefined,'Exit '+(first?ralph:boyland))
  if(first){
    for(const d of [-17.526,11.43,40.386])bank.stairs(d,1,width,side)
    howard(ctx,side,width)
  }else{
    directAccess(ctx)
    bank.stairs(83.82,1,width,side)
  }
  localRibs(ctx)
}

function closed(state:Layout,b:Batch){
  const room=box(axis,-91.44,end,-span,span)
  const {main}=state
  const blocked=main.ctx[0].openings.filter(o=>o.entry===false)
  const holes=blocked.map(o=>({...mapped(main.axis,o,axis),axis}))
  skin(state,b,corners(room),axis.h,holes,false,.563)
  skin(state,b,corners(room),axis.h+roof,[],true,.524)
  for(const s of [-2,-1,1])side(state,b,room,s,roof,[],0)
  run(state,b,street(axis.h),()=>fence(b,-span,span,-end,1))
  run(state,b,axis,()=>{
    for(const s of [-1,1]){
      for(let d=-87.63;d<end;d+=4.572)hallPost(b,d,s*4.969,0x5a332f)
      strip(b,-82.296,-78.486,s*4.258,roof-.198)
      strip(b,-47.244,-44.196,s*4.258,roof-.198)
      b.face(fultonTablet(b,'A49','TO HOWARD AVE.'),-42.672,s*(span-.041),1.751,3.694,.547,-s*HALF,0x594a46)
    }
  })
}

function crossover(state:Layout,b:Batch,first:boolean){
  const {main}=state,ctx=main.ctx[0],label=first?ralph:boyland
  const gate=first?53.562:112.337,a=first?end:75.866
  const out=first?68.548:131.924
  const room=box(axis,a,gate,-span,span)
  lobby(state,b,main,room,roof,{...cuts(state,axis.h),
    open:[{k:2,d:0,w:2*span},...(first?[{k:-2,d:0,w:2*span}]:[])],
    lights:[-10.896,-6.667,-2.286,2.286,6.667,10.896],band:0})
  state.blocks.push(box(axis,gate-.842,gate+.964,-span,span))
  if(first){
    closed(state,b)
    state.blocks.push(box(axis,end-.081,end+.195,-span,span))
  }
  shell(state,b,axis,gate,out,-span,span,-2,-span,span,0,[-10.49,-5.82,-1.517,4.572,10.49])
  run(state,b,axis,()=>{
    for(let d=a+(first?2.629:2.018),index=0;d<gate-1.486;d+=4.572,index++){
      b.box('base',d,0,roof-.091,span*2,.182,.264,0xe3dfd9)
      for(const s of [-1,1]){
        const x=s*4.896
        hallPost(b,d,x,first&&index===10?0xd19b2a:wine)
        state.blocks.push(box(axis,d-.167,d+.167,x-.161,x+.161))
      }
    }
    for(const d of first?[-11.43,29.718]:[94.488,104.394]){
      blade(b,d,0,roof-.243,2.776,wayfinding(b,'Exit '+label),wayfinding(b,'Trains','C'))
    }
    for(const s of [-1,1]){
      const key=first?'TO RALPH AVE.':s>0?'TO MANHATTAN':'TO BROOKLYN'
      const d=first?24.384:97.536
      b.face(fultonTablet(b,ctx.id,key),d,s*(span-.037),1.721,3.159,.552,-s*HALF)
      flight(b,out-.158,s*10.757,1,label)
    }
    if(first)flight(b,out-.236,6.858,1,'MacDougal St')
  })
  run(state,b,street(axis.h),()=>{
    controlRow(ctx,b,-gate,-1,{d:0,w:2*span,label,short:first?4:3,
      exitOnly:first,wide:first?0:1,booth:true,machine:true})
  })
  return [{axis,a:a+1.544,z:gate-2.092,lanes:[-3.749,-1.435,1.435,3.749],spacing:19.268}]
}

export const ralphAvenue:Crossing={
  tracks:{A49:{service:'C',grid:avenue(0)}},access,
  parts:[{name:'Ralph and closed Howard Avenue mezzanines',make:(state,b)=>crossover(state,b,true)}]
}
export const rockawayAvenue:Crossing={
  tracks:{A50:{service:'C',grid:avenue(0)}},access,
  parts:[{name:'Boyland mezzanine and Rockaway exits',make:(state,b)=>[
    ...crossover(state,b,false),...directRooms(state,b)]}]
}
