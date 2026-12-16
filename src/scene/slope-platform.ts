// IND Culver line, 9 Street. Ochre beams carry a single spine over
// the centre of each island. Exposed grout and patch tiles break the
// otherwise long, highly reflective track walls.
import {HALF,PI,random,type Batch} from './geometry.ts'
import {flushPanel,postNotices} from './nyc-sign-placement.ts'
import {accessibility,bullets,red} from './nyc-sign-graphics.ts'
import {porcelain} from './bmt-ceramic.ts'
import type {BayContext,Opening} from './nyc-bay.ts'
import type {Wall} from './atlas-wall.ts'
import {blockTile} from './atlas-tiles.ts'
import {plate,label} from './union-signs.ts'
import {ink,level,ochre} from './slope-control.ts'

export function slopeLift({b,deck,f}:BayContext,o:Opening,code:string){
  const x=(o.l+o.r)/2,d=(o.a+o.z)/2
  const tag=plate(b,'slope-lift-tag-'+code,245,62,(p,w,h)=>{
    p.fillStyle='#121315';p.fillRect(0,0,w,h)
    label(p,code,13,31,49,218)
  })
  for(const up of [false,true]){
    const y=f+(up?level:0),k=(up?-1:1)*o.ascent!
    const sign=plate(b,up?'slope-to-'+code:'slope-lift-exit',1000,165,(p,w,h)=>{
      p.fillStyle='#141414';p.fillRect(0,0,w,h)
      if(up){
        accessibility(p,85,82,69)
        label(p,deck.uptown?'Manhattan':'Coney Is &',174,43,69,482)
        label(p,deck.uptown?'& Queens':'Church Av',174,119,69,482)
        bullets(p,'FG',747,82,69)
      }else{
        p.fillStyle=red;p.fillRect(0,0,378,h)
        label(p,'Exit',12,79,151,358)
        accessibility(p,470,82,63)
        label(p,'To',562,42,69,414)
        label(p,'Mezzanine',562,119,69,414)
      }
    })
    const face=k>0?o.a:o.z
    flushPanel(b,sign,face,x,y+2.529,o.r-o.l-.284,.332,-k*.063)
    flushPanel(b,tag,face,x+k*.818,y+2.279,.267,.068,-k*.032)
    for(const s of [-1,1])
      b.face(sign,d,(s>0?o.r:o.l)+s*.049,y+2.529,(o.z-o.a)*.81,.347,s*HALF)
  }
}

export function slopeColumn(ctx:BayContext,d:number,s:number,bay:number){
  if(s<0)return true
  const {b,deck,f,y,openings,blocks}=ctx
  const x=(deck.left+deck.right)/2
  if(openings.some(o=>x>o.l-.41&&x<o.r+.41&&d>o.a-1.64&&d<o.z+1.64))return true
  blocks.push({a:d-.185,z:d+.185,l:x-.181,r:x+.181})
  for(const k of [-1,1]){
    b.box('column',d+k*.149,x,(y+f)/2,.344,y-f,.039,ochre)
    b.box('paint',d+k*.151,x,f+.132,.346,.264,.043,0xd7b447)
    b.box('steel',d+k*.131,x,y-.381,.424,.234,.082,ochre)
  }
  b.box('column',d,x,(y+f)/2,.053,y-f,.311,ochre)
  b.box('steel',d,x,y-.232,.437,.104,.467,ochre)
  b.face('shadow',d,x,f+.015,1.436,1.199,0,0xffffff,-PI/2)
  if(bay%2===0)postNotices(b,deck,d,x,f,bay/2,.337)
  return true
}

function missing(b:Batch){
  return plate(b,'slope-grout',264,504,(p,w,h)=>{
    const seed=random(624)
    p.fillStyle='#827868';p.fillRect(0,0,w,h)
    for(let i=0;i<1900;i++){
      p.fillStyle=seed()<.5?'#4b473d55':'#e2d5c544'
      p.fillRect(seed()*w,seed()*h,seed()*14+1,seed()*8+2)
    }
    for(let i=0;i<8;i++)for(let j=0;j<15;j++){
      const x=i*33,y=j*33
      p.fillStyle='#413d35ac';p.fillRect(x,y,33,1.6);p.fillRect(x,y,1.6,33)
      if(seed()<.15){
        p.fillStyle='#bdb5a3';p.fillRect(x+1.3,y+.9,31,30)
      }
    }
    for(let i=0;i<82;i++){
      p.fillStyle='#25242316';p.fillRect(seed()*w,seed()*102,seed()*6,seed()*437)
    }
  })
}

export function slopeWall({ctx:{b,north,deck},stop,line,face,box,bays,band,border,s}:Wall){
  const unit=.1524,base=1.9812,top=base+3*unit
  const tile=porcelain(b)
  line(.146,.241,0x413c36,.013,'cement')
  line(base-.052,top+.1016,border,.014,tile)
  line(base,top,band,.021,tile)
  const marker=blockTile(b,stop,'7TH AVE')
  const side=north*s
  bays(4.572,(d,i,free)=>{
    if(!free)return
    face(marker,d,base-.159,1.067,unit,.034)
    const j=(i+19+(side>0?4:0))%13
    if(j!==3&&j!==9&&j!==0)return
    const k=north*(j===9?-1:1),x=d+k*1.524
    if(Math.abs(x-deck.d)>88)return
    // Bright replacement tiles at the foot of each vertical joint and
    // the dark, uneven streaks below damaged stretches of the band.
    if(j===0){
      box('cement',x,1.41,.919,2.539,.041,0x68645d)
      face(missing(b),x,1.615,.914,2.318,.051)
    }else{
      box('cement',x,1.326,.767,.921,.044,0x63584f)
      face(missing(b),x,1.321,.755,.917,.051)
    }
    for(const k of [-1,1]){
      const q=x+.59*k
      box('cement',q,.413,.225,.64,.042,0x645749)
      face(tile,q,.431,.194,.57,.051,0xc7b798)
    }
  })
}

// At the double-width stair the tiled sides extend to the cross beam,
// leaving a single small maintenance margin beyond the public stair.
export function tileReturn(ctx:BayContext,o:Opening){
  const {b,f,y}=ctx,k=o.ascent!,d=k>0?o.a:o.z
  const tile=porcelain(b)
  const closed=plate(b,'slope-end',212,282,(p,w,h)=>{
    p.fillStyle='#c93223';p.fillRect(0,0,w,h)
    p.strokeStyle='#faf6ee';p.lineWidth=7
    p.beginPath();p.arc(106,73,55,0,2*PI);p.moveTo(66,36);p.lineTo(146,110);p.stroke()
    for(const [i,text] of ['Do not','enter or','cross tracks'].entries())
      label(p,text,w/2,147+i*48,42,w-12,'#f9f8ee','center')
  })
  for(const n of [-1,1]){
    const side=n<0?o.l:o.r,x=side+n*.218
    b.sweep(tile,o.a,o.z,[[side,f],[side,y]],0xe7e4de,1.829)
    b.box('tile',(o.a+o.z)/2,x,(f+y)/2,.432,y-f,o.z-o.a,0xf0eee4)
    b.box('base',d+k*.077,x,f+.105,.438,.211,.157,ink)
    b.box('paint',d+k*.041,x,f+2.187,.436,.438,.101,ochre)
    b.face(closed,d-k*.035,x,f+1.314,.351,.466,k>0?0:PI)
    ctx.blocks.push({a:o.a,z:o.z,l:x-.219,r:x+.219})
  }
}
