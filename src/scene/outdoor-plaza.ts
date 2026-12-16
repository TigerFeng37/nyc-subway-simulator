// The mezzanine serves both islands through four flights and the common
// elevator. A passenger standing here can see the spans across Queens Plaza.
import type {BayContext,Opening} from './nyc-bay.ts'
import {HALF} from './geometry.ts'
import {accessBay,wayfinding} from './union-stairs.ts'
import {plate,label,gateArrow} from './union-signs.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {center,directions,spans} from './outdoor-members.ts'
import {exits,hallWidth,plazaBridges} from './outdoor-plaza-bridges.ts'
import {plazaGates} from './outdoor-plaza-gates.ts'
import {plazaLayout,EL479,liftWidth,liftDepth} from './outdoor-plaza-access.ts'
import {ceramic} from './irt-surfaces.ts'
import {atlasFloor} from './atlas-floor.ts'

const stone=0xbeb9a9,steel=0x5c6867,cream=0xe2dfcf,black=0x242727,glass=0xb2c9c8

function kiosk(ctx:BayContext){
  const {b,north}=ctx,{at,x,h}=plazaLayout(ctx)
  const d=at(28.022),u=x(.267)
  b.box('steel',d,u,h+.533,2.477,1.066,2.556,stone)
  b.box('steel',d,u,h+1.066,2.571,.136,2.597,stone)
  b.box('paint',d,u,h+2.488,2.559,.41,2.589,steel)
  b.box('steel',d,u,h+2.711,2.616,.085,2.617,stone)
  for(const k of directions){
    const v=u+k*1.189
    b.box('glass',d,v,h+1.701,.082,1.266,2.514,glass)
    b.box('glass',d+k*1.268,u,h+1.701,2.469,1.266,.078,glass)
    for(const t of [-1,0,1])b.box('steel',d+t*1.268,v,h+1.695,.088,1.274,.095,steel)
    b.box('paint',d,v,h+1.363,.136,.36,.438,black)
    b.box('steel',d,v,h+1.214,.452,.059,.551,stone)
    b.box('lamp',d,v,h+2.278,.124,.049,1.52,0xfbfef1)
  }
  const agent=plate(b,'outdoor-qbp-agent',1248,166,(p,w,h)=>{
    p.fillStyle='#134778';p.fillRect(0,0,w,h)
    label(p,'Customer Service Center',w/2,89,101,w-59,'#fff','center')
  })
  b.face(agent,d,u-north*1.29,h+2.489,2.514,.334,-north*HALF)
  flushPanel(b,agent,d,u,h+2.489,2.431,.324,-north*1.312)
}

// On each PL flight the island covers the lower run. A tiled transom
// and a flush light meet the rail above the intermediate landing.
function stairRoom(ctx:BayContext,q:Opening,h:number){
  const {b,f,deck}=ctx
  const s=q.ascent!,mid=center(q.l,q.r),w=q.r-q.l
  const lip=s>0?q.z:q.a,toe=s>0?q.a:q.z
  const boundary=lip-s*q.exposed!,length=Math.abs(boundary-toe)
  const upper=Math.max(boundary,toe),bottom=Math.min(boundary,toe)
  const tile=ceramic(b,'square')
  atlasFloor(ctx,bottom,upper,q.l,q.r,d=>.92+.25*Math.sin(Math.PI*(d-deck.d)/4.572)**2+.045*Math.cos(d*.73))
  b.sweep('paint',bottom,upper,[[q.l,f-.201],[q.r,f-.201]],cream)
  b.box('column',boundary,mid,f-.111,w,.223,.118,steel)
  b.box('lamp',boundary-s*.135,mid,f-.238,w-.179,.055,.163,0xfff2d7)
  b.box('lamp',boundary-s*length*.691,mid,f-.235,w-.226,.063,.158,0xfff2d7)
  b.face('reflection',boundary-s*.178,mid,f-.29,w*1.247,.939,0,0xffffff,HALF)
  for(const k of directions){
    const x=mid+k*(w/2-.017)
    b.sweep(tile,q.a,q.z,[[x,h,.79],[x,h+.471],[x,f-.271],[x,f-.125,.7]],0xe6e2cf,1.219)
    b.sweep('base',q.a,q.z,[[x+k*.041,h],[x+k*.041,h+.191]],black)
    b.sweep('paint',q.a,q.z,[[x-k*.012,f-.137],[x-k*.012,f-.025]],steel)
    b.box('paint',toe+s*.08,x,h+1.337,.113,2.691,.216,steel)
  }
  // The counter at PL4 replaces the usual closed service cupboard.
  const u=(lip-deck.d)*ctx.north
  if(u>24&&u<28)return
  // Behind the stair is a closed service cupboard, with a kick plate,
  // lock and low-level ventilation. No open void under the upper treads.
  const d=lip-s*.061
  b.box('paint',d,mid,h+1.354,w+.111,2.766,.146,cream)
  b.box('column',d+s*.1,mid,h+1.081,1.063,2.165,.067,steel)
  b.box('paint',d+s*.143,mid,h+1.042,.938,2.063,.041,0xaba895)
  b.box('steel',d+s*.182,mid,h+.139,.958,.268,.048,stone)
  b.box('steel',d+s*.204,mid+.375,h+1.073,.151,.051,.074,black)
  for(let i=0;i<7;i++)b.box('paint',d+s*.189,mid,h+.391+i*.049,.57,.024,.057,steel)
}

// Four stair openings along the spine of the low original room. The
// 15 m extension beyond the eastern flight houses elevator EL479.
export function plazaHall(ctx:BayContext){
  if(ctx.deck.level!==1)return
  const {b,deck,north,openings,labels}=ctx
  const {x,mid,rect,h}=plazaLayout(ctx),top=h+2.764
  const shaft=accessBay(b,deck.d,mid,h,top,north,labels,steel,false,false,true,true)
  shaft.elevator(EL479,1,'EL479',0,liftWidth,liftDepth,'To both platforms',true)
  const hall=rect(-3.849,66.256,-hallWidth,hallWidth)
  const {a,z,l,r}=hall
  b.sweep('cement',a,z,[[l,h-.323],[l,h-.01],[r,h-.01],[r,h-.323],[l,h-.323]],stone,1.22)
  b.sweep('granite',a,z,[[l,h],[r,h]],0xc4bfb3,1.829)
  const openingsBelow=openings.filter(q=>q.opening!=='up')
  spans(a,z,l,r,openingsBelow,(a,z,l,r)=>{
    b.sweep('paint',a,z,[[l,top],[r,top]],cream)
  })
  for(const k of directions){
    const d=k>0?z:a
    b.box('cement',d,mid,center(h,top),r-l,top-h,.294,cream)
    b.box('column',d,mid,h-.186,r-l,.405,.319,steel)
    b.box('base',d,mid,h+.088,r-l,.172,.384,black)
    b.box('paint',d,mid,h+1.463,1.979,2.285,.317,steel)
    flushPanel(b,deck.panels.name,d,mid,h+2.378,1.759,.37,-k*.162)
    for(let j=0;j<11;j++)b.box('steel',d-k*.177,mid,h+.368+j*.053,1.594,.02,.036,0x8b857f)
  }
  for(const {u,side,name} of exits){
    const sign=north*side,wall=x(side*hallWidth),track=x(side*2.693)
    const gate=rect(u-2.971,u+2.971,-hallWidth,hallWidth)
    // Split the longitudinal rails either side of the actual gate openings.
    for(const [p,q] of [[a,gate.a],[gate.z,z]]){
      b.sweep('paint',p,q,[[wall,h],[wall,h+.998]],cream)
      b.sweep('paint',p,q,[[wall,h+2.356],[wall,top]],steel)
      b.sweep('base',p,q,[[wall-sign*.012,h],[wall-sign*.012,h+.181]],black)
      b.sweep('glass',p,q,[[wall,h+.991],[wall,h+2.371]],glass)
      for(const v of [.94,1.033,2.365])b.sweep('column',p,q,[[wall-sign*.083,h+v-.044],[wall-sign*.083,h+v+.044]],steel)
      for(let d=p;d<q;d+=1.519){
        b.box('paint',d,wall,center(h,top),.135,top-h,.124,steel)
        if(d+1.3<q)for(let j=1;j<3;j++)b.box('paint',d+j*.51,wall,h+1.708,.074,1.358,.046,steel)
      }
    }
    const c=(gate.a+gate.z)*.5
    b.box('paint',c,wall,top-.047,.311,.113,gate.z-gate.a,steel)
    for(const k of directions){
      const edge=c+k*3.168,d=edge+(side<0&&north*k<0?k*.511:0)
      b.box('paint',edge,wall-sign*.24,center(h,top),.599,top-h,.305,steel)
      const info=gateArrow(b,name,sign*k,true,'',[side>0?'27 St':'Crescent St',undefined])
      // Keep the transverse signs inside the rows of bridge fare gates.
      const blade=x(side>0?2.693:-2.037)
      b.box('rubber',d,blade,h+2.291,2.194,.477,.116,black)
      flushPanel(b,info,d,blade,h+2.291,2.146,.429,k*.064)
      flushPanel(b,gateArrow(b,name,-sign*k,true,'',[side>0?'27 St':'Crescent St',undefined]),d,blade,h+2.291,2.146,.429,-k*.064)
      for(const u of [blade-.872,blade+.872])b.box('steel',d,u,top-.131,.042,.269,.043,stone)
    }
    for(let d=a;d<z;d+=2.286){
      const n=Math.min(2.286,z-d)
      b.box('paint',d+n/2,track,top-.105,.218,.171,n,steel)
      b.box('lamp',d+n/2,track,top-.201,.166,.052,Math.max(.01,n-.072),0xf4f8ee)
      b.face('reflection',d+n/2,track,top-.253,1.007,n,0,0xffffff,-HALF)
    }
  }
  for(let d=a+.298;d<z;d+=3.048){
    spans(d-.141,d+.141,l,r,openingsBelow,(a,z,l,r)=>{
      if(Math.abs((d-deck.d)*north-EL479)<2.061&&l<mid+1.124&&r>mid-1.124)return
      if(z-a>.148){
        b.box('paint',d,center(l,r),top-.099,r-l,.214,.167,0xb8b7ac)
        b.box('paint',d,center(l,r),top-.183,r-l,.051,.254,0xd4d0c1)
      }
    })
    b.box('column',d,mid,h-.393,r-l,.23,.24,steel)
  }
  for(const q of openingsBelow){
    if(!q.rise||q.opening==='both')continue
    const s=q.ascent!,d=(s>0?q.a:q.z)-s*.356
    const title=wayfinding(b,'All trains','7NW')
    b.box('rubber',d,mid,h+2.364,2.421,.521,.142,black)
    flushPanel(b,title,d,mid,h+2.364,2.363,.489,-s*.078)
    for(const k of directions){
      const x=mid+k*.998
      b.box('steel',d,x,h+2.491,.038,.476,.041,steel)
    }
    if(q.exposed)stairRoom(ctx,q,h)
  }
  kiosk(ctx)
  plazaGates(ctx)
  plazaBridges(ctx)
}
