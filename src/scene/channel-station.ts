import type {BayContext} from './nyc-bay.ts'
import {HALF,tint,random} from './geometry.ts'
import {exteriorSkin} from './outdoor-surfaces.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {doNotEnter} from './union-signs.ts'

const blue=0x204465,trim=0xb8b7aa
// Paired cream panels. The upper rain screen stands proud of the base,
// with a shadow gap over the kick wall. Follow the track on short runs.
export function channelWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,deck}=ctx
  const crest=f+2.723,u=x+s*.109
  b.sweep('cement',a,z,[[x,f,.53],[x,f+.216,.84],[x,f+1.284,.92],[x,f+1.337,.65]],0xdbcdb4,2.28,1.3)
  b.sweep('column',a,z,[[x,f+1.337],[u,f+1.337],[u,f+1.394]],trim)
  b.sweep(exteriorSkin(b,'tin'),a,z,[[u,f+1.394],[u,crest]],0xe2dccb,1.235,1.3)
  b.sweep('column',a,z,[[u,crest],[u,crest+.052],[x-s*.082,crest+.052]],trim)
  b.sweep('column',a,z,[[x+s*.011,f],[x+s*.011,f+.106]],0x767370)
  for(let d=a+7.94;d<z-1.21;d+=16.12){
    b.box('rubber',d,u+s*.023,f+1.821,.044,.423,2.035,0x1b2021)
    b.face(deck.panels.name,d,u+s*.049,f+1.821,2.014,.401,s*HALF)
  }
  // End returns stop at the existing gated access to the railway.
  for(const [end,k] of [[deck.a,1],[deck.z,-1]]){
    if(end<a-.02||end>z+.02)continue
    const d=end+k*.264
    b.box('cement',d,x+s*1.08,f+.883,2.16,1.766,.159,0xd6cdbb)
    b.box('column',d+k*.06,x+s*.66,f+2.04,1.32,1.394,.185,0xe0dacc)
    b.box('steel',d+k*.06,x+s*.66,f+1.365,1.33,.064,.202,trim)
    b.box('column',d,x+s*2.128,f+.887,.076,1.778,.193,0x928e80)
    flushPanel(b,doNotEnter(b),d,x+s*1.807,f+1.425,.386,.445,k*.085)
  }
}

// Noel Road meets the railway some 45 m south of the station centroid.
// The overpass is visible from the open end on both side platforms.
export function channelHouse(ctx:BayContext){
  const {b,f,plan,deck,north}=ctx
  const d=deck.d-45*north,dir=-north
  const l=plan.decks[1].left,r=deck.right,x=(l+r)/2,w=r-l,depth=10.46
  const shelf=f+3.68,top=f+7.08
  b.box('column',d,x,shelf-.108,w+.5,.216,depth,0x313c40)
  b.box('column',d,x,shelf+.865,w,1.73,depth,0x154571)
  b.box('column',d,x,top-.888,w,1.712,depth-.127,0x46565d)
  b.box('cement',d,x,top,w+7.26,.215,depth+.59,0xc8c7b9)
  for(const v of [-3.76,0,3.76]){
    b.box('column',d+v,x,(shelf-.161)/2,.227,shelf+.42,.283,blue)
    b.box('steel',d+v,x,.106,.331,.24,.44,0x343c3e)
    b.box('column',d+v,x,shelf-.28,w,.29,.247,blue)
  }
  for(const side of [-1,1]){
    const outer=side<0?l:r
    b.box('cement',d,outer+side*1.691,f+2.266,3.277,9.405,depth,0xbeb6a5)
    for(const v of [-3.76,0,3.76]){
      b.box('lamp',d+v,x+side*(w/2-1.65),shelf-.45,1.24,.058,.137,0xfff2d9)
    }
    const front=d+side*depth*.5
    for(let i=0;i<78;i++)b.box('column',front,x+(i-38.5)*w/78,shelf+.865,.059,1.73,.138,0x235882)
    for(let i=0;i<14;i++){
      const pitch=w/14,u=l+(i+.5)*pitch
      if(i===4||i===9)b.box('column',front,u,top-.9,pitch,1.403,.11,0xd8d7cc)
      else{
        b.box('column',front,u,top-.9,pitch,1.392,.064,tint(0x7691a6,.52+(i*23%13)*.052))
        b.box('column',front+side*.032,u,top-1.455,pitch,.22,.023,0x8298a7)
        b.box('strip',front+side*.037,u,top-.574,.616,.022,.012,0xc5d2d1)
      }
      b.box('steel',front,u-pitch/2,top-.903,.071,1.42,.115,0xb0b8bc)
    }
    for(const y of [top-.19,top-1.61])b.box('column',front,x,y,w,.136,.16,0xcccec8)
    for(const edge of [l-1.69,r+1.69]){
      for(const y of [f+2.13,f+4.58,f+6.16])
        b.box('column',front,edge,y,3.24,.025,.035,0x655f54)
      b.box('column',front,edge,top/2,.031,top,.04,0x6b655d)
    }
  }
  // The salt-marsh fence follows the last few metres of solid bank
  // before the approach gives way to open water.
  const post=x-dir*6.346,lo=deck.d+dir*105.15,hi=deck.d+dir*132.7
  const floor=-1.678,rand=random(9704)
  b.sweep(exteriorSkin(b,'wire'),Math.min(lo,hi),Math.max(lo,hi),
    [[post,floor],[post,floor+2.27]],0x514f47,1.39)
  for(let i=0;i<=11;i++){
    const a=lo+(hi-lo)*i/11
    b.pole('column',a,post,floor+1.21,.04,2.42,0x5c605d)
    b.box('column',a,post-dir*.074,floor+2.476,.041,.334,.045,0x535857,0,0,dir*.42)
  }
  for(let i=0;i<180;i++){
    const h=.55+rand()*.92
    b.box('column',lo+(hi-lo)*rand(),post-dir*(.27+rand()*1.33),floor+h*.4,
      .048,h,.042,tint(i%3?0x8d8448:0x776836,.68+rand()*.64),0,rand()*.55-.3,rand()-.5)
  }
}
