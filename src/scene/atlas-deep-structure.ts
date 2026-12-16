// Platform-edge fittings change at each end of the original IRT chamber.
// Keep the walking lane continuous past the adjacent steps and barriers.
import {HALF,PI} from './geometry.ts'
import {flushPanel,postPair} from './nyc-sign-placement.ts'
import {axes,fortGeorge,type DeepPlan} from './atlas-deep-layout.ts'
import {meander} from './atlas-deep-wall.ts'
import {blockTile} from './atlas-tiles.ts'
import {porcelain,mosaic} from './bmt-ceramic.ts'
import {atlasStops} from '../nyc-atlas.ts'
import {label} from './union-signs.ts'
import type {BayContext} from './nyc-bay.ts'
import {center} from './atlas-sas-layout.ts'

const green=0x2e5442,base=0x393733
const number:Record<string,string>={'110':'191','111':'181','112':'168'}
function tabletPost(ctx:BayContext,d:number,x:number){
  const {b,f,y,id,blocks}=ctx
  const w=id==='110'?.563:.481,h=f+(id==='110'?.312:.228)
  const side=w/2,tile=porcelain(b)
  const mark=id==='111'?blockTile(b,atlasStops[id],'181'):mosaic(b,'deep-number-'+id,332,114,(p,w,h)=>{
    p.fillStyle='#f1eadb';p.fillRect(0,0,w,h)
    label(p,number[id],w/2,h*.534,109,w-8,'#111519','center')
  },7,'atlas-')
  b.box('cement',d,x,center(f,h),w+.024,h-f,w+.024,0x80796a)
  b.box('column',d,x,y-.226,w+.208,.258,w+.193,0xc1b9a5)
  for(const k of [-1,1]){
    const p=x+k*side
    b.sweep(tile,d-side,d+side,[[p,h],[p,f+1.24],[p,y-.172]],0xf6f4df,1.829)
    b.box(tile,d+k*(side-.011),x,center(h,y-.172),w,y-.172-h,.023,0xf6f4df)
    flushPanel(b,mark,d,x,f+1.677,.348,.138,k*(side+.009))
    for(const axis of [0,1]){
      const yaw=axis?k*HALF:k>0?PI:0
      const faceD=axis?d:d+k*(side+.009),u=axis?x+k*(side+.009):x
      b.face(meander(b,id),faceD,u,f+2.239,w,.257,yaw)
    }
  }
  for(const v of [2.052,2.409])b.box('paint',d,x,f+v,w+.018,.064,w+.018,0x89674c)
  blocks.push({a:d-side,z:d+side,l:x-side,r:x+side})
}

function clarkPost(ctx:BayContext,d:number,x:number,i:number){
  const {b,deck,f,y,blocks}=ctx
  b.box('column',d,x,center(f,y),.239,y-f,.303,green)
  for(const k of [-1,1]){
    const side=x+k*.158
    b.box('column',d,side,center(f,y),.078,y-f,.387,green)
    for(const j of [-1,1]){
      const u=d+j*.123
      b.box('column',u,side+k*.043,center(f,y),.024,y-f,.046,0x426852)
      for(let v=.332;v<2.974;v+=.261)b.rod('column',b.coord(u,side+k*.045,f+v),
        b.coord(u,side+k*.071,f+v),.018,0x47664a)
    }
  }
  if(i%2===0||Math.abs(i)===3)postPair(b,deck.panels.pole,d,x,f+1.698,.387,.348)
  const marker=Math.abs(i)===3&&i*(x-center(deck.left,deck.right))>0
  b.box('column',d,x,f+.119,.48,.238,.467,marker?0xf1c537:green)
  if(marker)b.box('column',d,x,f+.37,.467,.264,.437,0xf1c537)
  b.box('column',d,x,y-.237,.467,.443,.553,green)
  blocks.push({a:d-.237,z:d+.237,l:x-.24,r:x+.24})
}

function bank(ctx:BayContext,q:DeepPlan,d:number,x:number){
  const {id,deck}=ctx
  const clip=q.flights.some(o=>o.a<d+.772&&o.z>d-.772&&o.l<x+.416&&o.r>x-.416)
  if(clip)return
  if(id==='231')clarkPost(ctx,d,x,Math.round((d-deck.d)/4.572))
  else if(!fortGeorge(id)||Math.abs(d-deck.d)>47.3)tabletPost(ctx,d,x)
}

function lamps(ctx:BayContext,x:number,y:number,s:number,a:number,z:number,high:boolean){
  const {b,id}=ctx
  if(z<=a+.114)return
  const half=high?.271:.179
  const tone=high?0x81776a:id==='231'?0x504d42:0x5a574f
  b.sweep('column',a,z,[[x-half,y+.272],[x-half,y],[x+half,y],[x+half,y+.272]],tone,1.524)
  for(const v of [-.062,.068]){
    b.sweep('lamp',a,z,[[x+v-.052,y-.017],[x+v-.037,y-.047],[x+v+.041,y-.047],[x+v+.052,y-.017]],0xfff9e9)
  }
  for(let j=0;j<3;j++){
    const u=x+s*(half+.074+j*.091)
    b.sweep('rubber',a,z,[[u-.036,y+.149],[u-.036,y+.061],[u+.026,y+.048],[u+.039,y+.141]],base)
  }
  for(let t=a+.424;t<z;t+=1.524){
    b.box('column',t,x,y-.043,half*1.65,.068,.118,0x635e54)
    b.box('steel',t,x+s*.131,y+.058,half*2+.548,.026,.045,0xa19b8f)
  }
}

function overlook(ctx:BayContext,q:DeepPlan){
  const {b,deck,f,north,id}=ctx,{at}=axes(ctx)
  const s=deck.inward,rear=s>0?deck.right:deck.left
  const name=id==='A05'?'190 – OVERLOOK TER.':'181'
  const plaque=mosaic(b,'deep-steps-'+id,1280,168,(p,w,h)=>{
    p.fillStyle='#281c20';p.fillRect(0,0,w,h)
    p.fillStyle='#783c42';p.fillRect(13,12,w-26,h-24)
    label(p,name,w/2,h*.531,126,w-53,'#fdf4da','center')
  },7,'atlas-')
  if(id==='A05')for(const offset of [16.64,46.84]){
    const d=at(offset),x=rear-s*.258
    b.box(porcelain(b),d,x,f+1.961,.118,1.283,4.332,0xf8f2e2)
    b.face(plaque,d,x-s*.069,f+2.068,3.891,.527,-s*HALF)
    b.box('lamp',d,x-s*.237,f+2.683,.161,.101,1.901,0xfaf7ea)
  }
  for(const o of q.flights.filter(o=>o.side===s)){
    const x=center(o.l,o.r)
    b.box('lamp',o.head-north*.42,x,q.h+2.311,1.279,.066,.128,0xf5f1d9)
  }
}

export function deepDetails(ctx:BayContext,q:DeepPlan,lift:(d:number,x:number)=>number){
  const {deck:{left,right,a,z,island,inward},id,b,f,y}=ctx
  const {d}=axes(ctx)
  const fg=fortGeorge(id),ind=id==='A05'||id==='A06'
  for(const s of island?[-1,1]:[inward]){
    const edge=s>0?left:right
    const lamp=edge+s*(ind?.314:.457)
    const x=edge+s*(id==='231'?1.173:id==='110'?1.292:1.092)
    if(!ind){
      const pitch=id==='110'?9.144:4.572
      for(let i=Math.ceil((a-d+.624)/pitch);d+pitch*i<z-.675;i++){
        bank(ctx,q,d+pitch*i,x)
      }
    }
    if(fg){
      const l=d-47.3,r=d+47.3
      const elevation=y+1.055
      lamps(ctx,lamp,y-.516,s,a,l,false)
      lamps(ctx,lamp,y-.516,s,r,z,false)
      // Break the upper light rail at every footbridge including the
      // abandoned southern crossing at 181 St.
      const closed=axes(ctx).at(-39.32)
      const cuts=[...q.landings.filter(o=>o.l<lamp+.51&&o.r>lamp-.51)]
      if(id==='111')cuts.push({a:closed-1.18,z:closed+1.18,l:0,r:0})
      let start=l
      for(const cut of cuts.sort((u,v)=>u.a-v.a)){
        lamps(ctx,lamp,elevation,s,start,cut.a-.101,true)
        start=Math.max(start,cut.z+.101)
      }
      lamps(ctx,lamp,elevation,s,start,r,true)
      for(let v=l+.676;v<r;v+=4.572){
        if(cuts.some(o=>v>o.a-.46&&v<o.z+.46))continue
        const h=lift(v,lamp)-elevation
        b.pole('steel',v,lamp,elevation+h/2,.026,h,0x676258)
        b.box('column',v,lamp,elevation+.178,.672,.111,.086,0x5d564e)
      }
      // Open-track vault with no line of posts between the running rails.
      const rear=s>0?right:left
      const lobby=q.lobby?.side===s?q.lobby:undefined
      const runs=lobby?[[l,lobby.a-.122],[lobby.z+.122,r]]:[[l,r]]
      for(const [lo,hi] of runs){
        for(const v of [3.274,3.373,3.466])b.pipe('rubber',lo,hi,rear-s*.114,f+v,.033,base)
        for(let t=lo+.469;t<hi;t+=2.286)b.box('column',t,rear-s*.16,f+3.381,.071,.344,.051,steel)
      }
    }else{
      const height=y-(ind?.738:.486)
      lamps(ctx,lamp,height,s,a,z,false)
      for(let v=a+.318;v<z;v+=3.048){
        const room=q.landings.find(o=>v>o.a&&v<o.z&&lamp>o.l&&lamp<o.r)
        const top=room?q.h-(ind?.421:.262):lift(v,lamp)
        const h=top-height
        if(h>.04)b.pole('steel',v,lamp,height+h/2,.022,h,steel)
      }
    }
  }
  if(ind)overlook(ctx,q)
}
const steel=0x7c756a
