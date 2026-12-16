import {RepeatWrapping} from 'three'
import {type Batch,HALF,PI} from './geometry.ts'
import type {Line} from './hub-plan.ts'
import {approaches} from './atlas-stacked.ts'
import {cutWall} from './cut-wall.ts'
import type {BayContext} from './nyc-bay.ts'
import {across,center,directions,girder,spans} from './outdoor-members.ts'
import {across as overhead,flushPanel,postNotices} from './nyc-sign-placement.ts'
import {connector} from './union-gallery-signs.ts'
import {crewDoor,doNotEnter,plate} from './union-signs.ts'
import {strip} from './hub-room.ts'
import {runningBond} from './nyc-running-bond.ts'
import {gardenTile} from './botanic-tiles.ts'

const black=0x282829,chalk=0xddd3b9
export const passageLeft=4.95,passageRight=8.09

export function botanicWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,north,f,y,deck}=ctx
  const names=[-26.6,-15.26,15.26,26.6].map(n=>deck.d+n*north)
  gardenTile(b,a,z,x,s,f,y+.182,names)
  for(const n of deck.uptown?[-30.85,21.92]:[-21.92]){
    const d=deck.d+n*north
    b.box('steel',d,x+s*.042,f+1.083,.089,2.166,1.135,0x5b5e59)
    b.box('column',d,x+s*.077,f+1.043,.046,2.086,1.01,0x9c9d93)
    b.face(crewDoor(b),d,x+s*.107,f+1.655,.305,.108,s*HALF)
    b.pole('chrome',d+s*.39,x+s*.147,f+1.006,.018,.28,0xd2d4cd)
    for(const h of [.883,1.128])b.box('steel',d+s*.39,x+s*.123,f+h,.057,.024,.059,0x888782)
  }
}

function builtUp(b:Batch,d:number,x:number,f:number,top:number){
  const h=top-f,y=f+h/2
  b.box('column',d,x,y,.244,h,.049,black)
  for(const s of directions)b.box('column',d,x+s*.122,y,.036,h,.312,black)
  for(const v of [f+.249,top-.274]){
    b.box('column',d,x,v,.309,.385,.334,0x393837)
    for(const t of directions)for(const k of directions)for(const s of directions)
      b.rivet(d+k*.117,x+s*.156,v+t*.117,0x5e5950,s<0?PI:0)
  }
  for(const v of [f+.045,top-.045])b.box('steel',d,x,v,.4,.09,.437,0x45443e)
}

// Paired tracks share one brick barrel on the Franklin Avenue side. Keep
// the bricks running along the tunnel and carry the courses over its crown.
function barrel(b:Batch,a:number,z:number,x:number,north:number){
  const brick=runningBond(b,2.996,2.19),map=b.kit.material(brick).map
  if(map)map.wrapS=map.wrapT=RepeatWrapping
  const arch=(i:number)=>{
    const t=PI*(i/28-.5)
    return [x+4.371*Math.sin(t),2.232+3.71*Math.cos(t)]
  }
  const curve=[[x-4.371,-.41],...Array.from({length:29},(_,i)=>arch(i)),[x+4.371,-.41]]
  let v=0
  for(let i=1;i<curve.length;i++){
    const [l,h]=curve[i-1],[r,y]=curve[i],span=Math.hypot(r-l,y-h)
    b.ribbon(brick,0xa97d61,Math.ceil((z-a)/.69),(t,k)=>{
      const d=a+(z-a)*t
      const light=1.14+.31*Math.cos((d-a-.89)*2*PI/3.048)
      return [b.coord(d,k?r:l,k?y:h),(d-a)/2.996,(v+k*span)/2.19,light]
    })
    v+=span
  }
  // The springing is below the flat platform roof, the crown above.
  // A curved spandrel closes each shoulder. The deep lintel across
  // the south face closes the reverse view, from inside the barrel.
  for(const d of [a,z]){
    const out=d===z?1:-1,outer=out===north
    b.ribbon(brick,0x99694f,28,(t,k)=>{
      const [u,h]=arch(t*28),y=k?6.91:h
      return [b.coord(d,u,y),(u-x)/2.996,y/2.19]
    })
    for(const sign of directions){
      b.box('cement',d,x+sign*4.488,3.239,.234,7.349,.305,0x948774)
      b.box('cement',d,x+sign*4.304,2.224,.436,.119,.318,0xb09c81)
    }
    if(!outer){
      b.box('cement',d-out*.004,x,5.919,7.187,2.048,.287,0x77716a)
      continue
    }
    // One course of radial voussoirs just proud of the brick facing.
    for(let j=0;j<56;j++){
      b.ribbon(brick,j%3?0xb78563:0x99684e,1,(t,k)=>{
        const theta=PI*((j+.012+t*.976)/56-.5)
        const u=(4.371+k*.293)*Math.sin(theta),h=2.232+(3.71+k*.322)*Math.cos(theta)
        return [b.coord(d+out*.04,x+u,h),u/2.996,h/2.19]
      })
    }
    for(const [h,w] of [[6.782,.112],[6.967,.191]])
      b.box('cement',d,x,h,9.5,w,.438,0xb5aa98)
  }
  for(const s of directions){
    const u=x+4.371*s
    b.sweep('cement',a,z,[[u,-.39],[u-s*.57,-.39],[u-s*.57,.68],[u,.68]],0x7e6b5a)
    for(const h of [1.08,1.17,2.21])b.pipe('rubber',a,z,u-s*.052,h,.034,0x44352c)
    for(let d=a+.89;d<z-.28;d+=3.048){
      b.box('column',d,u-s*.143,1.919,.274,.324,.171,black)
      b.box('lamp',d,u-s*.29,1.916,.096,.256,.123,0xffe0b3)
      b.face('reflection',d,u-s*.345,1.916,.803,.978,-s*HALF,0xffd6a9)
    }
  }
}

function stripedSill(b:Batch){
  return plate(b,'botanic-curtain',768,36,(p,w,h)=>{
    p.fillStyle='#e4e1cf';p.fillRect(0,0,w,h)
    p.fillStyle='#b64533'
    for(let x=-48;x<w;x+=96){
      p.beginPath();p.moveTo(x,0);p.lineTo(x+48,0);p.lineTo(x+84,h);p.lineTo(x+36,h);p.fill()
    }
  })
}

function trackRoof(ctx:BayContext){
  const {b,y,plan,deck,north}=ctx
  const at=(d:number)=>deck.d+d*north,x=center(plan.left,plan.right)
  const run=(s:number,e:number)=>[Math.min(at(s),at(e)),Math.max(at(s),at(e))] as const
  const [a,z]=run(-87,32.5)
  barrel(b,...run(32.5,52.8),x,north)
  const [lo,hi]=run(-87,52.8)
  b.sweep('bed',lo,hi,[[x-4.42,-.405],[x+4.42,-.405]],0x564d43,2.44)
  b.sweep('cement',a,z,[[x-4.42,y+.165],[x+4.42,y+.165]],0x544e46,2.44)
  const portal=at(-87)
  b.box('cement',portal,x,5.894,9.514,2.041,.628,0x947f68)
  across(b,portal-.35*north,x-4.58,x+4.58,5.32,.28,.857,0x4d5047)
  b.box('cement',portal,x,6.93,9.652,.168,.763,0xb1a893)
  for(let j=-8;j<=8;j++){
    b.box('column',portal-.446*north,x+j*.534,5.32,.052,.737,.098,0x5a5a51)
  }
  for(const side of directions){
    const u=x+4.382*side
    b.sweep('liner',...run(-87,-32.5),[[u,-.405,.32],[u,1.22,.68],[u,y+.166,.58]],0x746b5a,2.44)
    for(const v of [.85,1.17,1.4,1.61])b.pipe('rubber',...run(-87,-32.5),u-side*.084,v,.042,0x342f2a)
    girder(b,a,z,x+side*3.481,y-.029,.247,.365,black)
  }
  girder(b,a,z,x,y-.221,.364,.702,black)
  for(let i=-56;i<=21;i++){
    const d=at(i*1.524),width=i< -21?4.41:3.57
    across(b,d,x-width,x+width,y-.08,.245,.425,black)
    if(i%2||i>14)continue
    builtUp(b,d,x,-.386,y-.534)
    if(i< -20||i>2)continue
    const u=d+1.524*north
    // The central web is solid above the low, rectangular openings.
    b.box('column',u,x,(y+.49)/2,.129,y-1.56,2.94,0x393836)
    b.box('column',u,x,.209,.146,1.191,2.94,0x393836)
    for(const k of directions){
      b.box('column',u,x+k*.077,1.28,.085,.111,2.893,black)
      b.face(stripedSill(b),u,x+k*.128,1.285,2.727,.127,k*HALF)
    }
  }
}

// The main course already owns the adjoining cut. A player arriving
// from the IRT needs the same daylight openings beyond the shuttle.
export function botanicRoads(line:Line){
  const ctx=line.ctx[0]
  approaches(ctx)
  if(line.id!=='S04')return
  const {b,deck,north}=ctx,x=line.axis.x
  for(const [l,r] of [[-122,-87],[52.8,122]]){
    const a=deck.d+Math.min(north*l,north*r),z=deck.d+Math.max(north*l,north*r)
    b.sweep('stone',a,z,[[x-4.55,-.395],[x+4.55,-.395]],0x917f70,2.6,1.81)
    for(const k of directions)cutWall(b,a,z,k,()=>x+k*4.528,()=>6.9,0xa69a8d)
  }
}

export function botanicRoof(ctx:BayContext){
  const {b,y,openings,deck:{a,z,left:l,right:r,inward:s,uptown}}=ctx
  if(uptown)trackRoof(ctx)
  const roof=y+.17,edge=s>0?l:r
  spans(a,z,l,r,openings,(a,z,l,r)=>{
    b.sweep('cement',a,z,[[l,roof],[r,roof]],0xe5dfd2,2.44)
  })
  for(let i=-21;i<=21;i++){
    const d=ctx.deck.d+i*1.524
    spans(d-.126,d+.126,l,r,openings,(a,z,l,r)=>{
      across(b,center(a,z),l,r,y+.029,z-a,.262,chalk)
    })
  }
  for(const x of [edge+1.32*s,edge+3.956*s]){
    spans(a,z,x-.159,x+.159,openings,(a,z,l,r)=>{
      if(r-l<.31)return
      strip(b,a,z,x,y-.119)
      b.pipe('steel',a,z,x+.201*s,y-.18,.028,0x89877c)
    })
  }
}

function endGate(ctx:BayContext,d:number,x:number,k:number){
  const {b,f}=ctx
  for(const t of [-.466,0,.466])b.box('column',d,x+t,f+.79,.051,1.58,.077,black)
  for(const h of [.139,.965,1.535])b.box('column',d,x,f+h,.941,.052,.065,black)
  for(let j=-3;j<=3;j++)b.box('column',d,x+j*.122,f+.817,.022,1.405,.023,black)
  flushPanel(b,doNotEnter(b),d,x,f+1.175,.329,.387,-.057*k)
}

export function botanicDetails(ctx:BayContext){
  const {deck,plan,b,north,f,y,blocks}=ctx
  const x=center(plan.left,plan.right),s=deck.uptown?1:-1
  const at=(d:number)=>deck.d+d*north,side=(u:number)=>x+u*north*s
  const width=Math.max(Math.abs(deck.left-x),Math.abs(deck.right-x))
  for(const [i,q] of [-9.144,-3.048,3.048,9.144].entries()){
    const d=at(q),u=side(5.49)
    builtUp(b,d,u,f,y+.019)
    postNotices(b,deck,d,u,f,i,.34)
    blocks.push({a:d-.17,z:d+.17,l:u-.162,r:u+.162})
  }
  for(const k of directions){
    const transfer=deck.uptown&&k>0,d=at(k*32.5)
    endGate(ctx,d,side(4.087),k*north)
    const infill=(l:number,r:number)=>{
      if(r>l)b.box('cement',d,side(center(l,r)),(y-.24)/2,r-l,y+.58,.123,0x98917f)
    }
    if(!transfer){infill(4.552,width);continue}
    infill(4.552,passageLeft);infill(passageRight,width)
    const u=side(center(passageLeft,passageRight))
    b.box('cement',d,u,f+3.212,passageRight-passageLeft,1.142,.171,0xd7ccbb)
    const sign=connector(b,'to-239')
    overhead(b,{d:at(31.643),x:u,floor:f,roof:y,width:2.176,height:.353,clearance:2.134},
      north>0?sign:undefined,north<0?sign:undefined)
  }
}
