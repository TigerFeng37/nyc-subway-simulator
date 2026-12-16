// Broadway at 137 St. Two independent fare controls. A pair of separate
// through cabs takes riders from the sidewalk to the unpaid side of each.
import type {Batch} from './geometry.ts'
import {type Layout,type Axis} from './hub-plan.ts'
import {box,run} from './hub-room.ts'
import {installLift} from './hub-lift.ts'
import {flushPanel} from './nyc-sign-placement.ts'
import {wayfinding} from './union-stairs.ts'
import {accessibility,label,plate} from './union-signs.ts'
import {drawBullet} from '../nyc-brand.ts'
import {cross,directions,steel,dark} from './broadway-local-plan.ts'

function canopySign(b:Batch,k:number){
  return plate(b,'137-elevator-entrance-'+k,1012,304,(p,w,h)=>{
    p.fillStyle='#101215';p.fillRect(0,0,w,h)
    p.fillStyle='#fff';p.fillRect(0,21,w,5)
    label(p,'137 Street • City College',30,98,70,929)
    label(p,directions(k),28,212,62,650)
    drawBullet(p,'1',768,210,68)
    accessibility(p,925,210,67)
  })
}

export function collegeCab(state:Layout,b:Batch,grid:Axis,k:number,street:number){
  const d=k>0?2.217:-18.564,x=k>0?18.708:-25.714
  const depth=2.133,width=2.492,rise=street-grid.h
  const axis=cross(grid,d,x-k*depth/2,k),cap=rise+4.368
  const code=k>0?'EL519':'EL520'
  const tag=plate(b,'137-'+code,320,96,(p,w,h)=>{
    p.fillStyle='#191919';p.fillRect(0,0,w,h)
    label(p,'EL '+code.slice(2),160,49,68,w-17,'#fff','center')
  })
  installLift(state,b,{axis,code,depth,width:width-.298,through:true,
    door:1.218,rise,labels:[directions(k)+' 1','137 St & Broadway']})
  const q=box(axis,0,depth,-width/2,width/2)
  const {a,z,l,r}=q
  const ctx=state.main.ctx.find(q=>q.deck.uptown===(k>0))!
  state.main.flights.push({ctx,o:{a,z,l,r,opening:'up',ascent:1},axis,lift:code,from:grid.h,to:street})
  for(const h of [grid.h,street])state.blocks.push({...q,axis:{...axis,h}})
  run(state,b,axis,()=>{
    const edge=width/2,glass=0x78a4aa,frame=0x8b918e
    for(const s of [-1,1]){
      const v=s*edge,at=s>0?depth:0,level=s<0?0:rise
      b.box('cement',depth/2,v,rise/2,.099,rise,depth,0xc2c0b4)
      b.box('glass',depth/2,v,rise+2.128,.037,4.256,depth,glass)
      b.box('steel',depth/2,v,rise+.289,.122,.578,depth,frame)
      b.box('steel',depth/2,v,rise+2.241,.148,.612,depth,steel)
      b.face(canopySign(b,k),depth/2,v+s*.079,rise+2.241,depth-.12,.578,s*Math.PI/2)
      for(const u of [.042,depth/2,depth-.042]){
        const size=u===depth/2?.059:.149
        b.box('steel',u,v,cap/2,.136,cap,size,frame)
        b.box('chrome',u,v+s*.069,cap/2,.023,cap,.031,steel)
      }
      for(const h of [.148,1.522,2.738,rise+.33,rise+1.117,rise+2.685,rise+4.134])
        b.box('steel',depth/2,v,h,.145,.079,depth,steel)
      if(s<0){
        b.box('cement',at,0,(rise+2.664)/2,width,rise-2.664,.08,0x78817e)
        b.box('glass',at,0,rise+2.144,width,4.288,.039,glass)
        for(const u of [-.419,.419])b.box('steel',at,u,rise+2.111,.054,4.222,.09,frame)
        for(const h of [.126,1.118,2.685])b.box('steel',at,0,rise+h,width,.071,.089,steel)
      }else{
        b.box('cement',at,0,rise/2,width,rise,.087,0x8a877b)
        b.box('glass',at,0,rise+3.431,width,1.716,.044,glass)
        b.box('steel',at,0,rise+3.45,.07,1.791,.095,frame)
      }
      for(const sign of [-1,1]){
        const u=sign*.921
        b.box('steel',at,u,level+1.129,.61,2.258,.117,steel)
        b.box('chrome',at+s*.047,sign*.633,level+1.113,.057,2.226,.091,0xe2e0dd)
        b.box('rubber',at+s*.064,u,level+1.116,.174,.437,.038,dark)
        b.box('steel',at+s*.087,u,level+1.116,.145,.398,.017,frame)
        b.pipe('chrome',at+s*.125,at+s*.094,u,level+1.11,.046,0xd9ddd4)
        b.pipe('lamp',at+s*.129,at+s*.121,u,level+1.11,.023,0xbce6a7)
        flushPanel(b,tag,at,u,level+1.986,.39,.118,.071*s)
      }
      b.box('steel',at,0,level+.006,1.321,.012,.212,frame)
      b.box('steel',at,0,level+2.448,width,.442,.167,steel)
      b.box('base',at,0,level+2.451,width-.075,.374,.181,dark)
      flushPanel(b,wayfinding(b,s<0?'Exit 137 St & Broadway':directions(k),s<0?'':'1'),
        at,0,level+2.451,width-.139,.325,s*.097)
      b.box('steel',depth/2+.37,v,cap-.073,.137,.213,depth+.964,frame)
      b.box('steel',depth+.36,s*.769,cap-.177,.158,.122,.719,frame)
      b.box('lamp',depth+.369,s*.769,cap-.248,.081,.036,.65,0xfff8db)
    }
    b.box('steel',depth/2+.388,0,cap,width+.22,.173,depth+1.081,steel,0,.036)
    for(const s of [-1,1]){
      const at=s>0?depth+.147:-.147
      b.box('base',at,0,rise+2.993,width+.035,.738,.108,dark)
      flushPanel(b,canopySign(b,k),at,0,rise+2.993,width+.017,.724,s*.061)
    }
  })
  return q
}
