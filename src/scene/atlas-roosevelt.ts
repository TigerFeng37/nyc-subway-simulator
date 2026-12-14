// The paid bridge at Roosevelt Island spans both tracks and stays open to
// the high vault. Its stair and escalator mouths face out along each platform.
import {PI,type ProfilePoint} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {center,rise,sharedPlan,slab} from './atlas-sas-layout.ts'
import {lowerHall} from './atlas-sas-gallery.ts'
import {brushed,grille,metalSkin,panel} from './atlas-sas-surfaces.ts'
import {gateArrow} from './union-signs.ts'

type Height=(x:number)=>number
const grey=0x7d7c75
const silver=0xbab7a8
const iron=0x353638
const west=-78.81,east=-20.27
const h=8.414
const ribs=28

// A higher, rectangular bay encloses the bridge, with convex corner inserts
// where the upper and lower station walls would otherwise meet edge-on.
function chamber(ctx:BayContext,a:number,z:number,top:Height){
  const {b,f,y,plan:{left:l,right:r}}=ctx
  const ceiling=f+h,x=center(l,r),w=r-l
  const {lifts,upper}=sharedPlan(b)
  const tile=panel(b),skin=metalSkin(b)
  const cuts=[...upper,...lifts]
  slab({a,z,l,r},cuts,(start,end,u,v)=>{
    b.sweep(skin,start,end,[[u,ceiling],[v,ceiling]],0xbbb9ab,2.4384)
    for(let i=-4;i<=4;i++){
      const edge=x+i*1.671
      if(edge<u+.114||edge>v-.114)continue
      b.sweep('base',start,end,[[edge-.123,ceiling-.047],[edge+.123,ceiling-.047]],0x363632)
      b.sweep('lamp',start,end,[[edge-.081,ceiling-.058],[edge+.081,ceiling-.058]],0xfff9e9)
    }
  })
  for(const o of lifts){
    const d=center(o.a,o.z),xx=center(o.l,o.r)
    b.box('steel',d,xx,f+rise+3.214,o.r-o.l,.714,o.z-o.a,0x616466)
    for(const s of [-1,1])b.box('steel',d,xx+s*1.199,f+rise+3.224,.045,.738,o.z-o.a,0xa2a396)
  }
  for(const s of [-1,1]){
    const edge=s>0?l:r
    b.sweep(tile,a,z,[[edge,y-.054],[edge,f+rise],[edge,f+rise+2.749]],0xdfded8,2.4384)
    b.sweep(skin,a,z,[[edge,f+rise+2.714],[edge+s*.068,ceiling-.423],[edge+s*.281,ceiling-.14],
      [edge+s*.67,ceiling]],0xd7d3c6,1.96)
    for(const level of [f+rise+.123,f+rise+2.664]){
      b.sweep('base',a,z,[[edge+s*.021,level-.094],[edge+s*.021,level+.079]],0x302d27)
    }
    for(let d=a+1.52;d<z;d+=3.048){
      b.box('steel',d,edge+s*.028,center(y,ceiling),.091,ceiling-y,.121,0x838278)
    }
    const fascia=grille(b)
    for(const d of [a,z]){
      const face=d===a?1:-1
      for(let j=0;j<ribs/2;j++){
        const u=edge+s*j*w/ribs,v=u+s*w/ribs
        const lower=Math.min(top(u),top(v))-.034
        b.box(fascia,d,center(u,v),center(lower,ceiling),w/ribs+.01,ceiling-lower+.021,.152,0x898479)
        b.rod('steel',b.coord(d+face*.072,u,top(u)-.045),b.coord(d+face*.072,v,top(v)-.045),.089,grey,.213)
      }
    }
  }
}

// The intermediate mezzanine is beyond the public walking area. The
// three animated machines and stair remain visible from the lower bridge.
function inclinedPassage(ctx:BayContext){
  const {b,f,plan:{left,right}}=ctx
  const upper=sharedPlan(b).upper
  if(!upper.length)return
  const flight=upper[0],run=flight.z-flight.a,dir=flight.ascent!
  const d0=dir>0?flight.a:flight.z
  const at=(u:number)=>d0+dir*u
  const low=f+rise,high=low+flight.rise!,mid=center(left,right)
  const tile=panel(b),w=6.841
  const ceiling=(u:number)=>low+3.254+(high-low)*u/run
  const wall=at(run+.48),span=run+.48
  const a=Math.min(wall,d0),z=Math.max(wall,d0)
  b.sweep('column',a,z,[[mid-w*.51,low-.66],[mid+w*.51,low-.66],[mid+w*.51,low-.049],
    [mid-w*.51,low-.049],[mid-w*.51,low-.66]],0x514f49)
  b.box('column',at(span/2),mid,low-.55,w+.152,.203,span,0x524d43)
  for(const s of [-1,1]){
    const x=mid+s*w/2
    for(let j=0;j<16;j++){
      const u=(j+.5)*span/16,top=ceiling(u)+.317
      b.box(tile,at(u),x,center(top,low),.124,top-low+.027,span/16+.004,0xe6e2d5)
      b.box('column',at(u),x+s*.079,center(low,f+h),.085,h-rise,span/16+.005,0x61615b)
    }
    b.sweep('steel',a,z,[[x+s*.121,low-.091],[x+s*.121,low+.193]],silver)
  }
  b.box('column',d0,mid,low+3.244,w+.203,.705,.144,0x3b3933)
  b.box('column',wall,mid,center(low,high+3.71),w+.089,high+3.71-low,.164,iron)
  b.box('lamp',wall-dir*.131,mid,high+2.527,w-.48,.129,.149,0xe1dece)
  for(let i=-21;i<=21;i++){
    const v=mid+i*.159
    const lit=(i+3)%6===0
    const p0=b.coord(d0,v,ceiling(0)),p1=b.coord(wall,v,ceiling(span))
    b.rod(lit?'strip':'column',p0,p1,.055,lit?0xf8f0d8:grey,.163)
  }
  for(let j=1;j<span/1.524;j++){
    const u=j*1.524
    b.box('steel',at(u),mid,ceiling(u)-.083,w,.061,.06,grey)
  }
  const sign=gateArrow(b,'West Road',0,true),key=dir>0?0:PI
  b.box('rubber',d0-dir*.109,mid,low+2.589,2.531,.581,.106,iron)
  b.face(sign,d0-dir*.169,mid,low+2.589,2.483,.551,key)
}

export function rooseveltRoof(ctx:BayContext,top:Height){
  const {b,north,y,plan:{left:l,right:r,a,z},deck}=ctx
  const ds=[deck.d+north*west,deck.d+north*east]
  const start=Math.min(...ds),end=Math.max(...ds)
  const points:ProfilePoint[]=[]
  for(let i=0;i<=ribs;i++){
    const x=l+(r-l)*i/ribs
    points.push([x,top(x),1.2-.31*Math.abs(2*i/ribs-1)])
  }
  const skin=metalSkin(b)
  for(const [lo,hi] of [[a,start],[end,z]]){
    if(hi<=lo)continue
    b.sweep(skin,lo,hi,points,0xd4d2ca,2.4384,1.524,undefined,
      d=>.931+.114*Math.sin((d-a)*PI/4.572)**2)
    for(let d=lo+.172;d<hi;d+=3.048){
      for(let i=1;i<=ribs;i++){
        const [u,h0]=points[i-1],[v,h1]=points[i]
        b.rod('steel',b.coord(d,u,h0-.032),b.coord(d,v,h1-.032),.034,grey,.072)
      }
    }
  }
  for(const d of [a,z])for(let j=1;j<=ribs;j++){
    const [u,h0]=points[j-1],[v,h1]=points[j]
    const h=Math.max(h0,h1)
    b.box('column',d,center(u,v),center(y,h),v-u+.015,h-y+.044,.154,0x49443d)
  }
  chamber(ctx,start,end,top)
  inclinedPassage(ctx)
  lowerHall(ctx)
}

export function rooseveltLights(ctx:BayContext,top:Height){
  const {deck,b,f,north,y}=ctx
  const {a,z,left,right,inward:s}=deck
  const edge=s>0?left:right
  const x=edge+s*.252,base=y-.26
  const skin=brushed(b)
  const over=(d:number)=>Math.abs((d-deck.d)*north+48)<12.2
  const spring=(d:number,v:number)=>{
    const u=(d-deck.d)*north
    if(over(d))return y
    return u>west&&u<east?f+h:top(v)
  }
  for(let d=a;d<z;d+=4.572){
    const end=Math.min(z,d+4.572)
    if(end-d<.13)continue
    b.pipe('paint',d,end,x,base,.162,0x9d2223)
    b.pipe(skin,d,d+.13,x,base,.184,0xd1cfc1)
    b.sweep('column',d,end,[[x-.151,base-.111],[x-.151,base-.202],[x+.151,base-.202],[x+.151,base-.111]],iron)
    b.sweep('lamp',d+.061,end-.034,[[x-.116,base-.215],[x-.091,base-.242],
      [x+.091,base-.242],[x+.116,base-.215]],0xfff9e7)
    if(over(d)){
      b.box('steel',d,x,base+.223,.087,.228,.118,grey)
    }else for(const k of [-1,1]){
      const u=x+k*.879
      const peak=spring(d,u)
      b.rod('steel',b.coord(d,x,base+.129),b.coord(d,u,peak),.023,0x43423e)
      b.box('column',d,u,peak-.033,.127,.093,.114,iron)
    }
  }
}
