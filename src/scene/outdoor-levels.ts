import {PI} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {across,center,directions,girder,knee} from './outdoor-members.ts'
import {fence} from './outdoor-walls.ts'
import {cream} from './outdoor-profile.ts'
import {myrtleUpper} from './myrtle-upper.ts'

// The abandoned upper span here has no rail. The live Corona flyover
// follows its through alignment in willets-point-yard, on both services.
function express(ctx:BayContext){
  const {b,plan}=ctx
  const {a,z,left:l,right:r}=plan
  const x=center(l,r),metal=0x295450
  const h=5.936
  b.sweep('bed',a,z,[[x-1.589,h-.384],[x-1.589,h-.728],[x+1.589,h-.728],[x+1.589,h-.384],
    [x-1.589,h-.384]],0x635b53,1.37)
  for(const k of directions){
    girder(b,a,z,x+k*.921,h-.784,.362,.511,metal)
    const u=x+k*1.927
    girder(b,a,z,u,h-.51,.358,.839,metal)
    fence(b,a,z,u,h-.145,1.052,0x6a736c)
  }
  for(let d=a+2.286;d<z;d+=9.144){
    const length=1.927
    across(b,d,x-length-.42,x+length+.42,h-1.043,.385,.446,metal)
    for(const k of directions){
      const u=x+k*length
      const foot=ctx.f
      if(ctx.openings.some(q=>d>q.a-.351&&d<q.z+.351&&u>q.l-.347&&u<q.r+.347))continue
      b.box('column',d,u,center(foot,h-1.051),.279,h-1.051-foot,.337,metal)
      b.box('steel',d,u,foot+.287,.439,.64,.486,0x545f56)
      knee(b,d,u,u-k*1.622,h-1.125,1.146,metal)
      ctx.blocks.push({a:d-.19,z:d+.19,l:u-.165,r:u+.165})
    }
  }
}


// The pale arch of the Hell Gate approach is independent of the local
// platform canopy, with its concrete soffit visible over both tracks.
function hellGate(ctx:BayContext){
  const {b,plan,deck,north}=ctx
  // The railway crosses at the Astoria Blvd end, south of the station center.
  const d=deck.d-north*44.5,x=center(plan.left,plan.right)
  const t=12.971,w=18.6,c=0xc1b9a4
  b.box('cement',d,x,t+.538,76,1.088,w,c)
  b.box('bed',d,x,t+1.118,76,.232,w-.34,0x665d57)
  for(const k of directions){
    const u=x+k*16.42
    b.box('cement',d,u,2.2,4.77,21.44,w,c)
    b.box('cement',d,u,4.135,5.57,.718,w+.39,0xaeab9d)
    b.box('cement',d+k*(w/2-.145),x,t+1.723,76,1.036,.317,c)
    b.box('cement',d+k*(w/2-.145),x,t+2.252,76,.107,.428,cream)
    for(let i=-5;i<=5;i++){
      b.box('column',d+k*7.269,x+i*6.477,t+2.179,.084,1.894,.082,0x6c7067)
    }
  }
  for(let i=0;i<28;i++){
    const a=PI*i/28,z=PI*(i+1)/28
    const u=(v:number)=>x+14.07*Math.cos(v),h=(v:number)=>4.337+7.31*Math.sin(v)
    const left=u(z),right=u(a),bottom=center(h(z),h(a))
    b.box('cement',d,center(left,right),center(bottom,t),right-left+.033,t-bottom,w,c)
    for(const k of directions){
      const v=d+k*(w/2+.116)
      b.rod('cement',b.coord(v,u(a),h(a)),b.coord(v,u(z),h(z)),.168,0xb3ad99,.696)
    }
  }
}

export function secondaryDeck(ctx:BayContext){
  const {id,plan,deck}=ctx
  if(deck.left!==plan.decks[0].left)return
  if(id==='J24')express(ctx)
  if(id==='M11')myrtleUpper(ctx)
  if(id==='R01')hellGate(ctx)
}
