// Secondary structure that lies entirely between the two track envelopes.
import {ExtrudeGeometry,Path,Shape} from 'three'
import {HALF} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'

const bay=4.572
const fourth=new Set(['R32','R33','R34','R35'])
const window=new Shape()
window.moveTo(-bay/2,-1.664)
window.lineTo(-bay/2,1.664)
window.lineTo(bay/2,1.664)
window.lineTo(bay/2,-1.664)
window.closePath()
const eye=new Path()
eye.absarc(0,0,1.417,0,Math.PI*2,false)
window.holes.push(eye)
const circle=new ExtrudeGeometry(window,{depth:.223,bevelEnabled:false,curveSegments:15})
circle.translate(0,0,-.1115)

function queensbridge(ctx:BayContext,x:number){
  const {b,plan:{a,z},y}=ctx
  const lo=1.017,h=lo+1.664
  b.sweep('cement',a,z,[[x-.195,-.408],[x-.195,lo],[x+.195,lo],[x+.195,-.408]],0x3b3a32,2.32)
  b.sweep('column',a,z,[[x-.146,lo+3.3],[x-.146,y+1.125],[x+.146,y+1.125],[x+.146,lo+3.3]],
    0x343233)
  for(let i=0,d=a;d<z;d+=bay,i++){
    const end=Math.min(z,d+bay)
    const mid=(d+end)/2
    if(end-d>=bay-.03&&i%4===2){
      b.place(circle,'cement',mid,x,h,1,1,1,0x817565,HALF)
      for(const k of [-1,1])b.box('column',mid+k*1.73,x,h,.293,3.327,.236,0x443f37)
      continue
    }
    b.box('steel',d,x,h,.186,3.349,.176,0x413c35)
    for(let u=d+.075;u<end;u+=.158)b.box('column',u,x,lo+.414,.038,.848,.027,0x474740)
    b.box('steel',mid,x,lo+.859,.135,.081,end-d,0x626058)
  }
}

function fourthAvenue(ctx:BayContext,x:number,center:boolean){
  const {b,plan:{a,z},id,y}=ctx
  if(center){
    b.sweep('column',a,z,[[x-.119,y-.4],[x+.119,y-.4],[x+.119,y]],0x312d27)
    for(let d=a+.451;d<z;d+=1.524)b.box('column',d,x,y*.5-.306,.189,y+.12,.16,0x3d362e)
    return
  }
  const old=id==='R33'||id==='R32'
  const wall=old?0xbebeb9:0x484845
  const low=id==='R32'?.976:.489
  for(const s of [-1,1]){
    const u=x+s*.11
    b.sweep('liner',a,z,[[u,-.41,.29],[u,low,.49],[u,y-.816,.918],[u,y,.37]],wall,2.16)
    b.sweep('column',a,z,[[u+s*.017,y-.943],[u+s*.022,y-.897]],0x362f2c)
  }
  for(let d=a+.145,i=0;d<z;d+=3.048,i++){
    b.box('column',d,x,y*.5,.276,y,.181,old?0x908b81:0x403e38)
    if(d+2.8>=z||i%2===1)continue
    if(!old){
      b.box('rubber',d+1.524,x,1.932,.232,2.878,2.468,0x16191b)
    }else b.box('base',d+1.524,x,1.512,.232,.952,2.524,0x393b3a)
    for(let j=0;j<14;j++)b.box('column',d+.368+j*.177,x,old?1.512:1.932,.251,old?.953:2.875,
      old?.103:.069,old?0x938f8a:0x353430)
  }
}

export function centerWall(ctx:BayContext){
  const {id,b,y,plan:{rails,a,z}}=ctx
  if(id!=='B04'&&id!=='721'&&!fourth.has(id))return
  for(let i=1;i<rails.length;i++){
    if(rails[i-1]-rails[i]>4)continue
    const x=(rails[i-1]+rails[i])*.5
    if(id==='B04')queensbridge(ctx,x)
    else if(id==='721'){
      b.sweep('liner',a,z,[[x-.11,-.401],[x-.11,y],[x+.11,y],[x+.11,-.401]],0x272729,1.9)
      for(let d=a;d<z;d+=1.524)b.box('column',d,x,y*.5,.27,y,.059,0x171718)
      for(const s of [-1,1]){
        const u=x+s*.173
        for(const h of [.681,1.291,y-.638])b.sweep('rubber',a,z,[[u,h-.037],[u+s*.064,h],[u,h+.037]],0x151515)
      }
    }else fourthAvenue(ctx,x,i===2)
  }
}

// The metro's deep stations suspend entire light rails from the rock
// ceiling. Clip every longitudinal element independently at the stairs.
export function lightRails(ctx:BayContext,height:number){
  const {id,b,deck:{a,z,left,right,island,inward},openings,y}=ctx
  if(!['Q04','Q05','723','B06','111','112'].includes(id))return
  const spans=(x:number,r:number,draw:(lo:number,hi:number)=>void)=>{
    let start=a
    const cuts=openings.filter(h=>h.opening!=='down'&&h.l<x+r&&h.r>x-r).sort((q,p)=>q.a-p.a)
    for(const cut of cuts){
      if(cut.a>start+.04)draw(start,Math.min(z,cut.a))
      start=Math.max(start,cut.z)
    }
    if(start<z-.04)draw(start,z)
  }
  if(!island){
    const edge=inward>0?left:right,x=edge+inward*.57
    const steel=id==='B06'
    spans(x,.754,(lo,hi)=>{
      if(steel){
        b.sweep('paint',lo,hi,[[x-.228,y-.431],[x-.228,y-.029],[x+.228,y-.029],[x+.228,y-.431]],
          0x982c36)
        for(let d=lo+.8;d<hi-.8;d+=3.048){
          for(const k of [-1,1])b.rod('steel',b.coord(d+.569*k,x,y+height-.379),
            b.coord(d,x,y-.022),.041,0x747470)
        }
      }else{
        const l=Math.max(lo,ctx.deck.d-47.3),r=Math.min(hi,ctx.deck.d+47.3)
        if(r-l<.063)return
        const edge=x-inward*.159
        b.sweep('column',l,r,[[edge-.109,y-.23],[edge-.109,y-.034],[edge+.109,y-.034],[edge+.109,y-.23]],0x72614d)
        b.sweep('light',l,r,[[edge-.079,y-.033],[edge+.079,y-.033]],0xffebbf)
      }
    })
    return
  }
  const mid=(left+right)/2
  if(id==='723'){
    spans(mid,1.098,(lo,hi)=>{
      for(const s of [-1,1]){
        b.sweep('steel',lo,hi,[[mid,y+.925],[mid+s*.886,y+1.235],[mid+s*1.112,y+1.47]],
          0xa9aba2,1.52)
        b.sweep('lamp',lo,hi,[[mid+s*.094,y+.933],[mid+s*.323,y+1.007]],0xeee8e1)
        for(let d=lo+.317;d<hi;d+=2.286)b.pole('column',d,mid+s*.7,y+1.946,.025,1.681,0x4c4642)
      }
    })
  }else spans(mid,1.927,(lo,hi)=>{
    for(const s of [-1,1]){
      const low=y+height-.662,top=y+height-.251
      const x=(u:number)=>mid+s*u
      b.sweep('steel',lo,hi,[[x(.31),low],[x(.393),top],[x(1.61),top],[x(1.94),low]],0x928c86)
      b.sweep('light',lo,hi,[[x(.533),top-.031],[x(1.49),top-.031]],0xdad4c8)
      b.sweep('lamp',lo,hi,[[x(.076),low],[x(.297),low]],0xf4edde)
      for(let d=lo;d<hi;d+=1.524){
        b.box('steel',d,x(.969),top-.074,1.287,.171,.054,0x62605b)
        b.box('column',d,x(.141),low+.117,.341,.27,.066,0x413c36)
      }
    }
  })
}
