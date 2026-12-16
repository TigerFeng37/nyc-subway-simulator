import {platformHelpPoint} from './nyc-help-points.ts'
import {HALF} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {edgeBarriers,intervals} from './nyc-barriers.ts'
import {postPair} from './nyc-sign-placement.ts'
import {litterBin,woodBench} from './nyc-furniture.ts'
import {registerSeats} from './commuter-platform.ts'

const navy=0x294464,black=0x282a31,cap=0x3a526f
const pitch=4.572

function posts(ctx:BayContext,k:number,x:number){
  const {b,f,y,deck,openings,blocks,north}=ctx
  const park=ctx.id==='228',chambers=ctx.id==='137'
  const {a,z,d:origin}=deck
  const h=y-.536
  b.sweep('column',a,z,[[x-.174,y],[x-.174,h],[x+.174,h],[x+.174,y]],0x28292b)
  b.box('column',(a+z)/2,x,h,.379,.047,z-a,black)
  for(const s of [-1,1]){
    const u=x+s*.169
    b.box('column',(a+z)/2,u,h+.089,.064,.117,z-a,0x323433)
    b.pipe('rubber',a,z,x+s*.266,y-.283,.033,0x242329)
    if(park)for(let d=a+.063;d<z;d+=.273)b.rivet(d,u+s*.034,h+.081,0x161619,s>0?0:Math.PI,.02,.015)
  }
  // Fit posts between the active doors. At the stairs the support moves
  // against the stringer, leaving room to walk on its track side.
  const spaces=intervals(ctx,-k).map(q=>(q.a+q.z)/2)
  const mid=(deck.left+deck.right)/2
  for(let i=-18;i<=18;i++){
    const u=origin+north*i*pitch
    if(u<a+.416||u>z-.416)continue
    const end=chambers?false:park?i>=8||i<=-3:i<=2||i>=9
    const well=openings.find(o=>mid>=o.l&&mid<=o.r&&u>=o.a-1.19&&u<=o.z+1.19)
    const close=end||well
    const d=close||chambers?u:spaces.find(d=>Math.abs(d-u)<1.584)??u
    const edge=close?mid+k*(well?(well.r-well.l)/2+.144:1.044):x
    const depth=close?.261:.339
    const w=close?.247:.326
    if(close)b.box('column',d,(edge+x)/2,h+.042,Math.abs(x-edge)+.24,.097,depth+.04,navy)
    b.box('column',d,edge,(f+h)/2,w-.056,h-f,depth-.047,navy)
    for(const s of [-1,1]){
      b.box('column',d,edge+s*(w/2-.014),(f+h)/2,.029,h-f,depth-.051,navy)
      b.box('column',d+s*(depth/2-.012),edge,(f+h)/2,w,h-f,.026,navy)
      for(const j of [-1,1])for(let n=0;n<16;n++){
        if(n>7&&n<11&&i%2===0)continue
        b.rivet(d+s*depth/2,edge+j*w*.258,f+.063+n*.181,cap,s*HALF,.018,.013)
      }
    }
    b.box('column',d,edge,h-.046,w+.04,.092,depth+.03,cap)
    b.box('column',d,edge,f+.039,w+.039,.078,depth+.05,0x424442)
    if(!park&&!chambers&&well)b.box('paint',d,edge,f+.143,w+.014,.251,depth+.018,0xe7ad21)
    if(i%2===0||well)postPair(b,deck.panels.pole,d,edge,f+1.694,depth+.018,close?.286:.327)
    if(!close&&openings.every(q=>d<q.a-.8||d>q.z+.8)){
      b.box('column',d,(edge+mid)/2,h+.194,Math.abs(edge-mid),.136,.147,black)
      b.rod('column',b.coord(d,edge-k*.107,h-.563),b.coord(d,edge-k*.708,h+.148),.052,navy,.115)
      b.box('column',d,edge-k*.168,h-.477,.066,.217,.154,cap)
    }
    blocks.push({a:d-depth/2-.017,z:d+depth/2+.017,l:edge-w/2-.012,r:edge+w/2+.012})
  }
}

function fixtures(ctx:BayContext){
  const {deck,f,b,blocks,north}=ctx
  const mid=(deck.left+deck.right)/2,at=(v:number)=>deck.d+north*v
  const park=ctx.id==='228'
  for(const v of park?[31.77,-40.52]:[28.617,-29.654,-61.117])platformHelpPoint(ctx,at(v))
  for(const v of park?[18.661]:[34.717,14.347]){
    const d=at(v)
    woodBench(b,d,mid,f,north)
    registerSeats(b,d,mid,north)
    blocks.push({a:d-1.273,z:d+1.273,l:mid-.359,r:mid+.359})
  }
  for(const v of park?[-11.118,25.681]:[22.492,-14.643]){
    const d=at(v)
    litterBin(b,d,mid,f)
    blocks.push({a:d-.288,z:d+.288,l:mid-.288,r:mid+.288})
  }
}

export function parkStructure(ctx:BayContext){
  const {b,y,north,deck,openings}=ctx
  const {a,z,left,right}=deck
  const mid=(left+right)/2
  for(const k of [-1,1]){
    posts(ctx,k,mid+k*1.351)
    const x=mid+k*((right-left)/2-.534)
    b.sweep('column',a,z,[[x-.16,y-.563],[x-.16,y-.353],[x+.16,y-.353],[x+.16,y-.563]],black)
    for(let d=a;d<z-.081;d+=1.524){
      const n=Math.min(z-d,1.524)
      for(const v of [-1,1])b.box('lamp',d+n/2,x+v*.055,y-.579,.087,.056,n-.063,0xf5f9fa)
      b.box('column',d+.018,x,y-.461,.349,.234,.081,0x454749)
      b.face('reflection',d+n/2,x,y-.608,.566,n,0,0xfffbf5,HALF)
    }
    for(let j=0;j<4;j++)b.pipe('rubber',a,z,x-k*(.144+j*.084),y-.257,.032,0x343434)
  }
  if(ctx.id==='137')return
  for(let i=-18;i<=17;i++){
    const d=deck.d+north*((i+.5)*pitch+.736)
    if(d<a+.24||d>z-.24||openings.some(o=>d>o.a-.722&&d<o.z+.722))continue
    b.box('column',d,mid,y-.439,2.371,.182,.234,0xaba699)
    for(const k of [-1,1]){
      b.box('lamp',d+k*.05,mid,y-.546,2.172,.055,.076,0xfffcf1)
      b.box('column',d,mid+k*.949,y-.208,.032,.418,.046,black)
    }
  }
  fixtures(ctx)
  edgeBarriers(ctx)
}
