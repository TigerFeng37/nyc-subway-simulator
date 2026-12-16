import type {Batch} from './geometry.ts'
import {position,type Axis,type Layout} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {member} from './outdoor-frame.ts'
import {accessBay} from './union-stairs.ts'
import {portal,vault} from './hudson-yard-vault.ts'
import {liftFrame} from './hudson-yard-signs.ts'
import {across,upper,cap,dark,depth,entrances,foot,lifts,light,positionOf,rise,shine,steel,top,travel} from './hudson-yard-plan.ts'

// The combs are three treads long even where the measured run differs
// slightly from the stock tread pitch. Keep the walking surface on them.
export function belt(state:Layout,b:Batch,axis:Axis,a:number,z:number,x:number,
  height:number,code:number,down:boolean,title:string){
  const {main}=state,ctx=main.ctx[0]
  const bay=accessBay(b,(a+z)/2,x,0,cap,1,ctx.labels,steel,false,false,false,true)
  bay.escalator(0,1,'ES'+code,height,0,1.675,undefined,down,title,z-a)
  const comb=3/(Math.ceil(height/.196)+6)
  const profile=(t:number)=>Math.max(0,Math.min(1,(t-comb)/(1-2*comb)))
  main.flights.push({ctx,axis,o:bay.openings[0],from:axis.h,to:axis.h+height,profile})
  for(const k of [-1,1]){
    const d=k<0?a:z,y=k<0?0:height
    for(const s of [-1,1]){
      const u=x+s*.638
      b.box('chrome',d-k*.147,u,y+.259,.201,.501,.329,shine)
      b.box('rubber',d+k*.015,u,y+.34,.142,.185,.027,dark)
      b.box('lamp',d+k*.037,u,y+.352,.069,.067,.013,k===(down?1:-1)?0x72e384:0xfa3c2b)
    }
  }
}

// The two cabs run level between staggered vertical landing doors. The
// diagonal frame is independent of each car so the guideway remains in
// view through the side glazing as the car moves.
function inclined(state:Layout,b:Batch){
  const slope=rise/travel,door=1.343,shaft=2.963
  for(const id of [601,602]){
    const x=positionOf(id),axis={...across,...position(across,foot,x)}
    const code='EL'+id
    installLift(state,b,{axis,code,rise,travel,depth,width:2.251,door,through:true,startUp:id===602})
    for(const k of [-1,1]){
      const level=k>0?upper:across,d=k>0?top:foot
      state.blocks.push(box(level,d,d-k*depth,x-shaft/2,x+shaft/2))
      liftFrame(b,d,x,k>0?rise:0,3.398,shaft,door,k,code,k>0?'lower mezzanine':'upper mezzanine')
      b.box('steel',d,x,(k>0?rise:0)+3.746,shaft,.759,.123,steel)
      for(let i=-5;i<=5;i++)b.box('column',d+k*.069,x+i*.236,(k>0?rise:0)+3.156,.182,.414,.045,dark)
    }
    const p=(d:number,u:number,h:number)=>b.coord(d,x+u,(d-foot-depth/2)*slope+h)
    const beam=(u:number,y:number,w:number,t:number,c:number,key='column')=>
      member(b,key,p(foot,u,y),p(top,u,y),w,t,c)
    beam(0,-1.614,shaft,.247,0x41464b,'cement')
    beam(0,3.608,shaft,.278,0x6c7071,'cement')
    for(const k of [-1,1]){
      const u=k*(shaft/2-.121)
      beam(k*.756,-1.156,.155,.284,0x535552)
      beam(k*.756,-1.021,.213,.052,shine,'steel')
      beam(k*.485,-1.33,.064,.066,0x857967,'steel')
      beam(u,-.947,.156,.189,0x585b5f)
      beam(u,3.366,.17,.193,0x77787b)
      const count=9
      for(let j=0;j<count;j++){
        const a=foot+(top-foot)*j/count,z=foot+(top-foot)*(j+1)/count
        member(b,'column',p(a,u,-1.59),p(a,u,3.472),.148,.177,0x54595b)
        member(b,'steel',p(a,u,-1.513),p(z,u,-.493),.099,.103,0x848789)
        member(b,'column',p(a,u,-1.436),p(a,0,-1.436),.184,.172,0x4c5559)
        member(b,'steel',p(a,u,3.292),p(a,0,3.292),.145,.119,0x848989)
        if(id===602&&k>0){
          for(let i=1;i<=3;i++){
            const d=a+(z-a)*i/3
            member(b,'steel',p(d,u,-1.23),p(d,u,3.306),.074,.083,steel)
          }
          member(b,'lamp',p(a,u,2.569),p(z-.17,u,2.569),.067,.197,light)
        }
      }
      if(k===(id===602?1:-1)){
        const glazed=k>0
        b.ribbon(glazed?'glass':'cement',glazed?0xb3d0d6:0xaaaaa6,18,(t,j)=>
          [p(foot+t*(top-foot),k*shaft/2,j?3.606:-1.603),t*17.2,j*1.796])
      }
    }
  }
}

export function highRise(state:Layout,b:Batch){
  for(const {x,r,exit,n,code} of entrances){
    run(state,b,across,()=>{
      vault(b,foot,top,x,r,0,rise)
      portal(b,top+1.731,x,r,rise,-1)
      // ES625 is the separate up escalator next to the two inclined
      // elevators. Its glass partition overlooks the pair of guideways.
      if(x===lifts)inclined(state,b)
      for(let i=0;i<n;i++){
        const u=n===1?x+3.185:x+(i-(n-1)/2)*1.675
        belt(state,b,across,foot,top,u,rise,code+i,n>1&&i<2,exit)
      }
      for(const k of [-1,1]){
        const span=x===lifts&&k<0?.698:r-(n===1?4.022:n*1.675/2)
        const u=x+k*(r-span*.5)
        member(b,'steel',b.coord(foot,u,-.145),b.coord(top,u,rise-.145),span+.176,.313,steel)
        const d=k<0?foot:top
        b.box('steel',d,x,k<0?-.39:rise-.39,2*r,.653,.088,0x929594)
      }
    })
    state.rooms.push(box(upper,top-.195,top+2.318,x-r+.137,x+r-.137))
  }
}
