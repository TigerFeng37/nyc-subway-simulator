import type {BayContext} from './nyc-bay.ts'
import {HALF} from './geometry.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {porcelain} from './bmt-ceramic.ts'
import {acoustic} from './bmt-midtown-ceiling.ts'

const steel=0x555352,cream=0xc4b695
const bay=4.572

// Square cladding over the rolled section, retaining the common shoe,
// column signs on both faces and the external walking envelope.
export function midtownColumn(ctx:BayContext,d:number,x:number){
  const {b,id,f,y,plan,deck,north}=ctx
  const paint=plan.site.post
  const times=id==='R16',lex=id==='R11',seventh=id==='R14'
  if(!times&&!seventh&&!lex&&id!=='R13')return
  const h=f+1.776
  const base=f+.202
  const lid=y-.341
  if(!lex){
    b.box('column',d,x,(base+h)/2,.322,h-base,.322,paint)
    b.box('column',d,x,(h+lid)/2,.331,lid-h,.335,times?cream:paint)
    // Cover the outer edges of the original steel flange with paint.
    if(times)for(const k of [-1,1]){
      b.box('column',d,x+k*.169,(h+lid)*.5,.018,lid-h,.334,cream)
    }
    if(seventh||times){
      b.box('column',d,x,f+.12,.429,.239,.482,paint)
      b.box('column',d,x,f+.02,.444,.04,.498,0x393731)
    }
  }
  if(times||lex){
    const pos=(d-deck.d)*north
    const soffit=times?y+1.088:y+.582
    const open=times?Math.abs(pos-74.51)<6.71:Math.abs(pos-63)<6.73
    const head=open?y-.02:soffit
    const cap=times?cream:0xcaba9d
    b.box('column',d,x,(head+lid)/2,.327,head-lid,.333,lex?paint:cap)
    b.box('column',d,x,lid-.046,.429,.181,.581,cap)
    if(open)return
    b.box('column',d,x,head-.271,.509,.426,.498,cap)
    b.box('column',d,x,head-.052,.648,.106,.64,cap)
    for(const k of [-1,1])b.box('paint',d+k*.228,x,head-.276,.428,.128,.047,cap)
  }
}

// Glazed operating room at the west island's south end, south of the ADA
// group at 55 Street. Interior fittings are visual silhouettes only.
function tower(ctx:BayContext){
  const {b,f,y,north,deck,blocks}=ctx
  const x=(deck.left+deck.right)*.5,d=deck.d-89*north
  const width=2.83,run=5.47,h=f+1.644
  const ledge=h-.548,top=h+.601
  const shade=0x494b45,alum=0x9a998f
  b.box('tile',d,x,(ledge+f)*.5,width,ledge-f,run,0xe1d7c2)
  b.box('column',d,x,ledge,width+.092,.084,run+.087,shade)
  b.box('cement',d,x,(top+y)*.5,width,y-top,run,0xbfb09a)
  b.box('column',d,x,top,width+.091,.086,run+.09,shade)
  b.box('base',d,x,h,.349,1.23,run-.348,0x282c2d)
  b.box('paint',d,x,h-.369,width-.109,.097,run-.109,0x3e433d)
  for(const s of [-1,1]){
    const edge=x+s*width*.5
    const face=d+s*run*.5
    for(let i=-3;i<=3;i++){
      const u=d+run*i/6
      b.box('steel',u,edge,h,.075,1.25,.074,alum)
      b.box('rubber',u,edge-s*.033,h,.028,1.19,.09,shade)
    }
    b.box('steel',face,x,h,width,.055,.082,alum)
    for(const k of [-1,1])b.box('steel',face,x+width*k*.166,h,.058,1.19,.079,alum)
    b.box('glass',face,x,h,width,1.172,.015,0x6c8b8f)
    b.box('glass',d,edge,h,.015,1.173,run,0x7a9297)
    b.box('steel',d,edge,h+.243,.086,.062,run,alum)
    b.box('lamp',d,x+s*.736,top-.072,.126,.036,1.526,0xe8eddd)
    for(const u of [-1.75,-.47,.8]){
      const pos=x+s*.671
      b.box('rubber',d+u,pos,h-.157,.131,.426,.629,0x171918)
      b.box('dim',d+u,pos+s*.069,h-.157,.012,.375,.562,0x3b4c50)
      for(let j=0;j<5;j++)b.box('light',d+u-.154+j*.075,pos+s*.074,h-.224,.023,.021,.051,j%2?0x53836a:0x758595)
    }
  }
  const face=d+run*.5*north
  b.box('column',face,x,f+1.085,1.17,2.169,.125,shade)
  b.box('paint',face+north*.068,x,f+1.049,1.074,2.094,.036,0x797c72)
  b.box('rubber',face+north*.091,x,h,.819,.572,.026,0x222928)
  b.box('steel',face+north*.13,x+.395,f+1.018,.151,.045,.076,alum)
  flushPanel(b,deck.panels.name,face,x,top+.363,2.21,.464,north*.071)
  blocks.push({a:d-run/2,z:d+run/2,l:x-width/2,r:x+width/2})
}

function crossFixtures(ctx:BayContext){
  const {b,deck,id,y}=ctx
  const {a,z,left,right}=deck
  const center=(left+right)*.5
  const times=id==='R16'
  const width=times?2.997:3.72
  const ceiling=times?y+.638:y-.127
  for(let i=0,d=a+.702;d<z-.51;i++,d+=times?4.572:3.048){
    if(ctx.openings.some(o=>o.l<right&&o.r>left&&o.a-.352<d&&o.z+.352>d))continue
    const shade=i%10===2?0xffedbf:0xfffefa
    const fixture=y-(times?.217:.354)
    for(const k of [-1,1]){
      const x=center+k*width*.342
      b.pole('steel',d,x,(ceiling+fixture)*.5,.017,ceiling-fixture,steel)
      b.box('lamp',d+k*.047,center,fixture-.043,width,.045,.068,shade)
    }
    b.box('column',d,center,fixture+.027,width+.119,.108,.229,0x666158)
    b.box('steel',d,center,fixture+.077,width+.146,.043,.292,0x999283)
    b.face('reflection',d,center,fixture-.074,width,.721,0,shade,HALF)
  }
}

function highBeams(ctx:BayContext){
  const {b,y,deck,plan,id}=ctx
  const {left,right,a,z}=deck
  const high=id==='R16'
  const height=high?1.408:.376
  for(const s of [-1,1]){
    const x=(s>0?left:right)+s*plan.site.inset
    const start=y-.367,top=start+height
    const edge=x-s*.204
    // Continuous deep girder just inboard of the edge fixture. Split
    // around the open balcony so it never projects through the handrail.
    const center=deck.d+ctx.north*74.51
    for(const [u,v] of high?[[a,center-6.662],[center+6.662,z]]:[[a,z]]){
      if(v-u<.1)continue
      const paint=high?0xb9ad94:0xcdbea1
      b.sweep('column',u,v,[[edge,start],[edge,top],[x+s*.207,top],[x+s*.207,start],[edge,start]],paint,1.522)
      b.sweep('steel',u,v,[[x-s*.239,start+.023],[x-s*.239,start-.037],[x+s*.243,start-.037],
        [x+s*.243,start+.022]],paint)
      if(high){
        for(let d=u+.58;d<v;d+=bay)b.box('column',d,x,(top+start)*.5,.475,height,.081,0x9c8d71)
      }
    }
  }
}

export function midtownDetails(ctx:BayContext){
  const {id,b,y,f,deck}=ctx
  if(id==='R15'){acoustic(ctx);return}
  if(id==='R11'||id==='R16')highBeams(ctx)
  if(id==='R14'||id==='R16')crossFixtures(ctx)
  if(id==='R14'&&!deck.uptown)tower(ctx)
  if(id==='R13'){
    // Projecting coping in dark brown glaze, and threshold drain covers.
    const wall=deck.inward>0?deck.right:deck.left,k=-deck.inward
    b.sweep(porcelain(b),deck.a,deck.z,[[wall,f+.538],[wall+k*.04,f+.576],[wall+k*.037,f+.607]],
      0x653a29,1.829)
    for(let d=deck.a+16;d<deck.z-12;d+=18.288){
      const x=wall+k*.263
      b.box('base',d,x,f+.005,.177,.01,.364,0x282723)
      for(let j=-3;j<=3;j++)b.box('steel',d+j*.048,x,f+.012,.162,.011,.025,0x847e70)
    }
  }
  if(id==='R11'){
    // Surface wiring curves away from the top of the central chamber.
    const center=(deck.left+deck.right)*.5
    for(const s of [-1,1]){
      const d=deck.d+ctx.north*(s>0?11:-20)
      b.box('column',d,center,y+.501,.576,.19,.616,0xa89c83)
      for(let i=0;i<2;i++){
        const x=center+s*(.33+i*.095)
        b.rod('rubber',b.coord(d,x,y+.461),b.coord(d+i*.087,x+s*1.3,y+.364),.033,0x2f2a24)
        b.rod('rubber',b.coord(d+i*.087,x+s*1.3,y+.364),b.coord(d+s*.681,x+s*2.15,y-.169),.033,0x2f2a24)
      }
    }
  }
}
