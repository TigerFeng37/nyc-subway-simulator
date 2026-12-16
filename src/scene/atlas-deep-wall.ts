import {HALF,PI,type Batch} from './geometry.ts'
import type {BayContext} from './nyc-bay.ts'
import {frame,mosaic,porcelain,serif} from './bmt-ceramic.ts'
import {blockTile} from './atlas-tiles.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {ceramic} from './irt-surfaces.ts'
import {label} from './union-signs.ts'
import {axes,fortGeorge} from './atlas-deep-layout.ts'

type Ctx=CanvasRenderingContext2D
const tan='#d6ab75',white='#fff4d9'
const names:Record<string,string>={'110':'191','111':'181','112':'168'}

function flower(p:Ctx,x:number,y:number,d:number,shade:string){
  p.fillStyle=shade;p.fillRect(x-d,y-d,2*d,2*d)
  p.fillStyle='#82908a';p.fillRect(x-d*.887,y-d*.887,d*1.774,d*1.774)
  for(let i=0;i<8;i++){
    const a=i*PI/4
    p.fillStyle=i%2?'#f5dfb4':'#ca9e68'
    p.beginPath();p.ellipse(x+Math.cos(a)*d*.472,y+Math.sin(a)*d*.472,d*.392,d*.147,a,0,2*PI);p.fill()
  }
  p.fillStyle='#9f6345';p.beginPath();p.arc(x,y,d*.266,0,2*PI);p.fill()
  p.fillStyle='#e8d2a6';p.beginPath();p.arc(x,y,d*.149,0,2*PI);p.fill()
}

// The ornament changes scale at the pilasters. Keep the Greek key one
// physical height on both the white-tiled extensions and the old chamber.
export function meander(b:Batch,id:string){
  return mosaic(b,'deep-key-'+id,1232,88,(p,w,h)=>{
    const sage=id==='110'?'#466554':'#5e685d'
    frame(p,w,h,[[0,'#a97357'],[4,'#c6a565'],[8,white]])
    for(let i=0;i<14;i++){
      if(i%4===3){
        flower(p,i*88+44,44,33,id==='110'?'#839058':'#98543c')
        continue
      }
      const d=i*88
      p.strokeStyle=sage;p.lineWidth=8
      p.beginPath();p.moveTo(d,64);p.lineTo(d+12,64);p.lineTo(d+12,21);p.lineTo(d+66,21)
      p.lineTo(d+66,48);p.lineTo(d+39,48);p.lineTo(d+39,39);p.lineTo(d+32,39)
      p.lineTo(d+32,64);p.lineTo(d+88,64);p.stroke()
    }
  },6,'atlas-')
}

function tablet(b:Batch,id:string,old:boolean){
  const bridge=id==='111',fg=fortGeorge(id)
  const shade=id==='112'?'#304d42':id==='110'?'#33577c':'#292937'
  return mosaic(b,'deep-name-'+id+'-'+old,1272,bridge?348:228,(p,w,h)=>{
    const t=bridge?254:h
    frame(p,w,t,[[0,'#86563f'],[11,tan],[18,shade],[26,white],[35,shade]])
    const key=names[id]
    label(p,key,261,t*.548,fg?198:169,311,white,'center',500)
    label(p,id==='112'?'TH':'ST',459,t*.34,76,112,white,'center',500)
    label(p,'STREET',838,t*.559,fg?177:163,574,white,'center',500)
    for(let x=44;x<w-8;x+=47)for(const y of [17,t-17]){
      p.fillStyle=x%2?'#799481':'#c7b36e'
      p.save();p.translate(x,y);p.rotate(PI/4);p.fillRect(-9,-9,18,18);p.restore()
    }
    if(bridge){
      p.fillStyle=old?'#222423':shade;p.fillRect(0,t,w,h-t)
      label(p,'GEORGE WASHINGTON BRIDGE',w/2,t+49,67,w-51,white,'center',500)
    }
  },7,'atlas-')
}

function harbor(b:Batch){
  return mosaic(b,'deep-clark-harbor',428,226,(p,w,h)=>{
    frame(p,w,h,[[0,'#433b30'],[7,'#bd944f'],[14,'#344c53'],[18,'#caab72']])
    p.fillStyle='#406e71';p.fillRect(18,126,w-36,82)
    for(let i=0;i<46;i++){
      p.fillStyle=i%2?'#b4b382':'#70957e'
      p.fillRect(19+(i*41)%330,136+(i*31)%67,47,3)
    }
    p.fillStyle='#6a472d';p.fillRect(207,31,6,147)
    p.beginPath();p.moveTo(83,153);p.lineTo(323,151);p.lineTo(286,181);p.lineTo(111,182);p.fill()
    for(const k of [-1,1]){
      p.fillStyle=k>0?white:'#edf0bf'
      p.beginPath();p.moveTo(210+k*8,41);p.lineTo(210+k*8,143);p.lineTo(210+k*94,143);p.fill()
    }
  },7,'atlas-')
}

function clark(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,f,y,deck}=ctx
  const mark=mosaic(b,'deep-clark-tablet',1088,327,(p,w,h)=>{
    frame(p,w,h,[[0,'#294840'],[11,'#b39764'],[19,'#42362b'],[31,'#bea36c'],[38,'#2e2a26']])
    serif(p,'CLARK STREET',w/2,112,118,w-146,'#ead1a5')
    serif(p,'BROOKLYN HEIGHTS',w/2,224,108,w-87,'#ead1a5')
  },7,'atlas-')
  const tile=porcelain(b)
  const wall=(v:number)=>x+s*v
  const path=[[.016,.047],[0,.412],[.028,1.018],[.113,1.602],[.268,2.216],[.496,2.775],[.73,3.075],[1.18,y-f]]
  b.sweep('liner',a,z,[[x,-.41],[x,f+.11]],0x514344,1.98)
  b.sweep(tile,a,z,path.map(([u,h])=>[wall(u),f+h]),0xece5d4,1.524)
  for(const [h,depth,height,color] of [[.182,.024,.187,0x435855],[.7,.101,.113,0x403d34],
    [2.374,.365,.181,0x5c5c44],[2.527,.467,.078,0x9f8855]]){
    b.sweep('paint',a,z,[[wall(depth),f+h],[wall(depth+.039),f+h+height]],color)
  }
  b.sweep('rubber',a,z,[[wall(.112),f+.658],[wall(.225),f+.658],[wall(.225),f+.783]],0x36332b)
  for(let i=Math.ceil((a-deck.d)/4.572);deck.d+i*4.572<z;i++){
    const d=deck.d+i*4.572
    for(let j=1;j<path.length;j++){
      const [u,h]=path[j-1],[v,k]=path[j]
      b.rod('column',b.coord(d,wall(u+.048),f+h),b.coord(d,wall(v+.048),f+k),.041,0x4e4535,.137)
    }
    if(d+3.948>=z)continue
    const bay=ctx.north>0?i:-i-1,slot=(bay%3+3)%3
    const face=slot===0?mark:slot===1?harbor(b):''
    if(!face)continue
    const w=face===mark?3.295:.904,h=face===mark?.873:.485
    b.box('column',d+2.286,wall(.186),f+1.847,w,h,.127,0x655439,s*HALF,.249)
    b.face(face,d+2.286,wall(.255),f+1.847,w,h,s*HALF,0xffffff,.249)
  }
}

export function historicWall(ctx:BayContext,x:number,s:number,a:number,z:number){
  const {b,id,f,y}=ctx
  if(id==='231')return clark(ctx,x,s,a,z)
  const {d:origin}=axes(ctx)
  const fg=fortGeorge(id),red=id==='111'
  const wood=ceramic(b,'subway'),brick=ceramic(b,'brick'),tile=porcelain(b)
  const ornament=mosaic(b,'deep-flower-'+id,166,166,(p,w,h)=>{
    flower(p,w/2,h/2,83,id==='112'?'#9a5f43':'#865f42')
  },6,'atlas-')
  const key=meander(b,id)
  const draw=(lo:number,hi:number,old:boolean)=>{
    if(lo>=hi)return
    const lower=old?1.818:.246
    const band=old?2.018:2.246
    const bottom=old&&red?brick:old?wood:'cement'
    const base=old?red?0xc88768:0xf6ede2:0x797468
    b.sweep(bottom,lo,hi,[[x,f,.719],[x,f+lower]],base,old?1.219:1.831)
    b.sweep(old?brick:tile,lo,hi,[[x,f+lower],[x,f+2.571,1.239],[x,y]],old?0xf7f3e7:0xfdf6ec,old?1.524:1.829)
    if(old)b.sweep('cement',lo,hi,[[x+s*.015,f+lower-.029],[x+s*.115,f+lower+.018],[x+s*.107,f+lower+.111],
      [x+s*.016,f+lower+.117]],0xded5bf)
    for(const [height,tone] of [[band-.194,0x9e6245],[band-.127,0xe1bf78],[band+.151,0x7d5548]]){
      b.sweep('paint',lo,hi,[[x+s*.013,f+height],[x+s*.013,f+height+.046]],tone)
    }
    const pitch=4.572
    const start=Math.floor((lo-origin)/pitch)
    for(let i=start;i*pitch+origin<hi;i++){
      const d=i*pitch+origin,l=Math.max(d,lo),r=Math.min(d+pitch,hi)
      if(r-l<.041)continue
      b.face(key,(l+r)/2,x+s*.026,f+band,r-l,.274,s*HALF)
      if(!old&&d>=lo&&d<hi){
        b.box('column',d,x+s*.035,f+1.311,.055,2.127,.173,0xb9a57d)
        for(const k of [-1,1])b.box('paint',d+k*.066,x+s*.076,f+1.345,.041,2.161,.031,0x62877c)
      }
      const at=d+pitch*.5
      if(at<lo+1.72||at>hi-1.72)continue
      if(ctx.openings.some(o=>o.l<x+1.521&&o.r>x-1.521&&o.a<at+1.814&&o.z>at-1.814))continue
      if(i%3===0){
        const height=red?.744:.529,level=old?2.487:1.487
        b.box('cement',at,x+s*.039,f+level,.064,height+.044,3.366,0x876042)
        b.face(tablet(b,id,old),at,x+s*.078,f+level,3.348,height,s*HALF)
        if(old){
          const cy=f+level+height*.5+.192
          b.face(ornament,at,x+s*.066,cy,.419,.419,s*HALF)
          b.box('column',at,x+s*.039,cy,.031,.475,.476,0x8e6248)
        }
      }else if(!old){
        b.face(blockTile(b,atlasStops[id],names[id]),at,x+s*.069,f+1.614,.436,.141,s*HALF)
      }
    }
  }
  if(!fg){draw(a,z,false);return}
  draw(a,Math.min(origin-47.3,z),false)
  draw(Math.max(a,origin-47.3),Math.min(z,origin+47.3),true)
  draw(Math.max(a,origin+47.3),z,false)
}
